import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xin_hansui: {
		sex: "male",
		group: "qun",
		hp: 4,
		maxHp: 4,
		hujia: 1,
		skills: ["xinniluan", "xiaoxi_hansui"],
		dieAudios: ["hansui"],
	},
};

export const skill = {
	//韩遂
	xinniluan: {
		audio: "niluan",
		trigger: { global: "phaseJieshuBegin" },
		direct: true,
		filter(event, player) {
			const target = event.player;
			if (!target.isIn() || !target.hasHistory("useCard", evt => evt.targets?.some(targetx => targetx != target))) {
				return false;
			}
			if (get.mode() == "versus" && _status.mode == "two") {
				return player.getEnemies().includes(target);
			}
			return player != target;
		},
		clearTime: true,
		async content(event, trigger, player) {
			const result = await player
				.chooseToUse({
					logSkill: "xinniluan",
					preTarget: trigger.player,
					prompt: "是否发动【逆乱】，对" + get.translation(trigger.player) + "使用一张【杀】？",
					filterCard(card, player) {
						return get.name(card) == "sha" && lib.filter.filterCard.apply(this, arguments);
					},
					filterTarget(card, player, target) {
						return target == _status.event.preTarget && lib.filter.targetEnabled.apply(this, arguments);
					},
					addCount: false,
				})
				.forResult();
			if (
				result.bool &&
				player.getHistory("sourceDamage", function (evt) {
					return evt.getParent(4) == event;
				}).length &&
				trigger.player.countDiscardableCards(player, "he") > 0
			) {
				const discardEvent = player.discardPlayerCard(trigger.player, true, "he");
				discardEvent.boolline = true;
				await discardEvent;
			}
		},
	},
	xiaoxi_hansui: {
		audio: 2,
		enable: ["chooseToRespond", "chooseToUse"],
		filterCard(card, player) {
			return get.color(card) == "black";
		},
		position: "hse",
		viewAs: { name: "sha" },
		viewAsFilter(player) {
			if (!player.countCards("hse", { color: "black" })) {
				return false;
			}
		},
		prompt: "将一张黑色牌当杀使用或打出",
		check(card) {
			return 4.5 - get.value(card);
		},
		ai: {
			skillTagFilter(player) {
				if (!player.countCards("hes", { color: "black" })) {
					return false;
				}
			},
			respondSha: true,
		},
	},
};

export const translate = {
	xin_hansui: "手杀韩遂",
	xin_hansui_prefix: "手杀",
	xinniluan: "逆乱",
	xinniluan_info: "其他角色的结束阶段，若其本回合对除其以外的角色使用过牌，则你可以对其使用一张【杀】。若以此法使用的【杀】造成伤害，则你弃置其一张牌。",
	xinniluan_info_versus_two: "敌方角色的结束阶段，若其本回合对除其以外的角色使用过牌，则你可以对其使用一张【杀】。若以此法使用的【杀】造成伤害，则你弃置其一张牌。",
	xiaoxi_hansui: "骁袭",
	xiaoxi_hansui_info: "你可以将一张黑色牌当做【杀】使用或打出。",
	"#xiaoxi_hansui1": "打你个措手不及！",
	"#xiaoxi_hansui2": "两军交战，勇者为胜！",
};

export const characterTitle = {
	xin_hansui: "雄踞北疆",
};

export const rank = "a";

export const rarity = "legend";
