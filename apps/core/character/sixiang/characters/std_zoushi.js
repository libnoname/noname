import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_zoushi: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["stdhuoshui", "stdqingcheng"],
		names: "邹|null",
	},
};

export const skill = {
	//邹氏
	stdhuoshui: {
		audio: "rehuoshui",
		trigger: { global: "damageBegin3" },
		filter(event, player) {
			return event.player != player && event.player.countCards("j");
		},
		forced: true,
		async content(event, trigger, player) {
			trigger.num++;
		},
	},
	stdqingcheng: {
		audio: "reqingcheng",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			if (player.hasJudge("lebu")) {
				return false;
			}
			return player.countCards("hes", card => get.info("stdqingcheng").filterCard(card, player)) > 1;
		},
		filterCard(card, player) {
			return get.type2(card, player) != "trick" && get.color(card, player) == "red";
		},
		position: "he",
		selectCard: 2,
		filterTarget(card, player, target) {
			return target != player && target.canAddJudge("lebu");
		},
		filterOk() {
			const {
					cards,
					targets: [target],
				} = ui.selected,
				player = get.player(),
				canAdd = (current, card) => {
					const lebu = get.autoViewAs({ name: "lebu", cards: [card] }, [card]);
					return lib.filter.judge(lebu, player, current);
				};
			return canAdd(player, cards[0]) && canAdd(target, cards[1]);
		},
		check(card) {
			return 8 - get.value(card);
		},
		discard: false,
		lose: false,
		delay: false,
		async content(event, trigger, player) {
			const { cards } = event;
			const targets = [player, event.target].sortBySeat();
			for (let i = 0; i < cards.length; i++) {
				const card = get.autoViewAs({ name: "lebu", cards: [cards[i]] }),
					target = targets[i];
				if ((player == target && player.canAddJudge(card)) || (player != target && player.canUse(card, target))) {
					await player.useCard(card, [cards[i]], targets[i]);
				}
			}
		},
		ai: {
			order: 8,
			result: {
				target(player, target) {
					return get.effect(target, { name: "lebu" }, player, target);
				},
			},
		},
	},
};

export const translate = {
	std_zoushi: "标邹氏",
	std_zoushi_prefix: "标",
	stdhuoshui: "祸水",
	stdhuoshui_info: "锁定技，判定区有牌的其他角色受到的伤害+1。",
	stdqingcheng: "倾城",
	stdqingcheng_info: "出牌阶段限一次，你可以将两张红色非锦囊牌当两张【乐不思蜀】对你和一名其他角色使用。",
};

export const characterTitle = {
	std_zoushi: "抱琴抚秋",
};

export const rank = "b";

export const rarity = "rare";
