import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_huangyueying: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["rejizhi", "reqicai"],
	},
};

export const skill = {
	reqicai: {
		audio: 2,
		mod: {
			targetInRange(card, player, target, now) {
				var type = get.type(card);
				if (type == "trick" || type == "delay") {
					return true;
				}
			},
			canBeDiscarded(card, player, target) {
				if (get.position(card) == "e" && get.subtypes(card).some(subtype => ["equip2", "equip5"].includes(subtype)) && player != target) {
					return false;
				}
			},
		},
	},
	rejizhi: {
		audio: 2,
		audioname2: {
			lukang: "rejizhi_lukang",
			zj_lukang: "rejizhi_lukang",
			new_simayi: "rejizhi_new_simayi",
		},
		locked: false,
		trigger: { player: "useCard" },
		frequent: true,
		filter(event) {
			return get.type(event.card, "trick") == "trick" && event.card.isCard;
		},
		init(player) {
			player.storage.rejizhi = 0;
		},
		async content(event, trigger, player) {
			const result = await player.draw("nodelay").forResult();
			event.card = result.cards[0];
			if (get.type(event.card) !== "basic") {
				return;
			}

			const result2 = await player
				.chooseBool(`是否弃置${get.translation(event.card)}并令本回合手牌上限+1？`)
				.set("ai", (evt, player) => _status.currentPhase === player && player.needsToDiscard(-3) && _status.event.value < 6)
				.set("value", get.value(event.card, player))
				.forResult();

			if (result2.bool) {
				await player.discard(event.card);
				player.storage.rejizhi++;
				if (_status.currentPhase === player) {
					player.markSkill("rejizhi");
				}
			}
		},
		ai: {
			threaten: 1.4,
			noautowuxie: true,
		},
		mod: {
			maxHandcard(player, num) {
				return num + player.storage.rejizhi;
			},
		},
		intro: {
			content: "本回合手牌上限+#",
		},
		group: "rejizhi_clear",
		subSkill: {
			clear: {
				trigger: { global: "phaseAfter" },
				silent: true,
				async content(event, trigger, player) {
					player.storage.rejizhi = 0;
					player.unmarkSkill("rejizhi");
				},
			},
		},
	},
	rejizhi_new_simayi: { audio: 1 },
};

export const translate = {
	re_huangyueying: "界黄月英",
	re_huangyueying_prefix: "界",
	rejizhi: "集智",
	rejizhi_info: "当你使用锦囊牌时，你可以摸一张牌。若此牌为基本牌，则你可以弃置之，然后令本回合手牌上限+1。",
	reqicai: "奇才",
	reqicai_info: "锁定技，你使用锦囊牌无距离限制，你装备区内的防具牌和宝物牌不能被其他角色弃置。",
	"#reqicai1": "吾之才学，不逊先生分毫。",
	"#reqicai2": "女子之才，蕙质兰心。",
	"#rejizhi1": "得上通，智集心。",
	"#rejizhi2": "集万千才智，致巧趣鲜用。",
	"#re_huangyueying:die": "我的面容，有吓到你吗？",
};

export const characterTitle = {
	re_huangyueying: "深藏不露",
};

export const rank = "bm";

export const rarity = "rare";
