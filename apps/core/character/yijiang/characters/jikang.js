import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jikang: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["qingxian", "juexiang"],
	},
};

export const skill = {
	qingxian: {
		audio: 2,
		group: ["qingxian_jilie", "qingxian_rouhe", "qingxian_dying"],
		ai: {
			threaten: 0.8,
			maixie: true,
			maixie_hp: true,
			maixie_defend: true,
			effect: {
				target(card, player, target) {
					if (get.tag(card, "damage")) {
						if (target.hp > 1 && target.hasFriend()) {
							return 0.4;
						}
					}
				},
			},
		},
		subSkill: {
			rouhe: {
				audio: "qingxian",
				trigger: { player: "recoverEnd" },
				filter(event, player) {
					return !_status.dying.length;
				},
				async cost(event, trigger, player) {
					event.result = await player
						.chooseTarget({
							prompt: get.prompt("qingxian"),
							prompt2: "当你回复体力后，你可以令一名其他角色执行一项：失去1点体力，随机使用一张装备牌；回复1点体力，弃置一张装备牌。若其以此法使用或弃置的牌为梅花，你回复1点体力",
							filterTarget(card, player, target) {
								return target !== player;
							},
							ai(target) {
								const att = get.attitude(_status.event.player, target);
								if (target.isHealthy() && att > 0) {
									return 0;
								}
								if (target.hp == 1 && att != 0) {
									if (att > 0) {
										return 9;
									} else {
										return 10;
									}
								} else {
									return Math.sqrt(Math.abs(att));
								}
							},
						})
						.forResult();
				},
				logTarget: "targets",
				async content(event, trigger, player) {
					await lib.skill.qingxian.content_choose(event, trigger, player);
				},
			},
			jilie: {
				audio: "qingxian",
				trigger: { player: "damageEnd" },
				filter(event, player) {
					return event.source?.isIn() && !_status.dying.length;
				},
				check(event, player) {
					if (get.attitude(player, event.source) > 0 && event.source.isHealthy()) {
						return false;
					}
					return true;
				},
				logTarget: "source",
				prompt2: "当你受到伤害后，你可以令伤害来源执行一项：失去1点体力，随机使用一张装备牌；回复1点体力，弃置一张装备牌。若其以此法使用或弃置的牌为梅花，你回复1点体力",
				async content(event, trigger, player) {
					await lib.skill.qingxian.content_choose(event, trigger, player);
				},
			},
		},
		/**
		 * @type {ContentFuncByAll}
		 */
		async content_choose(event, trigger, player) {
			const {
				targets: [target],
			} = event;

			let resultIndex;
			if (target.isHealthy()) {
				resultIndex = 0;
			} else {
				let index;
				if (get.attitude(player, target) > 0) {
					index = 1;
				} else {
					index = 0;
				}

				const chooseResult = await player
					.chooseControlList({
						list: ["令" + get.translation(target) + "失去1点体力，随机使用一张装备牌", "令" + get.translation(target) + "回复1点体力，弃置一张装备牌"],
						forced: true,
						ai(event, player) {
							return get.event().index;
						},
					})
					.set("index", index)
					.forResult();
				resultIndex = chooseResult?.index || index;
			}
			let card = null;
			if (resultIndex == 0) {
				await target.loseHp();
				card = get.cardPile(card => get.type(card) == "equip" && target.canUse(card, target), false, "random");
				if (card) {
					await target.chooseUseTarget({
						card,
						throw: false,
						nopopup: true,
						forced: true,
					});
				}
			} else {
				await target.recover();
				if (target.countCards("he", { type: "equip" })) {
					const discardResult = await target
						.chooseToDiscard({
							prompt: "弃置一张装备牌",
							filterCard(card) {
								return get.type(card) === "equip";
							},
							position: "he",
							forced: true,
							ai(card) {
								let val = -get.value(card);
								if (get.suit(card) === "club") {
									val += get.event().att * 10;
								}
								return val;
							},
						})
						.set("att", get.sgnAttitude(target, player))
						.forResult();
					if (discardResult && discardResult.cards) {
						card = discardResult.cards[0];
					}
				}
			}
			if (card && get.suit(card) === "club") {
				await player.draw();
			}
		},
	},
	juexiang: {
		audio: 2,
		trigger: { player: "die" },
		forceDie: true,
		skillAnimation: true,
		animationColor: "thunder",
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2("juexiang"),
					filterTarget: lib.filter.notMe,
					ai(target) {
						const player = get.player();
						return get.attitude(player, target) / Math.sqrt(target.hp + 1);
					},
				})
				.set("forceDie", true)
				.forResult();
		},
		logTarget: "targets",
		async content(event, trigger, player) {
			const target = event.targets[0];
			target.addSkills(lib.skill.juexiang.derivation.randomGet());
			target.addTempSkill("juexiang_club", { player: "phaseZhunbeiBegin" });
		},
		derivation: ["juexiang_ji", "juexiang_lie", "juexiang_rou", "juexiang_he"],
		subSkill: {
			ji: {
				audio: 1,
				mark: true,
				nopop: true,
				intro: {
					content: "info",
				},
				trigger: { player: "damageEnd" },
				filter(event, player) {
					return event.source && event.source.isIn() && event.source != player && !_status.dying.length;
				},
				check(event, player) {
					return get.attitude(player, event.source) < 0;
				},
				logTarget: "source",
				async content(event, trigger, player) {
					await trigger.source.loseHp();
					const card = get.cardPile(card => get.type(card) == "equip" && trigger.source.canUse(card, trigger.source), false, "random");
					if (card) {
						await trigger.source.chooseUseTarget({
							card,
							throw: false,
							nopopup: true,
							forced: true,
						});
					}
				},
				ai: {
					maixie_defend: true,
				},
			},
			lie: {
				audio: 1,
				mark: true,
				nopop: true,
				intro: {
					content: "info",
				},
				trigger: {
					player: "recoverEnd",
					global: "dyingAfter",
				},
				getIndex(event, player, triggername) {
					if (_status.dying.length) {
						if (triggername == "recoverEnd") {
							player.storage.juexiang_lie ??= 0;
							++player.storage.juexiang_lie;
						}
						return 0;
					}

					return triggername === "dyingAfter" ? player.storage.juexiang_lie : 1;
				},
				filter(event, player) {
					return !_status.dying.length;
				},
				async cost(event, trigger, player) {
					if (event.triggername == "dyingAfter") {
						if (!player.countMark("juexiang_lie")) {
							return;
						}
						player.storage.juexiang_lie--;
					}
					event.result = await player
						.chooseTarget({
							prompt: get.prompt2("juexiang_lie"),
							filterTarget: lib.filter.notMe,
							ai(target) {
								return -get.attitude(player, target) / (1 + target.hp);
							},
						})
						.forResult();
				},
				async content(event, trigger, player) {
					const target = event.targets[0];
					await target.loseHp();
					const card = get.cardPile(card => get.type(card) == "equip" && target.canUse(card, target), false, "random");
					if (card) {
						await target.chooseUseTarget({
							card,
							throw: false,
							nopopup: true,
							forced: true,
						});
					}
				},
			},
			rou: {
				audio: 1,
				mark: true,
				nopop: true,
				intro: {
					content: "info",
				},
				trigger: { player: "damageEnd" },
				filter(event, player) {
					return event.source && event.source.isIn() && event.source != player && !_status.dying.length;
				},
				check(event, player) {
					var att = get.attitude(player, event.source);
					if (player.isHealthy()) {
						return att < 0;
					} else {
						return att > 0;
					}
				},
				logTarget: "source",
				async content(event, trigger, player) {
					await trigger.source.recover();
					if (trigger.source.countCards("he", { type: "equip" })) {
						await trigger.source.chooseToDiscard({
							prompt: "弃置一张装备牌",
							filterCard(card) {
								return get.type(card) === "equip";
							},
							position: "he",
							forced: true,
						});
					}
				},
				ai: {
					maixie_defend: true,
				},
			},
			he: {
				audio: 1,
				mark: true,
				nopop: true,
				intro: {
					content: "info",
				},
				trigger: { player: "recoverEnd" },
				filter(event, player) {
					return !_status.dying.length;
				},
				async cost(event, trigger, player) {
					event.result = await player
						.chooseTarget({
							prompt: get.prompt2("juexiang_he"),
							filterTarget: lib.filter.notMe,
							ai(target) {
								const att = get.attitude(get.event().player, target);
								if (target.isHealthy() && target.countCards("he")) {
									return -att;
								}
								return (10 * att) / (1 + target.hp);
							},
						})
						.forResult();
				},
				logTarget: "targets",
				async content(event, trigger, player) {
					const target = event.targets[0];
					await target.recover();
					if (target.countCards("he", { type: "equip" })) {
						await target.chooseToDiscard({
							prompt: "弃置一张装备牌",
							filterCard(card) {
								return get.type(card) === "equip";
							},
							position: "he",
							forced: true,
						});
					}
				},
			},
			club: {
				mark: true,
				nopop: true,
				intro: {
					content: "info",
				},
				mod: {
					targetEnabled(card, player, target) {
						if (get.suit(card) == "club" && player != target) {
							return false;
						}
					},
				},
			},
		},
	},
};

export const translate = {
	jikang: "嵇康",
	qingxian: "清弦",
	qingxian_info: "当你受到伤害/回复体力后，若没有角色处于濒死状态，你可以令伤害来源/一名其他角色执行一项：1.失去1点体力，随机使用一张装备牌；2.回复1点体力，弃置一张装备牌。若其以此法使用或弃置的牌为梅花，你摸一张牌。",
	juexiang: "绝响",
	juexiang_info: "当你死亡后，你可以令一名角色随机获得“清弦残谱”其中一个技能，然后直到其下回合开始，其不能被选择为其他角色使用梅花牌的目标。",
	juexiang_ji: "激弦",
	juexiang_ji_info: "当你受到伤害后，若没有角色处于濒死状态，你可以令伤害来源失去1点体力，随机使用一张装备。",
	juexiang_lie: "烈弦",
	juexiang_lie_info: "当你回复体力后，若没有角色处于濒死状态，你可以令一名其他角色失去1点体力，随机使用一张装备。",
	juexiang_rou: "柔弦",
	juexiang_rou_info: "当你受到伤害后，若没有角色处于濒死状态，你可以令伤害来源回复1点体力，弃置一张装备。",
	juexiang_he: "和弦",
	juexiang_he_info: "当你回复体力后，若没有角色处于濒死状态，你可以令一名其他角色回复1点体力，弃置一张装备。",
	juexiang_club: "绝响",
	juexiang_club_bg: "响",
	juexiang_club_info: "直到下回合开始，不能被选择为其他角色使用梅花牌的目标。",
	"#qingxian1": "抚琴拨弦，悠然自得。",
	"#qingxian2": "寄情于琴，合于天地。",
	"#juexiang1": "此曲不能绝矣！",
	"#juexiang2": "一曲琴音，为我送别。",
	"#jikang:die": "多少遗恨，俱随琴音去……",
	"#juexiang_ji1": "一弹一拨，铿锵有力！",
	"#juexiang_lie1": "一壶烈云烧，一曲人皆醉。",
	"#juexiang_rou1": "君子以琴会友，以瑟辅人。",
	"#juexiang_he1": "悠悠琴音，人人自醉。",
};

export const characterTitle = {
	jikang: "峻峰孤松",
};

export const characterIntro = {
	jikang: "嵇康（224年－263年，一作223年－262年），字叔夜。谯国铚县（今安徽省濉溪县）人。三国时期曹魏思想家、音乐家、文学家。<br>嵇康幼年聪颖，博览群书，广习诸艺，又喜爱老庄学说。身长七尺八寸，容止出众。后娶魏武帝曹操曾孙女长乐亭主为妻，拜郎中，调中散大夫，世称“嵇中散”。后隐居不仕，屡拒为官。因得罪司隶校尉钟会，遭其构陷，而被掌权的大将军司马昭处死，时年四十岁。",
};

export const rank = "b";

export const rarity = "epic";
