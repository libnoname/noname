import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tadun: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["reluanzhan"],
		names: "null|null",
	},
};

export const skill = {
	//新塌顿
	reluanzhan: {
		audio: "luanzhan",
		trigger: {
			player: "damageEnd",
			source: "damageSource",
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			player.addMark("reluanzhan", 1, false);
		},
		intro: { content: "mark" },
		ai: {
			notemp: true,
		},
		group: ["reluanzhan_add", "reluanzhan_remove"],
	},
	reluanzhan_add: {
		trigger: { player: "useCard2" },
		direct: true,
		sourceSkill: "reluanzhan",
		filter(event, player) {
			if ((event.card.name != "sha" && (get.color(event.card) != "black" || get.type(event.card) != "trick")) || !player.countMark("reluanzhan")) {
				return false;
			}
			var info = get.info(event.card);
			if (info.allowMultiple == false) {
				return false;
			}
			if (event.targets && !info.multitarget) {
				if (
					game.hasPlayer(function (current) {
						return !event.targets.includes(current) && lib.filter.targetEnabled2(event.card, player, current) && lib.filter.targetInRange(event.card, player, current);
					})
				) {
					return true;
				}
			}
			return false;
		},
		async content(event, trigger, player) {
			const num = player.countMark("reluanzhan");
			const prompt2 = "为" + get.translation(trigger.card) + "增加至多" + get.cnNumber(num) + "个目标";
			const result = await player
				.chooseTarget(
					get.prompt("reluanzhan"),
					function (card, player, target) {
						if (_status.event.targets.includes(target)) {
							return false;
						}
						var player = _status.event.player;
						return lib.filter.targetEnabled2(_status.event.card, player, target) && lib.filter.targetInRange(_status.event.card, player, target);
					},
					[1, num]
				)
				.set("prompt2", prompt2)
				.set("ai", function (target) {
					var trigger = _status.event.getTrigger();
					var player = _status.event.player;
					return get.effect(target, trigger.card, player, player);
				})
				.set("card", trigger.card)
				.set("targets", trigger.targets)
				.forResult();
			if (result.bool) {
				if (!event.isMine() && !event.isOnline()) {
					await game.delayx();
				}
				event.targets = result.targets;
			} else {
				event.finish();
				return;
			}
			if (event.targets) {
				player.logSkill("reluanzhan", event.targets);
				trigger.targets.addArray(event.targets);
			}
		},
	},
	reluanzhan_remove: {
		audio: "luanzhan",
		trigger: { player: "useCardToPlayered" },
		forced: true,
		locked: false,
		sourceSkill: "reluanzhan",
		filter(event, player) {
			if (!event.isFirstTarget || (event.card.name != "sha" && (get.color(event.card) != "black" || get.type(event.card) != "trick")) || !player.countMark("reluanzhan")) {
				return false;
			}
			var info = get.info(event.card);
			if (info.allowMultiple == false || info.multitarget) {
				return false;
			}
			return event.targets.length < player.countMark("reluanzhan");
		},
		async content(event, trigger, player) {
			player.removeMark("reluanzhan", Math.ceil(player.countMark("reluanzhan") / 2));
		},
	},
	luanzhan: {
		mod: {
			selectTarget(card, player, range) {
				if (!player.storage.luanzhan) {
					return;
				}
				if (range[1] == -1) {
					return;
				}
				if (card.name == "sha") {
					range[1] += player.storage.luanzhan;
				}
				if (get.color(card) == "black" && get.type(card) == "trick") {
					var info = get.info(card);
					if (info.multitarget) {
						return false;
					}
					range[1] += player.storage.luanzhan;
				}
			},
		},
		trigger: { source: "damageSource" },
		audio: 2,
		forced: true,
		mark: true,
		intro: {
			content(storage) {
				return "可以额外指定" + storage + "个目标";
			},
		},
		init(player) {
			player.storage.luanzhan = 0;
		},
		init2(player) {
			player.markSkill("luanzhan");
		},
		async content(event, trigger, player) {
			if (typeof player.storage.luanzhan === "number") {
				player.storage.luanzhan += trigger.num;
			} else {
				player.storage.luanzhan = trigger.num;
			}
			if (player.hasSkill("luanzhan")) {
				player.markSkill("luanzhan");
			}
		},
		group: "luanzhan_cancel",
		subSkill: {
			cancel: {
				audio: "luanzhan",
				trigger: { player: "useCard" },
				forced: true,
				filter(event, player) {
					if (!player.storage.luanzhan) {
						return false;
					}
					var check = false;
					var card = event.card;
					if (card.name == "sha") {
						check = true;
					} else if (get.color(card) == "black" && get.type(card) == "trick") {
						var info = get.info(card);
						if (!info.multitarget) {
							check = true;
							if (info.selectTarget == -1) {
								check = false;
							} else if (Array.isArray(info.selectTarget) && info.selectTarget[1] == -1) {
								check = false;
							}
						}
					}
					if (check && event.targets && event.targets.length < player.storage.luanzhan) {
						return true;
					}
					return false;
				},
				async content(event, trigger, player) {
					player.storage.luanzhan = 0;
					player.markSkill("luanzhan");
				},
			},
		},
	},
	xinzhengnan: {
		audio: "zhengnan",
		trigger: { global: "dying" },
		frequent: true,
		filter(event, player) {
			return !player.storage.xinzhengnan || !player.storage.xinzhengnan.includes(event.player);
		},
		async content(event, trigger, player) {
			if (!player.storage.xinzhengnan) {
				player.storage.xinzhengnan = [];
			}
			player.storage.xinzhengnan.add(trigger.player);
			player.storage.xinzhengnan.sortBySeat();
			player.markSkill("xinzhengnan");
			const recoverNext = player.recover();
			const list = [];
			if (!player.hasSkill("new_rewusheng")) {
				list.push("new_rewusheng");
			}
			if (!player.hasSkill("xindangxian")) {
				list.push("xindangxian");
			}
			if (!player.hasSkill("rezhiman")) {
				list.push("rezhiman");
			}
			if (list.length) {
				const drawNext = player.draw();
				event.list = list;
				await recoverNext;
				await drawNext;
			} else {
				const draw3Next = player.draw(3);
				event.finish();
				await recoverNext;
				await draw3Next;
				return;
			}
			let result;
			if (event.list.length == 1) {
				result = { control: event.list[0] };
			} else {
				result = await player
					.chooseControl(event.list)
					.set("prompt", "征南：选择获得下列技能中的一个")
					.set("ai", function () {
						if (event.list.includes("xindangxian")) {
							return "xindangxian";
						}
						return 0;
					})
					.forResult();
			}
			if (result.control == "xindangxian") {
				player.storage.xinfuli = true;
			}
			player.addSkills(result.control);
		},
		ai: { threaten: 2.5 },
		intro: {
			content: "已因$发动过技能",
		},
		derivation: ["new_rewusheng", "xindangxian", "rezhiman"],
	},
};

export const translate = {
	tadun: "蹋顿",
	luanzhan: "乱战",
	luanzhan_info: "你使用【杀】或黑色普通锦囊牌可以额外选择X名角色为目标；当你使用【杀】或黑色普通锦囊牌指定目标后，若此牌的目标角色数小于X，则X减至0（X为你于本局游戏内造成过伤害的次数）。",
	xinzhengnan: "征南",
	xinzhengnan_info: `当一名角色进入濒死状态时，若你未因其发动过${get.poptip("xinzhengnan")}，则你回复1点体力并摸一张牌并获得下列技能中的任意一个：${get.poptip("new_rewusheng")}、${get.poptip("xindangxian")}和${get.poptip("rezhiman")}（若技能全部拥有则改为摸三张牌。你以此法获得的${get.poptip("xindangxian")}结算时视为已发动过${get.poptip("xinfuli")}）。`,
	reluanzhan: "乱战",
	reluanzhan_add: "乱战",
	reluanzhan_remove: "乱战",
	reluanzhan_info: "当你受到或造成伤害后，你获得一个“乱”。当你使用【杀】或黑色普通锦囊牌选择目标后，你可以令至多X名角色也成为此牌的目标。当你使用这些牌指定第一个目标后，若此牌目标数小于X，则你移去X/2（向上取整）个“乱”（X为“乱”数）。",
	"#luanzhan1": "受袁氏大恩，当效死力。",
	"#luanzhan2": "现，正是我乌桓崛起之机。",
	"#tadun:die": "呃……不该趟曹袁之争的浑水……",
};

export const characterTitle = {
	tadun: "北狄王",
};

export const characterIntro = {
	tadun: "东汉末年辽西乌桓（亦称乌丸）的首领，乌桓大人丘力居的从子，总摄三王部。曾出兵协助袁绍，击破公孙瓒。此后受袁绍假传朝廷诏命，与三王难楼、苏仆延、乌延等人同受单于称号及印绶。后难楼、苏仆延率其部众奉立楼班为单于，蹋顿于是退位为王。袁绍死后，收到被曹操击败的袁尚的求助，纠集逃亡至乌桓的幽州、冀州官吏百姓，企图夺回河北。东汉建安十二年，曹操亲征乌桓。八月，乌桓、袁氏部队于柳城白狼山为曹军所败，蹋顿在此战中被曹操的先锋张辽所斩杀。",
};

export const rank = "d";

export const rarity = "junk";
