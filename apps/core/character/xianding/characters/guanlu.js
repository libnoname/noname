import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	guanlu: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["tuiyan", "busuan", "mingjie"],
	},
};

export const skill = {
	tuiyan: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		frequent: true,
		async content(event, trigger, player) {
			const cards = get.cards(3, true);
			await game.cardsGotoOrdering(cards);
			game.log(player, `观看了牌堆顶的${get.cnNumber(cards.length)}张牌`);
			await player.viewCards("推演：牌堆顶三张牌", cards);
			await game.cardsGotoPile(cards.reverse(), "insert");
		},
	},
	busuan: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget: lib.filter.notMe,
		async content(event, trigger, player) {
			const list = get.inpileVCardList(([type, _, name, nature]) => {
				if (!["basic", "trick", "delay"].includes(type)) {
					return false;
				}
				return !event.target.hasStorage("busuan_angelbeats", name);
			});
			const result = await player
				.chooseButton({
					createDialog: ["选择至多两种牌", [list, "vcard"]],
					forced: true,
					selectButton: [1, 2],
					ai(button) {
						const target = get.event().getParent().target;
						const card = get.autoViewAs({ name: button.link[2] });
						if (get.type(card) === "basic" || !target.hasUseTarget(card)) {
							return 0;
						}
						return get.attitude(get.player(), target) * (target.getUseValue(card) - 0.1);
					},
				})
				.forResult();
			if (result?.bool && result.links?.length) {
				event.target.addSkill("busuan_angelbeats");
				const storage = event.target.getStorage("busuan_angelbeats");
				storage.push(...result.links);
				event.target.setStorage("busuan_angelbeats", storage);
				player.localMarkSkill("busuan_angelbeats", event.target, event);
			}
		},
		ai: {
			order: 1,
			result: {
				target(player, target) {
					const att = get.attitude(player, target);
					if (att > 0) {
						return 1;
					}
					return -5 / (target.countCards("h") + 1);
				},
			},
		},
	},
	busuan_angelbeats: {
		sourceSkill: "busuan",
		onremove: true,
		intro: {
			mark(dialog, content, player) {
				if (content?.length) {
					dialog.add([content, "vcard"]);
				}
			},
		},
		trigger: { player: "phaseDrawBegin1" },
		filter(event, player) {
			return !event.numFixed && player.getStorage("busuan_angelbeats").length;
		},
		forced: true,
		async content(event, trigger, player) {
			const list = player.getStorage(event.name);
			const cards = [];
			for (let i = 0; i < Math.min(trigger.num, list.length); i++) {
				const card = get.cardPile(cardx => {
					if (cards.includes(cardx)) {
						return false;
					}
					if (cardx.name !== list[Math.min(i, list.length - 1)][2]) {
						return false;
					}
					return true;
				});
				if (card) {
					list.splice(i--, 1);
					trigger.num--;
					cards.push(card);
				}
			}
			if (cards.length) {
				await player.gain(cards, "draw");
				game.log(player, "获得了", get.cnNumber(cards.length), "张牌");
			}
			if (!list.length) {
				player.removeSkill(event.name);
			}
			player.setStorage(event.name, list);
			if (trigger.num <= 0) {
				await game.delay();
			}
		},
	},
	mingjie: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		check() {
			return ui.cardPile.hasChildNodes() && get.color(ui.cardPile.firstChild) !== "black";
		},
		async content(event, trigger, player) {
			let count = 0;
			while (count < 3) {
				const { cards } = await player.draw().forResult();
				count += cards?.length;
				if (cards?.some(card => get.color(card) === "black")) {
					if (player.getHp() > 1) {
						await player.loseHp();
					}
					break;
				} else {
					const result = await player
						.chooseBool("是否继续发动【命戒】？")
						.set("ai", () => {
							if (get.event().count === 2) {
								return Math.random() < 0.5;
							}
							return lib.skill.mingjie.check();
						})
						.set("count", count)
						.forResult();
					if (!result.bool) {
						break;
					}
				}
			}
		},
	},
};

export const translate = {
	guanlu: "管辂",
	tuiyan: "推演",
	tuiyan_info: "出牌阶段开始时，你可以观看牌堆顶的三张牌。",
	busuan: "卜算",
	busuan_info: "出牌阶段限一次，你可以选择一名其他角色并选择至多两种不同的非装备卡牌名称，令其记录之。该角色于摸牌阶段摸牌时，少摸记录数张牌并移去等量记录，从牌堆或弃牌堆中获得移去记录的卡牌名称的牌。",
	busuan_angelbeats: "卜算",
	mingjie: "命戒",
	mingjie_info: "结束阶段，你可以摸一张牌，若此牌为红色，你可以重复此流程直到摸到黑色牌或摸到第三张牌。当你以此法摸到黑色牌时，若你的体力值大于1，则你失去1点体力。",
	"#tuiyan1": "鸟语略知，万物略懂。",
	"#tuiyan2": "玄妙之舒巧，推微而知晓。",
	"#busuan1": "喜仰视星辰，夜不肯寐。",
	"#busuan2": "今日一卦，便知命数。",
	"#mingjie1": "戒律循规，不可妄贪。",
	"#mingjie2": "王道文明，何忧不平。",
	"#guanlu:die": "怀我好英，心非草木……",
};

export const characterTitle = {
	guanlu: "问天通神",
};

export const characterIntro = {
	guanlu: "管辂（209年－256年），字公明，平原（今山东德州平原县）人。三国时期曹魏术士。年八九岁，便喜仰观星辰。成人后，精通《周易》，善于卜筮、相术，习鸟语，相传每言辄中，出神入化。体性宽大，常以德报怨。正元初，为少府丞。北宋时被追封为平原子。管辂是历史上著名的术士，被后世奉为卜卦观相的祖师。",
};

export const rank = "b";

export const rarity = "rare";
