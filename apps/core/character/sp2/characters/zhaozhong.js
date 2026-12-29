import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhaozhong: {
		sex: "male",
		group: "qun",
		hp: 6,
		skills: ["yangzhong", "huangkong"],
	},
};

export const skill = {
	//赵忠
	yangzhong: {
		audio: 2,
		trigger: {
			source: "damageSource",
			player: "damageEnd",
		},
		direct: true,
		filter(event, player) {
			const target = event.player;
			const source = event.source;
			if (player !== source && !player.hasSkill("yangzhong")) {
				return false;
			}
			if (!target || !source || !target.isIn() || !source.isIn()) {
				return false;
			}
			return source.countCards("he") > 1;
		},
		async content(event, trigger, player) {
			const next = trigger.source.chooseToDiscard({
				prompt: `是否对${get.translation(trigger.player)}发动【殃众】？`,
				prompt2: "弃置两张牌，并令其失去1点体力",
				position: "he",
				selectCard: 2,
				ai: card => {
					const evt = _status.event;
					if (get.attitude(evt.player, evt.getTrigger().player) >= 0) {
						return 0;
					}
					return 7 - get.value(card);
				},
			});
			next.logSkill = ["yangzhong", trigger.player];
			const result = await next.forResult();
			if (result.bool) {
				await trigger.player.loseHp();
			}
		},
	},
	huangkong: {
		audio: 2,
		trigger: { target: "useCardToTargeted" },
		forced: true,
		filter(event, player) {
			if (player === _status.currentPhase || player.hasCards("h")) {
				return false;
			}
			return event.card.name === "sha" || get.type(event.card, null, false) === "trick";
		},
		async content(event, trigger, player) {
			await player.draw(2);
		},
	},
};

export const translate = {
	zhaozhong: "赵忠",
	yangzhong: "殃众",
	yangzhong_info: "当你造成或受到伤害后，若受伤角色和伤害来源均存活，则伤害来源可弃置两张牌，然后令受伤角色失去1点体力。",
	huangkong: "惶恐",
	huangkong_info: "锁定技，当你于回合外成为【杀】或普通锦囊牌的目标后，若你没有手牌，则你摸两张牌。",
	"#yangzhong1": "宦祸所起，池鱼所终！",
	"#yangzhong2": "窃权利己，弄祸殃众！",
	"#huangkong1": "满腹忠心，如履薄冰！",
	"#huangkong2": "咱家乃皇帝之母，能有什么坏心思？",
	"#zhaozhong:die": "咱家忠心可鉴啊！！",
};

export const characterTitle = {
	zhaozhong: "骄纵窃幸",
};

export const characterIntro = {
	zhaozhong: "赵忠（？—189年），安平人，东汉末年宦官，赵延之兄。桓帝、灵帝时，历为小黄门、中常侍、大长秋、车骑将军等职，封都乡侯。在职时以搜刮暴敛、骄纵贪婪见称，灵帝极为宠信，常谓“赵常侍是我母”。中平六年（189年），何进谋诛宦官，事泄，他和其余几个常侍设计伏杀何进，袁绍、袁术等人闻何进被杀，入宫杀尽宦官，后捕杀赵忠。",
};

export const rank = "bm";

export const rarity = "rare";
