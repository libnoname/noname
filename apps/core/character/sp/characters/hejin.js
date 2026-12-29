import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	hejin: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["mouzhu", "olyanhuo"],
	},
};

export const skill = {
	olyanhuo: {
		audio: "yanhuo",
		trigger: { player: "die" },
		forceDie: true,
		filter(event, player) {
			if (!event.source || !event.source.isIn() || !event.source.countCards("he")) {
				return false;
			}
			return player.countCards("he") > 0;
		},
		check(event, player) {
			return get.effect(event.source, { name: "guohe_copy2" }, player, player) > 0;
		},
		logTarget: "source",
		skillAnimation: true,
		animationColor: "thunder",
		async content(event, trigger, player) {
			player.discardPlayerCard({ target: trigger.source, position: "he", selectButton: [1, player.countCards("he")], forced: true }).set("forceDie", true);
		},
	},
	//新1v1
	yanhuo: {
		audio: 2,
		trigger: { player: "die" },
		forceDie: true,
		filter(event, player) {
			return player.countCards("he") > 0;
		},
		direct: true,
		skillAnimation: true,
		animationColor: "thunder",
		async content(event, trigger, player) {
			const next = player
				.chooseTarget(get.prompt2("yanhuo"), function (card, player, target) {
					return target != player && target.countDiscardableCards(player, "he") > 0;
				})
				.set("forceDie", true);
			next.ai = function (target) {
				return -target.countCards("he") * get.attitude(player, target);
			};
			const result = await next.forResult();
			if (result.bool) {
				const target = result.targets[0];
				event.target = target;
				player.logSkill("yanhuo", target);
				event.count = player.countCards("he");
			} else {
				event.finish();
				return;
			}
			while (event.target.countDiscardableCards(player, "he")) {
				player.line(event.target);
				await player.discardPlayerCard(event.target, "he", true).set("forceDie", true);
				event.count--;
				if (!event.count) {
					break;
				}
			}
		},
	},
	mouzhu: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return target != player && target.countCards("h") > 0;
		},
		async content(event, trigger, player) {
			const target = event.target;
			if (!player.isIn() || !target.countGainableCards(player, "h")) {
				return;
			}
			await target.chooseToGive(player, "h", true);
			if (!player.isIn() || player.countCards("h") <= target.countCards("h")) {
				return;
			}
			let list = ["sha", "juedou"].filter(name => target.canUse(get.autoViewAs({ name }, []), player, false)),
				result;
			if (!list.length) {
				return;
			} else if (list.length == 1) {
				result = { control: list[0] };
			} else {
				result = await target
					.chooseControl(list)
					.set("prompt", "对" + get.translation(player) + "使用一张【杀】或【决斗】。")
					.set("ai", function (event, player) {
						const target = event.player;
						return get.effect(player, { name: "sha" }, target, target) >= get.effect(player, { name: "juedou" }, target, target) ? "sha" : "juedou";
					})
					.forResult();
			}
			if (result?.control) {
				await target.useCard({ name: result.control, isCard: true }, player, "noai");
			}
		},
		ai: {
			order: 7,
			result: {
				target: -1.2,
				player(player, target) {
					if (target.countCards("h") - player.countCards("h") > 1) {
						return 1;
					}
					if (get.damageEffect(target, player, player, player) > 0) {
						return 1;
					}
					if (player.hp > 3 || (player.countCards("h", "sha") && player.countCards("h", "shan"))) {
						return 0;
					}
					if (player.hp > 2) {
						return -1.1;
					}
					return -2;
				},
			},
		},
	},
};

export const translate = {
	hejin: "何进",
	mouzhu: "谋诛",
	mouzhu_info: "出牌阶段限一次，你可以令一名有手牌的其他角色交给你一张手牌。然后若你的手牌数大于其，其选择视为对你使用一张【杀】或【决斗】。",
	yanhuo: "延祸",
	yanhuo_info: "当你死亡时，你可以依次弃置一名其他角色的X张牌（X为你的牌数）。",
	olyanhuo: "延祸",
	olyanhuo_info: "当你死亡时，你可以弃置杀死你的角色至多X张牌（X为你的牌数）。",
	"#mouzhu1": "宦官专权，今必诛之。",
	"#mouzhu2": "汝等罪大恶极，快快伏法。",
	"#yanhuo1": "乱世，才刚刚开始……",
	"#yanhuo2": "你很快就笑不出来了……",
	"#hejin:die": "不能遗祸世间……",
};

export const characterTitle = {
	hejin: "色厉内荏",
};

export const characterIntro = {
	hejin: "何进（？~189年），字遂高，南阳郡宛县（今河南南阳市宛城区）人。东汉时期外戚大臣，灵思皇后之兄。初以妹妹有宠，拜为郎中，出任虎贲中郎将、颍川太守，迁侍中、将作大匠、河南尹。黄巾起义时，拜为大将军，总镇京师，发现并镇压马元义的密谋，封为慎侯。为张大威望，在京师讲武结营，置西园八校尉。汉灵帝驾崩后，粉碎了中常侍蹇硕拥立皇子刘协的图谋，听从袁绍之言，博征智谋之士，内借元舅之资，外据辅政之权，独揽朝中大权。中平六年（189），不纳陈琳和曹操劝谏，阴结军阀董卓，联合袁绍谋诛宦竖。事情败露后，为中常侍张让等人损害，其后代是魏晋高门士族南阳何氏。",
};

export const rank = "b";

export const rarity = "rare";
