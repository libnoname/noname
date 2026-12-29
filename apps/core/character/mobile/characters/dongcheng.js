import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dongcheng: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["chengzhao"],
	},
};

export const skill = {
	chengzhao: {
		audio: 2,
		trigger: { global: "phaseJieshuBegin" },
		filter(event, player) {
			let num = 0;
			player.checkHistory("gain", function (evt) {
				num += evt.cards.length;
			});
			if (num < 2) {
				return false;
			}
			return player.hasCards("h") && game.hasPlayer(current => current.canCompare(player));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
					return player.canCompare(target);
				})
				.set("ai", target => {
					const player = get.player();
					return -get.attitude(player, target) / target.countCards("h");
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const result = await player.chooseToCompare(target).forResult();
			if (result?.bool) {
				const card = { name: "sha", isCard: true, storage: { chengzhao: true } };
				if (player.canUse(card, target, false)) {
					player.addTempSkill(event.name + "_effect");
					await player.useCard(card, target, false);
				}
			}
		},
		subSkill: {
			effect: {
				charlotte: true,
				ai: {
					unequip: true,
					skillTagFilter(player, tag, arg) {
						if (!arg?.card?.storage?.chengzhao) {
							return false;
						}
					},
				},
			},
		},
	},
};

export const translate = {
	dongcheng: "手杀董承",
	dongcheng_prefix: "手杀",
	chengzhao: "承诏",
	chengzhao_info: "一名角色的结束阶段，若你于本回合内获得了至少两张牌，则你可以与一名角色拼点。若你赢，你视为对其使用一张无视防具的【杀】。",
	"#chengzhao1": "定当为皇上诛杀首害！",
	"#chengzhao2": "此诏字字诛心，岂能不斩曹贼！",
	"#dongcheng:die": "九泉之下，我等着你曹贼到来！",
};

export const characterTitle = {
	dongcheng: "沥胆卫汉",
};

export const characterIntro = {
	dongcheng: "董承（？~200年），字号不详，冀州河间人（今河北献县）人。东汉末年外戚大臣，汉灵帝母亲董太后侄子，汉献帝嫔妃董贵人之父。初从西凉军，为董卓女婿牛辅部曲。护卫汉献帝刘协从长安东归洛阳，拜为卫将军，受封列侯。建安四年（199年），拜车骑将军。自称领受汉献帝衣带诏，联合刘备、种辑、吴子兰、王子服、吴硕等人密谋诛杀曹操。五年正月，图谋泄露，董承诸人及董贵人全部遇害。",
};

export const rank = "ap";

export const rarity = "legend";
