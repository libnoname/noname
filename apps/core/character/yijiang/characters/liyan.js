import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	liyan: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["dcduliang", "fulin"],
	},
};

export const skill = {
	fulin: {
		trigger: { player: "phaseDiscardBegin" },
		audio: 2,
		forced: true,
		async content(event, trigger, player) {
			player.addTempSkill("fulin2", "phaseDiscardAfter");
		},
		group: ["fulin_count", "fulin_reset"],
		subSkill: {
			reset: {
				trigger: { player: ["phaseBefore", "phaseAfter"] },
				silent: true,
				priority: 10,
				async content(event, trigger, player) {
					player.removeGaintag("fulin");
				},
			},
			count: {
				trigger: { player: "gainBegin" },
				audio: "fulin",
				forced: true,
				silent: true,
				filter(event, player) {
					return _status.currentPhase == player;
				},
				async content(event, trigger, player) {
					trigger.gaintag.add("fulin");
				},
			},
		},
		onremove(player) {
			player.removeGaintag("fulin");
		},
	},
	fulin2: {
		mod: {
			ignoredHandcard(card, player) {
				if (card.hasGaintag("fulin")) {
					return true;
				}
			},
			cardDiscardable(card, player, name) {
				if (name == "phaseDiscard" && card.hasGaintag("fulin")) {
					return false;
				}
			},
		},
	},
	duliang: {
		audio: 2,
		usable: 1,
		enable: "phaseUse",
		filterTarget(card, player, target) {
			return player !== target && target.countCards("h") > 0;
		},
		async content(event, trigger, player) {
			const { target } = event;
			await player.gainPlayerCard(target, "h", true);

			const name = get.translation(target);
			const result = await player
				.chooseControl({
					prompt: "督粮",
					choiceList: [`令${name}观看牌堆顶的两张牌，然后获得其中的基本牌`, `令${name}于下个摸牌阶段额外摸一张牌`],
					ai() {
						return Math.random() < 0.5 ? "选项一" : "选项二";
					},
				})
				.forResult();
			if (result.control == "选项一") {
				const cards = get.cards(2);
				await target.viewCards("督粮", cards);

				const cards2 = [];
				const tothrow = [];
				for (const card of cards) {
					if (get.type(card) == "basic") {
						ui.special.appendChild(card);
						cards2.push(card);
					} else {
						tothrow.push(card);
					}
				}
				while (tothrow.length) {
					ui.cardPile.insertBefore(tothrow.pop(), ui.cardPile.firstChild);
				}
				if (cards2.length) {
					await target.gain({
						cards: cards2,
						animate: "draw",
					});
					game.log(target, "获得了" + get.cnNumber(cards2.length) + "张牌");
				}
				game.updateRoundNumber();
				return;
			}
			target.addSkill("duliang2");
			target.updateMarks("duliang2");
			++target.storage.duliang2;
		},
		ai: {
			order: 4,
			result: {
				target: -1,
				player: 0.1,
			},
		},
	},
	duliang2: {
		audio: false,
		trigger: {
			player: "phaseDrawBegin",
		},
		charlotte: true,
		forced: true,
		sourceSkill: "duliang",
		init(player, skill) {
			player.storage[skill] ??= 0;
		},
		onremove: true,
		async content(event, trigger, player) {
			trigger.num += player.storage.duliang2;
			player.removeSkill("duliang2");
		},
		mark: true,
		intro: {
			content: "下个摸牌阶段额外摸#张牌",
		},
	},
};

export const translate = {
	liyan: "李严",
	duliang: "督粮",
	duliang2: "督粮",
	duliang_info: "出牌阶段限一次，你可以获得一名其他角色的一张手牌，然后选择一项：1.令其观看牌堆顶的两张牌，然后获得其中的基本牌；2.令其于下个摸牌阶段额外摸一张牌。",
	fulin: "腹鳞",
	fulin_info: "锁定技，你于回合内得到的牌不计入你本回合的手牌上限。",
	"#duliang1": "告诉丞相，山路难走！请宽限几天。",
	"#duliang2": "粮草已到，请将军验看。",
	"#fulin1": "我乃托孤重臣，却在这儿搞什么粮草！",
	"#fulin2": "丞相，丞相！你们没看见我吗？",
	"#liyan:die": "孔明这一走，我算是没指望了……",
};

export const characterTitle = {
	liyan: "矜风流务",
};

export const characterIntro = {
	liyan: "字正方，蜀汉重臣。初为刘表部下，曹操入主荆州时，李严西奔入蜀。刘备入川，李严率众投降，深得刘备器重，受命与诸葛亮、法正等人一同编制《蜀科》，又率军平定了蜀中盗贼。白帝城托孤，与诸葛亮共受遗诏同扶幼主。其人性格矜高难近，终因督粮不利且谎报实情而被流放，后在当地去世。",
};

export const rank = "bm";

export const rarity = "junk";
