import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	o_tanshihuai: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["mblianzhan", "mbkoulve"],
		names: "null|檀石槐",
	},
};

export const skill = {
	//缘檀石槐
	mblianzhan: {
		audio: 2,
		trigger: {
			player: "useCardAfter",
		},
		filter(event, player) {
			return event.card.name == "sha" && typeof get.number(event.card) == "number" && event.targets?.length == 1 && event.targets[0]?.isIn();
		},
		direct: true,
		async content(event, trigger, player) {
			const {
				targets: [target],
				card,
			} = trigger;
			player.addTempSkill(`${event.name}_draw`);
			const result = await player
				.chooseToUse(get.prompt2(event.name, target).replace("更大", `大于${get.number(card)}`))
				.set("num", get.number(card))
				.set("targetx", target)
				.set("filterCard", (card, player, event) => {
					return get.number(card) > get.event().num && get.name(card) == "sha" && lib.filter.filterCard(card, player, event);
				})
				.set("filterTarget", function (card, player, target) {
					const { targetx } = get.event();
					if (!ui.selected.targets?.includes(targetx) && target != targetx) {
						return false;
					}
					return lib.filter.targetEnabled.call(this, card, player, target);
				})
				.set("addCount", false)
				.set("logSkill", event.name)
				.forResult();
		},
		locked: false,
		mod: {
			aiOrder(player, card, num) {
				if (get.event().name == "chooseToUse" && get.name(card) == "sha") {
					const numx = get.number(card) || 13;
					return num + 13 - numx;
				}
			},
		},
		subSkill: {
			draw: {
				charlotte: true,
				forced: true,
				popup: false,
				trigger: {
					player: "useCard",
				},
				filter(event, player) {
					const evt = event.getParent(2);
					return evt?.name == "mblianzhan" && evt?.player == player;
				},
				async content(event, trigger, player) {
					await player.draw();
				},
			},
		},
	},
	mbkoulve: {
		audio: 2,
		forced: true,
		trigger: {
			player: "gainBegin",
		},
		filter(event, player) {
			return event.getParent("phaseDraw")?.player != player;
		},
		async content(event, trigger, player) {
			trigger.gaintag.add(event.name);
		},
		mod: {
			ignoredHandcard(card, player) {
				if (card.hasGaintag("mbkoulve")) {
					return true;
				}
			},
			cardDiscardable(card, player, name) {
				if (card.hasGaintag("mbkoulve") && name == "phaseDiscard") {
					return false;
				}
			},
			cardname(card, player) {
				const event = get.event();
				if (!["chooseToUse", "chooseToRespond"].includes(event.name)) {
					return;
				}
				if (get.itemtype(card) === "card" && card.hasGaintag("mbkoulve")) {
					return "sha";
				}
			},
			cardnature(card, player) {
				const event = get.event();
				if (!["chooseToUse", "chooseToRespond"].includes(event.name)) {
					return;
				}
				if (get.itemtype(card) === "card" && card.hasGaintag("mbkoulve")) {
					return false;
				}
			},
		},
	},
};

export const translate = {
	o_tanshihuai: "缘檀石槐",
	o_tanshihuai_prefix: "缘",
	mblianzhan: "连斩",
	mblianzhan_info: "你使用指定唯一目标的有点数的【杀】结算结束后，你可以对其使用一张点数更大的【杀】（无距离次数限制）并摸一张牌。",
	mbkoulve: "寇掠",
	mbkoulve_info: "锁定技，你于摸牌阶段外获得的手牌不计入手牌上限且只能当做【杀】使用或打出。",
	"#mblianzhan1": "城门已开，还不杀人城去！",
	"#mblianzhan2": "哈哈哈哈，连斩两员，痛快痛快！",
	"#mbkoulve1": "掠其粟米、焚其城郭，使汉人闻我名丧胆！",
	"#mbkoulve2": "血染黄沙、暴尸于野，此战必杀个痛快！",
	"#o_tanshihuai:die": "儿郎们暂退阴山，他日我必卷土重来！",
};

export const characterTitle = {
	o_tanshihuai: "最终恐惧",
};

export const rank = "b";

export const rarity = "rare";
