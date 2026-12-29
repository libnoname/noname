import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_zhangsong: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["qiangzhi", "rexiantu"],
	},
};

export const skill = {
	//张松
	rexiantu: {
		audio: 2,
		trigger: { global: "phaseUseBegin" },
		filter(event, player) {
			return event.player != player;
		},
		logTarget: "player",
		check(event, player) {
			if (get.attitude(_status.event.player, event.player) < 1) {
				return false;
			}
			return player.hp > 1 || player.hasCard(card => (get.name(card) === "tao" || get.name(card) === "jiu") && lib.filter.cardEnabled(card, player), "hs");
		},
		async content(event, trigger, player) {
			if (get.mode() !== "identity" || player.identity !== "nei") {
				player.addExpose(0.2);
			}
			await player.draw(2);
			if (!player.countCards("he")) {
				return;
			}
			const result = await player
				.chooseCard(2, "he", true, "交给" + get.translation(trigger.player) + "两张牌")
				.set("ai", function (card) {
					if (ui.selected.cards.length && card.name == ui.selected.cards[0].name) {
						return -1;
					}
					if (get.tag(card, "damage")) {
						return 1;
					}
					if (get.type(card) == "equip") {
						return 1;
					}
					return 0;
				})
				.forResult();
			if (result?.cards?.length) {
				const target = trigger.player;
				await player.give(result.cards, target);
				target.addTempSkill("rexiantu_check", "phaseUseAfter");
				target.markAuto("rexiantu_check", [player]);
			}
		},
		ai: {
			threaten(player, target) {
				return (
					1 +
					game.countPlayer(current => {
						if (current != target && get.attitude(target, current) > 0) {
							return 0.5;
						}
						return 0;
					})
				);
			},
			expose: 0.3,
		},
		subSkill: {
			check: {
				charlotte: true,
				trigger: { player: "phaseUseEnd" },
				forced: true,
				popup: false,
				onremove: true,
				filter(event, player) {
					return !player.getHistory("sourceDamage", evt => {
						return evt.getParent("phaseUse") == event;
					}).length;
				},
				async content(event, trigger, player) {
					var targets = player.getStorage("rexiantu_check");
					targets.sortBySeat();
					for (var i of targets) {
						if (i.isIn()) {
							await i.loseHp();
						}
					}
					player.removeSkill("rexiantu_check");
				},
			},
		},
	},
};

export const translate = {
	re_zhangsong: "界张松",
	re_zhangsong_prefix: "界",
	rexiantu: "献图",
	rexiantu_info: "其他角色的出牌阶段开始时，你可以摸两张牌，然后将两张牌交给该角色。然后此阶段结束时，若其于此阶段没有造成过伤害，你失去1点体力。",
	"#rexiantu1": "此图载益州山水，请君纳之。",
	"#rexiantu2": "我献梧木一株，为引凤而来。",
	"#re_zhangsong:die": "恨未见使君，入主益州……",
	"#qiangzhi_re_zhangsong1": "过目难忘，千载在我腹间。",
	"#qiangzhi_re_zhangsong2": "吾目为镜，可照世间文字。",
};

export const characterTitle = {
	re_zhangsong: "怀璧待凤仪",
};

export const rank = "bp";

export const rarity = "epic";
