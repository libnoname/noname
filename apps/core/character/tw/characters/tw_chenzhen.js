import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_chenzhen: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["twmuyue", "twchayi"],
		dieAudios: ["sp_chenzhen"],
	},
};

export const skill = {
	//陈震
	twmuyue: {
		audio: "shameng1.mp3",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.hasCards("he") || player.hasSkill("twmuyue_effect");
		},
		chooseButton: {
			dialog() {
				const list = [];
				for (const i of lib.inpile) {
					const type = get.type(i);
					if (type === "basic" || type === "trick") {
						list.push([type, "", i]);
					}
				}
				return ui.create.dialog("睦约", [list, "vcard"]);
			},
			check(button) {
				if (!get.cardPile2(cardx => cardx.name === button.link[2])) {
					return 0;
				}
				return get.value({ name: button.link[2] });
			},
			backup(links, player) {
				return {
					audio: "twmuyue",
					filterCard(card, player, target) {
						return !player.hasSkill("twmuyue_effect");
					},
					selectCard() {
						const player = _status.event.player;
						return player.hasSkill("twmuyue_effect") ? -1 : 1;
					},
					check(card) {
						return 7 - get.value(card);
					},
					position: "he",
					card: links[0],
					filterTarget: true,
					async content(event, trigger, player) {
						const card = lib.skill.twmuyue_backup.card;
						const { target } = event;
						player.removeSkill("twmuyue_effect");
						const cardx = get.cardPile2(cardx => cardx.name === card[2]);
						player.line(target, "green");
						if (cardx) {
							await target.gain({ cards: [cardx], animate: "gain2" });
						} else {
							player.chat("无牌可得了吗？！");
							game.log("但是牌堆中已经没有", `#g【${get.translation(card[2])}】`, "了！");
						}
						if (event.cards?.length && get.name(event.cards[0], player) === card[2]) {
							player.addSkill("twmuyue_effect");
						}
					},
					ai: {
						result: {
							target(player, target) {
								let att = Math.abs(get.attitude(player, target));
								if (target.hasSkill("nogain")) {
									att /= 10;
								}
								return att / Math.sqrt(get.distance(player, target, "absolute"));
							},
						},
					},
				};
			},
			prompt(links, player) {
				return `${player.hasSkill("twmuyue_effect") ? "" : "弃置一张牌，"}令一名角色从牌堆中获得一张【${get.translation(links[0][2])}】`;
			},
		},
		ai: {
			order: 3,
			result: { player: 1 },
		},
		subSkill: {
			effect: {
				charlotte: true,
				mark: true,
				intro: { content: "下一次发动【睦约】无需弃牌" },
			},
			backup: {},
		},
	},
	twchayi: {
		audio: "shameng2.mp3",
		trigger: { player: "phaseJieshuBegin" },
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget: lib.filter.notMe,
					ai: target => -get.attitude(player, target),
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			let index = 1;
			if (target.hasCards("h")) {
				const result = await target.chooseControl({ choiceList: ["展示手牌", "下一次使用牌时候弃一张牌"] }).forResult();
				index = result.index;
			}
			target.storage.twchayi_re = [index, target.countCards("h")];
			target.addSkill("twchayi_re");
			target.markSkill("twchayi_re");
			if (index === 0) {
				await target.showCards(target.getCards("h"), `${get.translation(target)}的手牌`);
			} else {
				target.addMark("twchayi_effect", 1, false);
				target.addSkill("twchayi_effect");
			}
		},
		subSkill: {
			effect: {
				intro: { content: "使用下一张牌时弃置&张牌" },
				charlotte: true,
				onremove: true,
				audio: "twchayi",
				trigger: { player: "useCard" },
				forced: true,
				async content(event, trigger, player) {
					player.chooseToDiscard({
						position: "he",
						forced: true,
						selectCard: player.countMark("twchayi_effect"),
					});
					player.removeSkill("twchayi_effect");
				},
			},
			re: {
				charlotte: true,
				onremove: true,
				audio: "twchayi",
				trigger: { player: "phaseEnd" },
				direct: true,
				filter(event, player) {
					return player.storage.twchayi_re;
				},
				async content(event, trigger, player) {
					if (player.countCards("h") !== player.storage.twchayi_re[1]) {
						player.popup("察异");
						if (player.storage.twchayi_re[0] === 0) {
							player.addMark("twchayi_effect", 1, false);
							player.addSkill("twchayi_effect");
						} else {
							player.showCards(player.getCards("h"), `${get.translation(player)}的手牌`);
						}
					}
					player.removeSkill("twchayi_re");
				},
				marktext: "异",
				intro: {
					markcount(storage, player) {
						if (!storage || !storage.length) {
							return 0;
						}
						return storage[1];
					},
					content(storage, player) {
						if (!storage || !storage.length) {
							return;
						}
						return `下个回合结束时，若你的手牌数不为${storage[1]}，你${storage[0] === 0 ? "下次使用牌时弃置一张牌" : "展示所有手牌"}`;
					},
				},
			},
		},
	},
};

export const translate = {
	tw_chenzhen: "TW陈震",
	tw_chenzhen_prefix: "TW",
	twmuyue: "睦约",
	twmuyue_info: `出牌阶段限一次。你可以弃置一张牌并选择一个基本牌或普通锦囊牌的牌名，然后令一名角色从牌堆中获得一张此牌名的牌。若你以此法弃置的牌的牌名与你选择的牌名相同，你下次发动此技能无需弃牌。`,
	twchayi: "察异",
	twchayi_info: `结束阶段，你可以选择一名其他角色，令其选择一项：1.展示所有手牌；2.下次使用牌时弃置一张牌。该角色的下个回合结束时，若其手牌数与其上一次成为此技能目标后的手牌数不相同，其执行另一项。`,
};

export const characterTitle = {
	tw_chenzhen: "歃盟使节",
};

export const rank = "bp";

export const rarity = "rare";
