import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wuxian: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["fumian", "daiyan"],
		clans: ["陈留吴氏"],
	},
};

export const skill = {
	daiyan: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		init() {
			lib.onwash.push(() => void Reflect.deleteProperty(_status, "daiyan_notao"));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2("daiyan"),
					filterTarget: lib.filter.notMe,
					ai(target) {
						const player = _status.event.player;
						const att = get.attitude(player, target);
						if (att > 0) {
							if (Reflect.has(_status, "daiyan_notao")) {
								return 0;
							}
							if (target === player.storage.daiyan) {
								return 0;
							}
							return (2 * att) / Math.sqrt(1 + target.hp);
						}
						if (Reflect.has(_status, "daiyan_notao")) {
							if (target === player.storage.daiyan) {
								return -3 * att;
							}
							return -att;
						}
						return 0;
					},
				})
				.forResult();

			if (!event.result.bool) {
				delete player.storage.daiyan;
			}
		},
		logTarget: "targets",
		async content(event, trigger, player) {
			const target = event.targets[0];
			const tao = get.cardPile2(card => get.suit(card) === "heart" && get.type(card) === "basic");
			if (tao) {
				await target.gain({
					cards: [tao],
					animate: "gain2",
				});
			} else {
				Reflect.set(_status, "daiyan_notao", true);
			}
			if (target === player.storage.daiyan) {
				await target.loseHp();
			}
			player.storage.daiyan = target;
		},
		ai: {
			threaten: 1.5,
			expose: 0.2,
		},
	},
	fumian: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		async cost(event, trigger, player) {
			const choices = ["摸牌阶段多摸一张牌", "使用红色牌可以多选择一个目标（限一次）"];
			let ai = (event, player) => {
				if (player.hp == 1 || player.countCards("h") < player.hp) {
					return 0;
				}
				return 1;
			};
			switch (player.storage.fumian_choice) {
				case "red":
					choices[0] = "摸牌阶段多摸两张牌";
					ai = () => 0;
					break;
				case "draw":
					choices[1] = "使用红色牌可以多选择两个目标（限一次）";
					ai = (event, player) => {
						if (player.hp == 1 || player.countCards("h") <= 1) {
							return 0;
						}
						return 1;
					};
					break;
			}

			const result = await player
				.chooseControlList({
					prompt: get.prompt("fumian"),
					list: choices,
					ai,
				})
				.forResult();

			event.result = {
				bool: result.control !== "cancel2",
				cost_data: {
					index: result.index,
					choice: result.index === 0 ? "draw" : "red",
				},
			};
		},
		async content(event, trigger, player) {
			const { index, choice } = event.cost_data;

			let draw = 1;
			let red = 2;
			if (player.storage.fumian_choice !== choice) {
				const last = player.storage.fumian_choice;
				delete player.storage.fumian_choice;
				switch (last) {
					case "draw":
						red = 2;
						break;
					case "red":
						draw = 2;
						break;
					default:
						player.storage.fumian_choice = choice;
						break;
				}
			}

			if (index === 0) {
				player.storage.fumian_draw = draw;
				player.addTempSkill("fumian_draw");
			} else {
				player.storage.fumian_red = red;
				player.addTempSkill("fumian_red");
			}
		},
		ai: {
			threaten: 1.3,
		},
		subSkill: {
			draw: {
				trigger: { player: "phaseDrawBegin2" },
				forced: true,
				popup: false,
				onremove: true,
				filter(event, player) {
					return !event.numFixed && typeof player.storage.fumian_draw == "number";
				},
				async content(event, trigger, player) {
					trigger.num += player.storage.fumian_draw;
				},
			},
			red2: {},
			red: {
				trigger: { player: "useCard2" },
				mark: true,
				onremove: true,
				intro: {
					content: "你使用红色牌可以多选择#个目标（限一次）",
				},
				filter(event, player) {
					if (get.color(event.card) != "red") {
						return false;
					}
					if (player.hasSkill("fumian_red2")) {
						return false;
					}
					var info = get.info(event.card);
					if (info.allowMultiple == false) {
						return false;
					}
					if (event.targets && !info.multitarget) {
						if (
							game.hasPlayer(function (current) {
								return lib.filter.targetEnabled2(event.card, player, current) && !event.targets.includes(current);
							})
						) {
							return true;
						}
					}
					return false;
				},
				async cost(event, trigger, player) {
					const prompt2 = `额外指定${player.storage.fumian_red === 2 ? "至多两" : "一"}名${get.translation(trigger.card)}的目标`;
					event.result = await player
						.chooseTarget({
							prompt: get.prompt("fumian"),
							prompt2,
							filterTarget(card, player, target) {
								const event = get.event();
								if (event.targets.includes(target)) {
									return false;
								}
								return lib.filter.targetEnabled2(event.card, player, target);
							},
							selectTarget: [1, player.storage.fumian_red],
							ai(target) {
								const event = get.event();
								const trigger = event.getTrigger();
								const player = event.player;
								return get.effect(target, trigger.card, player, player);
							},
						})
						.set("targets", trigger.targets)
						.set("card", trigger.card)
						.forResult();
				},
				logTarget: "targets",
				async content(event, trigger, player) {
					if (!event.isMine()) {
						await game.delayx();
					}
					const targets = event.targets;
					if (targets) {
						trigger.targets.addArray(targets);
						player.addTempSkill("fumian_red2");
					}
				},
			},
		},
	},
};

export const translate = {
	wuxian: "吴苋",
	fumian: "福绵",
	fumian_info: "准备阶段，你可以选择一项：1.摸牌阶段多摸一张牌；2.使用红色牌可以多选择一个目标（限一次）。若与你上回合选择的选项不同，则该选项数值+1并复原此技能。",
	daiyan: "怠宴",
	daiyan_info: "结束阶段，你可以令一名其他角色从牌堆中获得一张红桃基本牌，然后若其于上回合成为过该技能目标，则其失去1点体力。",
	"#fumian1": "人言吾吉人天相，福寿绵绵。",
	"#fumian2": "永理二子，当保大汉血脉长存。",
	"#daiyan1": "汝可于宫中多留几日无妨。",
	"#daiyan2": "胡氏受屈，吾亦心不安。",
	"#wuxian:die": "所幸伴君半生，善始终得善终……",
};

export const characterTitle = {
	wuxian: "穆皇后",
};

export const characterIntro = {
	wuxian: "穆皇后吴氏（？—245年），陈留（今河南开封）人，车骑将军吴懿之妹，三国时期蜀汉昭烈帝刘备的皇后。<br>吴氏早年丧父，其父生前与刘焉交情深厚，所以全家跟随刘焉来到蜀地。后刘焉听相面者说吴氏有大贵之相，于是为儿子刘瑁迎娶吴氏。刘瑁死后，吴氏成为寡妇。<br>建安十九年（214年），刘备平定益州，纳吴氏为夫人。建安二十四年（219年），刘备自称汉中王，立吴氏为汉中王后。章武元年（221年），刘备称帝，建立蜀汉，立吴氏为皇后。章武三年（223年），刘备去世，太子刘禅即位，尊嫡母吴氏为皇太后。延熙八年（245年），吴氏去世，谥号穆皇后，葬入刘备的惠陵。",
};

export const rank = "bp";

export const rarity = "rare";
