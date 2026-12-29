import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_xuhuang: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["sbduanliang", "sbshipo"],
	},
};

export const skill = {
	//徐晃
	sbduanliang: {
		audio: 4,
		enable: "phaseUse",
		usable: 1,
		logAudio: () => 1,
		filterTarget: lib.filter.notMe,
		async content(event, trigger, player) {
			const { target } = event;
			const result = await player
				.chooseToDuiben(target)
				.set("title", "谋弈")
				.set("namelist", ["固守城池", "突出重围", "围城断粮", "擂鼓进军"])
				.set("translationList", [`以防止${get.translation(player)}通过此技能对你使用【决斗】`, `以防止${get.translation(player)}通过此技能对你使用【兵粮寸断】`, `若成功，将牌堆顶的牌当做【兵粮寸断】对${get.translation(target)}使用`, `若成功，视为对${get.translation(target)}使用【决斗】`])
				.set("ai", button => {
					const source = _status.event.getParent().player;
					const target = _status.event.getParent().target;
					if (get.effect(target, { name: "juedou" }, source, source) >= 10 && button.link[2] === "db_def2" && Math.random() < 0.5) {
						return 10;
					}
					return 1 + Math.random();
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			if (result.player !== "db_def1") {
				const card = get.autoViewAs({ name: "juedou", isCard: true });
				if (player.canUse(card, target)) {
					await player.useCard({ card, targets: [target] });
				}
				return;
			}
			if (target.hasJudge("bingliang")) {
				await player.gainPlayerCard({ target, position: "he", forced: true });
				return;
			}
			if (!ui.cardPile.childNodes.length) {
				return;
			}
			const card = get.autoViewAs({ name: "bingliang" }, [ui.cardPile.firstChild]);
			if (!player.canUse(card, target, false)) {
				return;
			}
			await player.useCard({
				card: get.autoViewAs({
					name: "bingliang",
				}),
				cards: get.cards(),
				targets: [target],
			});
		},
		ai: {
			threaten: 1.2,
			order: 5.5,
			result: {
				player: 1,
				target: -1,
			},
		},
		subSkill: {
			true1: {
				audio: "sbduanliang2.mp3",
			},
			true2: {
				audio: "sbduanliang3.mp3",
			},
			false: {
				audio: "sbduanliang4.mp3",
			},
		},
	},
	sbshipo: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return game.hasPlayer(current => current.hp < player.hp || current.hasJudge("bingliang"));
		},
		async cost(event, trigger, player) {
			const controls = [];
			const choiceList = ["选择一名体力少于你的角色", "选择所有判定区有兵粮寸断的其他角色"];
			const bool = game.hasPlayer(current => current.hp < player.hp);
			const bool2 = game.hasPlayer(current => current.hasJudge("bingliang"));
			if (bool) {
				controls.push("选项一");
			} else {
				choiceList[0] = `<span style="opacity:0.5">${choiceList[0]}</span>`;
			}
			if (bool2) {
				controls.push("选项二");
			} else {
				choiceList[1] = `<span style="opacity:0.5">${choiceList[1]}</span>`;
			}
			if (_status.connectMode) {
				game.broadcastAll(() => {
					_status.noclearcountdown = true;
				});
			}
			let eff = controls.includes("选项一") ? 0 : Infinity;
			let eff2 = controls.includes("选项二") ? 0 : Infinity;
			for (const current of game.filterPlayer()) {
				if (current.hp < player.hp) {
					const effx = get.attitude(player, current) / Math.sqrt(Math.max(0.1, 2 * current.hp + current.countCards("h")));
					if (effx < eff) {
						eff = effx;
					}
				}
				if (current.hasJudge("bingliang")) {
					eff2 += get.attitude(player, current) / Math.sqrt(Math.max(0.1, 2 * current.hp + current.countCards("h")));
				}
			}
			const choice = eff >= 0 && eff2 >= 0 ? "cancel2" : eff < eff2 ? "选项一" : "选项二";
			const { control } = await player
				.chooseControl({
					controls: [...controls, "cancel2"],
					prompt: get.prompt2("sbshipo"),
					choiceList,
					ai: () => _status.event.choice,
					choice,
				})
				.forResult();
			switch (control) {
				case "选项一":
					event.result = await player
						.chooseTarget({
							prompt: "选择一名体力少于你的角色",
							filterTarget: (card, player, target) => target.hp < player.hp,
							forced: true,
							ai: target => -get.attitude(get.player(), target) / Math.sqrt(Math.max(0.1, 2 * target.hp + target.countCards("h"))),
						})
						.forResult();
					break;
				case "选项二":
					event.result = {
						bool: true,
						targets: game.filterPlayer(current => current.hasJudge("bingliang")),
					};
					break;
				case "cancel2":
					break;
			}
			game.broadcastAll(() => {
				delete _status.noclearcountdown;
				game.stopCountChoose();
			});
		},
		async content(event, trigger, player) {
			const targets = event.targets.sortBySeat();
			const gainedCards = [];
			for (const target of targets) {
				const result = await target
					.chooseCard({
						prompt: `交给${get.translation(player)}一张手牌，或受到1点伤害`,
						ai: card => {
							const target = _status.event.player;
							const source = _status.event.getParent().player;
							if (get.damageEffect(target, source, target) > 0) {
								return 0;
							}
							if (get.attitude(target, source) > 0) {
								return 1;
							}
							if (get.tag(card, "recover") > 0) {
								return 0;
							}
							return (target.hp < 2 ? 7 : 5.5) - get.value(card);
						},
					})
					.forResult();
				if (!result.bool) {
					await target.damage();
					continue;
				}
				gainedCards.addArray(result.cards);
				await target.give(result.cards, player);
			}
			const cards = gainedCards.filter(card => get.owner(card) === player && get.position(card) === "h");
			if (!cards.length) {
				return;
			}
			const result = await player
				.chooseCardTarget({
					filterCard: card => _status.event.cards.includes(card),
					filterTarget: lib.filter.notMe,
					selectCard: [1, cards.length],
					prompt: "是否将任意张得到的牌交给一名其他角色？",
					cards,
					ai1(card) {
						const player = _status.event.player;
						const val = player.getUseValue(card);
						if (val > 0) {
							return 2;
						}
						if (player.hp <= 2 && val === 0 && get.value(card) > 5) {
							return 0;
						}
						return Math.random() > 0.5 ? 1 : 0;
					},
					ai2(target) {
						const player = _status.event.player;
						const cards = ui.selected.cards;
						const val = cards.reduce((sum, card) => sum + target.getUseValue(card), 0);
						if (val > 0) {
							return val * get.attitude(player, target) * 2;
						}
						const lastCard = cards[cards.length - 1];
						return get.value(lastCard, target) * get.attitude(player, target);
					},
					allowChooseAll: true,
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			await player.give(result.cards, result.targets[0]);
		},
	},
};

export const translate = {
	sb_xuhuang_prefix: "谋",
	sb_xuhuang: "谋徐晃",
	sbduanliang: "断粮",
	sbduanliang_info: "出牌阶段限一次。你可以与一名其他角色进行谋弈。若你赢，且你选择的选项为：“围城断粮”，若其判定区没有【兵粮寸断】，你将牌堆顶牌当【兵粮寸断】对其使用，否则你获得其一张牌；“擂鼓进军”，你视为对其使用一张【决斗】。",
	sbshipo: "势迫",
	sbshipo_info: "结束阶段，你可以令一名体力少于你的角色或所有判定区有【兵粮寸断】的其他角色选择一项：1.交给你一张手牌；2.受到1点伤害。所有目标角色选择完成后，你可以将任意张你以此法得到的牌交给一名其他角色。",
	"#sbduanliang1": "常读兵法，终有良策也！",
	"#sbduanliang2": "烧敌粮草，救主于危急！",
	"#sbduanliang3": "敌现混乱之机，我军可长驱直入！",
	"#sbduanliang4": "敌即识破吾计，则断不可行矣。",
	"#sbshipo1": "已向尔等陈明利害，奉劝尔等早日归降！",
	"#sbshipo2": "此时归降或可封赏，即至城破必斩无赦！",
	"#sb_xuhuang:die": "为主效劳，何畏生死……",
};

export const characterTitle = {
	sb_xuhuang: "径行载辎",
};

export const rank = "b";

export const rarity = "epic";
