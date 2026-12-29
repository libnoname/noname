import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_chenzhi: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["dcquanshi", "dcczchouxi"],
	},
};

export const skill = {
	//陈祗
	dcquanshi: {
		audio: 2,
		mark: true,
		zhuanhuanji: true,
		marktext: "☯",
		intro: {
			content(storage) {
				return `你使用牌时可令此牌不可响应，${!storage ? "摸此牌名字数张牌，若此牌未造成伤害" : "弃此牌名字数张牌，若此牌造成伤害"}此技能本回合失效。`;
			},
		},
		trigger: { player: "useCard" },
		check(event, player) {
			const storage = player.storage.dcquanshi;
			if (!storage) {
				return player.isPhaseUsing() ? get.tag(event.card, "damage") && get.type(event.card) !== "delay" : true;
			}
			return get.cardNameLength(event.card) < 3 && player.isPhaseUsing() && player.hasCards("hs", card => get.tag(card, "damage") && get.type(card) !== "delay" && player.hasUseTarget(card, true, true));
		},
		async content(event, trigger, player) {
			const storage = player.storage[event.name];
			const { card } = trigger;
			player.changeZhuanhuanji(event.name);
			trigger.directHit.addArray(game.players);
			game.log(card, "不可被响应");
			const num = get.cardNameLength(card);
			if (!storage) {
				await player.draw(num);
			} else {
				await player.chooseToDiscard("he", num, true);
			}
			player
				.when("useCardAfter")
				.filter(evt => evt.card === card && evt == trigger)
				.step(async (event, trigger, player) => {
					const bool = game.hasPlayer2(current => current.hasHistory("sourceDamage", evt => evt.card === card && evt.getParent(2) == trigger));
					if ((storage && bool) || (!storage && !bool)) {
						player.tempBanSkill("dcquanshi");
					}
				});
		},
	},
	dcczchouxi: {
		getList(player, event) {
			const num = player.countRoundHistory("useSkill", evt => get.sourceSkillFor(evt.skill) === "dcczchouxi") + 1;
			const vcards = get.inpileVCardList(info => {
				if (!get.is.damageCard({ name: info[2], nature: info[3] })) {
					return false;
				}
				if (typeof get.cardNameLength({ name: info[2] }) !== "number" || get.cardNameLength({ name: info[2] }) > num) {
					return false;
				}
				if (!event) {
					return player.hasUseTarget({ name: info[2], nature: info[3], storage: { dcczchouxi: true } });
				}
				return event.filterCard(get.autoViewAs({ name: info[2], nature: info[3], storage: { dcczchouxi: true } }, "unsure"), player, event);
			});
			return vcards;
		},
		audio: 2,
		trigger: { player: "damageEnd" },
		filter(event, player) {
			const list = get.info("dcczchouxi").getList(player);
			return list.length > 0;
		},
		async cost(event, trigger, player) {
			const list = get.info("dcczchouxi").getList(player);
			const result = await player
				.chooseButton([`###${get.prompt(event.skill)}###你可以视为使用其中一张牌`, [list, "vcard"]])
				.set("ai", button => {
					const player = get.player();
					return player.getUseValue({
						name: button.link[2],
						nature: button.link[3],
					});
				})
				.forResult();
			if (result?.bool && result.links?.length) {
				event.result = {
					bool: true,
					cost_data: result.links,
				};
			}
		},
		async content(event, trigger, player) {
			const card = get.autoViewAs({ name: event.cost_data[0][2], nature: event.cost_data[0][3], isCard: true, storage: { dcczchouxi: true } });
			await player.chooseUseTarget(card, true, false).set("prompt", `选择${get.translation(card)}的目标`);
		},
		locked: false,
		mod: {
			cardUsable(card, player) {
				if (card?.storage?.dcczchouxi) {
					return Infinity;
				}
			},
		},
		ai: { threaten: 0.8 },
		group: ["dcczchouxi_discard"],
		subSkill: {
			discard: {
				audio: "dcczchouxi",
				trigger: {
					player: "loseAfter",
					global: "loseAsyncAfter",
				},
				filter(event, player) {
					const cards = event.getl?.(player)?.hs;
					return event.type === "discard" && event.getlx !== false && cards?.length > player.countCards("h");
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					const num = player.countRoundHistory("useSkill", evt => get.sourceSkillFor(evt.skill) === "dcczchouxi");
					const card = get.cardPile(cardx => get.cardNameLength(cardx) <= num && get.is.damageCard(cardx));
					player.addSkill("dcczchouxi_nocount");
					if (card) await player.gain({ cards: [card], animate: "gain2", gaintag: ["dcczchouxi"] });
				},
			},
			nocount: {
				inherit: "nocount",
				filter(event, player) {
					return (
						event.addCount !== false &&
						player.hasHistory("lose", evt => {
							return (evt.relatedEvent || evt.getParent()) === event && evt.hs.length && Object.values(evt.gaintag_map).flat().includes("dcczchouxi");
						})
					);
				},
				mod: {
					cardUsable(card) {
						if (get.number(card) === "unsure" || card.cards?.some(card => card.hasGaintag("dcczchouxi"))) {
							return Infinity;
						}
					},
				},
			},
		},
	},
};

export const translate = {
	dc_chenzhi: "新杀陈祗",
	dc_chenzhi_prefix: "新杀",
	dcquanshi: "权势",
	dcquanshi_info: "转换技，你使用牌时可令此牌不可响应，阳：摸此牌名字数张牌，若此牌未造成伤害此技能本回合失效；阴：弃此牌名字数张牌，若此牌造成伤害此技能本回合失效。",
	dcczchouxi: "仇隙",
	dcczchouxi_info: "当你受到伤害后，你可视为使用一张牌名字数至多为X的伤害牌（X为本轮此技能使用的次数）。当你弃置手牌时，若弃置手牌数大于当前你剩余手牌数，你随机获得一张牌名字数至多为X的伤害牌，你使用此牌无次数限制。",
	"#dcquanshi1": "惶恐陛下之任，兢业日月之行。",
	"#dcquanshi2": "品高处之寒，无暇顾众山之小。",
	"#dcczchouxi1": "恶犬吠人，人亦反吠于犬乎？",
	"#dcczchouxi2": "我非汝父，养而不教之过，于我何干！",
	"#dc_chenzhi:die": "陛下！臣是大大的忠臣呀！",
};

export const dynamicTranslate = {
	dcquanshi(player, skill) {
		const bool = player.storage[skill];
		let yang = "摸此牌名字数张牌，若此牌未造成伤害此技能本回合失效",
			yin = "弃此牌名字数张牌，若此牌造成伤害此技能本回合失效";
		if (bool) {
			yin = `<span class="bluetext">${yin}</span>`;
		} else {
			yang = `<span class="firetext">${yang}</span>`;
		}
		const start = `转换技，你使用牌时可令此牌不可响应，`,
			end = "。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
};

export const characterTitle = {
	dc_chenzhi: "朝野弄权",
};

export const rank = "bp";

export const rarity = "rare";
