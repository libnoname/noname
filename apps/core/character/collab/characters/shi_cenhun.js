import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	shi_cenhun: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["dcxinggong", "dcbaoshi"],
		names: "岑|昏",
	},
};

export const skill = {
	//食岑昏
	dcbaoshi: {
		trigger: { player: "phaseDrawEnd" },
		async content(event, trigger, player) {
			let cards = [];
			while (true) {
				const next = game.cardsGotoOrdering(get.cards(cards.length > 0 ? 1 : 2));
				await next;
				cards.addArray(next.cards);
				game.log(player, "亮出了", next.cards);
				await player.showCards(get.translation(player) + "亮出的牌", cards);
				let numx = cards.filter(c => !["tao", "jiu"].includes(get.name(c, player))).reduce((sum, card) => sum + get.cardNameLength(card), 0);
				if (numx > 10) {
					return;
				}
				const result = await player
					.chooseControlList(get.translation(event.name) + "：请选择一项（已亮出牌名字数之和为" + numx + "）", ["获得" + get.translation(cards), "再亮出一张牌"], true)
					.set("ai", () => (get.event().numx < 7 ? 1 : 0))
					.set("numx", numx)
					.forResult();
				if (result.index == 0) {
					await player.gain(cards, "gain2");
					break;
				}
			}
		},
	},
	dcxinggong: {
		enable: "phaseUse",
		filter: event => event.dcshixinggong_cards?.length,
		onChooseToUse: event => {
			if (game.online || event.type !== "phase" || event.dcshixinggong_cards) {
				return;
			}
			event.set("dcshixinggong_cards", _status.discarded);
		},
		usable: 1,
		chooseButton: {
			dialog: event => {
				return ui.create.dialog('###兴功###<div class="text center">请选择要从弃牌堆获得的牌</div>', event.dcshixinggong_cards, "hidden");
			},
			select: [1, Infinity],
			allowChooseAll: true,
			check: button => {
				const player = get.player();
				if (player.hasSkillTag("filterDamage") || player.hasSkillTag("nodamage")) {
					return get.value(button.link);
				}
				if (ui.selected.buttons.length >= player.getHp() && get.damageEffect(player, player, player) < 0) {
					return 0;
				}
				return get.value(button.link);
			},
			backup: links => {
				return {
					audio: "dcshixinggong",
					card: links,
					async content(event, trigger, player) {
						const card = lib.skill.dcxinggong_backup.card;
						await player.gain(card, "gain2");
						const num = card.length - player.getHp();
						if (num > 0) {
							await player.damage(num);
						}
					},
				};
			},
			prompt: links => '###兴功###<div class="text center">点击“确定”获得' + get.translation(links) + "</div>",
		},
		ai: {
			order: 1,
			threaten: 2,
			result: { player: 11 },
		},
		subSkill: { backup: {} },
	},
};

export const translate = {
	shi_cenhun: "岑昏",
	shi_cenhun_ab: "食岑昏",
	dcbaoshi: "暴食",
	dcbaoshi_info: "摸牌阶段结束时，你可以亮出牌堆顶的两张牌。若亮出牌的牌名字数之和小于等于10（【桃】或【酒】不计入牌名字数统计），你选择一项: 1、获得所有亮出的牌; 2、再亮出一张。",
	dcxinggong: "兴功",
	dcxinggong_info: "出牌阶段限一次，你可以选择本回合进入弃牌堆的任意张牌获得。然后若X大于0，则你受到X点伤害（X为你本次获得的牌数-你的体力值）。",
};

export const characterTitle = {
	shi_cenhun: "锁北别西",
};

export const rank = "b";

export const rarity = "rare";
