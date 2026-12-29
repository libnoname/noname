import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ns_lvzhi: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["nsnongquan", "nsdufu"],
		names: "吕|雉",
	},
};

export const skill = {
	nsnongquan: {
		enable: "phaseUse",
		filter(event, player) {
			return player.countCards("h") == 1 && player.canUse("wuzhong", player);
		},
		direct: true,
		delay: 0,
		async content(event, trigger, player) {
			player.useCard({ name: "wuzhong" }, player.getCards("h"), player, "nsnongquan");
		},
		ai: {
			order: 10,
			result: {
				player(player, target) {
					return 10 - get.value(player.getCards("h")[0]);
				},
			},
		},
	},
	nsdufu: {
		trigger: { source: "damageBefore" },
		check(event, player) {
			return event.player.hasSkillTag("maixie");
		},
		direct: true,
		async content(event, trigger, player) {
			let result;

			// step 0
			result = await player
				.chooseTarget(get.prompt2("nsdufu"), (card, player, target) => {
					return target != player;
				})
				.set("ai", target => {
					if (_status.event.bool) {
						return -get.attitude(_status.event.player, target);
					}
					return 0;
				})
				.set("bool", trigger.player.hasSkillTag("maixie_defend"))
				.forResult();

			// step 1
			if (result.bool && result.targets?.length) {
				player.logSkill("nsdufu", result.targets);
				trigger.source = result.targets[0];
			}
		},
	},
};

export const translate = {
	ns_lvzhi: "吕后",
	nsnongquan: "弄权",
	nsnongquan_info: "出牌阶段，你可以将最后一张手牌当作【无中生有】使用。",
	nsdufu: "毒妇",
	nsdufu_info: "每当你即将造成一次伤害时，你可以为此伤害重新指定伤害来源。",
};

export const characterTitle = {
	ns_lvzhi: "#bskystarwuwei",
};

export const rank = "b";

export const rarity = "rare";
