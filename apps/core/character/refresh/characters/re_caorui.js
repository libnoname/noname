import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_caorui: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["huituo", "remingjian", "xingshuai"],
		isZhugong: true,
	},
};

export const skill = {
	//堪比界曹冲的界曹叡
	remingjian: {
		inherit: "mingjian",
		async content(event, trigger, player) {
			const { cards, target } = event;
			await player.give(cards, target);
			target.addTempSkill("remingjian_buff", { player: "phaseAfter" });
			if (!target.storage.remingjian_buff) {
				target.storage.remingjian_buff = [];
			}
			target.storage.remingjian_buff.push(player);
			target.markSkill("remingjian_buff");
		},
		derivation: "huituo",
		subSkill: {
			buff: {
				charlotte: true,
				mark: true,
				marktext: "鉴",
				intro: {
					content: (storage, player) => {
						const num = storage.length;
						return `<li>被${get.translation(storage.toUniqued())}鉴识<li>手牌上限+${num}，出杀次数+${num}`;
					},
				},
				onremove: true,
				trigger: { source: "damageSource" },
				filter(event, player) {
					// @ts-ignore
					if (_status.currentPhase !== player) {
						return false;
					}
					return player.getHistory("sourceDamage").indexOf(event) == 0 && player.getStorage("remingjian_buff").some(current => current.isIn());
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const masters = player
						.getStorage(event.name)
						.filter(current => current.isIn())
						.toUniqued()
						// @ts-ignore
						.sortBySeat(_status.currentPhase);
					while (masters.length) {
						const master = masters.shift();
						if (!master.isIn()) {
							continue;
						}
						const next = game.createEvent("huituo");
						// @ts-ignore
						next.setContent(lib.skill.huituo.content);
						next.player = master;
						next.forced = true;
						next._trigger = trigger;
						await next;
					}
				},
				mod: {
					maxHandcard(player, num) {
						return num + player.getStorage("remingjian_buff").length;
					},
					cardUsable(card, player, num) {
						if (card.name == "sha") {
							return num + player.getStorage("remingjian_buff").length;
						}
					},
				},
			},
		},
	},
	rexingshuai: {
		audio: 2,
		skillAnimation: true,
		animationColor: "thunder",
		trigger: { player: "dying" },
		zhuSkill: true,
		filter(event, player) {
			if (player.hp > 0) {
				return false;
			}
			if (!player.hasZhuSkill("rexingshuai")) {
				return false;
			}
			return game.hasPlayer(function (current) {
				return current != player && current.group == "wei";
			});
		},
		limited: true,
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const targets = game.filterPlayer();
			targets.sortBySeat(_status.currentPhase);
			targets.remove(player);
			const damages = [];
			player.addSkill("rexingshuai_restore");
			while (targets.length) {
				const current = targets.shift();
				if (current.group == "wei") {
					const result = await current
						.chooseBool("是否令" + get.translation(player) + "回复1点体力？")
						.set("ai", function () {
							return get.attitude(_status.event.player, _status.event.target) > 2;
						})
						.set("target", player)
						.forResult();
					if (result?.bool) {
						damages.push(event.current);
						current.line(player, "green");
						game.log(current, "令", player, "回复1点体力");
						await player.recover(current);
					}
				}
			}
			if (damages.length) {
				const next = game.createEvent("rexingshuai_next");
				event.next.remove(next);
				trigger.after.push(next);
				next.targets = damages;
				next.setContent(async (event, trigger, player) => {
					const { targets } = event;
					do {
						await targets.shift().damage();
					} while (!event.finished && targets.length);
				});
			}
		},
		subSkill: {
			restore: {
				audio: "rexingshuai",
				trigger: {
					global: "dieAfter",
				},
				charlotte: true,
				forced: true,
				filter(event, player) {
					return event.source && event.source.isIn() && event.source.hasSkill("remingjian_buff");
				},
				async content(event, trigger, player) {
					player.restoreSkill("rexingshuai");
					game.log(player, "重置了", "#g【兴衰】");
				},
			},
		},
	},
};

export const translate = {
	re_caorui: "界曹叡",
	re_caorui_prefix: "界",
	remingjian: "明鉴",
	remingjian_info: `出牌阶段限一次。你可以将所有手牌交给一名其他角色，然后该角色于其下个回合获得如下效果：1.手牌上限与使用【杀】的次数上限+1；2.当该角色首次造成伤害后，你发动一次${get.poptip("huituo")}。`,
	rexingshuai: "兴衰",
	rexingshuai_info: `主公技，限定技。当你进入濒死状态时，你可令其他魏势力角色依次选择是否令你回复1点体力。然后这些角色依次受到1点伤害。有${get.poptip("remingjian")}效果的角色于其回合内杀死角色后，你重置此技能。`,
	"#remingjian1": "敌将寇边，还请将军领兵御之。",
	"#remingjian2": "逆贼滔乱，须得阁下出手相助。",
	"#rexingshuai1": "家国兴衰，与君共担。",
	"#rexingshuai2": "携君并进，共克此难。",
	"#re_caorui:die": "胸有宏图待展，奈何命数已尽。",
	"#huituo_re_caorui1": "拓土复疆，扬大魏鸿威。",
	"#huituo_re_caorui2": "制律弘法，固天下社稷。",
};

export const characterTitle = {
	re_caorui: "天姿的明君",
};

export const rank = "bp";

export const rarity = "rare";
