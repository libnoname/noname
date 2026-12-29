import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_wuban: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["dcyouzhan"],
		clans: ["陈留吴氏"],
	},
};

export const skill = {
	//吴班
	dcyouzhan: {
		audio: 2,
		trigger: { global: ["loseAfter", "equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"] },
		forced: true,
		getIndex(event, player) {
			if (player != _status.currentPhase) {
				return false;
			}
			return game
				.filterPlayer(current => {
					if (current == player) {
						return false;
					}
					const evt = event.getl(current);
					return evt?.cards2?.length;
				})
				.sortBySeat();
		},
		logTarget: (event, player, triggername, target) => target,
		async content(event, trigger, player) {
			const target = event.targets[0];
			const next = player.draw();
			next.gaintag = [event.name];
			await next;
			player.addTempSkill(event.name + "_limit");
			target.addTempSkill(event.name + "_effect");
			target.addMark(event.name + "_effect", 1, false);
			target.addTempSkill(event.name + "_draw");
		},
		ai: {
			damageBonus: true,
			skillTagFilter(player, tag, arg) {
				if (!arg || !arg.target || !arg.target.hasSkill("dcyouzhan_effect")) {
					return false;
				}
			},
		},
		subSkill: {
			effect: {
				audio: "dcyouzhan",
				trigger: { player: "damageBegin3" },
				filter(event, player) {
					return player.hasMark("dcyouzhan_effect");
				},
				forced: true,
				charlotte: true,
				onremove: true,
				async content(event, trigger, player) {
					trigger.num += player.countMark(event.name);
					player.removeSkill(event.name);
				},
				mark: true,
				intro: { content: "本回合下一次受到的伤害+#" },
				ai: {
					effect: {
						target(card, player, target) {
							if (get.tag(card, "damage")) {
								return 1 + 0.5 * target.countMark("dcyouzhan_effect");
							}
						},
					},
				},
			},
			draw: {
				trigger: { global: "phaseJieshuBegin" },
				forced: true,
				charlotte: true,
				filter(event, player) {
					return !player.getHistory("damage").length;
				},
				async content(event, trigger, player) {
					await player.draw({ num: Math.min(3, player.getHistory("lose").length) });
				},
			},
			limit: {
				charlotte: true,
				onremove(player) {
					player.removeGaintag("dcyouzhan");
				},
				mod: {
					ignoredHandcard(card, player) {
						if (card.hasGaintag("dcyouzhan")) {
							return true;
						}
					},
					cardDiscardable(card, player, name) {
						if (name == "phaseDiscard" && card.hasGaintag("dcyouzhan")) {
							return false;
						}
					},
				},
			},
		},
	},
};

export const translate = {
	dc_wuban: "吴班",
	dcyouzhan: "诱战",
	dcyouzhan_info: "锁定技，当其他角色于你的回合内失去牌后，你摸一张牌（不计入本回合的手牌上限），且其获得如下效果：1.其于此回合下一次受到的伤害+1；2.结束阶段，若其于此回合未受到过伤害，其摸X张牌（X为其此回合失去过牌的次数且至多为3）。",
	"#dcyouzhan1": "本将军在此！贼仲达何在？",
	"#dcyouzhan2": "以身为饵，诱老贼出营。",
	"#dc_wuban:die": "班……有负丞相重望……",
};

export const characterTitle = {
	dc_wuban: "激东奋北",
};

export const rank = "bp";

export const rarity = "rare";
