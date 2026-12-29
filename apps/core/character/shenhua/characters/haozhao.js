import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	haozhao: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["drlt_zhengu"],
	},
};

export const skill = {
	drlt_zhengu: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return game.hasPlayer(current => current != player);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), lib.filter.notMe)
				.set("ai", target => {
					const player = get.player();
					const num = Math.min(5, player.countCards("h")) - target.countCards("h");
					const att = get.attitude(player, target);
					return num * att;
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			player.addSkill("drlt_zhengu_mark");
			player.markAuto("drlt_zhengu_mark", [target]);
		},
		async sync(player, target) {
			const num = player.countCards("h");
			const num2 = target.countCards("h");
			if (num < num2) {
				await target.chooseToDiscard(num2 - num, true, "h", "allowChooseAll");
			} else {
				await target.drawTo(Math.min(5, num));
			}
		},
		subSkill: {
			mark: {
				charlotte: true,
				onremove: true,
				intro: { content: "你的回合结束时和$的下个回合结束时，其将手牌摸至或弃置至与你手牌数相同（至多摸至五张）" },
				audio: "drlt_zhengu",
				trigger: { global: "phaseEnd" },
				filter(event, player) {
					if (player == event.player) {
						return player.getStorage("drlt_zhengu_mark").some(current => current.isIn());
					}
					return player.getStorage("drlt_zhengu_mark").includes(event.player);
				},
				forced: true,
				logTarget(event, player) {
					return player == event.player
						? player
								.getStorage("drlt_zhengu_mark")
								.filter(current => current.isIn())
								.sortBySeat()
						: event.player;
				},
				async content(event, trigger, player) {
					if (player == trigger.player) {
						for (const target of event.targets.sortBySeat()) {
							if (!target.isIn()) {
								continue;
							}
							await lib.skill.drlt_zhengu.sync(player, target);
						}
					} else {
						const target = event.targets[0];
						player.unmarkAuto(event.name, [target]);
						if (!player.getStorage(event.name).length) {
							player.removeSkill(event.name);
						}
						await lib.skill.drlt_zhengu.sync(player, target);
					}
				},
			},
		},
	},
};

export const translate = {
	haozhao: "郝昭",
	drlt_zhengu: "镇骨",
	drlt_zhengu_info: "结束阶段，你可以选择一名其他角色，你的回合结束时和该角色的下个回合结束时，其将手牌摸至或弃至X张（X为你的手牌数且至多为5）。",
	"#drlt_zhengu1": "镇守城池，必以骨相拼！",
	"#drlt_zhengu2": "孔明计虽百算，却难敌吾镇骨千具！",
	"#haozhao:die": "镇守陈仓，也有一失……",
};

export const characterTitle = {
	haozhao: "扣弦的豪将",
};

export const characterIntro = {
	haozhao: "郝昭（生卒年不详），字伯道，太原人，中国东汉末年至曹魏初年著名将领。郝昭少年从军，屡立战功，逐渐晋升为杂号将军，后受曹真的推荐镇守陈仓（在小说三国演义中是司马懿推荐），防御蜀汉。太和二年（228年），诸葛亮率军北伐，为郝昭所阻，劝降不成，昼夜相攻二十余日后被迫退军。魏明帝因此封其为关内侯。不久因染疾而病死。",
};

export const rank = "b";

export const rarity = "rare";
