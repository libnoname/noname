import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_huangzhong: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["jsrgcuifeng", "jsrgdengnan"],
	},
};

export const skill = {
	//黄忠
	jsrgcuifeng: {
		enable: "phaseUse",
		limited: true,
		skillAnimation: true,
		animationColor: "orange",
		locked: false,
		chooseButton: {
			dialog(event, player) {
				let list = [];
				for (let name of lib.inpile) {
					let info = lib.card[name];
					if (!info || info.notarget || (info.selectTarget && info.selectTarget != 1) || !get.tag({ name: name }, "damage")) {
						continue;
					}
					if (name == "sha") {
						list.push(["基本", "", "sha"]);
						for (let nature of lib.inpile_nature) {
							list.push(["基本", "", name, nature]);
						}
					} else if (get.type(name) == "trick") {
						list.push(["锦囊", "", name]);
					} else if (get.type(name) == "basic") {
						list.push(["基本", "", name]);
					}
				}
				return ui.create.dialog("摧锋", [list, "vcard"]);
			},
			filter(button, player) {
				return _status.event.getParent().filterCard(
					{
						name: button.link[2],
						nature: button.link[3],
						isCard: true,
						storage: { jsrgcuifeng: true },
					},
					player,
					_status.event.getParent()
				);
			},
			check(button) {
				let player = _status.event.player;
				let effect = player.getUseValue({
					name: button.link[2],
					nature: button.link[3],
					storage: { jsrgcuifeng: true },
				});
				if (effect > 0) {
					return effect;
				}
				return 0;
			},
			backup(links, player) {
				return {
					audio: "jsrgcuifeng",
					selectCard: -1,
					filterCard: () => false,
					popname: true,
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
						isCard: true,
						storage: { jsrgcuifeng: true },
					},
					log: false,
					async precontent(event, trigger, player) {
						player.logSkill("jsrgcuifeng");
						player.awakenSkill("jsrgcuifeng");
						const targets = event.result.targets;
						if (!player.storage.jsrgcuifeng_check) {
							player.when("phaseEnd").step(async (event, trigger, player) => {
								let num = 0;
								targets.forEach(target => {
									target.checkHistory("damage", evt => (num += evt.num));
								});
								if (num !== 1) {
									player.refreshSkill();
								}
								delete player.storage.jsrgcuifeng_check;
							});
						}
						player.setStorage("jsrgcuifeng_check", true);
					},
				};
			},
			prompt(links, player) {
				return "请选择" + (get.translation(links[0][3]) || "") + get.translation(links[0][2]) + "的目标";
			},
		},
		mod: {
			targetInRange: card => {
				if (card.storage?.jsrgcuifeng) {
					return true;
				}
			},
		},
		ai: {
			order: 1.9,
			result: { player: 1 },
		},
	},
	jsrgdengnan: {
		enable: "phaseUse",
		limited: true,
		skillAnimation: true,
		animationColor: "orange",
		chooseButton: {
			dialog(event, player) {
				let list = [];
				for (let name of lib.inpile) {
					let info = lib.card[name];
					if (!info || info.type != "trick" || info.notarget || get.tag({ name: name }, "damage")) {
						continue;
					}
					list.push(["锦囊", "", name]);
				}
				return ui.create.dialog("登难", [list, "vcard"]);
			},
			filter(button, player) {
				return _status.event.getParent().filterCard({ name: button.link[2], isCard: true }, player, _status.event.getParent());
			},
			check(button) {
				let player = _status.event.player;
				return player.getUseValue(button.link[2]);
			},
			backup(links, player) {
				return {
					audio: "jsrgdengnan",
					selectCard: -1,
					filterCard: () => false,
					popname: true,
					viewAs: {
						name: links[0][2],
						isCard: true,
						storage: { jsrgdengnan: true },
					},
					log: false,
					async precontent(event, trigger, player) {
						player.logSkill("jsrgdengnan");
						player.awakenSkill("jsrgdengnan");
						if (!player.storage.jsrgdengnan_check) {
							player.when("phaseEnd").step(async () => {
								const targets = player.getHistory("useCard", evt => evt.card.storage?.jsrgdengnan && evt.targets?.length).flatMap(evt => evt.targets);
								if (targets.every(current => current.hasHistory("damage"))) {
									player.refreshSkill();
								}
								delete player.storage.jsrgdengnan_check;
							});
						}
						player.setStorage("jsrgdengnan_check", true);
					},
				};
			},
			prompt(links, player) {
				return "请选择" + (get.translation(links[0][3]) || "") + get.translation(links[0][2]) + "的目标";
			},
		},
		ai: {
			order: 2,
			result: { player: 1 },
		},
	},
};

export const translate = {
	jsrg_huangzhong: "转黄忠",
	jsrg_huangzhong_prefix: "转",
	jsrgcuifeng: "摧锋",
	jsrgcuifeng_info: "限定技，出牌阶段，你可以视为使用一张单目标的伤害类牌（无距离限制）。此回合结束时，若此牌目标本回合受到的伤害值之和不为1，你重置武将牌上的所有技能。",
	jsrgdengnan: "登难",
	jsrgdengnan_info: "限定技，出牌阶段，你可以视为使用一张非伤害类普通锦囊牌。此回合结束时，若此牌的目标均于此回合受到过伤害，你重置武将牌上的所有技能。",
};

export const characterTitle = {
	jsrg_huangzhong: "定军之英",
};

export const rank = "c";

export const rarity = "rare";
