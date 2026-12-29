import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_zongyu: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["zhibian", "yuyan"],
	},
};

export const skill = {
	//宗预
	zhibian: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return game.hasPlayer(current => current !== player && player.canCompare(current));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt("zhibian"),
					prompt2: "与一名其他角色进行拼点",
					filterTarget(card, player, target) {
						return target !== player && player.canCompare(target);
					},
					ai(target) {
						const { player, goon } = get.event();
						if (!goon) {
							return false;
						}
						const att = get.attitude(player, target);
						if (att < 0 && target.hasCards("e", card => player.canEquip(card) && get.effect(player, card, target, player) > 0)) {
							return -att / Math.sqrt(target.countCards("h"));
						}
						if (!player.isDamaged()) {
							return false;
						}
						if (att <= 0) {
							return (1 - att) / Math.sqrt(target.countCards("h"));
						}
						return Math.sqrt((2 / att) * Math.sqrt(target.countCards("h")));
					},
				})
				.set(
					"goon",
					player.hasCard(card => card.number >= 14 - player.hp && get.value(card) <= 5)
				)
				.forResult();
		},
		logTarget: "targets",
		async content(event, trigger, player) {
			const target = event.targets[0];

			const result = await player.chooseToCompare(target).forResult();
			if (!result?.bool) {
				await player.loseHp();
				return;
			}

			const list = [];
			const list2 = [`将${get.translation(target)}装备区/判定区中的一张牌移动到你的区域内`, "回复1点体力", "背水！跳过摸牌阶段，并依次执行上述所有选项"];
			if (target.hasCard(card => player.canEquip(card), "e") || target.hasCard(card => player.canAddJudge(card), "j")) {
				list.push("选项一");
			}
			if (player.isDamaged()) {
				list.push("选项二");
			}
			if (list.includes("选项一")) {
				list.push("背水！");
			}
			list.push("cancel2");

			const resultx = !player.isDamaged() ? 0 : player.hp <= 2 || target.hasCards("e", card => player.canEquip(card) && get.value(card, target) >= 4 + player.getDamagedHp()) ? 1 : 0;
			const result2 = await player
				.chooseControl({
					controls: list,
					choiceList: list2,
					ai() {
						return get.event().resultx;
					},
				})
				.set("resultx", resultx)
				.forResult();
			if (result2.control === "cancel2") {
				return;
			}
			const control = result2.control;

			if (control === "选项一" || control === "背水！") {
				const result3 = await player
					.choosePlayerCard({
						target,
						position: "ej",
						forced: true,
						ai(button) {
							return get.buttonValue(button);
						},
					})
					.forResult();
				if (result3.bool) {
					const card = result3.cards[0];
					target.$give(card, player, false);
					await game.delayx();
					if (get.position(card) === "e") {
						await player.equip(card);
					} else {
						await player.addJudge(card);
					}
				}
			}
			if (control === "选项二" || control === "背水！") {
				await player.recover();
			}
			if (control === "背水！") {
				player.skip("phaseDraw");
			}
		},
	},
	yuyan: {
		audio: 2,
		trigger: { target: "useCardToTarget" },
		forced: true,
		logTarget: "player",
		filter(event, player) {
			return event.card.name === "sha" && event.card.isCard && typeof get.number(event.card) === "number" && player.hp < event.player.hp;
		},
		async content(event, trigger, player) {
			const num = get.number(trigger.card);
			/** @type {Partial<Result>} */
			let result = { bool: false };
			if (
				typeof num === "number" &&
				num < 13 &&
				trigger.player.hasCards("he", card => {
					if (_status.connectMode && get.position(card) === "h") {
						return true;
					}
					const numx = get.number(card);
					return typeof numx === "number" && numx > num;
				})
			) {
				result = await trigger.player
					.chooseCard({
						prompt: `交给${get.translation(player)}一张点数大于${get.cnNumber(num)}的牌，或令${get.translation(trigger.card)}对其无效`,
						filterCard(card) {
							const { number } = get.event();
							const numx = get.number(card);
							return typeof numx === "number" && numx > number;
						},
						position: "he",
						ai(card) {
							if (["shan", "tao", "jiu"].includes(card.name)) {
								return 0;
							}
							return 6 - get.value(card);
						},
					})
					.set("number", num)
					.forResult();
			}
			if (result.bool && result.cards?.length) {
				await trigger.player.give(result.cards, player);
				return;
			}
			trigger.targets.remove(player);
			trigger.getParent()?.triggeredTargets2.remove(player);
			trigger.untrigger();
		},
		ai: {
			effect: {
				target(card, player, target, current) {
					if (card.name === "sha" && player.hp > target.hp && get.attitude(player, target) < 0) {
						const num = get.number(card);
						if (typeof num !== "number") {
							return false;
						}
						const bs = player.getCards("h", cardx => get.number(cardx) > num && !["", "", ""].includes(cardx.name));
						if (bs.length < 2) {
							return 0;
						}
						if (player.hasSkill("jiu") || player.hasSkill("tianxianjiu")) {
							return;
						}
						if (bs.length <= 2) {
							for (const cardx of bs) {
								if (get.value(cardx) < 6) {
									return [1, 0, 1, -0.5];
								}
							}
							return 0;
						}
						return [1, 0, 1, -0.5];
					}
				},
			},
		},
	},
};

export const translate = {
	sp_zongyu_prefix: "手杀",
	sp_zongyu: "手杀宗预",
	zhibian: "直辩",
	zhibian_info: `准备阶段，你可以和一名其他角色拼点。若你赢，你可选择：①将其装备区/判定区内的一张牌移动到你的对应区域。②回复1点体力。③${get.poptip("rule_beishui")}：跳过下个摸牌阶段；若你没赢，你失去1点体力。`,
	yuyan: "御严",
	yuyan_info: "锁定技，当你成为非转换的【杀】的目标时，若使用者的体力值大于你且此【杀】有点数，则你令使用者选择一项：①交给你一张点数大于此【杀】的牌。②取消此目标。",
	"#zhibian1": "两国各增守将，皆事势宜然，何足相问。",
	"#zhibian2": "固边大计，乃立国之本，岂有不设之理。",
	"#yuyan1": "正直敢言，不惧圣怒。",
	"#yuyan2": "威武不能屈，方为大丈夫。",
	"#sp_zongyu:die": "此次出使，终不负陛下期望……",
};

export const characterTitle = {
	sp_zongyu: "御严无惧",
};

export const rank = "b";

export const rarity = "rare";
