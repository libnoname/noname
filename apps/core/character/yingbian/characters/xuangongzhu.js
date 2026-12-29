import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xuangongzhu: {
		sex: "female",
		group: "jin",
		hp: 3,
		skills: ["gaoling", "qimei", "ybzhuiji"],
		hasHiddenSkill: true,
		names: "司马|null",
	},
};

export const skill = {
	gaoling: {
		audio: 2,
		trigger: { player: "showCharacterAfter" },
		hiddenSkill: true,
		filter(event, player) {
			return event.toShow?.some(i => get.character(i).skills?.includes("gaoling")) && player !== _status.currentPhase && game.hasPlayer(current => current.isDamaged());
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
					return target.isDamaged();
				})
				.set("ai", target => {
					const player = get.player();
					return get.recoverEffect(target, player, player);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			await event.targets[0].recover();
		},
	},
	qimei: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return game.hasPlayer(current => current != player);
		},
		preHidden: true,
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt(event.skill), "选择一名其他角色并获得“齐眉”效果", lib.filter.notMe)
				.set("ai", target => {
					const player = get.player();
					return get.attitude(player, target) / (Math.abs(player.countCards("h") + 2 - target.countCards("h")) + 1);
				})
				.setHiddenSkill(event.skill)
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			player.storage.qimei_draw = target;
			player.addTempSkill("qimei_draw", { player: "phaseBegin" });
			await game.delayx();
		},
		subSkill: {
			draw: {
				audio: "qimei",
				charlotte: true,
				forced: true,
				popup: false,
				trigger: { global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "loseAfter", "addToExpansionAfter"] },
				usable: 1,
				filter(event, player) {
					const target = player.storage.qimei_draw;
					if (!target || !target.isIn()) {
						return false;
					}
					if (player.countCards("h") != target.countCards("h")) {
						return false;
					}
					const hasChange = function (event, player) {
						let gain = 0,
							lose = 0;
						if (event.getg) {
							gain = event.getg(player).length;
						}
						if (event.getl) {
							lose = event.getl(player).hs.length;
						}
						return gain != lose;
					};
					return hasChange(event, player) || hasChange(event, target);
				},
				logTarget(event, player) {
					return player.storage.qimei_draw;
				},
				async content(event, trigger, player) {
					if (trigger.delay === false) {
						await game.delayx();
					}
					const target = event.targets[0];
					const drawer = [];
					const hasChange = function (event, player) {
						let gain = 0,
							lose = 0;
						if (event.getg) {
							gain = event.getg(player).length;
						}
						if (event.getl) {
							lose = event.getl(player).hs.length;
						}
						return gain != lose;
					};
					if (hasChange(trigger, player)) {
						drawer.push(target);
					}
					if (hasChange(trigger, target)) {
						drawer.push(player);
					}
					if (drawer.length == 1) {
						await drawer[0].draw();
					} else {
						await game.asyncDraw(drawer.sortBySeat());
						await game.delayex();
					}
				},
				group: "qimei_hp",
				onremove: true,
				mark: "character",
				intro: { content: "已和$组成齐眉组合" },
			},
			hp: {
				audio: "qimei",
				trigger: { global: "changeHpAfter" },
				charlotte: true,
				forced: true,
				logTarget(event, player) {
					return player.storage.qimei_draw;
				},
				usable: 1,
				filter(event, player) {
					if (event.changedHp == 0) {
						return false;
					}
					const target = player.storage.qimei_draw;
					if (!target || !target.isIn()) {
						return false;
					}
					if (player != event.player && target != event.player) {
						return false;
					}
					return player.hp == target.hp;
				},
				async content(event, trigger, player) {
					const current = player == trigger.player ? player.storage.qimei_draw : player;
					const next = current.draw();
					await game.delayx();
					await next;
				},
			},
		},
	},
	ybzhuiji: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		direct: true,
		preHidden: true,
		async content(event, trigger, player) {
			const list = ["摸两张牌，并于出牌阶段结束时失去1点体力"];
			if (player.isDamaged()) {
				list.push("回复1点体力，并于出牌阶段结束时弃置两张牌");
			}
			const result = await player
				.chooseControl({ controls: ["cancel2"] })
				.set("choiceList", list)
				.set("prompt", get.prompt("ybzhuiji"))
				.set("ai", () => {
					const currentPlayer = _status.event.player;
					if (currentPlayer.isDamaged() && currentPlayer.countCards("h", "tao") < currentPlayer.getDamagedHp()) {
						return 1;
					}
					return "cancel2";
				})
				.setHiddenSkill("ybzhuiji")
				.forResult();
			if (result.control === "cancel2") {
				return;
			}
			player.logSkill("ybzhuiji");
			if (result.index === 0) {
				await player.draw(2);
			} else {
				await player.recover();
			}
			player.addTempSkill(`ybzhuiji_${result.index}`, "phaseUseAfter");
		},
		subSkill: {
			0: {
				audio: "ybzhuiji",
				trigger: { player: "phaseUseEnd" },
				forced: true,
				charlotte: true,
				async content(event, trigger, player) {
					await player.loseHp();
				},
			},
			1: {
				audio: "ybzhuiji",
				trigger: { player: "phaseUseEnd" },
				forced: true,
				charlotte: true,
				async content(event, trigger, player) {
					await player.chooseToDiscard({
						selectCard: 2,
						position: "he",
						forced: true,
					});
				},
			},
		},
	},
};

export const translate = {
	xuangongzhu: "晋宣公主",
	xuangongzhu_prefix: "晋",
	gaoling: "高陵",
	gaoling_info: "隐匿技，当你于回合外明置此武将牌时，你可以令一名角色回复1点体力。",
	qimei: "齐眉",
	qimei_info: "准备阶段，你可以选择一名其他角色。你获得如下效果直到下回合开始：①每回合限一次，当你或其获得牌/失去手牌后，若你与其手牌数相等，则另一名角色摸一张牌。②每回合限一次，当你或其的体力值变化后，若你与其体力值相等，则另一名角色摸一张牌。",
	ybzhuiji: "追姬",
	ybzhuiji_info: "出牌阶段开始时，你可选择一项：①摸两张牌，并于出牌阶段结束时失去1点体力；②回复1点体力，并于出牌阶段结束时弃置两张牌。",
	"#gaoling1": "天家贵胄，福泽四海。",
	"#gaoling2": "宣王之女，恩惠八方。",
	"#qimei1": "辅车相依，比翼双飞。",
	"#qimei2": "情投意合，相濡以沫。",
	"#ybzhuiji1": "不过是些微代价罢了。",
	"#ybzhuiji2": "哼，以为这就能难倒我吗？",
	"#xuangongzhu:die": "元凯，我去也……",
};

export const characterTitle = {
	xuangongzhu: "高陵公主",
};

export const characterIntro = {
	xuangongzhu: "高陵宣公主（？—？）司马氏，晋宣帝司马懿第二女。司马氏下嫁杜预。其侄司马炎登基时，司马氏已经去世。泰始年间（265年—274年）追赠高陵公主。",
};

export const rank = "b";

export const rarity = "rare";
