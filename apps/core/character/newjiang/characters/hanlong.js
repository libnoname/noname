import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	hanlong: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["duwang", "cibei"],
	},
};

export const skill = {
	//韩龙
	duwang: {
		audio: 2,
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		forced: true,
		filter(event, player) {
			return event.name !== "phase" || game.phaseNumber === 0;
		},
		async content(event, trigger, player) {
			const cards = [];
			for (const card of ui.cardPile.childNodes) {
				if (card.name === "sha") {
					continue;
				}
				cards.push(card);
				if (cards.length >= 5) {
					break;
				}
			}
			if (!cards.length) {
				return;
			}
			const next = player.addToExpansion(cards, "gain2");
			next.gaintag.add("duwang");
			await next;
		},
		marktext: "刺",
		intro: {
			name: "刺",
			name2: "刺",
			content: "expansion",
			markcount: "expansion",
		},
		mod: {
			globalFrom(from, to, distance) {
				return distance + Math.min(1, from.getExpansions("duwang").filter(i => i.name !== "sha").length);
			},
			globalTo(from, to, distance) {
				return distance + Math.min(1, to.getExpansions("duwang").filter(i => i.name !== "sha").length);
			},
		},
	},
	cibei: {
		audio: 2,
		trigger: { global: "cardsDiscardAfter" },
		filter(event, player) {
			if (!player.getExpansions("duwang").filter(card => card.name !== "sha").length) {
				return false;
			}
			const evt = event.getParent();
			if (evt.name !== "orderingDiscard") {
				return false;
			}
			const evtx = evt.relatedEvent || evt.getParent();
			return evtx.name === "useCard" && evtx.card.name === "sha" && evtx.card.isCard && event.cards.filterInD("d").length && game.hasPlayer2(current => current.hasHistory("sourceDamage", evtxx => evtxx.card === evtx.card));
		},
		group: "cibei_fullyReady",
		async cost(event, trigger, player) {
			event.result = await player
				.chooseButton({
					createDialog: [`###${get.prompt(event.skill)}###<div class="text center">将一张“刺”置入弃牌堆，并将${get.translation(trigger.cards.filterInD("d"))}置入“刺”</div>`, player.getExpansions("duwang")],
					filterButton(button) {
						return button.link.name !== "sha";
					},
				})
				.set("filterButton", button => button.link.name !== "sha")
				.forResult();
			event.result.cards = event.result.links;
		},
		async content(event, trigger, player) {
			const cards = event.cards;
			const loseEvent = player.loseToDiscardpile({ cards });
			const expansionEvent = player.addToExpansion({
				cards: trigger.cards.filterInD("d"),
				animate: "gain2",
				gaintag: ["duwang"],
			});
			await loseEvent;
			await expansionEvent;
			if (!game.hasPlayer(current => current.hasDiscardableCards(player, "hej"))) {
				return;
			}
			const result = await player
				.chooseTarget({
					prompt: "刺北：弃置一名角色区域内的一张牌",
					filterTarget(card, player, target) {
						return target.hasDiscardableCards(player, "hej");
					},
					forced: true,
					ai(target) {
						return get.effect(target, { name: "guohe" }, get.player());
					},
				})
				.forResult();
			if (!result.bool || !result.targets?.length) {
				return;
			}
			const target = result.targets[0];
			player.line(target);
			const discardEvent = player.discardPlayerCard({
				target,
				position: "hej",
				forced: true,
			});
			player.addExpose(0.1);
			await discardEvent;
		},
		ai: {
			combo: "duwang",
		},
		subSkill: {
			fullyReady: {
				audio: "cibei",
				trigger: { global: "phaseEnd" },
				forced: true,
				locked: false,
				filter(event, player) {
					const storage = player.getExpansions("duwang");
					return storage.length > 0 && storage.every(i => i.name === "sha");
				},
				async content(event, trigger, player) {
					const next = player.gain({
						cards: player.getExpansions("duwang"),
						animate: "gain2",
						gaintag: ["cibei_mark"],
					});
					player.addSkill("cibei_mark");
					await next;
				},
			},
			mark: {
				trigger: { player: "useCard1" },
				onremove: true,
				charlotte: true,
				silent: true,
				firstDo: true,
				filter(event, player) {
					return player.hasHistory("lose", evt => {
						const evtx = evt.relatedEvent || evt.getParent();
						if (evtx !== event) {
							return false;
						}
						return Object.values(evt.gaintag_map).some(tags => tags.includes("cibei_mark"));
					});
				},
				async content(event, trigger, player) {
					if (trigger.addCount !== false) {
						trigger.addCount = false;
						const stat = player.getStat().card;
						const name = trigger.card.name;
						if (typeof stat[name] === "number") {
							stat[name]--;
						}
					}
				},
				mod: {
					ignoredHandcard(card, player) {
						if (card.hasGaintag("cibei_mark")) {
							return true;
						}
					},
					cardDiscardable(card, player, name) {
						if (card.hasGaintag("cibei_mark")) {
							return false;
						}
					},
					canBeDiscarded(card) {
						if (card.hasGaintag("cibei_mark")) {
							return false;
						}
					},
					targetInRange(card, player, target) {
						if (!card.cards) {
							return;
						}
						if (card.cards.some(i => i.hasGaintag("cibei_mark"))) {
							return true;
						}
					},
					cardUsable(card, player) {
						if (!card.cards) {
							return;
						}
						if (card.cards.some(i => i.hasGaintag("cibei_mark"))) {
							return true;
						}
					},
				},
			},
		},
	},
};

export const translate = {
	hanlong: "韩龙",
	duwang: "独往",
	duwang_info: "锁定技。①游戏开始时，你从牌堆顶将五张不为【杀】的牌置于武将牌上，称为“刺”。②若你有牌名不为【杀】的“刺”，你至其他角色或其他角色至你的距离+1。",
	cibei: "刺北",
	cibei_info: "①当一名角色使用非转化【杀】造成伤害且此牌对应的实体牌进入弃牌堆后，你可以将一张不为【杀】的“刺”置入弃牌堆，并将这些牌置入“刺”，然后弃置一名角色区域里的一张牌。②一名角色的回合结束时，若你的“刺”均为【杀】，你获得所有“刺”，且这些牌不能被弃置，不计入手牌上限，且当你使用对应实体牌包含这些牌的牌时无次数和距离限制。",
	"#duwang1": "此去，欲诛敌莽、杀单于。",
	"#duwang2": "风萧萧兮易水寒，壮士一去兮不复还！",
	"#cibei1": "匹夫一怒，流血二人，天下缟素。",
	"#cibei2": "我欲效专诸、聂政之旧事，逐天狼于西北。",
	"#hanlong:die": "杀轲比能者，韩龙也！",
};

export const characterTitle = {
	hanlong: "冯河易水",
};

export const characterIntro = {
	hanlong: "韩龙，汉末三国时期刺客。韩龙使得魏国北方边得到数十年的安宁，减少魏国的军政压力，得以休养生息。太和二年，豫遣译夏舍诣比能女婿郁筑鞬部，舍为鞬所杀。其秋，豫将西部鲜卑蒲头、泄归泥出塞讨郁筑鞬，大破之。还至马城，比能自将三万骑围豫七日。上谷太守阎志，阎柔之弟也，素为鲜卑所信。志往解喻，即解围去。后幽州刺史王雄并领校尉，抚以恩信。比能数款塞，诣州奉贡献。至青龙元年，比能诱纳步度根，使叛并州，与结和亲，自勒万骑迎其累重於陉北。并州刺史毕轨遣将军苏尚、董弼等击之，比能遣子将骑与尚等会战於楼烦，临陈害尚、弼。至三年中，雄遣勇士韩龙刺杀比能，更立其弟。",
};

export const rank = "bm";

export const rarity = "rare";
