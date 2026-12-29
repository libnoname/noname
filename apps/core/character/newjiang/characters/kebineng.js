import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	kebineng: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["kousheng"],
		names: "科比|罐头",
	},
};

export const skill = {
	//轲比能
	kousheng: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return player.hasCards("h");
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCard({
					prompt: get.prompt("kousheng"),
					prompt2: "你可以选择任意张手牌，这些手牌于本回合内视为无次数限制的【杀】。但当有角色受到这些【杀】的伤害后，其可以用所有手牌交换剩余的牌。",
					selectCard: [1, player.countCards("h")],
					position: "h",
					allowChooseAll: true,
					ai(card) {
						const player = _status.event.player;
						const standard = _status.event.standard;
						if (standard <= 0) {
							return 0;
						}
						const eff = player.getUseValue(card, null, true);
						if (eff <= standard) {
							return standard - eff + 0.1;
						}
						return 0;
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			player.addGaintag(event.cards, "kousheng");
			player.addTempSkill("kousheng_effect");
			await game.delayx();
		},
		subSkill: {
			effect: {
				audio: "kousheng",
				trigger: { player: "useCard1" },
				forced: true,
				charlotte: true,
				firstDo: true,
				filter(event, player) {
					if (event.card.name !== "sha") {
						return false;
					}
					return player.hasHistory("lose", evt => {
						const evtx = evt.relatedEvent || evt.getParent();
						if (evtx !== event) {
							return false;
						}
						return Object.values(evt.gaintag_map).some(tags => tags.includes("kousheng"));
					});
				},
				async content(event, trigger, player) {
					if (!trigger.card.storage) {
						trigger.card.storage = {};
					}
					trigger.card.storage.kousheng = true;
					if (trigger.addCount !== false) {
						trigger.addCount = false;
						const stat = player.getStat().card;
						const name = trigger.card.name;
						if (typeof stat[name] === "number") {
							stat[name]--;
						}
					}
				},
				onremove(player) {
					player.removeGaintag("kousheng");
				},
				mod: {
					cardUsable(card, player, target) {
						if (card.name !== "sha" || !card.cards) {
							return;
						}
						if (card.cards.some(i => i.hasGaintag("kousheng"))) {
							return Infinity;
						}
					},
					cardname(card) {
						if (get.itemtype(card) === "card" && card.hasGaintag("kousheng")) {
							return "sha";
						}
					},
					cardnature(card) {
						if (get.itemtype(card) === "card" && card.hasGaintag("kousheng")) {
							return false;
						}
					},
				},
				group: "kousheng_damage",
			},
			damage: {
				audio: "kousheng",
				trigger: { source: "damageSource" },
				forced: true,
				filter(event, player) {
					if (!event.card || !event.card.storage || !event.card.storage.kousheng || event.getParent()?.type !== "card") {
						return false;
					}
					const target = event.player;
					return target.isIn() && player.hasCard(card => card.hasGaintag("kousheng"), "h");
				},
				async content(event, trigger, player) {
					const target = trigger.player;
					const cards = player.getCards("h", card => card.hasGaintag("kousheng"));
					event.cards = cards;
					const str = get.translation(player);
					await player.showCards(cards, `${str}的【寇旌】牌`);
					if (!target.hasCards("h")) {
						return;
					}
					const result = await target
						.chooseBool({
							prompt: "是否交换“寇旌”牌？",
							prompt2: `用你的所有手牌交换${str}的下列“寇旌”牌：${get.translation(cards)}`,
							ai() {
								const player = _status.event.player;
								const target = _status.event.getParent()?.player;
								if (player.hasShan() || player.hasCards("hs", { name: ["tao", "jiu"] }) || get.attitude(player, target) >= 0) {
									return false;
								}
								const hs1 = player.getCards("h");
								const hs2 = _status.event.getParent()?.cards || [];
								if (hs2?.length >= player.hp) {
									return true;
								}
								if (get.value(hs1, player) >= get.value(hs2, target)) {
									return false;
								}
								return true;
							},
						})
						.forResult();
					if (!result.bool) {
						return;
					}
					await player.swapHandcards(target, cards, target.getCards("h"));
				},
			},
		},
	},
};

export const translate = {
	kebineng: "轲比能",
	kousheng: "寇旌",
	kousheng_info: "①出牌阶段开始时，你可以选择任意张手牌，这些牌称为“寇旌”直到回合结束。②你的“寇旌”均视为【杀】且无次数限制。③当你因执行对应实体牌包含“寇旌”的【杀】的效果而造成伤害后，你展示所有“寇旌”牌，然后目标角色可以用所有手牌交换这些牌。",
	"#kousheng1": "驰马掠野，塞外称雄。",
	"#kousheng2": "控弦十万，纵横漠南。",
	"#kebineng:die": "草原雄鹰，折翼于此……",
};

export const characterTitle = {
	kebineng: "瀚海鲸波",
};

export const characterIntro = {
	kebineng: "轲比能（？～235年），为中国三国时期的鲜卑首领之一。轲比能出身鲜卑支部，因他作战勇敢，执法公平，不贪财物，所以被鲜卑民众推举为大人。轲比能因其部落近塞，所以他抓住有利条件积极学习汉族先进技术和文化，促进了鲜卑族的进步和北方的民族融合。轲比能统率下的部众，战守有法，战斗力相当强大。自曹操北征后向曹氏进贡表示效忠。魏文帝时，轲比能受封附义王。轲比能在进行部落统一战争时，受魏国干涉，受沉重打击，于是对魏怀贰，献书魏帝表忠，以麻痹魏庭，使之放松警惕。此后，轲比能的部众变得强盛，控弦十余万骑，为害魏国边境。每次钞略得财物，轲比能都公开透明地均平分配，所以得部众死力，各部大人都敬畏之。实力强大后，他继续部落统一战争，于是威行诸部落，建立起强大的鲜卑族政权。深感威胁的魏国幽州刺史王雄派刺客韩龙将其刺杀，其政权立刻崩溃，鲜卑民族再次陷入混战。",
};

export const rank = "b";

export const rarity = "rare";
