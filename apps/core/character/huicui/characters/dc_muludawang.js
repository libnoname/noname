import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_muludawang: {
		sex: "male",
		group: "qun",
		hp: 5,
		skills: ["dczhoufa", "dcshouqun"],
		names: "null|null",
	},
};

export const skill = {
	//木鹿大王
	dczhoufa: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			if (!player.hasCards("hes", card => get.type(card) != "basic")) {
				return false;
			}
			const list = get.inpileVCardList(([type, _, name, nature]) => get.is.damageCard(get.autoViewAs({ name, nature }, "unsure")));
			return list.some(([type, _, name, nature]) => {
				const vcard = get.autoViewAs({ name, nature }, "unsure");
				return event.filterCard(vcard, player, event);
			});
		},
		chooseButton: {
			dialog(event, player) {
				const list = get.inpileVCardList(([type, _, name, nature]) => {
					let vcard = get.autoViewAs({ name, nature }, "unsure");
					if (!get.is.damageCard(vcard)) {
						return false;
					}
					return event.filterCard(vcard, player, event);
				});
				return ui.create.dialog("咒法", [list, "vcard"]);
			},
			check({ link: [type, _, name, nature] }) {
				return get.player().getUseValue(get.autoViewAs({ name, nature }, "unsure"));
			},
			backup(links, player) {
				return {
					audio: "dczhoufa",
					position: "hse",
					filterCard: card => get.type(card) != "basic",
					check(card) {
						return 8 - get.value(card);
					},
					viewAs: { name: links[0][2], nature: links[0][3], storage: { dczhoufa: true } },
					popname: true,
				};
			},
			prompt(links, player) {
				return "将一张非基本牌当做" + (get.translation(links[0][3]) || "") + get.translation(links[0][2]) + "使用";
			},
		},
		group: "dczhoufa_thunder",
		subSkill: {
			thunder: {
				charlotte: true,
				trigger: {
					source: "damageBegin1",
				},
				filter(event, player) {
					return event.card?.storage?.dczhoufa && !event.hasNature("thunder");
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					game.setNature(trigger, "thunder");
				},
			},
			backup: {},
		},
		ai: {
			order: 1,
			result: {
				player: 1,
			},
		},
	},
	dcshouqun: {
		init(player, skill) {
			player.setStorage(skill, player.maxHp, true);
		},
		onremove: true,
		derivation: "dcyuxiang",
		frequent: true,
		audio: 2,
		trigger: {
			player: "phaseDrawBegin1",
		},
		filter(event) {
			return !event.numFixed;
		},
		check(event, player) {
			return player.maxHp > 0;
		},
		async content(event, trigger, player) {
			trigger.changeToZero();
			const cards = get.cards(player.maxHp, true);
			await player
				.showCards(cards, `${get.translation(player)}发动了【${get.translation(event.name)}】`, true)
				.set("isFlash", false)
				.set("clearArena", false)
				.set("callback", async function (event, trigger, player) {
					const list = event.cards.filter(card => {
						if (["equip3", "equip4", "equip3_4"].includes(get.subtype(card))) {
							return true;
						} else if (get.type2(card) == "trick") {
							return true;
						}
						return ["sha", "jiu"].includes(get.name(card));
					});
					const result = await player
						.chooseControl({
							choiceList: [`获得其中的坐骑牌、锦囊牌、【杀】和【酒】，然后你体力上限+1（不能超过初始上限）`, `获得所有展示牌，然后直到你的下回合开始，你获得“驭象”且每次受到火焰伤害后，体力上限-1`],
							ai(event, player) {
								const { list } = get.event();
								if (player.maxHp < 4) {
									return 0;
								}
								return 1;
							},
							list,
						})
						.forResult();
					if (result?.control && result.control != "cancel2") {
						if (result.index == 0) {
							const next = player.gain(list, "gain2");
							await next;
							const { cards } = next;
							if (player.maxHp < player.getStorage("dcshouqun", 6)) {
								await player.gainMaxHp();
							}
						} else {
							await player.gain({ cards: event.cards, animate: "gain2" });
							await player.addTempSkills("dcyuxiang", { player: "phaseBegin" });
							player.addTempSkill("dcshouqun_debuff", { player: "phaseBegin" });
						}
					}
					game.broadcastAll(ui.clear);
				});
		},
		subSkill: {
			debuff: {
				charlotte: true,
				audio: "dcshouqun",
				trigger: {
					player: "damageEnd",
				},
				filter(event, player) {
					return event.hasNature("fire");
				},
				forced: true,
				async content(event, trigger, player) {
					await player.loseMaxHp();
				},
				ai: {
					neg: true,
					effect: {
						target(card, player, target) {
							if (get.tag(card, "fireDamage")) {
								return [1, -2];
							}
						},
					},
				},
			},
		},
	},
	dcyuxiang: {
		mod: {
			globalFrom(from, to, distance) {
				return distance - 2;
			},
		},
		trigger: {
			player: "useCardToPlayered",
		},
		filter(event, player) {
			if (get.distance(player, event.target) > 2) {
				return false;
			}
			return event.card.name == "sha" && !event.directHit.includes(event.target);
		},
		forced: true,
		logTarget: "target",
		async content(event, trigger, player) {
			trigger.directHit.add(trigger.target);
		},
		ai: {
			directHit_ai: true,
			skillTagFilter(player, tag, arg) {
				return arg?.card?.name == "sha" && get.distance(player, arg.target) <= 2;
			},
		},
	},
};

export const translate = {
	dc_muludawang: "新杀木鹿大王",
	dc_muludawang_prefix: "新杀",
	dczhoufa: "咒法",
	dczhoufa_info: "出牌阶段限一次，你可以将一张非基本牌当伤害牌使用，此牌造成的伤害为雷电伤害。",
	dcshouqun: "兽群",
	dcshouqun_info: `摸牌阶段，你可以改为展示牌堆顶X张牌（X为你的体力上限），并选择一项：1.获得其中的坐骑牌、锦囊牌、【杀】和【酒】，然后你体力上限+1（不能超过初始上限）；2.获得所有展示牌，然后直到你的下回合开始，你获得${get.poptip("dcyuxiang")}且每次受到火焰伤害后，体力上限-1。`,
	dcyuxiang: "驭象",
	dcyuxiang_info: "锁定技，你计算与其他角色的的距离-2，你对距离2以内的角色使用的【杀】不能被响应。",
	"#dczhoufa1": "叱咄唎，吽嚤吒，风从虎、雨从龙！",
	"#dczhoufa2": "哞哞吒，哈噜嘎，风也大、雨也大！",
	"#dcshouqun1": "山精野怪听我号令，虎豹豺狼随我旗行！",
	"#dcshouqun2": "象狮虎豹狼豺魈，哇呀呀！皆列阵前行！",
	"#dc_muludawang:die": "哎哎哎！别踩别踩！",
};

export const characterTitle = {
	dc_muludawang: "八纳洞主",
};

export const rank = "a";

export const rarity = "epic";
