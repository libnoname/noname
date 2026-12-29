import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	quancong: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["yaoming"],
	},
};

export const skill = {
	yaoming: {
		audio: 2,
		trigger: { player: "damageEnd", source: "damageSource" },
		filter(event, player) {
			if (player.hasSkill("yaoming2")) {
				return false;
			}
			var nh = player.countCards("h");
			return game.hasPlayer(function (current) {
				return current.countCards("h") != nh;
			});
		},
		async cost(event, trigger, player) {
			const nh = player.countCards("h");
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2("yaoming"),
					filterTarget(card, player, target) {
						return _status.event.nh != target.countCards("h");
					},
					ai(target) {
						const att = get.attitude(_status.event.player, target);
						if (target.countCards("h") > _status.event.nh) {
							return -att;
						}
						return att;
					},
				})
				.set("nh", nh)
				.forResult();
		},
		logTarget: "targets",
		async content(event, trigger, player) {
			player.addTempSkill("yaoming2");
			const target = event.targets[0];
			if (target.countCards("h") < player.countCards("h")) {
				await target.draw();
			} else {
				await target.discard({
					cards: [target.getCards("h").randomGet()],
				});
			}
		},
		ai: {
			expose: 0.2,
		},
	},
	yaoming2: {},
};

export const translate = {
	quancong: "全琮",
	yaoming: "邀名",
	yaoming_info: "每回合限一次，当你造成或受到伤害后，你可以选择一项：1. 弃置手牌数大于你的一名角色的一张手牌；2. 令手牌数小于你的一名角色摸一张牌。",
	"#yaoming1": "民不足食，何以养军？",
	"#yaoming2": "看我如何以无用之力换己所需，哈哈哈！",
	"#quancong:die": "儿啊，好好报答吴王知遇之恩……",
};

export const characterTitle = {
	quancong: "慕势耀族",
};

export const characterIntro = {
	quancong: "吴国名将，孙策进兵江东时归顺之，深得孙权赏识，孙权甚至将孙鲁班许配之。",
};

export const rank = "c";

export const rarity = "junk";
