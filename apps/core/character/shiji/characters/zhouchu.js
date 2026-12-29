import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhouchu: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["xianghai", "rechuhai"],
	},
};

export const skill = {
	//周处
	rechuhai: {
		audio: "chuhai",
		dutySkill: true,
		locked: false,
		group: ["rechuhai_add", "rechuhai_achieve", "rechuhai_fail", "rechuhai_chuhai"],
		derivation: "zhangming",
		subSkill: {
			chuhai: {
				audio: "chuhai1.mp3",
				inherit: "chuhai",
				prompt: "与一名其他角色进行拼点",
			},
			add: {
				trigger: { player: "compare" },
				forced: true,
				popup: false,
				filter(event, player) {
					return event.getParent().name === "rechuhai_chuhai" && event.num1 < 13 && player.countCards("e") < 4;
				},
				async content(event, trigger, player) {
					const num = 4 - player.countCards("e");
					game.log(player, "的拼点牌点数+", num);
					trigger.num1 = Math.min(13, trigger.num1 + num);
				},
			},
			achieve: {
				audio: "chuhai2.mp3",
				trigger: { player: "equipAfter" },
				forced: true,
				skillAnimation: true,
				animationColor: "wood",
				filter(event, player) {
					return player.countCards("e") > 2;
				},
				async content(event, trigger, player) {
					player.awakenSkill("rechuhai");
					game.log(player, "成功完成使命");
					if (player.isDamaged()) {
						await player.recover(player.maxHp - player.hp);
					}
					player.changeSkills(["zhangming"], ["xianghai"]);
				},
			},
			fail: {
				audio: "chuhai3.mp3",
				trigger: { player: "chooseToCompareAfter" },
				forced: true,
				filter(event, player) {
					return event.getParent().name === "rechuhai_chuhai" && event.num1 < 7 && !event.result.bool;
				},
				async content(event, trigger, player) {
					player.awakenSkill("rechuhai");
					game.log(player, "使命失败");
				},
			},
		},
	},
	zhangming: {
		audio: 2,
		trigger: { player: "useCard" },
		forced: true,
		filter(event, player) {
			return get.suit(event.card) === "club";
		},
		async content(event, trigger, player) {
			trigger.directHit.addArray(game.filterPlayer());
		},
		group: "zhangming_damage",
		subSkill: {
			damage: {
				audio: "zhangming",
				trigger: { source: "damageEnd" },
				forced: true,
				usable: 1,
				filter(event, player) {
					return player !== event.player;
				},
				logTarget: "player",
				async content(event, trigger, player) {
					let list = [];
					let cards = [];
					let target = trigger.player;
					let hs = target.getCards("h");
					let card;
					if (hs.length > 0) {
						card = hs.randomGet();
						list.push(get.type2(card, target));
						player.showCards(card, `${get.translation(player)}对${get.translation(target)}发动了【彰名】`);
					}
					target.discard(card);
					for (const pileCard of ui.cardPile.childNodes) {
						let type = get.type2(pileCard, false);
						if (!list.includes(type)) {
							list.push(type);
							cards.push(pileCard);
						}
					}
					player.gain(cards, "gain2").gaintag.add("zhangming");
					player.addTempSkill("zhangming_keep");
				},
			},
			keep: {
				charlotte: true,
				onremove(player) {
					player.removeGaintag("zhangming");
				},
				mod: {
					ignoredHandcard(card, player) {
						if (card.hasGaintag("zhangming")) {
							return true;
						}
					},
					cardDiscardable(card, player, name) {
						if (name === "phaseDiscard" && card.hasGaintag("zhangming")) {
							return false;
						}
					},
				},
			},
		},
	},
	xianghai: {
		audio: 2,
		global: "xianghai_g",
		mod: {
			cardname(card) {
				if (get.type(card, null, false) === "equip") {
					return "jiu";
				}
			},
		},
		ai: {
			threaten: 2,
		},
	},
	xianghai_g: {
		mod: {
			maxHandcard(player, num) {
				return num - game.countPlayer(current => current !== player && current.hasSkill("xianghai"));
			},
		},
	},
	chuhai: {
		audio: 3,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(target => player.canCompare(target, true));
		},
		filterTarget(card, player, target) {
			return player.canCompare(target, true);
		},
		async content(event, trigger, player) {
			const { target } = event;
			await player.draw();
			if (!player.canCompare(target)) {
				return;
			}
			const result = await player.chooseToCompare(target).forResult();
			if (result.bool) {
				player.storage.chuhai2 = target;
				player.addTempSkill("chuhai2", "phaseUseEnd");
				if (target.hasCards("h")) {
					player.viewHandcards(target);
					const types = [];
					const cards = [];
					const hs = target.getCards("h");
					for (const i of hs) {
						types.add(get.type2(i, target));
					}
					for (const i of types) {
						const card = get.cardPile(card => get.type2(card, false) === i);
						if (card) {
							cards.push(card);
						}
					}
					if (cards.length) {
						await player.gain({
							cards,
							animate: "gain2",
							log: true,
						});
					}
				}
			}
		},
		ai: {
			order: 9,
			result: {
				target(player, target) {
					if (player.hasCards("hs", card => get.tag(card, "damage") > 0 && player.canUse(card, target, null, true) && get.effect(target, card, player, player) > 0 && player.hasValueTarget(card, null, true))) {
						return -3;
					}
					return -1;
				},
			},
		},
	},
	chuhai2: {
		trigger: { source: "damageSource" },
		forced: true,
		charlotte: true,
		onremove: true,
		sourceSkill: "chuhai",
		filter(event, player) {
			if (event.player !== player.storage.chuhai2) {
				return false;
			}
			for (const i of [1, 2, 3, 4, 5]) {
				if (player.hasEmptySlot(i)) {
					return true;
				}
			}
			return false;
		},
		async content(event, trigger, player) {
			for (const i of [1, 2, 3, 4, 5, 6]) {
				if (player.hasEmptySlot(i)) {
					const sub = `equip${i}`;
					const card = get.cardPile(card => get.subtype(card, false) === sub && !get.cardtag(card, "gifts") && player.canEquip(card));
					if (card) {
						player.$gain2(card);
						await game.delayx();
						await player.equip(card);
						break;
					}
				}
			}
		},
	},
};

export const translate = {
	zhouchu_prefix: "手杀",
	zhouchu: "手杀周处",
	xianghai: "乡害",
	xianghai_info: "锁定技，其他角色的手牌上限-1。你手牌区的装备牌均视为【酒】。",
	chuhai: "除害",
	chuhai_info: "出牌阶段限一次，你可以摸一张牌，然后和一名其他角色拼点。若你赢，则你观看其手牌，并从牌堆/弃牌堆中获得其手牌中包含的类型的牌各一张，且当你于此阶段内对其造成伤害后，你将牌堆/弃牌堆中的一张装备牌置于你的一个空置装备栏内。",
	rechuhai: "除害",
	rechuhai_info: `使命技。①出牌阶段限一次，你可以摸一张牌，然后和一名其他角色拼点。若你赢，则你观看其手牌，并从牌堆/弃牌堆中获得其手牌中包含的类型的牌各一张，且当你于此阶段内对其造成伤害后，你将牌堆/弃牌堆中的一张装备牌置于你的一个空置装备栏内。②当你因发动〖除害①〗而展示拼点牌时，你令此牌的点数+X（X=(4-你装备区的牌数)）。③使命：当有装备牌进入你的装备区后，若你的装备区内有至少三张牌，则你将体力值回复至上限，失去${get.poptip("xianghai")}并获得${get.poptip("zhangming")}。④失败：当你因发动〖除害①〗发起的拼点没赢时，若你的最终点数不大于6，则你触发使命失败分支。`,
	zhangming: "彰名",
	zhangming_info: "锁定技。①你使用的♣牌不能被响应。②每回合限一次，当你对其他角色造成伤害后，你随机弃置其一张手牌，然后你从牌堆或弃牌堆中获得与其弃置牌类型不同类型的牌各一张（若其没有手牌，则你改为从牌堆或弃牌堆中获得所有类型牌各一张），且以此法得到的牌不计入本回合的手牌上限。",
	"#xianghai1": "快快闪开，伤到你们可就不好了，哈哈哈！",
	"#xianghai2": "你自己撞上来的，这可怪不得小爷我！",
	"#chuhai1": "有我在此，安敢为害？！",
	"#chuhai2": "小小孽畜，还不伏诛？！",
	"#chuhai3": "此番不成，明日再战！",
	"#zhouchu:die": "改励自砥，誓除三害……",
};

export const characterTitle = {
	zhouchu: "英情天逸",
};

export const characterIntro = {
	zhouchu: "周处（236—297年），字子隐，吴郡阳羡（今江苏宜兴）人。西晋大臣、将领，东吴鄱阳太守周鲂之子。少时纵情肆欲，为祸乡里。后来改过自新，拜访名人陆机和陆云，浪子回头，发奋读书，留下“周处除三害”的传说，拜东观左丞，迁无难都督，功业胜过父亲。吴国灭亡后，出仕西晋，拜新平太守，转广汉太守，治境有方。入为散骑常侍，迁御史中丞，刚正不阿。得罪梁孝王司马肜。元康七年，出任建威将军，前往关中，讨伐氐羌齐万年叛乱，遇害于沙场。追赠平西将军，谥号为孝。",
};

export const rank = "c";

export const rarity = "junk";
