import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_huangzu: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["dcjinggong", "dcxiaojuan"],
	},
};

export const skill = {
	//黄祖
	dcjinggong: {
		audio: 2,
		enable: "chooseToUse",
		locked: false,
		mod: {
			targetInRange(card) {
				if (card.storage && card.storage.dcjinggong) {
					return true;
				}
			},
		},
		viewAsFilter(player) {
			return player.hasCard(card => {
				return get.type(card) === "equip";
			}, "ehs");
		},
		position: "hes",
		filterCard: { type: "equip" },
		viewAs: {
			name: "sha",
			storage: { dcjinggong: true },
		},
		check(card) {
			return 6 - get.value(card);
		},
		ai: {
			respondSha: true,
			skillTagFilter(player) {
				return player.hasCard(card => {
					return get.type(card) === "equip";
				}, "ehs");
			},
		},
		group: "dcjinggong_base",
		subSkill: {
			base: {
				trigger: { player: "useCard1" },
				forced: true,
				popup: false,
				firstDo: true,
				filter(event, player) {
					return event.skill === "dcjinggong" && event.targets.length > 0;
				},
				async content(event, trigger, player) {
					trigger.baseDamage = Math.min(5, get.distance(player, trigger.targets[0]));
				},
			},
		},
	},
	dcxiaojuan: {
		audio: 2,
		trigger: { player: "useCardToPlayered" },
		logTarget: "target",
		filter(event, player) {
			return event.targets.length === 1 && player !== event.target && event.target.countCards("h") > 1;
		},
		check(event, player) {
			const target = event.target;
			if (get.attitude(player, target) >= 0) {
				return false;
			}
			if (get.color(event.card) === "none") {
				return true;
			}
			return Math.floor(target.countCards("h") / 2) >= Math.floor(player.countCards("h") / 2);
		},
		async content(event, trigger, player) {
			const target = trigger.target;
			event.target = target;
			const num = Math.floor(target.countCards("h") / 2);
			if (num <= 0) {
				return;
			}
			const result = await player
				.discardPlayerCard({
					target,
					position: "h",
					selectButton: num,
					forced: true,
				})
				.forResult();
			const suit = get.suit(trigger.card);
			if (!result.bool || !lib.suit.includes(suit) || player.countCards("h") <= 1) {
				return;
			}
			if (!result.cards.some(card => get.suit(card, target) === suit)) {
				return;
			}
			if (player.hasCards("h")) {
				await player.chooseToDiscard({ position: "h", selectCard: 1, forced: true });
			}
		},
	},
};

export const translate = {
	dc_huangzu: "黄祖",
	dcjinggong: "精弓",
	dcjinggong_info: "你可以将一张装备牌当做无距离限制的【杀】使用。当你声明使用此【杀】后，你将此【杀】的伤害值基数改为X（X为你至此【杀】第一个目标角色的距离且至多为5）。",
	dcxiaojuan: "骁隽",
	dcxiaojuan_info: "当你使用牌指定其他角色为唯一目标后，你可以弃置其一半的手牌（向下取整）。若这些牌中有与你使用牌花色相同的牌，则你弃置一张手牌。",
	"#dcjinggong1": "屈臂发弓，亲射猛虎。",
	"#dcjinggong2": "幼习弓弩，正为此时！",
	"#dcxiaojuan1": "骁锐敢斗，威震江夏！",
	"#dcxiaojuan2": "得隽为雄，气贯大江！",
	"#dc_huangzu:die": "周瑜小儿，竟破了我的埋伏？",
};

export const characterTitle = {
	dc_huangzu: "引江为弣",
};

export const rank = "bm";

export const rarity = "rare";
