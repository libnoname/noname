import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_chenzhi: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["mbquanchong", "mbrenxing"],
	},
};

export const skill = {
	//陈祇
	mbquanchong: {
		audio: 4,
		logAudio: index => (typeof index == "number" ? `mbquanchong${index}.mp3` : 2),
		trigger: {
			player: "phaseJieshuBegin",
		},
		forced: true,
		round: 1,
		filter(event, player) {
			return player.countDiscardableCards(player, "he");
		},
		async content(event, trigger, player) {
			if (player.countDiscardableCards(player, "he")) {
				await player.modedDiscard(player.getCards("he"));
				player.insertPhase();
				if (!player.isMaxHp(true)) {
					player
						.when({ player: "phaseBegin" }, false)
						.assign({ firstDo: true })
						.filter(evt => evt.skill == event.name)
						.step(async (event, trigger, player) => {
							player.logSkill("mbquanchong", null, null, null, [get.rand(3, 4)]);
							await player.loseHp();
						})
						.finish();
				}
			}
		},
	},
	mbrenxing: {
		audio: 2,
		trigger: { global: ["loseAfter", "loseAsyncAfter"] },
		filter(event, player) {
			if (game.players.every(target => !event.getl(target)?.cards?.length) || event.getParent("phaseDiscard", true)) {
				return false;
			}
			if (player.countMark("mbrenxing_used") >= 2) {
				return false;
			}
			return (
				game
					.getGlobalHistory("everything", evt => {
						if (!["lose", "loseAsync"].includes(evt.name) || evt.type != "discard" || evt.getParent("phaseDiscard", true)) {
							return false;
						}
						return game.players.some(target => evt.getl(target)?.cards?.length);
					})
					.indexOf(event) == 0 &&
				(_status.currentPhase?.isIn() ||
					game.hasPlayer(current => {
						return ["useCard", "respond"].every(key => !current.getHistory(key, evt => evt.card?.name == "sha").length) && current.countDiscardableCards(player, "he");
					}))
			);
		},
		async cost(event, trigger, player) {
			const result = await player
				.chooseButtonTarget({
					createDialog: [
						"任行：你可选择一项",
						[
							[
								["draw", "你与当前回合角色各摸一张牌"],
								["discard", "弃置一名本回合未使用或打出过【杀】的角色一张牌"],
							],
							"textbutton",
						],
					],
					noShas: (() => {
						return game.filterPlayer(current => {
							return ["useCard", "respond"].every(key => !current.getHistory(key, evt => evt.card?.name == "sha").length) && current.countDiscardableCards(player, "he");
						});
					})(),
					filterButton(button) {
						if (button.link == "discard") {
							return get.event().noShas?.length;
						}
						return _status.currentPhase?.isIn();
					},
					selectTarget() {
						const link = ui.selected.buttons?.[0]?.link;
						return link == "discard" ? 1 : -1;
					},
					filterTarget(card, player, target) {
						const link = ui.selected.buttons?.[0]?.link;
						if (link == "discard") {
							return get.event().noShas?.includes(target);
						}
						return target == _status.currentPhase || target == player;
					},
					ai1(button) {
						const player = get.player();
						const target = _status.currentPhase;
						if (button.link === "draw" && target?.isIn()) {
							return get.effect(target, { name: "draw" }, target, player) + get.effect(player, { name: "draw" }, player, player);
						} else {
							return Math.max(...game.filterPlayer().map(current => get.effect(current, { name: "guohe_copy2" }, player, player)));
						}
					},
					ai2(target) {
						const player = get.player();
						return get.effect(target, { name: "guohe_copy2" }, player, player);
					},
				})
				.forResult();
			event.result = {
				bool: result?.bool,
				targets: result?.targets,
				cost_data: result?.links,
			};
		},
		async content(event, trigger, player) {
			const { targets, cost_data: choice } = event,
				name = "mbrenxing_used";
			player.addTempSkill(name, "roundStart");
			player.addMark(name, 1, false);
			if (choice.includes("draw")) {
				if (player == _status.currentPhase) {
					targets.push(player);
				}
				await game.asyncDraw(targets);
			} else {
				await player.discardPlayerCard(event.targets[0], "he", true);
			}
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
		},
	},
};

export const translate = {
	mb_chenzhi: "势陈祗",
	mb_chenzhi_prefix: "势",
	mbquanchong: "权宠",
	mbquanchong_info: "锁定技，每轮限一次，结束阶段，你弃置所有牌，执行一个额外回合，若你体力值不为全场唯一最大，则以此法执行的回合开始时你失去1点体力。",
	mbrenxing: "任行",
	mbrenxing_info: "每轮限两次，每回合首次有牌不于弃牌阶段被弃置时，你可选择一项：1.与当前回合角色各摸一张牌；2.弃置一名本回合未使用或打出过【杀】的角色一张牌。",
	"#mbquanchong1": "这等小事，何劳陛下过问？",
	"#mbquanchong2": "陛下万般恩宠，臣常思竭诚相报。",
	"#mbquanchong3": "大胆庞宏，竟敢瞧我不起？",
	"#mbquanchong4": "朝堂有我一日，汝便休想翻身。",
	"#mbrenxing1": "吾乃天子近臣，自依圣命行事。",
	"#mbrenxing2": "陛下金口玉言，岂会有误？",
	"#mb_chenzhi:die": "微臣寸功未建，有辱圣恩啊。",
};

export const characterTitle = {
	mb_chenzhi: "承担接贤",
};

export const rank = "b";

export const rarity = "rare";
