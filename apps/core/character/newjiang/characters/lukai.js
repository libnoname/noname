import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	lukai: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["lkbushi", "lkzhongzhuang"],
		clans: ["吴郡陆氏"],
	},
};

export const skill = {
	//陆凯
	lkbushi: {
		audio: 2,
		getBushi(player) {
			if (!player.storage.lkbushi) {
				return ["spade", "heart", "club", "diamond"];
			}
			return player.storage.lkbushi;
		},
		init(player, skill) {
			player.addTip(
				skill,
				`${get.translation(skill)}${lib.skill.lkbushi
					.getBushi(player)
					.map(i => get.translation(i))
					.join("")}`
			);
		},
		onremove(player, skill) {
			delete player.storage[skill];
			player.removeTip(skill);
		},
		trigger: { player: "phaseZhunbeiBegin" },
		direct: true,
		locked: false,
		async content(event, trigger, player) {
			const list = lib.skill.lkbushi.getBushi(player).map(i => ["", "", `lukai_${i}`]);
			const result = await player
				.chooseToMove({
					prompt: "卜筮：是否调整〖卜筮〗的花色顺序？",
					list: [
						[
							"无次数限制/使用打出摸牌<br>可弃牌无效/结束阶段获得",
							[list, "vcard"],
							list => {
								const list2 = list.map(i => get.translation(i[2].slice(6)));
								return `你使用${list2[0]}牌时无次数限制；使用或打出${list2[1]}时，摸一张牌；<br>成为${list2[2]}牌目标后可弃一张牌无效；结束阶段从牌堆获得一张${list2[3]}牌`;
							},
						],
					],
					processAI() {
						const player = _status.event.player;
						const list = lib.skill.lkbushi.getBushi(player);
						const list2 = [];
						let hs = player.getCards("hs", card => player.hasValueTarget(card));
						list.sort((a, b) => hs.filter(i => get.suit(i) === b).length - hs.filter(i => get.suit(i) === a).length);
						list2.push(list.shift());
						hs = player.getCards("hs", "sha");
						list.sort((a, b) => hs.filter(i => get.suit(i) === b).length - hs.filter(i => get.suit(i) === a).length);
						list2.unshift(list.shift());
						list.randomSort();
						list2.addArray(list);
						return [list2.map(i => ["", "", `lukai_${i}`])];
					},
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			const oldList = lib.skill.lkbushi.getBushi(player);
			const list2 = result.moved[0].map(i => i[2].slice(6));
			if (oldList.every((suit, index) => suit === list2[index])) {
				return;
			}
			player.logSkill("lkbushi");
			player.storage.lkbushi = list2;
			player.addTip(
				"lkbushi",
				`${get.translation("lkbushi")}${lib.skill.lkbushi
					.getBushi(player)
					.map(i => get.translation(i))
					.join("")}`
			);
			const str = `#g${list2.map(i => get.translation(i)).join("/")}`;
			game.log(player, "将", "#g【卜筮】", "的花色序列改为", str);
			await game.delayx();
		},
		mark: true,
		marktext: "筮",
		intro: {
			content(storage, player) {
				const list = lib.skill.lkbushi.getBushi(player).map(i => get.translation(i));
				return `①你使用${list[0]}牌无次数限制。②当你使用或打出${list[1]}牌后，你摸一张牌。③当你成为${list[2]}牌的目标后，你可以弃置一张牌，令此牌对你无效。④结束阶段开始时，你从牌堆获得一张${list[3]}牌。⑤准备阶段开始时，你可调整此技能中四种花色的对应顺序。`;
			},
		},
		group: ["lkbushi_unlimit", "lkbushi_draw", "lkbushi_defend", "lkbushi_gain"],
		subSkill: {
			unlimit: {
				mod: {
					cardUsable(card, player) {
						const list = lib.skill.lkbushi.getBushi(player);
						const suit = get.suit(card);
						if (suit === "unsure" || list[0] === suit) {
							return Infinity;
						}
					},
				},
				trigger: { player: "useCard1" },
				forced: true,
				popup: false,
				silent: true,
				firstDo: true,
				filter(event, player) {
					if (event.addCount === false) {
						return false;
					}
					const list = lib.skill.lkbushi.getBushi(player);
					return list[0] === get.suit(event.card);
				},
				async content(event, trigger, player) {
					trigger.addCount = false;
					const stat = player.getStat().card;
					const name = trigger.card.name;
					if (stat[name] && typeof stat[name] === "number") {
						stat[name]--;
					}
				},
			},
			draw: {
				audio: "lkbushi",
				trigger: { player: ["useCardAfter", "respondAfter"] },
				forced: true,
				locked: false,
				filter(event, player) {
					const list = lib.skill.lkbushi.getBushi(player);
					return list[1] === get.suit(event.card);
				},
				async content(event, trigger, player) {
					await player.draw();
				},
			},
			defend: {
				audio: "lkbushi",
				trigger: { target: "useCardToTargeted" },
				direct: true,
				filter(event, player) {
					const list = lib.skill.lkbushi.getBushi(player);
					return list[2] === get.suit(event.card) && !event.excluded.includes(player) && player.countCards("he") > 0;
				},
				async content(event, trigger, player) {
					const next = player
						.chooseToDiscard({
							prompt: get.prompt("lkbushi"),
							prompt2: `弃置一张牌，令${get.translation(trigger.card)}对你无效`,
							position: "he",
							ai(card) {
								if (_status.event.eff >= 0) {
									return 0;
								}
								return -_status.event.eff * 1.1 - get.value(card);
							},
						})
						.set("eff", get.effect(player, trigger.card, trigger.player, player));
					next.logSkill = ["lkbushi_defend", trigger.player];
					const result = await next.forResult();
					if (result.bool) {
						trigger.excluded.add(player);
					}
				},
			},
			gain: {
				audio: "lkbushi",
				trigger: { player: "phaseJieshuBegin" },
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					const list = lib.skill.lkbushi.getBushi(player);
					const card = get.cardPile2(card => get.suit(card, false) === list[3]);
					if (card) {
						await player.gain({
							cards: [card],
							animate: "gain2",
						});
					}
				},
			},
		},
	},
	lkzhongzhuang: {
		audio: 2,
		trigger: { source: ["damageBegin1", "damageBegin4"] },
		forced: true,
		filter(event, player, name) {
			if (!event.card || event.card.name !== "sha" || event.getParent().type !== "card") {
				return false;
			}
			const range = player.getAttackRange();
			if (name === "damageBegin1") {
				return range > 3;
			}
			return range < 3 && event.num > 1;
		},
		async content(event, trigger, player) {
			if (event.triggername === "damageBegin1") {
				trigger.num++;
			} else {
				trigger.num = 1;
			}
		},
		global: "lkzhongzhuang_ai",
		subSkill: {
			ai: {
				ai: {
					filterDamage: true,
					skillTagFilter(player, tag, arg) {
						if (!arg || !arg.card || arg.card.name !== "sha") {
							return false;
						}
						return Boolean(arg.player && arg.player.hasSkill("lkzhongzhuang") && arg.player.getAttackRange() < 3);
					},
				},
			},
		},
	},
};

export const translate = {
	lukai: "陆凯",
	lukai_spade: "♠",
	lukai_spade_bg: "♠️",
	lukai_heart: "♥",
	lukai_heart_bg: "♥️",
	lukai_club: "♣",
	lukai_club_bg: "♣",
	lukai_diamond: "♦",
	lukai_diamond_bg: "♦️️",
	lkbushi: "卜筮",
	lkbushi_info: "①你使用♠牌无次数限制。②当你使用或打出♥牌后，你摸一张牌。③当你成为♣牌的目标后，你可以弃置一张牌，令此牌对你无效。④结束阶段开始时，你从牌堆获得一张♦牌。⑤准备阶段开始时，你可调整此技能中四种花色的对应顺序。",
	lkzhongzhuang: "忠壮",
	lkzhongzhuang_info: "锁定技。①当你因执行【杀】的效果而造成伤害时，若你的攻击范围大于3，则此伤害+1。②当一名角色受到你因执行【杀】的效果而造成的伤害时，若你的攻击范围小于3，则此伤害改为1。",
	"#lkbushi1": "论演玄意，以筮辄验。",
	"#lkbushi2": "手不释书，好研经卷。",
	"#lkzhongzhuang1": "秽尘天听，卿有不测之祸！",
	"#lkzhongzhuang2": "倾乱国政，安得寿终正寝？",
	"#lukai:die": "不听忠言，国将亡矣……",
};

export const dynamicTranslate = {
	lkbushi(player) {
		var list = lib.skill.lkbushi.getBushi(player).map(i => get.translation(i));
		return "①你使用" + list[0] + "牌无次数限制。②当你使用或打出" + list[1] + "牌后，你摸一张牌。③当你成为" + list[2] + "牌的目标后，你可以弃置一张牌，令此牌对你无效。④结束阶段开始时，你从牌堆获得一张" + list[3] + "牌。⑤准备阶段开始时，你可调整此技能中四种花色的对应顺序。";
	},
};

export const characterTitle = {
	lukai: "青辞宰辅",
};

export const characterIntro = {
	lukai: "陆凯（198－269年），字敬风，吴郡吴县（今江苏省苏州市）人。三国时期吴国重臣，丞相陆逊的族侄，大司马陆抗的族兄。黄武年间，举孝廉出身，曾任永兴县长、诸暨县长，颇有治绩。拜建武都尉、儋耳太守，与聂友率军讨伐朱崖和儋耳，迁建武校尉。五凤二年（255年），讨斩零陵山贼陈毖，拜偏将军、巴丘督，册封都乡侯。迁武昌右部督，随军进入寿春。后拜荡魏将军，加号绥远将军。吴景帝孙休继位，拜征北将军、假节、领豫州牧。孙皓即位，迁任镇西大将军，都督巴丘，又领荆州牧，进封嘉兴侯。宝鼎元年（266年），迁左丞相。以正直及屡次劝谏孙皓而闻名。建衡元年（269年），去世，时年七十二。",
};

export const rank = "bp";

export const rarity = "rare";
