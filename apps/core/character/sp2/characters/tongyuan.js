import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tongyuan: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["chaofeng", "chuanshu"],
	},
};

export const skill = {
	//童渊
	chaofeng: {
		audio: 2,
		trigger: { source: "damageBegin1" },
		filter(event, player) {
			return player.countCards("h") > 0 && player.isPhaseUsing() && !player.hasSkill("chaofeng_used");
		},
		popup: false,
		async cost(event, trigger, player) {
			let str = "弃置一张手牌并摸一张牌",
				color,
				type;
			if (trigger.card) {
				type = get.type2(trigger.card, false);
				color = get.color(trigger.card, false);
				if (color != "none") {
					str += "；若弃置" + get.translation(color) + "牌则改为摸两张牌";
				}
				if (type) {
					str += "；若弃置类型为" + get.translation(type) + "的牌则伤害+1";
				}
			}
			const next = player.chooseToDiscard("h", get.prompt(event.skill, trigger.player), str);
			next.set("ai", card => {
				const { player, att, color, type } = get.event();
				let val = 4.2 - get.value(card);
				if (get.color(card) == color) {
					val += 3;
				}
				if (get.type2(card) == type) {
					if (att < 0) {
						val += 4;
					} else if (att === 0) {
						val += 2;
					} else {
						val = 0;
					}
				}
				return val;
			});
			next.set("att", get.attitude(player, trigger.player));
			next.logSkill = ["chaofeng", trigger.player];
			if (color != "none") {
				next.set("color", color);
			}
			if (type) {
				next.set("type", type);
			}
			event.result = await next.forResult();
			event.result.cost_data = [color, type];
		},
		async content(event, trigger, player) {
			player.addTempSkill(event.name + "_used", "phaseUseEnd");
			const {
				cards: [card],
				cost_data: [color, type],
			} = event;
			await player.draw(color && get.color(card, card.original == "h" ? player : false) == color ? 2 : 1);
			if (type && get.type2(card, card.original == "h" ? player : false) == type) {
				trigger.num++;
			}
		},
		subSkill: { used: { charlotte: true } },
	},
	chuanshu: {
		audio: 2,
		trigger: { player: ["phaseZhunbeiBegin", "die"] },
		limited: true,
		forceDie: true,
		filter(event, player) {
			return player.isDamaged() && (event.name == "die" || player.isIn()) && game.hasPlayer(current => current != player);
		},
		skillAnimation: true,
		animationColor: "gray",
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(lib.filter.notMe, get.prompt2(event.skill))
				.set("ai", target => {
					return get.attitude(get.player(), target);
				})
				.set("forceDie", true)
				.forResult();
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const {
				targets: [target],
			} = event;
			await target.addSkills("chaofeng");
			if (player.isIn()) {
				await player.addSkills(get.info(event.name).derivation?.slice(1));
			}
		},
		derivation: ["chaofeng", "ollongdan", "drlt_congjian", "chuanyun"],
		ai: {
			maixie_hp: true,
			effect: {
				target(card, player, target) {
					if (get.tag(card, "damage")) {
						if (target.isHealthy() && target.maxHp > 1 && game.hasPlayer(current => current != target && get.attitude(current, target) > 0)) {
							return [1, 1.6];
						}
					} else if (get.tag(card, "recover") && target.getDamagedHp() == 1) {
						return [0, 0];
					}
				},
			},
		},
	},
	longdan_tongyuan: { audio: true },
	ocongjian_tongyuan: { audio: true },
	chuanyun: {
		audio: true,
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			return event.card.name === "sha" && event.target.hasCards("e");
		},
		logTarget: "target",
		async content(event, trigger, player) {
			const target = trigger.target;
			const card = target.getCards("e").randomGet();
			if (card) {
				await target.discard({ cards: [card] });
			}
		},
	},
};

export const translate = {
	tongyuan: "童渊",
	chaofeng: "朝凤",
	chaofeng_info: "出牌阶段限一次。当你造成伤害时，你可以弃置一张手牌，然后摸一张牌。若此伤害的渠道为牌且你弃置的牌：与此牌颜色相同，则你改为摸两张牌；与此牌类型相同，则此伤害+1。",
	chuanshu: "传术",
	chuanshu_info: `限定技，准备阶段，若你已受伤；或当你死亡时，你可令一名其他角色获得${get.poptip("chaofeng")}。然后你获得${get.poptip("ollongdan")}、${get.poptip("drlt_congjian")}和${get.poptip("chuanyun")}。`,
	chuanyun: "穿云",
	chuanyun_info: "当你使用【杀】指定目标后，你可令目标角色随机弃置其装备区内的一张牌。",
	"#chaofeng1": "鸾凤归巢，百鸟齐鸣。",
	"#chaofeng2": "鸾凤之响，所闻皆朝。",
	"#chuanshu1": "此术不传子，独传于贤。",
	"#chuanshu2": "定倾之术，贤者可习之。",
	"#tongyuan:die": "一门三杰，无憾矣！",
	"#longdan_tongyuan": "能进能退，方显名将本色。",
	"#ocongjian_tongyuan": "察言纳谏，安身立命之道也。",
	"#chuanyun": "吾枪所至，人马俱亡！",
};

export const characterTitle = {
	tongyuan: "蓬莱枪神散人",
};

export const characterIntro = {
	tongyuan: "童渊，字雄付，武术名家，与并州李彦是结拜兄弟，两人均师承义父玉真子，两人分别娶了河北颜家的两位大小姐颜云、颜雨。童飞之父，有张任、张绣为入室弟子，晚年收赵云为关门弟子，传其毕生所学。其成名技为“百鸟朝凤枪”。童渊是南方苏州评话三国中的原创人物，在历史中以及《三国演义》中并不存在。",
};

export const rank = "b";

export const rarity = "rare";
