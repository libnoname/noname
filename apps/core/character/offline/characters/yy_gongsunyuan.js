import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yy_gongsunyuan: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["yyxuanshi", "yyxiongye"],
		isZhugong: true,
		names: "公孙|渊",
	},
};

export const skill = {
	//公孙渊
	yyxuanshi: {
		enable: "phaseUse",
		filter(event, player) {
			return player.hasCards("h") && player.countCards("h", { color: "red" }) === player.countCards("h", { color: "black" });
		},
		filterTarget(card, player, target) {
			return target !== player && target.hasCards("hej");
		},
		usable: 2,
		delay: false,
		async content(event, trigger, player) {
			const target = event.target;
			await player.showHandcards(get.translation(player) + "对" + get.translation(target) + "发动了【旋势】");
			await player.gainPlayerCard({ target, position: "hej", forced: true });
		},
		ai: {
			order: 20,
			result: {
				player(player, target) {
					return get.effect(target, { name: "shunshou" }, player, player);
				},
			},
		},
	},
	yyxiongye: {
		zhuSkill: true,
		enable: "phaseUse",
		selectCard() {
			if (ui.selected.targets.length) {
				return [ui.selected.targets.length, Infinity];
			}
			return [1, Infinity];
		},
		selectTarget: () => ui.selected.cards.length,
		filterTarget(card, player, target) {
			return target !== player && target.group === "qun" && player.hasZhuSkill("yyxiongye", target);
		},
		filterCard: true,
		check(card) {
			if (get.tag(card, "recover")) {
				return 0;
			}
			return 7 - get.value(card);
		},
		position: "h",
		complexCard: true,
		discard: false,
		lose: false,
		delay: false,
		multitarget: true,
		multiline: true,
		usable: 1,
		async content(event, trigger, player) {
			await game
				.loseAsync({
					gain_list: Array.from({ length: event.targets.length }).map((_, i) => [event.targets[i], event.cards[i]]),
					giver: player,
					player: player,
					cards: event.cards,
					animate: "giveAuto",
				})
				.setContent("gaincardMultiple");
			for (const i of event.targets.sortBySeat()) {
				await i.damage();
			}
		},
		ai: {
			order: 5,
			result: {
				player(player, target) {
					return get.damageEffect(target, player, player);
				},
			},
		},
	},
};

export const translate = {
	yy_gongsunyuan: "燕幽公孙渊",
	yy_gongsunyuan_prefix: "燕幽",
	yyxuanshi: "旋势",
	yyxuanshi_info: "出牌阶段限两次，若你的红色手牌和黑色手牌数相同，则你可以展示所有手牌并获得一名其他角色区域里的一张牌。",
	yyxiongye: "凶业",
	yyxiongye_info: "主公技，出牌阶段限一次，你可以交给任意名其他群势力角色各一张手牌，然后依次对这些角色各造成1点伤害。",
};

export const characterTitle = {
	yy_gongsunyuan: "逐鹿天下",
};

export const rank = "bp";

export const rarity = "rare";
