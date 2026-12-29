import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wanniangongzhu: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["zhenge", "xinghan"],
		names: "刘|null",
	},
};

export const skill = {
	//万年公主
	zhenge: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		direct: true,
		async content(event, trigger, player) {
			const targetResult = await player
				.chooseTarget(get.prompt("zhenge"), "令一名角色的攻击范围+1")
				.set("ai", function (target) {
					var player = _status.event.player,
						att = get.attitude(player, target);
					if (att > 0) {
						if (!target.hasMark("zhenge_effect")) {
							att *= 1.5;
						}
						if (
							!game.hasPlayer(function (current) {
								return get.distance(target, current, "attack") > 2;
							})
						) {
							const usf = Math.max(
								...game.filterPlayer().map(current => {
									if (target.canUse("sha", current, false)) {
										return get.effect(current, { name: "sha" }, target, player);
									}
									return 0;
								})
							);
							return att + usf;
						}
						return att;
					}
					return 0;
				})
				.forResult();
			if (!targetResult.bool) return;
			const target = targetResult.targets[0];
			player.logSkill("zhenge", target);
			target.addSkill("zhenge_effect");
			if (target.countMark("zhenge_effect") < 5) {
				target.addMark("zhenge_effect", 1, false);
			}
			if (
				!game.hasPlayer(current => {
					return current != target && !target.inRange(current);
				})
			) {
				const shaTargetResult = await player
					.chooseTarget("是否令" + get.translation(target) + "视为对另一名角色使用【杀】？", function (card, player, target) {
						return _status.event.source.canUse("sha", target);
					})
					.set("source", target)
					.set("ai", function (target) {
						var evt = _status.event;
						return get.effect(target, { name: "sha" }, evt.source, evt.player);
					})
					.forResult();
				if (shaTargetResult.bool) {
					await target.useCard({ name: "sha", isCard: true }, shaTargetResult.targets[0], false);
				}
				await game.delayx();
				return;
			}
			await game.delayx();
		},
		subSkill: {
			effect: {
				charlotte: true,
				onremove: true,
				mod: {
					attackRange(player, num) {
						return num + player.countMark("zhenge_effect");
					},
				},
				intro: { content: "攻击范围+#" },
			},
		},
	},
	xinghan: {
		audio: 2,
		init(player) {
			player.addSkill("xinghan_count");
		},
		onremove(player) {
			player.removeSkill("xinghan_count");
		},
		trigger: { global: "damageSource" },
		forced: true,
		filter(event, player) {
			return event.card && event.card == player.storage.xinghan_temp && event.source && event.source.hasMark("zhenge_effect");
		},
		logTarget: "source",
		async content(event, trigger, player) {
			player.draw(player.isMaxHandcard(true) ? 1 : Math.min(5, trigger.source.getAttackRange()));
		},
		subSkill: {
			count: {
				trigger: { global: "useCard1" },
				forced: true,
				charlotte: true,
				popup: false,
				firstDo: true,
				filter(event, player) {
					return (
						event.card.name == "sha" &&
						!game.hasPlayer2(function (current) {
							return current.hasHistory("useCard", function (evt) {
								return evt != event && evt.card.name == "sha";
							});
						})
					);
				},
				async content(event, trigger, player) {
					player.addTempSkill("xinghan_temp");
					player.storage.xinghan_temp = trigger.card;
				},
			},
			temp: { onremove: true },
		},
		ai: { combo: "zhenge" },
	},
};

export const translate = {
	wanniangongzhu: "万年公主",
	zhenge: "枕戈",
	zhenge_info: "准备阶段，你可以选择一名角色。该角色本局游戏的攻击范围+1（至多+5）。然后若除其外的所有角色都在该角色的攻击范围内，则你可以令其视为对另一名角色使用一张【杀】。",
	xinghan: "兴汉",
	xinghan_info: `锁定技，每回合的第一张【杀】造成伤害后，若此【杀】的使用者成为过${get.poptip("zhenge")}的目标，则你摸一张牌。若你的手牌数不是全场唯一最多的，则改为摸X张牌（X为该角色的攻击范围且最多为5）。`,
	"#zhenge1": "常备不懈，严阵以待。",
	"#zhenge2": "枕戈待旦，日夜警惕。",
	"#xinghan1": "汉之兴旺，不敢松懈。",
	"#xinghan2": "兴汉除贼，吾之所愿。",
	"#wanniangongzhu:die": "兴汉的使命，还没有完成……",
};

export const characterTitle = {
	wanniangongzhu: "还汉明珠",
};

export const characterIntro = {
	wanniangongzhu: "刘氏（生卒年不详），河南郡雒阳县（今河南省洛阳市）人，汉灵帝刘宏之女，汉少帝刘辩与汉献帝刘协的姐妹，封万年公主。",
};

export const rank = "am";

export const rarity = "epic";
