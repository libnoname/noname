import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_huchuquan: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twfupan"],
		names: "null|null",
	},
};

export const skill = {
	//呼厨泉
	twfupan: {
		audio: 3,
		logAudio: index => (typeof index == "number" ? `twfupan${index}.mp3` : 1),
		frequent: true,
		trigger: {
			player: "damageEnd",
			source: "damageSource",
		},
		onremove: true,
		async content(event, trigger, player) {
			player.storage.twfupan ??= {};
			await player.draw(trigger.num);
			if (
				!player.countCards("he") ||
				!game.hasPlayer(current => {
					return !(player.storage.twfupan[current.playerid] >= 2) && player != current;
				})
			) {
				return;
			}
			const next = player.chooseCardTarget({
				filterCard: true,
				position: "he",
				forced: true,
				filterTarget(card, player, target) {
					return !(player.storage.twfupan[target.playerid] >= 2) && player != target;
				},
				ai1(card) {
					const player = get.player();
					if (get.value(card, false, "raw") < 0) {
						return 20 * get.value(card);
					}
					if (player == _status.currentPhase) {
						return 20 - player.getUseValue(card);
					}
					return 20 - get.value(card);
				},
				ai2(target) {
					const player = get.player();
					const att = get.attitude(player, target);
					if (ui.selected.cards.length && get.value(ui.selected.cards[0], false, "raw") < 0) {
						return -0.1 - att;
					}
					if (player.storage.twfupan[target.playerid] === undefined) {
						return 5;
					} else if (player.storage.twfupan[target.playerid] === 1) {
						return get.damageEffect(target, player, player);
					}
					return 1;
				},
				prompt: "请选择要交出的卡牌和目标角色",
			});
			next.set(
				"targetprompt2",
				next.targetprompt2.concat([
					target => {
						const evt = get.event();
						if (!target.isIn() || !evt.filterTarget(null, evt.player, target)) {
							return;
						}
						return !evt.player.storage.twfupan[target.playerid] ? "你摸两张牌" : "可对其<br>造成伤害";
					},
				])
			);
			const result = await next.forResult();
			if (result?.cards?.length && result.targets?.length) {
				const {
					cards,
					targets: [target],
				} = result;
				player.line(target, "green");
				await player.give(cards, target);
				if (!player.storage.twfupan[target.playerid]) {
					player.logSkill(event.name, [target], null, null, [2]);
					player.storage.twfupan[target.playerid] = 1;
					await player.draw(2);
				} else {
					const result = await player
						.chooseBool(`复叛：是否对${get.translation(target)}造成1点伤害？`, "然后你不能再因此技能交给其牌")
						.set("ai", () => _status.event.bool)
						.set("bool", get.damageEffect(target, player, player) > 0)
						.forResult();
					if (result?.bool) {
						player.logSkill(event.name, [target], null, null, [3]);
						player.storage.twfupan[target.playerid]++;
						player.line(target, "fire");
						await target.damage();
					}
				}
			}
		},
		ai: {
			maixie: true,
			maixie_hp: true,
			threaten: 0.9,
		},
	},
};

export const translate = {
	tw_huchuquan: "呼厨泉",
	twfupan: "复叛",
	twfupan_info: "当你造成或受到伤害后，你可以摸X张牌并将一张牌交给一名其他角色（X为伤害值）。若你此前：未以此法交给过该角色牌，你摸两张牌；以此法交给过该角色牌，你可{对其造成1点伤害，然后你不能再以此法交给其牌}。",
	"#twfupan1": "胜者为王，吾等……无话可说……",
	"#twfupan2": "此为吾等，复兴匈奴之良机！",
	"#twfupan3": "今乱平阳之地，汉人如何可防？",
	"#tw_huchuquan:die": "久困汉庭，无力再叛……",
};

export const characterTitle = {
	tw_huchuquan: "踞北桀鹰",
};

export const rank = "ap";

export const rarity = "legend";
