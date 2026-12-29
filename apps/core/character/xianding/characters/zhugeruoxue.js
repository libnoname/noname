import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhugeruoxue: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["dcqiongying", "dcnuanhui"],
		names: "诸葛|null",
		clans: ["琅琊诸葛氏"],
	},
};

export const skill = {
	//诸葛若雪
	dcqiongying: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		direct: true,
		filter(event, player) {
			return player.canMoveCard();
		},
		async content(event, trigger, player) {
			event.pushHandler("onNextMoveCard", (event, option) => {
				if (_status.connectMode && event.step === 1 && event._result.bool && option.state === "end") {
					game.broadcastAll(() => {
						delete _status.noclearcountdown;
						game.stopCountChoose();
					});
				}
			});
			const result = await player
				.moveCard(false, `###琼英###移动场上的一张牌，然后弃置一张与此牌花色相同的手牌（若没有则展示手牌）。`)
				.set("logSkill", "dcqiongying")
				.set("custom", {
					add: {},
					replace: {
						window: () => {
							if (get.event().name === "chooseTarget") {
								ui.click.cancel();
							}
						},
					},
				})
				.forResult();
			if (result.bool) {
				const card = result.card;
				const suit = get.suit(card);
				if (!player.hasCard({ suit: suit })) {
					player.showHandcards();
				} else {
					player.chooseToDiscard({ suit: suit }, true, `请弃置一张${get.translation(suit)}手牌`);
				}
			} else {
				player.getStat("skill").dcqiongying--;
			}
		},
		ai: {
			expose: 0.2,
			order(item, player) {
				if (player.countCards("h") <= 4) {
					return 0.5;
				}
				return 9;
			},
			result: {
				player(player) {
					if (player.canMoveCard(true)) {
						return 1;
					}
					return 0;
				},
			},
		},
	},
	dcnuanhui: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2("dcnuanhui"))
				.set("ai", target => {
					return get.event().aiTarget === target ? 10 : 0;
				})
				.set(
					"aiTarget",
					(() => {
						const player = get.player();
						const list = get.inpileVCardList(info => {
							return info[0] === "basic";
						});
						if (!list.length) {
							return null;
						}
						const getUseValue = target => {
							if (get.attitude(player, target) <= 0) {
								return -1;
							}
							const toUse = [];
							const hp = target.hp;
							let eff = 0;
							let count = Math.max(1, target.countCards("e"));
							while (count--) {
								target.hp = Math.min(target.maxHp, target.hp + toUse.filter(card => card.name === "tao").length);
								const listx = list
									.map(info => {
										const card = new lib.element.VCard({
											name: info[2],
											nature: info[3],
											isCard: true,
										});
										return [card, target.getUseValue(card)];
									})
									.sort((a, b) => {
										return b[1] - a[1];
									});
								const mostValuablePair = listx[0].slice();
								if (mostValuablePair[1] <= 0) {
									mostValuablePair[1] = 0;
								}
								eff += mostValuablePair[1];
								toUse.push(mostValuablePair[0]);
								target.hp = hp;
							}
							if (toUse.length > 1 && eff > 0) {
								eff -= target
									.getCards("e", card => {
										return lib.filter.cardDiscardable(card, target, "dcnuanhui");
									})
									.map(card => {
										return get.value(card, target);
									})
									.reduce((p, c) => {
										return p + c;
									}, 0);
							}
							return eff;
						};
						const playerList = game
							.filterPlayer()
							.map(current => [current, getUseValue(current)])
							.sort((a, b) => b[1] - a[1]);
						if (playerList[0][1] <= 0) {
							return null;
						}
						return playerList[0][0];
					})()
				)
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			if (!target.isUnderControl(true) && !target.isOnline()) {
				game.delayx();
			}
			const total = Math.max(1, target.countCards("e"));
			let count = 0;
			const used = [];
			let discard = false;
			while (count < total) {
				const basicList = get.inpileVCardList(info => {
					return info[0] === "basic" && target.hasUseTarget({ name: info[2], nature: info[3], isCard: true });
				});
				if (!basicList.length) {
					game.log("但是", target, "无牌可出！");
					break;
				}
				const result = await target
					.chooseButton(["暖惠：是否视为使用一张基本牌？", [basicList, "vcard"]])
					.set("ai", button => {
						return get.player().getUseValue({
							name: button.link[2],
							nature: button.link[3],
							isCard: true,
						});
					})
					.forResult();
				if (!result?.bool) {
					game.log("但是", target, "不愿出牌！");
					break;
				}
				const card = new lib.element.VCard({
					name: result.links[0][2],
					nature: result.links[0][3],
					isCard: true,
				});
				const result2 = await target.chooseUseTarget(card, true, false).forResult();
				if (!discard && result2?.bool) {
					if (used.includes(result.links[0][2])) {
						discard = true;
					} else {
						used.add(result.links[0][2]);
					}
				}
				count++;
			}
			if (discard) {
				await target.modedDiscard(target.getCards("e"));
			}
		},
		ai: {
			expose: 0.3,
			threaten: 3.7,
		},
	},
};

export const translate = {
	zhugeruoxue: "诸葛若雪",
	dcqiongying: "琼英",
	dcqiongying_info: "出牌阶段限一次。你可以移动场上的一张牌，然后你弃置一张与此牌花色相同的手牌（若没有该花色的手牌则改为展示所有手牌）。",
	dcnuanhui: "暖惠",
	dcnuanhui_info: "结束阶段，你可以选择一名角色，其可以视为依次使用X张基本牌（X为其装备区牌数且至少为1）。若其此次以此法使用了同名牌，其弃置装备区里的所有牌。",
	"#dcqiongying1": "冰心碎玉壶，光转琼英灿。",
	"#dcqiongying2": "玉心玲珑意，撷英倚西楼。",
	"#dcnuanhui1": "暖阳映雪，可照八九之风光。",
	"#dcnuanhui2": "晓风和畅，吹融附柳之霜雪。",
	"#zhugeruoxue:die": "自古佳人叹白头……",
};

export const characterTitle = {
	zhugeruoxue: "玉榭霑露",
};

export const characterIntro = {
	zhugeruoxue: "诸葛氏（“若雪”为网络小说虚构），诸葛亮的二姐，庞山民之妻。",
};

export const rank = "am";

export const rarity = "legend";
