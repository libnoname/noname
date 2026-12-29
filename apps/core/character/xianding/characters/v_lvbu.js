import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	v_lvbu: {
		sex: "male",
		group: "qun",
		hp: 5,
		skills: ["dcxiaowu", "dcbaguan"],
	},
};

export const skill = {
	//威吕布
	dcbaguan: {
		audio: 2,
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			if (!player.getEquips(1).length || get.type(event.card) !== "equip" || !get.subtypes(event.card).includes("equip1")) {
				return false;
			}
			const num = player.getEquips(1).reduce((sum, card) => sum + get.cardNameLength(card), 0);
			return lib.skill.dcbaguan.getUsed(player) && num > 0 && player.countCards("hs") > 0;
		},
		direct: true,
		comboSkill: true,
		clearTime: true,
		async content(event, trigger, player) {
			const num = player.getEquips(1).reduce((sum, card) => sum + get.cardNameLength(card), 0);
			game.broadcastAll(num => (lib.skill.dcbaguan_backup.selectCard = [1, num]), num);
			const next = player.chooseToUse();
			next.set("openskilldialog", `###${get.prompt(event.name)}###是否将至多${get.cnNumber(num)}张手牌当作无任何次数限制且伤害基数为对应实体牌数的【杀】使用`);
			next.set("norestore", true);
			next.set("_backupevent", "dcbaguan_backup");
			next.set("custom", {
				add: {},
				replace: { window() {} },
			});
			next.backup("dcbaguan_backup");
			next.set("targetRequired", true);
			next.set("complexSelect", true);
			next.set("logSkill", event.name);
			next.set("addCount", false);
			next.set("oncard", () => {
				const event = get.event();
				const { cards } = event;
				event.set("dcbaguan", true);
				event.baseDamage = cards.length;
			});
			await next;
		},
		init(player, skill) {
			player.addSkill(`${skill}_mark`);
		},
		onremove(player, skill) {
			player.removeSkill(`${skill}_mark`);
		},
		getUsed(player, first) {
			let history;
			if (first) {
				history = player
					.getAllHistory("useCard")
					//.filter(c => c.targets && c.targets.length)
					.at(-1);
			} else {
				history = player
					.getAllHistory("useCard")
					.slice(0, -1)
					//.filter(c => c.targets && c.targets.length)
					.at(-1);
			}
			if (!history || history.dcbaguan) {
				return false;
			}
			return history.targets.length === 1;
		},
		locked: false,
		mod: {
			aiOrder(player, card, num) {
				if (lib.skill.dcbaguan.getUsed(player, true) && typeof card === "object") {
					if (get.itemtype(card) === "card" && get.subtype(card) === "equip1") {
						return num + 100;
					}
				}
			},
			cardUsable(card, player, num) {
				if (card.storage?.dcbaguan) {
					return Infinity;
				}
			},
			cardEnabled(card, player) {
				if (card.storage?.dcbaguan) {
					return true;
				}
			},
		},
		//group: "dcbaguan_mark",
		subSkill: {
			mark: {
				init(player, skill) {
					const evt = lib.skill.dcbaguan.getUsed(player, true);
					if (evt && !evt.dcbaguan) {
						player.addTip(skill, "霸关 可连击");
					}
				},
				onremove(player, skill) {
					player.removeTip(skill);
				},
				charlotte: true,
				trigger: { player: "useCard" },
				forced: true,
				popup: false,
				firstDo: true,
				async content(event, trigger, player) {
					if (lib.skill.dcbaguan.getUsed(player, true)) {
						player.addTip(event.name, "霸关 可连击");
					} else {
						player.removeTip(event.name);
					}
				},
			},
			backup: {
				filterCard(card, player) {
					return get.itemtype(card) === "card";
				},
				filterTarget: lib.filter.filterTarget,
				viewAs: {
					name: "sha",
					storage: { dcbaguan: true },
				},
				position: "hs",
				ai1(card) {
					return 8 - get.value(card);
				},
				log: false,
			},
		},
	},
	dcxiaowu: {
		audio: 2,
		usable: 1,
		enable: "phaseUse",
		position: "he",
		filterCard: lib.filter.cardDiscardable,
		check(card) {
			const player = get.player();
			if (card.hasGaintag("dcxiaowu") && !player.hasValueTarget(card)) {
				return 4;
			}
			return 6 - get.value(card);
		},
		async content(event, trigger, player) {
			player.addSkill("dcxiaowu_effect");
			const cards = [];
			const num = player.hasHistory("custom", evt => evt.dcxiaowu) ? 2 : 1;
			while (cards.length < num) {
				const card = get.cardPile2(card => {
					if (cards.includes(card)) {
						return false;
					}
					return card.name === "sha" || get.cardDescription(card, player).includes("【杀】");
				});
				if (card) {
					cards.push(card);
				} else {
					break;
				}
			}
			if (cards.length) {
				await player.gain({ cards, animate: "gain2", gaintag: [event.name] });
			} else {
				player.chat("孩子们怎么没有牌");
			}
		},
		locked: false,
		mod: {
			aiValue(player, card, num) {
				if (card.name === "zhangba") {
					return num + 1145141919810;
				}
			},
		},
		ai: {
			order: 10,
			result: { player: 1 },
		},
		group: ["dcxiaowu_restore"],
		subSkill: {
			restore: {
				trigger: { source: "damageSource" },
				forced: true,
				popup: false,
				locked: false,
				async content(event, trigger, player) {
					if (player.getStat().skill.dcxiaowu) {
						delete player.getStat().skill.dcxiaowu;
						game.log(player, "重置了", "#g【骁武】");
					}
					player.getHistory("custom").push({ dcxiaowu: true });
				},
			},
			effect: {
				inherit: "nocount",
				mod: {
					cardUsable(card) {
						if (get.number(card) === "unsure" || card.cards?.some(card => card.hasGaintag("dcxiaowu"))) {
							return Infinity;
						}
					},
				},
				filter(event, player) {
					return (
						event.addCount !== false &&
						player.hasHistory("lose", evt => {
							if ((evt.relatedEvent || evt.getParent()) !== event) {
								return false;
							}
							return Object.values(evt.gaintag_map).flat().includes("dcxiaowu");
						})
					);
				},
			},
		},
	},
};

export const translate = {
	v_lvbu: "威吕布",
	v_lvbu_prefix: "威",
	dcxiaowu: "骁武",
	dcxiaowu_info: `出牌阶段限一次，你可以弃置一张牌然后从牌堆中获得一张牌面信息中含有【杀】字的牌（你以此法获得的牌不计入次数）。当你造成伤害后，此技能视为未发动过且本回合你因此技能获得的牌数改为两张。`,
	dcbaguan: "霸关",
	dcbaguan_info: "连招技（单目标牌+武器牌），你可将至多X张手牌当作基础伤害为对应实体牌数且无任何次数限制的【杀】使用（X为你装备区武器牌字数之和）。",
	"#dcxiaowu1": "百战生豪意，一戟破万军！",
	"#dcxiaowu2": "烽烟既起，吾当独擎沙场！",
	"#dcbaguan1": "颅献白骨观，血祭黄沙场！",
	"#dcbaguan2": "拥酒炙胡马，北虏复唱匈奴歌！",
	"#v_lvbu:die": "虓虎失落尽，日暮无归途。",
};

export const characterTitle = {
	v_lvbu: "虓虎叱北地",
};

export const rank = "b";

export const rarity = "rare";
