import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_jsrg_zhujun: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["olfendi", "oljuxiang"],
	},
};

export const skill = {
	//闪朱儁
	olfendi: {
		audio: 2,
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			return event.targets.length == 1 && event.card.name == "sha" && event.targets[0].countCards("h") > 0;
		},
		logTarget: "target",
		async cost(event, trigger, player) {
			const { target } = trigger;
			event.result = await player
				.choosePlayerCard(target, "h", [1, player.maxHp], `分敌：展示${get.translation(target)}至多${get.cnNumber(player.maxHp, true)}张手牌`, "allowChooseAll")
				.set("ai", button => {
					if (_status.event.all) {
						return 1;
					}
					if (ui.selected.buttons.length) {
						return 0;
					}
					return Math.random();
				})
				.set("all", !target.mayHaveShan(player, "use") && Math.random() < 0.75)
				.set("forceAuto", true)
				.forResult();
		},
		async content(event, trigger, player) {
			const { cards, name } = event,
				{ target } = trigger;
			await target.showCards(cards, get.translation(player) + "对" + get.translation(target) + "发动了【分敌】");
			target.addTempSkill("olfendi_tag");
			target.addGaintag(cards, "olfendi_tag");
			target.markAuto("olfendi_tag", [trigger.getParent()]);
			player
				.when({
					source: "damageSource",
					player: "useCardAfter",
				})
				.filter(evt => {
					if (evt.name == "useCard") {
						return evt == trigger.getParent();
					}
					return evt.getParent(evtx => evtx == trigger.getParent(), true) && evt.player == target;
				})
				.step(async (event, trigger, player) => {
					if (trigger.name == "useCard") {
						return;
					}
					player.logSkill(name, [target]);
					const cardsx = [...target.getCards("h"), ...Array.from(ui.discardPile)].filter(card => cards.includes(card));
					if (cardsx.length) {
						await player.gain(cardsx, "give");
					}
				});
		},
		subSkill: {
			tag: {
				charlotte: true,
				onremove(player, skill) {
					player.removeGaintag(skill);
					delete player.storage[skill];
				},
				trigger: { global: "useCardAfter" },
				filter(event, player) {
					return player.getStorage("olfendi_tag").includes(event);
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const { name } = event;
					player.unmarkAuto(name, [trigger]);
					if (!player.getStorage(name).length) {
						player.removeSkill(name);
					}
				},
				mod: {
					cardEnabled(card, player) {
						if (!card?.cards?.length || card.cards?.some(i => !i.hasGaintag("olfendi_tag"))) {
							return false;
						}
						if (get.itemtype(card) == "card") {
							if (!card.hasGaintag("olfendi_tag")) {
								return false;
							}
						}
					},
					cardRespondable(card, player) {
						return lib.skill.olfendi_tag.mod.cardEnabled.apply(this, arguments);
					},
					cardSavable(card, player) {
						return lib.skill.olfendi_tag.mod.cardEnabled.apply(this, arguments);
					},
				},
			},
		},
	},
	oljuxiang: {
		audio: 2,
		trigger: {
			player: "gainAfter",
			global: "loseAsyncAfter",
		},
		usable: 1,
		filter(event, player) {
			const evt = event.getParent("phaseDraw");
			if (evt?.name == "phaseDraw") {
				return false;
			}
			const hs = player.getCards("h"),
				cards = event.getg(player).filter(i => hs.includes(i));
			return cards.length && cards.every(card => lib.filter.cardDiscardable(card, player, "oljuxiang"));
		},
		check(event, player) {
			const target = _status.currentPhase;
			if (!target || get.attitude(player, target) <= 0) {
				return false;
			}
			const evt = event.getParent("phase");
			if (!evt || !evt.phaseList.some((phase, index) => index >= evt.num && phase.startsWith("phaseUse"))) {
				return false;
			}
			if (target.getCardUsable({ name: "sha" }) >= target.countCards("hs", "sha")) {
				return false;
			}
			if (!target.hasValueTarget({ name: "sha" })) {
				return false;
			}
			const hs = player.getCards("h"),
				cards = event.getg(player).filter(i => hs.includes(i));
			return cards.reduce((val, card) => val + get.value(card), 0) < 10;
		},
		prompt2(event, player) {
			const hs = player.getCards("h"),
				cards = event.getg(player).filter(i => hs.includes(i)),
				target = _status.currentPhase;
			let str = `弃置${get.translation(cards)}`;
			if (target?.isIn()) {
				str = `${str}，然后令${get.translation(target)}本回合出杀次数+${cards.length}`;
			}
			return str;
		},
		async content(event, trigger, player) {
			const hs = player.getCards("h"),
				cards = trigger.getg(player).filter(i => hs.includes(i));
			await player.modedDiscard(cards);
			const target = _status.currentPhase;
			if (target?.isIn()) {
				player.line(target);
				target.addTempSkill("oljuxiang_sha");
				target.addMark("oljuxiang_sha", cards.length, false);
			}
		},
		subSkill: {
			sha: {
				charlotte: true,
				intro: { content: "使用【杀】的次数上限+#" },
				onremove: true,
				mod: {
					cardUsable(card, player, num) {
						if (card.name == "sha") {
							return num + player.countMark("oljuxiang_sha");
						}
					},
				},
			},
		},
	},
};

export const translate = {
	ol_jsrg_zhujun: "闪朱儁",
	ol_jsrg_zhujun_prefix: "闪",
	olfendi: "分敌",
	olfendi_info: "你使用【杀】指定唯一目标后，可以展示其至多X张手牌（X为你的体力上限）。若如此做，直到此【杀】结算结束，其只能使用或打出对应实体牌全为这些牌的牌，且此【杀】对其造成伤害后，你获得其手牌或弃牌堆中的这些牌。",
	oljuxiang: "拒降",
	oljuxiang_info: "每回合限一次，你于摸牌阶段外获得牌后，可以弃置这些牌，令当前回合角色本回合出【杀】次数+X（X为你以此法弃置的牌数）。",
	"#olfendi1": "善攻者，敌不知其所守，是以围师必阙！",
	"#olfendi2": "我若撤围以回城，贼必自出而意散。",
	"#oljuxiang1": "非讨之无以惩恶，岂容逆辈乞降？",
	"#oljuxiang2": "利则进战，钝则乞降，逆贼此可行邪？",
	"#ol_jsrg_zhujun:die": "郭多竖子，恨不能悬头见你殁亡之日……",
};

export const characterTitle = {
	ol_jsrg_zhujun: "征无遗虑",
};

export const rank = "am";

export const rarity = "epic";
