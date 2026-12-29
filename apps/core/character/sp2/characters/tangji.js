import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tangji: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["kangge", "jielie"],
		names: "唐|null",
	},
};

export const skill = {
	//唐姬
	kangge: {
		audio: 2,
		trigger: { player: "phaseBegin" },
		direct: true,
		filter(event, player) {
			return player.phaseNumber === 1 && !player.storage.kangge && game.hasPlayer(current => current !== player);
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget({
					prompt: "请选择【抗歌】的目标",
					prompt2: "其于回合外摸牌后，你摸等量的牌；其进入濒死状态时，你可令其回复体力至1点；其死亡后，你弃置所有牌并失去1点体力",
					filterTarget: lib.filter.notMe,
					forced: true,
					ai: target => get.attitude(_status.event.player, target),
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			const target = result.targets[0];
			player.logSkill("kangge", target);
			if ((get.mode() !== "identity" || player.identity !== "nei") && (target.identityShown || (typeof target.ai.expose === "number" && target.ai.expose > 0.5))) {
				player.addExpose(0.4);
			}
			player.addSkill("kangge_clear");
			player.storage.kangge = target;
			player.markSkill("kangge");
			await game.delayx();
		},
		intro: { content: "已指定$为目标" },
		group: ["kangge_draw", "kangge_dying", "kangge_die"],
		subSkill: {
			draw: {
				audio: "kangge",
				trigger: {
					global: ["gainAfter", "loseAsyncAfter"],
				},
				forced: true,
				filter(event, player) {
					if (player.countMark("kangge_draw") >= 3) {
						return false;
					}
					const target = player.storage.kangge;
					return target && target !== _status.currentPhase && event.getg(target).length > 0;
				},
				logTarget: "player",
				async content(event, trigger, player) {
					const num = Math.min(3 - player.countMark("kangge_draw"), trigger.getg(player.storage.kangge).length);
					player.addMark("kangge_draw", num, false);
					await player.draw(num);
				},
			},
			clear: {
				trigger: { global: "phaseBeginStart" },
				forced: true,
				firstDo: true,
				popup: false,
				charlotte: true,
				filter(event, player) {
					return player.countMark("kangge_draw") > 0;
				},
				async content(event, trigger, player) {
					player.removeMark("kangge_draw", player.countMark("kangge_draw"), false);
				},
			},
			dying: {
				audio: "kangge",
				trigger: { global: "dying" },
				logTarget: "player",
				filter(event, player) {
					return event.player === player.storage.kangge && event.player.hp < 1 && !player.hasSkill("kangge_temp");
				},
				check(event, player) {
					return get.attitude(player, event.player) > 0;
				},
				prompt2: "令其将体力值回复至1点",
				async content(event, trigger, player) {
					player.addTempSkill("kangge_temp", "roundStart");
					await trigger.player.recover(1 - trigger.player.hp);
				},
			},
			temp: {},
			die: {
				audio: "kangge",
				trigger: { global: "dieAfter" },
				filter(event, player) {
					return event.player === player.storage.kangge;
				},
				forced: true,
				async content(event, trigger, player) {
					const cards = player.getCards("he");
					if (cards.length) {
						await player.discard({ cards });
					}
					await player.loseHp();
				},
			},
		},
		ai: {
			threaten: 2,
		},
	},
	jielie: {
		audio: 2,
		trigger: { player: "damageBegin4" },
		filter(event, player) {
			return (!event.source || (event.source !== player && event.source !== player.storage.kangge)) && player.storage.kangge && player.storage.kangge.isIn();
		},
		async cost(event, trigger, player) {
			const result = await player
				.chooseControl({
					controls: [...lib.suit, "cancel2"],
					prompt: get.prompt("jielie"),
					prompt2: `防止伤害并改为失去等量体力，且令${get.translation(player.storage.kangge)}从弃牌堆中随机获得等量的花色牌`,
					ai: () => {
						if (get.attitude(player, player.storage.kangge) <= 0) {
							return "cancel2";
						}
						return lib.suit.randomGet();
					},
				})
				.forResult();
			event.result = {
				bool: result.control !== "cancel2",
				cost_data: {
					suit: result.control,
				},
			};
		},
		logTarget(_event, player) {
			return player?.storage.kangge;
		},
		async content(event, trigger, player) {
			const { suit } = event.cost_data;
			trigger.cancel();
			await player.loseHp(trigger.num);

			const cards = [];
			while (cards.length < trigger.num) {
				const card = get.discardPile(card => get.suit(card, false) === suit && !cards.includes(card), "random");
				if (card) {
					cards.push(card);
				} else {
					break;
				}
			}
			if (cards.length) {
				await player.storage.kangge.gain({
					cards,
					animate: "gain2",
				});
			}
		},
	},
};

export const translate = {
	tangji: "唐姬",
	kangge: "抗歌",
	kangge_info: "你的第一个回合开始时，选择一名其他角色，该角色每次于其回合外得到牌后，你摸等量的牌（每回合至多摸三张）；其进入濒死状态时，你可令其回复体力至1点（每轮限一次）。该角色死亡时，你弃置所有牌并失去1点体力。",
	jielie: "节烈",
	jielie_info: "当你受到除自己和“抗歌”角色以外的角色造成的伤害时，你可以防止此伤害并选择一种花色，然后你失去X点体力，令“抗歌”角色从弃牌堆中随机获得X张此花色的牌（X为伤害值）。",
	"#kangge1": "慷慨悲歌，以抗凶逆。",
	"#kangge2": "忧惶昼夜，抗之以歌。",
	"#jielie1": "节烈之妇，从一而终也！",
	"#jielie2": "清闲贞静，守节整齐。",
	"#tangji:die": "皇天崩兮后土颓……",
};

export const characterTitle = {
	tangji: "弘农王妃",
};

export const characterIntro = {
	tangji: "唐姬，会稽太守唐瑁女，弘农怀王刘辩的妃子。刘辩死后，唐姬回归故里，因节烈不愿改嫁他人，后被汉献帝下诏封为弘农王妃。",
};

export const rank = "b";

export const rarity = "rare";
