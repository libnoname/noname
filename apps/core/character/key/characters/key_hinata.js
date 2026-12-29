import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_hinata: {
		sex: "male",
		group: "key",
		hp: 4,
		skills: ["hinata_qiulve", "hinata_ehou"],
		names: "日向|秀树",
	},
};

export const skill = {
	//日向秀树
	hinata_qiulve: {
		audio: 2,
		enable: ["chooseToUse", "chooseToRespond"],
		viewAsFilter(player) {
			return (
				player.countCards("hes", card => {
					return get.type(card) != "basic";
				}) > 0
			);
		},
		viewAs: { name: "sha" },
		filterCard(card, player) {
			return get.type(card) != "basic";
		},
		locked: false,
		position: "hes",
		check(card) {
			let val = get.value(card);
			if (val >= 6) {
				return 0;
			}
			if (get.color(card) == "black") {
				return 12 - val;
			}
			return 6 - val;
		},
		mod: {
			targetInRange(card, player, target) {
				if (_status.event.skill == "hinata_qiulve") {
					return true;
				}
			},
		},
		group: "hinata_qiulve_clear",
		ai: {
			respondSha: true,
			skillTagFilter(player) {
				return (
					player.countCards("hes", card => {
						return get.type(card) != "basic";
					}) > 0
				);
			},
		},
	},
	hinata_qiulve_clear: {
		trigger: { player: "useCard1" },
		firstDo: true,
		silent: true,
		filter(event, player) {
			return event.skill == "hinata_qiulve";
		},
		async content(event, trigger, player) {
			if (get.color(trigger.card) == "red") {
				trigger.directHit.addArray(game.players);
			} else if (trigger.addCount !== false) {
				trigger.addCount = false;
				const stat = player.getStat().card;
				const name = trigger.card.name;
				if (typeof stat[name] == "number") {
					stat[name]--;
				}
			}
		},
	},
	hinata_ehou: {
		audio: 2,
		trigger: { global: "useCardAfter" },
		//这个也是chooseToUse 改不了
		direct: true,
		filter(event, player) {
			return player != event.player && event.targets && event.targets.includes(player) && (_status.connectMode || player.hasSha());
		},
		clearTime: true,
		async content(event, trigger, player) {
			const result = await player
				.chooseToUse({
					logSkill: "hinata_ehou",
					preTarget: trigger.player,
					prompt: "是否发动【扼喉】，对" + get.translation(trigger.player) + "使用一张【杀】？",
					filterCard(card, player) {
						return get.name(card) == "sha" && lib.filter.filterCard.apply(this, arguments);
					},
					filterTarget(card, player, target) {
						return target == _status.event.preTarget && lib.filter.filterTarget.apply(this, arguments);
					},
					addCount: false,
				})
				.forResult();
			if (
				result.bool &&
				player.getHistory("sourceDamage", function (evt) {
					return evt.getParent(4) == event;
				}).length
			) {
				await player.draw();
			}
		},
	},
};

export const translate = {
	key_hinata: "日向秀树",
	hinata_qiulve: "球略",
	hinata_qiulve_info: "你可以将一张非基本牌当做【杀】使用或打出（无距离限制）。你以此法使用的红色【杀】不可被响应，黑色【杀】不计入使用次数限制。",
	hinata_ehou: "扼喉",
	hinata_ehou_info: "其他角色对你使用的牌结算完成后，你可对其使用一张【杀】。若此【杀】造成伤害，则你摸一张牌。",
	"#hinata_qiulve1": "１番、お前な",
	"#hinata_qiulve2": "よっしゃー！俺も続くぜ！",
	"#hinata_ehou1": "てめぇ、何様だよぉぉぉーーーっ！！",
	"#hinata_ehou2": "そっっっいうのが一番むかつくんだよっ！！！",
	"#key_hinata:die": "呜哇啊啊啊啊啊啊啊啊——————————",
};

export const rank = "bp";

export const rarity = "legend";
