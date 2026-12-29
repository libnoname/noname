import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_xiahourong: {
		sex: "male",
		group: "wei",
		hp: 4,
		names: "夏侯|荣",
		skills: ["jsrgfenjian"],
	},
};

export const skill = {
	//夏侯荣
	jsrgfenjian: {
		enable: "chooseToUse",
		locked: false,
		filter(event, player) {
			return ["juedou", "tao"].some(name => {
				return (
					!player.getStorage("jsrgfenjian_used").includes(name) &&
					event.filterCard(
						{
							name: name,
							isCard: true,
							storage: { jsrgfenjian: true },
						},
						player,
						event
					)
				);
			});
		},
		hiddenCard(player, name) {
			if (["juedou", "tao"].some(i => i == name && !player.getStorage("jsrgfenjian_used").includes(name))) {
				return true;
			}
			return false;
		},
		chooseButton: {
			dialog(event, player) {
				let dialog = ui.create.dialog("奋剑", [["juedou", "tao"].filter(name => !player.getStorage("jsrgfenjian_used").includes(name)), "vcard"]);
				dialog.direct = true;
				return dialog;
			},
			filter(button, player) {
				let evt = _status.event.getParent();
				return evt.filterCard(
					{
						name: button.link[2],
						isCard: true,
						storage: { jsrgfenjian: true },
					},
					player,
					evt
				);
			},
			check(button) {
				if (button.link[2] === "tao") {
					let dying = _status.event.getParent(2).dying;
					if (dying) {
						return get.effect(
							dying,
							{
								name: "tao",
								isCard: true,
								storage: { jsrgfenjian: true },
							},
							_status.event.player
						);
					}
				}
				return _status.event.player.getUseValue({
					name: button.link[2],
					isCard: true,
					storage: { jsrgfenjian: true },
				});
			},
			backup(links) {
				return {
					audio: "jsrgfenjian",
					viewAs: {
						name: links[0][2],
						isCard: true,
						storage: { jsrgfenjian: true },
					},
					filterCard: () => false,
					selectCard: -1,
					log: false,
					async precontent(event, trigger, player) {
						player.logSkill("jsrgfenjian");
						player.addTempSkill("jsrgfenjian_effect");
						player.addMark("jsrgfenjian_effect", 1, false);
						player.addTempSkill("jsrgfenjian_used");
						player.markAuto("jsrgfenjian_used", [event.result.card.name]);
					},
				};
			},
			prompt(links) {
				return "奋剑：令你本回合受到的伤害+1，视为使用" + get.translation(links[0][2]);
			},
		},
		mod: {
			targetEnabled(card, player, target) {
				if (player == target && card.storage?.jsrgfenjian) {
					return false;
				}
			},
		},
		ai: {
			order(item, player) {
				return Math.max(get.order({ name: "juedou" }), get.order({ name: "tao" })) + 0.2;
			},
			result: {
				player: player => {
					if (_status.event.dying) {
						return 2 * get.sgnAttitude(player, _status.event.dying);
					}
					return 1;
				},
			},
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
			effect: {
				audio: "jsrgfenjian",
				charlotte: true,
				trigger: { player: "damageBegin3" },
				forced: true,
				onremove: true,
				async content(event, trigger, player) {
					trigger.num += player.countMark("jsrgfenjian_effect");
				},
				intro: { content: "本回合受到的伤害+#" },
			},
		},
	},
};

export const translate = {
	jsrg_xiahourong: "转夏侯荣",
	jsrg_xiahourong_prefix: "转",
	jsrgfenjian: "奋剑",
	jsrgfenjian_info: "每回合各限一次。当你需要对其他角色使用【决斗】或【桃】时，你可以令你本回合受到的伤害+1，视为使用之。",
};

export const characterTitle = {
	jsrg_xiahourong: "擐甲执兵",
};

export const rank = "c";

export const rarity = "rare";
