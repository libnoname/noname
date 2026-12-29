import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xuelingyun: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["dcxialei", "dcanzhi"],
	},
};

export const skill = {
	//薛灵芸
	dcxialei: {
		audio: 2,
		trigger: {
			player: "loseAfter",
			global: ["loseAsyncAfter", "cardsDiscardAfter", "equipAfter", "addJudgeAfter", "addToExpansionAfter"],
		},
		filter(event, player) {
			if (player.countMark("dcxialei_clear") >= 3) {
				return false;
			}
			return event.getd(player, "cards2").some(i => get.color(i, player) === "red");
		},
		async content(event, trigger, player) {
			const cards = get.cards(3 - player.countMark("dcxialei_clear"));
			await game.cardsGotoOrdering(cards);
			let result;
			if (cards.length === 1) {
				result = { bool: true, links: cards };
			} else {
				result = await player.chooseButton(["霞泪：获得其中的一张牌", cards], true).forResult();
			}
			if (result.bool) {
				const card = result.links[0];
				await player.gain(card, "draw");
				cards.remove(card);
				if (cards.length) {
					const result2 = await player
						.chooseBool()
						.set("createDialog", ["是否将剩余牌置于牌堆底？", cards])
						.set("ai", () => _status.event.bool)
						.set(
							"bool",
							(() => {
								if (!player.hasSkill("dcanzhi")) {
									return Math.random() < 0.5;
								}
								if (player.isTempBanned("dcanzhi")) {
									const next = _status.currentPhase?.getNext();
									if (!next) {
										return Math.random() < 0.5;
									}
									const judges = next.getCards("j");
									let val = 0;
									if (judges.length && !next.hasWuxie()) {
										const att = get.attitude(player, next);
										for (let i = 0; judges.length; i++) {
											const judge = judges[i] && get.judge(judges[i]);
											const card = cards[i];
											if (!judge || !card) {
												break;
											}
											val += judge(card) * att;
										}
									}
									if (val > 0) {
										return false;
									} else if (val === 0) {
										return Math.random() < 0.5;
									}
									return true;
								}
								const card = cards[0];
								if (
									get.color(card, player) === "red" &&
									player.isPhaseUsing() &&
									player.countCards("hs", card => {
										return get.color(card) === "red" && player.hasValueTarget(card) && ["basic", "trick"].includes(get.type(card));
									}) > 0
								) {
									return false;
								}
								if (get.color(card, player) === "black") {
									return false;
								}
								return true;
							})()
						)
						.forResult();
					if (result2.bool) {
						player.popup("牌堆底");
						game.log(player, `将${get.cnNumber(cards.length)}张牌置于了牌堆底`);
						await game.cardsGotoPile(cards);
					} else {
						player.popup("牌堆顶");
						await game.cardsGotoPile(cards.slice().reverse(), "insert");
					}
				}
			}
			player.addMark("dcxialei_clear", 1, false);
			player.addTempSkill("dcxialei_clear");
		},
		subSkill: { clear: { onremove: true } },
	},
	dcanzhi: {
		audio: 2,
		enable: "phaseUse",
		trigger: { player: "damageEnd" },
		async cost(event, trigger, player) {
			event.result = await player
				.chooseBool(get.prompt(event.skill))
				.set("prompt2", "你判定，若结果为红色，你重置〖霞泪〗的观看牌数；若结果为黑色，〖暗织〗于本回合失效，然后你可以令一名非当前回合角色获得本回合进入弃牌堆的两张牌。")
				.set(
					"choice",
					game.hasPlayer(current => get.attitude(player, current) > 0 && current !== _status.currentPhase)
				)
				.forResult();
		},
		async content(event, trigger, player) {
			const next = player.judge(result => {
				if (get.color(result) === "red") {
					return get.event().getParent().player.countMark("dcxialei_clear") / 2;
				}
				return 2;
			});
			next.judge2 = result => result.bool;
			const result = await next.forResult();
			if (result?.color && ["red", "black"].includes(result.color)) {
				const { color } = result;
				if (color === "red") {
					player.removeSkill("dcxialei_clear");
				} else {
					player.tempBanSkill(event.name);
					let cards = get.discarded().filterInD("d");
					if (!cards.length || !game.hasPlayer(current => current !== _status.currentPhase)) {
						return;
					}
					const result = await player
						.chooseTarget("暗织：是否令一名非当前回合角色获得本回合进入弃牌堆的两张牌？", (card, player, target) => {
							return target !== _status.currentPhase;
						})
						.set("ai", target => {
							const player = get.player();
							return get.effect(target, { name: "wuzhong" }, player, player);
						})
						.forResult();
					if (result?.bool && result?.targets?.length) {
						cards = cards.filterInD("d");
						if (!cards.length) {
							return;
						}
						const [target] = result.targets;
						const result2 = await player
							.chooseButton([`暗织：选择令${get.translation(target)}获得的牌`, cards], true, Math.min(cards.length, 2))
							.set("ai", button => {
								const { player, target } = get.event();
								return get.sgnAttitude(player, target) * get.value(button.link, target);
							})
							.set("target", target)
							.forResult();
						if (result2?.bool && result2?.links?.length) {
							await target.gain(result2.links, "gain2");
						}
					}
				}
			}
		},
		ai: {
			combo: "dcxialei",
			order(item, player) {
				if (player.countMark("dcxialei_clear") >= 2) {
					return 10;
				}
				if (player.hasHistory("useSkill", evt => evt.skill === "dcxialei") && get.color(ui.cardPile.firstChild, player) === "red" && player.countMark("dcxialei_clear") > 0) {
					return 9;
				}
				return 1;
			},
			result: { player: 1 },
		},
	},
};

export const translate = {
	xuelingyun: "薛灵芸",
	dcxialei: "霞泪",
	dcxialei_info: "当你的红色牌进入弃牌堆后，你可以观看牌堆顶的三张牌，获得其中的一张牌，且可以将其余牌置于牌堆底。然后你本回合以此法观看的牌数-1。",
	dcanzhi: "暗织",
	dcanzhi_info: `出牌阶段或当你受到伤害后，你可以判定，若结果为红色，你重置${get.poptip("dcxialei")}的观看牌数；若结果为黑色，此技能于本回合失效，然后你可以令一名非当前回合角色获得本回合进入弃牌堆的两张牌。`,
	"#dcxialei1": "采霞揾晶泪，沾我青衫湿。",
	"#dcxialei2": "登车入宫墙，垂泪凝如瑙。",
	"#dcanzhi1": "深闱行彩线，唯手熟尔。",
	"#dcanzhi2": "星月独照人，何谓之暗？",
	"#xuelingyun:die": "寒月隐幕，难作衣裳……",
};

export const characterTitle = {
	xuelingyun: "霓裳缀红泪",
};

export const characterIntro = {
	xuelingyun: "薛灵芸，东晋王嘉志怪小说《拾遗记》中的人物，魏文帝曹丕的宫人，妙于针工，虽处于深帷之内，不用灯烛之光，裁制立成。凡不是薛灵芸缝制的衣服，文帝一概不穿，宫中号为针神。薛灵芸的故事在正史中虽无记载，却由于许多野史笔记偶尔提及，如《拾遗记》、《太平广记》、《艳异编》等，渐于后世成为中国古代著名美女形象。",
};

export const rank = "b";

export const rarity = "rare";
