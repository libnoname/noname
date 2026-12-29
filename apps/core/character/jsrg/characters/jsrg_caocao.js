import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_caocao: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["jsrgzhenglve", "jsrghuilie"],
	},
};

export const skill = {
	//404曹操
	jsrgzhenglve: {
		audio: 4,
		trigger: { global: "phaseEnd" },
		isFirst(player) {
			let bool = function (target) {
				if (game.hasPlayer(current => current.getSeatNum() > 0)) {
					return target.getSeatNum() == 1;
				}
				return target == _status.roundStart;
			};
			return game
				.filterPlayer(target => {
					switch (get.mode()) {
						case "identity":
							return target.isZhu;
						case "guozhan":
							return get.is.jun(target);
						case "versus": {
							if (["three", "four", "guandu"].includes(_status.mode)) {
								return target.identity == "zhu";
							}
							return bool(target);
						}
						case "doudizhu":
						case "boss":
							return target.identity == "zhu";
						default:
							return bool(target);
					}
				})
				.includes(player);
		},
		filter(event, player) {
			return get.info("jsrgzhenglve").isFirst(event.player);
		},
		locked: false,
		group: "jsrgzhenglve_damage",
		prompt2(event, player) {
			const num = Math.min(
				event.player.hasHistory("sourceDamage") ? 1 : 2,
				game.countPlayer(current => !current.hasMark("jsrgzhenglve_mark"))
			);
			let str = `你可以摸一张牌`;
			if (num) {
				str += `并令${get.cnNumber(num)}名角色获得“猎”标记`;
			}
			return str;
		},
		drawNum: 1,
		logAudio: () => 2,
		async content(event, trigger, player) {
			await player.draw(lib.skill[event.name].drawNum);
			const damaged = trigger.player.hasHistory("sourceDamage");
			const num = damaged ? 1 : 2;
			const targets = game.filterPlayer(current => !current.hasMark("jsrgzhenglve_mark"));
			if (!targets.length) {
				return;
			}
			const result =
				targets.length <= num
					? { bool: true, targets: targets }
					: await player
							.chooseTarget("令" + (num > 1 ? "至多" : "") + get.cnNumber(num) + "名角色获得“猎”标记", true, [1, num], (card, player, target) => {
								return !target.hasMark("jsrgzhenglve_mark");
							})
							.set("ai", target => {
								const att = get.attitude(get.player(), target);
								return 100 - att;
							})
							.forResult();
			if (result.bool) {
				const { targets } = result;
				player.line(targets);
				targets.forEach(target => target.addMark("jsrgzhenglve_mark", 1));
			}
		},
		mod: {
			cardUsableTarget(card, player, target) {
				if (target.hasMark("jsrgzhenglve_mark")) {
					return true;
				}
			},
			targetInRange(card, player, target) {
				if (target.hasMark("jsrgzhenglve_mark")) {
					return true;
				}
			},
		},
		subSkill: {
			damage: {
				audio: ["jsrgzhenglve3.mp3", "jsrgzhenglve4.mp3"],
				trigger: { source: "damageSource" },
				usable: 1,
				filter(event, player) {
					return event.player.hasMark("jsrgzhenglve_mark");
				},
				prompt2(event, player) {
					let cards = event.cards || [];
					return "摸一张牌" + (cards.filterInD().length ? "并获得" + get.translation(event.cards.filterInD()) : "");
				},
				async content(event, trigger, player) {
					await player.draw();
					if (trigger.cards?.someInD()) {
						await player.gain(trigger.cards.filterInD(), "gain2");
					}
				},
			},
			mark: {
				marktext: "猎",
				intro: {
					name: "猎(政略)",
					name2: "猎",
					markcount: () => 0,
					content: "已拥有“猎”标记",
				},
			},
		},
	},
	jsrghuilie: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		juexingji: true,
		forced: true,
		skillAnimation: true,
		animationColor: "thunder",
		derivation: ["jsrgpingrong", "feiying"],
		filter(event, player) {
			return game.countPlayer(current => current.hasMark("jsrgzhenglve_mark")) > 2;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.loseMaxHp();
			await player.addSkills(["jsrgpingrong", "feiying"]);
		},
		ai: {
			combo: ["jsrgzhenglve", "twzhenglve"],
		},
	},
	jsrgpingrong: {
		audio: 3,
		trigger: { global: "phaseEnd" },
		filter(event, player) {
			return !player.hasSkill("jsrgpingrong_used") && game.hasPlayer(current => current.hasMark("jsrgzhenglve_mark"));
		},
		logAudio: () => 2,
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt(event.skill), "移去一名角色的“猎”，然后你执行一个额外回合。若你在此额外回合内未造成伤害，则你失去1点体力。", (card, player, target) => {
					return target.hasMark("jsrgzhenglve_mark");
				})
				.set("ai", target => {
					return get.attitude(_status.event.player, target);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			player.addTempSkill("jsrgpingrong_used", "roundStart");
			target.removeMark("jsrgzhenglve_mark", target.countMark("jsrgzhenglve_mark"));
			player.insertPhase();
			player.addSkill("jsrgpingrong_check");
		},
		subSkill: {
			used: { charlotte: true },
			check: {
				charlotte: true,
				audio: "jsrgpingrong3.mp3",
				trigger: { player: "phaseAfter" },
				filter(event, player) {
					return event.skill == "jsrgpingrong" && !player.getHistory("sourceDamage").length;
				},
				forced: true,
				async content(event, trigger, player) {
					await player.loseHp();
				},
			},
		},
		ai: {
			combo: "jsrgzhenglve",
		},
	},
};

export const translate = {
	jsrg_caocao: "梦曹操",
	jsrg_caocao_prefix: "梦",
	jsrgzhenglve: "政略",
	jsrgzhenglve_info: "①一号位的回合结束时，你可以摸一张牌，然后令一名没有“猎”标记的角色获得“猎”（若一号位本回合没有造成过伤害则改为至多两名）。②你对有“猎”的角色使用牌无距离和次数限制。③每回合限一次。当你对有“猎”的角色造成伤害后，你可以摸一张牌并获得造成此伤害的牌。",
	jsrgzhenglve_info_identity: "①主公的回合结束时，你可以摸一张牌，然后令一名没有“猎”标记的角色获得“猎”（若主公本回合没有造成过伤害则改为至多两名）。②你对有“猎”的角色使用牌无距离和次数限制。③每回合限一次。当你对有“猎”的角色造成伤害后，你可以摸一张牌并获得造成此伤害的牌。",
	jsrghuilie: "会猎",
	jsrghuilie_info: `觉醒技，准备阶段，若有“猎”的角色数大于2，你减1点体力上限，然后获得${get.poptip("jsrgpingrong")}和${get.poptip("feiying")}。`,
	jsrgpingrong: "平戎",
	jsrgpingrong_info: "每轮限一次。一名角色的回合结束时，你可以移去一名角色的“猎”，然后你于此回合后执行一个额外回合。该回合结束后，若你于此回合未造成过伤害，你失去1点体力。",
	"#jsrgzhenglve1": "臣奉陛下之命，以伐乱臣。",
	"#jsrgzhenglve2": "陛下且安坐宫中，待臣之捷报。",
	"#jsrgzhenglve3": "齐桓之功，唯霸可彰王道。",
	"#jsrgzhenglve4": "晋公亦霸，然亦躬奉周王。",
	"#jsrghuilie1": "奉辞伐罪，旌麾南指，欲请将军会猎于吴。",
	"#jsrghuilie2": "宝雕弓，金鈚箭，臣乞为陛下猎天下之不臣。",
	"#jsrgpingrong1": "兵贵神速，勿失此讨贼良机。",
	"#jsrgpingrong2": "以战平戎，以武止戈。",
	"#jsrgpingrong3": "治世匡以仁德，乱世当用重典。",
	"#jsrg_caocao:die": "本欲征西讨贼，为国效命，奈何天命……唉……",
};

export const characterTitle = {
	jsrg_caocao: "汉征西将军",
};

export const characterIntro = {
	jsrg_caocao: "初平元年二月，董卓徙天子都长安，焚洛阳宫室，众诸侯畏卓兵强，莫敢进。操怒斥众人:“为人臣而临此境，当举义兵以诛暴乱，大众已合，诸君何疑？此一战而天下定矣！”遂引兵汴水，遇卓将徐荣，大破之。操迎天子，攻吕布，伐袁术，安汉室，拜为征西将军。是时，袁绍兼四州之地，将攻许都。操欲扫清寰宇，兴复汉室，遂屯兵官渡。既克绍，操曰：“若天命在吾，吾为周文王矣。”",
};

export const characterFilter = {
	jsrg_caocao(mode) {
		return mode != "chess" && mode != "tafang";
	},
};

export const rank = "c";

export const rarity = "rare";
