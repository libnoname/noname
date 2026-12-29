import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_yinhu: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["olyinhu"],
	},
};

export const skill = {
	olyinhu: {
		audio: true,
		enable: "phaseUse",
		filter(event, player) {
			return player.hasCard(card => get.info("olyinhu").filterCard(card, player), "he");
		},
		filterCard(card, player) {
			if (!lib.filter.cardDiscardable(card, player)) {
				return false;
			}
			return !player.getStorage("olyinhu_used").some(cardx => get.type2(cardx[2]) === get.type2(card));
		},
		filterTarget: lib.filter.notMe,
		check(card) {
			return 8 - get.value(card);
		},
		position: "he",
		async content(event, trigger, player) {
			const [card] = event.cards;
			player.addTempSkill("olyinhu_used", "phaseUseAfter");
			player.markAuto("olyinhu_used", [[get.translation(get.type2(card)), "", card.name]]);
			const next = event.target.damage();
			await next;
			if (
				game.getGlobalHistory("everything", evt => {
					return evt.name === "dying" && evt.getParent(next.name) === next;
				}).length > 0
			) {
				player.tempBanSkill("olyinhu");
			}
		},
		ai: {
			order: 7,
			result: {
				player(player, target) {
					return get.damageEffect(target, player, player);
				},
			},
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
				intro: {
					name: "弃置过的牌",
					mark(dialog, content = []) {
						if (content.length) {
							dialog.addSmall([content, "vcard"]);
						}
					},
				},
			},
		},
	},
};

export const translate = {
	ol_yinhu: "寅虎",
	olyinhu: "寅虎",
	olyinhu_info: "出牌阶段每种类别限一次，你可以弃置一张牌，然后对一名其他角色造成1点伤害。若有角色因此进入濒死状态，则此技能于本回合失效。",
	"#olyinhu": "尝尝我的厉害吧！",
	"#ol_yinhu:die": "百兽之王，也有终老……",
};

export const characterTitle = {
	ol_yinhu: "十二生肖",
};

export const rank = "am";

export const rarity = "legend";
