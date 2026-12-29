import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	huan_huanggai: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["twfenxian", "twjuyan"],
	},
};

export const skill = {
	//幻黄盖
	twfenxian: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget: true,
		async content(event, trigger, player) {
			const { target } = event;
			let bool = false;
			if (
				[player, target].some(i =>
					i.getCards("ej").some(card => {
						const juedou = get.autoViewAs({ name: "juedou" }, [card]);
						return game.hasPlayer(current => current != player && target.canUse(juedou, current));
					})
				)
			) {
				bool = true;
			}
			const { links } = bool
				? await target
						.chooseButton(
							[
								"焚险：请选择一项",
								[
									[
										["juedou", `将${get.translation(player)}或你场上的一张牌当做【决斗】对一名除${get.translation(player)}以外的角色使用`],
										["huogong", `${get.translation(player)}视为对你使用一张【火攻】`],
									],
									"textbutton",
								],
							],
							true
						)
						.forResult()
				: { links: ["huogong"] };
			if (links[0] === "huogong") {
				const huogong = get.autoViewAs({ name: "huogong", isCard: true });
				if (player.canUse(huogong, target, false)) {
					await player.useCard(huogong, target, false);
				}
			} else {
				const dialog = [`将${get.translation(player)}或你场上的一张牌当做【决斗】对一名除${get.translation(player)}以外的角色使用`];
				for (const i of [player, target].unique().sortBySeat()) {
					if (i.countCards("ej") > 0) {
						dialog.addArray([`${get.translation(i)}场上的牌`, i.getCards("ej")]);
					}
				}
				const { links: cards } = await target
					.chooseButton(dialog, true)
					.set("filterButton", button => {
						const { link: card } = button;
						const player = get.player();
						const target = get.event().getParent().player;
						const juedou = get.autoViewAs({ name: "juedou" }, [card]);
						return game.hasPlayer(current => current != target && player.canUse(juedou, current));
					})
					.forResult();
				await target
					.chooseUseTarget({ name: "juedou", isCard: true }, cards, true)
					.set("targetx", player)
					.set("filterTarget", function (card, player, target) {
						var evt = _status.event;
						if (_status.event.name == "chooseTarget") {
							evt = evt.getParent();
						}
						if (target === evt.targetx) {
							return false;
						}
						return lib.filter.filterTarget(card, player, target);
					});
			}
		},
		ai: {
			order: 7,
			result: { target: -1 },
		},
	},
	twjuyan: {
		audio: 2,
		trigger: { source: "damageSource" },
		filter(event, player) {
			return event.hasNature("fire");
		},
		forced: true,
		async content(event, trigger, player) {
			await player.draw();
			await trigger.player.loseMaxHp();
		},
	},
};

export const translate = {
	huan_huanggai: "幻黄盖",
	huan_huanggai_prefix: "幻",
	twfenxian: "焚险",
	twfenxian_info: "出牌阶段限一次， 你可令一名角色选择一项：1、其将你或其场上的一张牌当做【决斗】对一名除你以外的角色使用；2、你视为对其使用一张【火攻】。",
	twjuyan: "炬湮",
	twjuyan_info: "锁定技，当你对一名角色造成火焰伤害后，你摸一张牌，然后令其减1点体力上限。",
	"#twfenxian1": "众将听令，举火离船!",
	"#twfenxian2": "曹军百万之众，岂惧某一个老卒乎?",
	"#twjuyan1": "火攻之计虽败，亦可舍生以助功成!",
	"#twjuyan2": "哈哈哈哈，老夫此身有何足惜，但求破贼而已!",
	"#huan_huanggai:die": "功败……垂成……",
};

export const characterTitle = {
	huan_huanggai: "休戚归烬",
};

export const rank = "a";

export const rarity = "legend";
