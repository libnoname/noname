import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_sp_menghuo: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["dcmanwang"],
		dieAudios: ["sp_menghuo"],
	},
};

export const skill = {
	//新服SP孟获
	dcmanwang: {
		audio: "spmanwang",
		inherit: "spmanwang",
		check(card) {
			var player = _status.event.player;
			var max = Math.min(player.isDamaged() ? 3 : 2, 4 - player.countMark("dcmanwang"));
			if (!max && !player.hasSkill("dcpanqin")) {
				return 0;
			}
			if (max == 0 && ui.selected.length > 0) {
				return 0;
			}
			return 7 - ui.selected.cards.length - get.value(card);
		},
		async content(event, trigger, player) {
			const num = Math.min(event.cards.length, 4 - player.countMark("dcmanwang"));
			if (num >= 1) {
				await player.addSkills("dcpanqin");
			}
			if (num >= 2) {
				await player.draw();
			}
			if (num >= 3) {
				await player.recover();
			}
			if (num >= 4) {
				await player.draw({ num: 2 });
				await player.removeSkills("dcpanqin");
			}
		},
		ai: {
			order: 2,
			result: {
				player(player, target) {
					if (player.getUseValue({ name: "nanman" }) <= 0) {
						return 0;
					}
					if (player.getStat("skill").spmanwang && player.hasSkill("dcpanqin")) {
						return 0;
					}
					return 1;
				},
			},
		},
		derivation: "dcpanqin",
	},
	dcpanqin: {
		audio: "sppanqin",
		inherit: "sppanqin",
		async content(event, trigger, player) {
			const cards = [];
			for (const evt of player.getHistory("lose", evt => evt.type === "discard" && evt.getParent(trigger.name) === trigger)) {
				for (const card of evt.cards2) {
					if (get.position(card, true) === "d") {
						cards.add(card);
					}
				}
			}
			player.addTempSkill("dcpanqin_eff");
			await player.chooseUseTarget({
				forced: true,
				card: get.autoViewAs({ name: "nanman" }),
				cards,
			});
		},
		subSkill: {
			eff: {
				charlotte: true,
				trigger: { player: "useCard" },
				filter(event, player) {
					return event.card.name == "nanman" && event.getParent(2).name == "dcpanqin" && player.countMark("dcmanwang") < 4 && player.hasSkill("dcmanwang", null, null, false) && event.cards.length <= event.targets.length;
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const { source, target, targets, card, cards, skill, forced, num } = event;
					player.addMark("dcmanwang", 1, false);
					switch (player.countMark("dcmanwang")) {
						case 1: {
							await player.draw(2);
							await player.removeSkills("dcpanqin");
							break;
						}
						case 2: {
							await player.recover();
							break;
						}
						case 3: {
							await player.draw();
							break;
						}
						case 4: {
							await player.addSkills("dcpanqin");
							break;
						}
					}
					await player.gainMaxHp();
					await player.recover();
				},
			},
		},
	},
};

export const translate = {
	dc_sp_menghuo: "新杀SP孟获",
	dc_sp_menghuo_prefix: "新杀SP",
	dcmanwang: "蛮王",
	dcmanwang_info: `出牌阶段，你可以弃置任意张牌。然后你依次执行以下选项中的前等量项：⒈获得${get.poptip("dcpanqin")}。⒉摸一张牌。⒊回复1点体力。⒋摸两张牌并失去${get.poptip("dcpanqin")}。`,
	dcpanqin: "叛侵",
	dcpanqin_info: `出牌阶段或弃牌阶段结束时，你可将你于本阶段内弃置且位于弃牌堆的所有牌当做【南蛮入侵】使用。然后若此牌被使用时对应的实体牌数不大于此牌的目标数，则你执行并移除${get.poptip("dcmanwang")}中的最后一个选项，然后加1点体力上限并回复1点体力。`,
};

export const dynamicTranslate = {
	dcmanwang(player) {
		var num = 4 - player.countMark("dcmanwang");
		var str = "出牌阶段，你可以弃置任意张牌。然后你依次执行以下选项中的前等量项：";
		var list = [`⒈获得${get.poptip("dcpanqin")}。`, "⒉摸一张牌。", "⒊回复1点体力。", `⒋摸两张牌并失去${get.poptip("dcpanqin")}。`];
		for (var i = 0; i < 4; i++) {
			if (i == num) {
				str += '<span style="text-decoration: line-through;">';
			}
			str += list[i];
		}
		if (num < 4) {
			str += "</span>";
		}
		return str;
	},
};

export const characterTitle = {
	dc_sp_menghuo: "勒格诗惹",
};

export const rank = "bp";

export const rarity = "rare";
