import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_weixu: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twsuizheng", "twtuidao"],
	},
};

export const skill = {
	//魏续
	twsuizheng: {
		audio: 3,
		trigger: { global: "phaseBefore", player: "enterGame" },
		filter(event, player) {
			return game.hasPlayer(current => current !== player) && (event.name !== "phase" || game.phaseNumber === 0);
		},
		forced: true,
		logAudio: () => 1,
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget({
					prompt: "请选择【随征】的目标",
					prompt2: lib.translate.twsuizheng_info,
					filterTarget: lib.filter.notMe,
					forced: true,
					ai: target => {
						const currentPlayer = _status.event.player;
						return Math.max(1 + get.attitude(currentPlayer, target) * get.threaten(target), Math.random());
					},
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			const target = result.targets[0];
			player.line(target);
			game.log(player, "选择了", target, "作为", "“随征”角色");
			player.markAuto("twsuizheng", [target]);
			player.addSkill("twsuizheng_draw");
			player.addSkill("twsuizheng_xianfu");
		},
		ai: { expose: 0.3 },
		intro: { content: "已选择$为“随征”角色" },
		subSkill: {
			draw: {
				charlotte: true,
				audio: "twsuizheng3.mp3",
				trigger: { global: "damageSource" },
				filter(event, player) {
					return player.getStorage("twsuizheng").includes(event.source);
				},
				forced: true,
				logTarget: "source",
				async content(event, trigger, player) {
					await player.draw();
				},
			},
			xianfu: {
				audio: "twsuizheng2.mp3",
				trigger: { global: "damageEnd" },
				filter(event, player) {
					return player.getStorage("twsuizheng").includes(event.player) && event.player.isIn();
				},
				forced: true,
				charlotte: true,
				logTarget: "player",
				async content(event, trigger, player) {
					const result = await player
						.chooseToDiscard({
							selectCard: 2,
							prompt: "随征：弃置两张基本牌",
							prompt2: `若你弃牌，你令${get.translation(trigger.player)}回复1点体力；或点击“取消”失去1点体力，令${get.translation(trigger.player)}获得一张【杀】或【决斗】`,
							filterCard: { type: "basic" },
							ai: card => {
								if (_status.event.refuse) {
									return -1;
								}
								return 6 - get.value(card);
							},
						})
						.set("refuse", get.attitude(player, trigger.player) <= 0 || get.effect(player, { name: "losehp" }) >= 0)
						.forResult();
					if (result.bool) {
						await trigger.player.recover();
						return;
					}
					const loseHpEvent = player.loseHp();
					const card = get.cardPile(card => card.name === "sha" || card.name === "juedou");
					const gainEvent = card ? trigger.player.gain({ cards: [card], animate: "gain2" }) : null;
					await loseHpEvent;
					if (gainEvent) {
						await gainEvent;
					}
				},
			},
		},
	},
	twtuidao: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			const targets = player.getStorage("twsuizheng");
			if (!targets.length) {
				return false;
			}
			return targets.some(target => target.hp <= 2 || !target.isIn());
		},
		check(event, player) {
			const targets = player.getStorage("twsuizheng");
			let val = 0;
			for (const target of targets) {
				if (target.hp <= 2 && target.isIn()) {
					val -= get.attitude(player, target);
				} else if (!target.isIn()) {
					val += 6;
				}
			}
			return val > 0;
		},
		limited: true,
		skillAnimation: true,
		animationColor: "thunder",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const list1 = ["equip3", "equip4"].map(i => get.translation(i));
			const list2 = ["basic", "trick", "equip"].map(i => get.translation(i));
			const currentTargets = player.getStorage("twsuizheng");
			const translatedTargets = get.translation(currentTargets);
			const targetText = currentTargets.length ? `与${translatedTargets}` : translatedTargets;
			const buttonResult = await player
				.chooseButton({
					selectButton: 2,
					forced: true,
					createDialog: [`颓盗：废除你${targetText}的一个坐骑栏废除并选择一个类别`, "坐骑栏", [list1, "tdnodes"], "类别", [list2, "tdnodes"]],
					filterButton: button => {
						const list = _status.event.list;
						const link = button.link;
						if (ui.selected.buttons.length) {
							const selectedLink = ui.selected.buttons[0].link;
							if (list.includes(selectedLink) === list.includes(link)) {
								return false;
							}
						}
						return true;
					},
					ai: button => {
						const currentPlayer = _status.event.player;
						const list = _status.event.list;
						const link = button.link;
						if (list.includes(link)) {
							if (currentPlayer.hasDisabledSlot(4)) {
								return "攻击马";
							}
							if (currentPlayer.hasDisabledSlot(3)) {
								return "防御马";
							}
							return "攻击马";
						}
						const targets = currentPlayer.getStorage("twsuizheng");
						for (const target of targets) {
							if (!target.isIn()) {
								continue;
							}
							const counts = [0, 0, 0];
							const types = ["basic", "trick", "equip"].map(i => get.translation(i));
							for (const card of target.getCards("he")) {
								counts[types.indexOf(get.translation(get.type2(card)))]++;
							}
							return types[counts.indexOf(Math.max(...counts))];
						}
						return 1 + Math.random();
					},
				})
				.set("list", list1)
				.forResult();
			if (!buttonResult.links[0].includes("马")) {
				buttonResult.links.reverse();
			}
			const subtype = buttonResult.links[0] === "防御马" ? "equip3" : "equip4";
			const type = { 基本: "basic", 锦囊: "trick", 装备: "equip" }[buttonResult.links[1]];
			await player.disableEquip({ slots: [subtype] });
			const targets = player.getStorage("twsuizheng");
			for (const target of targets) {
				if (target?.isIn()) {
					await target.disableEquip({ slots: [subtype] });
					const cards = target.getCards("he", card => get.type2(card) === type);
					event.gainners = cards;
					await player.gain({ cards, source: target, animate: "give" });
					continue;
				}
				const cards = [];
				for (let i = 0; i < 2; i++) {
					const card = get.cardPile2(card => !cards.includes(card) && get.type2(card) === type);
					if (!card) {
						break;
					}
					cards.push(card);
				}
				event.gainners = cards;
				await player.gain({ cards, animate: "gain2" });
			}
			const targetResult = await player
				.chooseTarget({
					prompt: "请重新选择【随征】目标",
					forced: true,
					filterTarget: (_card, player, target) => !player.getStorage("twsuizheng").includes(target),
					ai: target => {
						const player = _status.event.player;
						return Math.max(1 + get.attitude(player, target) * get.threaten(target), Math.random());
					},
				})
				.forResult();
			if (!targetResult.bool) {
				return;
			}
			const target = targetResult.targets[0];
			player.line(target);
			game.log(player, "选择了", target, "作为", "“随征”角色");
			delete player.storage.twsuizheng;
			player.markAuto("twsuizheng", [target]);
		},
		ai: { combo: "twsuizheng" },
	},
};

export const translate = {
	tw_weixu: "魏续",
	twsuizheng: "随征",
	twsuizheng_info: "锁定技，游戏开始时，你选择一名其他角色，称为“随征”角色。你获得以下效果：当“随征”角色造成伤害后，你摸一张牌；当“随征”角色受到伤害后，你选择一项：1.失去1点体力，令其从牌堆或弃牌堆中获得一张【杀】或【决斗】；2.弃置两张基本牌，令其回复1点体力。",
	twtuidao: "颓盗",
	twtuidao_info: "限定技，准备阶段，若“随征”角色的体力值不大于2或“随征”角色已死亡，你可以废除你与其的一个坐骑栏并选择一个类别，然后若“随征”角色存活，你获得其所有此类别的牌，否则你从牌堆中获得两张此类别的牌。然后你将“随征”角色改为另一名角色。",
	"#twsuizheng1": "续得将军器重，愿随将军出征！",
	"#twsuizheng2": "将军莫慌，万事有吾！",
	"#twsuizheng3": "吾与将军有亲，哼！尔等岂可与我相比！",
	"#twtuidao1": "将军大势已去，续无可奈何啊。",
	"#twtuidao2": "续投明主，还望将军勿怪才是。",
	"#tw_weixu:die": "颜良小儿，竟敢杀我同伴，看我为其……啊！",
};

export const characterTitle = {
	tw_weixu: "缚陈降曹",
};

export const rank = "bm";

export const rarity = "rare";
