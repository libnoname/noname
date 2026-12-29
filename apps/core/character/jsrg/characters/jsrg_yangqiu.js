import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_yangqiu: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["mbsaojian"],
	},
};

export const skill = {
	//阳球
	jsrgsaojian: {
		audio: 3,
		enable: "phaseUse",
		usable: 1,
		logAudio: index => (typeof index === "number" ? "jsrgsaojian" + index + ".mp3" : 2),
		filter(event, player) {
			return game.hasPlayer(current => current != player && current.countCards("h") > 0);
		},
		filterTarget(card, player, target) {
			return target != player && target.countCards("h") > 0;
		},
		async content(event, trigger, player) {
			const target = event.target;
			if (target.countCards("h") > 0) {
				const {
					cards: [card],
				} = await player
					.choosePlayerCard(target, true, "h", "visible")
					.set("ai", button => {
						//开摆，直接随机选，不考虑有的没的
						return get.event().getRand(button.link.cardid);
					})
					.forResult();
				const videoId = lib.status.videoId++;
				game.addVideo("showCards", player, [`${get.translation(player)}对${get.translation(target)}发动了【扫奸】`, get.cardsInfo([card])]);
				game.broadcastAll(
					(card, id, player, target) => {
						if (target === game.me) {
							return;
						}
						const dialog = ui.create.dialog(`${get.translation(player)}对${get.translation(target)}发动了【扫奸】`, [card]);
						dialog.forcebutton = true;
						dialog.videoId = id;
					},
					card,
					videoId,
					player,
					target
				);
				await game.delay(3);
				game.broadcastAll("closeDialog", videoId);
				for (let i = 0; i < 5; i++) {
					const { cards: discarded } = await target
						.chooseToDiscard("h", true)
						.set("ai", card => {
							//开摆，直接随机弃牌，不考虑有的没的
							return get.event().getRand(card.cardid);
						})
						.forResult();
					if (!discarded || !discarded.length || discarded[0] === card) {
						break;
					}
				}
				if (target.countCards("h") > player.countCards("h")) {
					player.logSkill("jsrgsaojian", null, null, null, [3]);
					await player.loseHp();
				}
			}
		},
		ai: {
			order: 7,
			result: {
				target(player, target) {
					//对面牌比自己少，就放心大胆弃牌
					if (target.countCards("h") <= player.countCards("h") - 1) {
						return -3;
					}
					//残血别浪
					if (player.hp === 1 && get.effect(player, { name: "losehp" }, player, player) < 0) {
						return 0;
					}
					//血多无所谓
					return -1;
				},
			},
			tag: {
				loseCard: 1,
				discard: 1,
			},
		},
	},
	mbsaojian: {
		audio: "jsrgsaojian",
		inherit: "jsrgsaojian",
		logAudio: index => (typeof index === "number" ? "jsrgsaojian" + index + ".mp3" : "jsrgsaojian" + get.rand(1, 2) + ".mp3"),
		async content(event, trigger, player) {
			//获取目标角色，主审查官阳球和其余审查官
			const target = event.target,
				targets = [player].concat(
					(() => {
						//return get.mode() === "identity" ? [] : player.getFriends();
						//终于没有若为了
						return [];
					})()
				);
			//生成dialog
			const videoId = (event.videoId = lib.status.videoId++),
				eventId = get.id();
			game.broadcastAll(
				(id, player, target, targets, event) => {
					/*if (!targets.includes(game.me)) {
						return;
					}*/
					const dialog = ui.create.dialog("扫奸：" + (game.me === player ? "请选择" : "为" + get.translation(player) + "推荐") + "其中一张牌");
					dialog.videoId = id;
					dialog.add('<div class="text center">' + get.translation(target) + "的手牌</div>");
					dialog.add(target.getCards("h"));
				},
				videoId,
				player,
				target,
				targets,
				event
			);
			//获取人类和AI，AI推荐在前，人类推荐和选牌在中，AI选牌在后
			let humans = targets.filter(current => current === game.me || current.isOnline());
			let locals = targets.slice(),
				card;
			locals.removeArray(humans);
			const send = (current, eventId, videoId, player) => {
				lib.skill.mbsaojian.chooseCard(current, eventId, videoId, player);
				game.resume();
			};
			let time = 10000;
			if (lib.configOL && lib.configOL.choose_timeout) {
				time = parseInt(lib.configOL.choose_timeout) * 1000;
			}
			targets.forEach(current => current.showTimer(time));
			event._global_waiting = true;
			//AI推荐在前
			if (locals.some(current => current !== player)) {
				for (const current of locals) {
					if (current === player) {
						continue;
					}
					const result = await lib.skill.mbsaojian.chooseCard(current, eventId, videoId, player).forResult();
					if (result?.bool && result.links?.length) {
						game.broadcastAll(
							(player, videoId, card) => {
								const dialog = get.idDialog(videoId);
								if (!dialog) {
									return;
								}
								const link = Array.from(dialog.content.childNodes[2].childNodes).find(but => but.link === card);
								const choice = Array.from(dialog.content.childNodes[2].childNodes).find(but => but._mbsaojian_choose?.includes(player));
								if (choice) {
									choice._mbsaojian_choose.remove(player);
									choice.querySelector(".info").innerHTML = choice._mbsaojian_choose.map(i => get.translation(i) + "推荐").join("<br>");
									if (!choice._mbsaojian_choose.length) {
										delete choice._mbsaojian_choose;
										choice.classList.remove("glow2");
									}
								}
								if (choice !== link) {
									if (!link._mbsaojian_choose) {
										link._mbsaojian_choose = [];
									}
									link._mbsaojian_choose.add(player);
									link.querySelector(".info").innerHTML = link._mbsaojian_choose.map(i => get.translation(i) + "推荐").join("<br>");
									if (!link.classList.contains("glow2")) {
										link.classList.add("glow2");
									}
								}
							},
							current,
							videoId,
							result.links[0]
						);
					}
				}
			}
			//人类推荐和选牌在中
			if (humans.length) {
				const solve = function (resolve, reject) {
					return function (result, current) {
						if (result?.bool && result.links?.length) {
							if (current === player) {
								card = result.links[0];
							} else {
								game.broadcastAll(
									(player, videoId, card) => {
										const dialog = get.idDialog(videoId);
										if (!dialog) {
											return;
										}
										const link = Array.from(dialog.content.childNodes[2].childNodes).find(but => but.link === card);
										const choice = Array.from(dialog.content.childNodes[2].childNodes).find(but => but._mbsaojian_choose?.includes(player));
										if (choice) {
											choice._mbsaojian_choose.remove(player);
											choice.querySelector(".info").innerHTML = choice._mbsaojian_choose.map(i => get.translation(i) + "推荐").join("<br>");
											if (!choice._mbsaojian_choose.length) {
												delete choice._mbsaojian_choose;
												choice.classList.remove("glow2");
											}
										}
										if (choice !== link) {
											if (!link._mbsaojian_choose) {
												link._mbsaojian_choose = [];
											}
											link._mbsaojian_choose.add(player);
											link.querySelector(".info").innerHTML = link._mbsaojian_choose.map(i => get.translation(i) + "推荐").join("<br>");
											if (!link.classList.contains("glow2")) {
												link.classList.add("glow2");
											}
										}
									},
									current,
									videoId,
									result.links[0]
								);
							}
							resolve();
						} else {
							reject();
						}
					};
				};
				await Promise.any(
					humans.map(current => {
						return new Promise((resolve, reject) => {
							if (current.isOnline()) {
								current.send(send, current, eventId, videoId, player);
								current.wait(solve(resolve, reject));
							} else {
								const next = lib.skill.mbsaojian.chooseCard(current, eventId, videoId, player);
								const solver = solve(resolve, reject);
								if (_status.connectMode) {
									game.me.wait(solver);
								}
								return next.forResult().then(result => {
									if (_status.connectMode) {
										game.me.unwait(result, current);
									} else {
										solver(result, current);
									}
								});
							}
						});
					})
				).catch(() => {});
				game.broadcastAll("cancel", eventId);
			}
			//AI选牌在后
			if (locals.includes(player)) {
				const result = await lib.skill.mbsaojian.chooseCard(player, eventId, videoId, player).forResult();
				if (result?.bool && result.links?.length) {
					card = result.links[0];
				}
			}
			//关闭框，结算
			game.broadcastAll("closeDialog", videoId);
			delete event._global_waiting;
			for (const current of targets) {
				current.hideTimer();
			}
			//结算后续
			for (let i = 0; i < 5; i++) {
				const result = await target
					.chooseToDiscard("h", true)
					.set("ai", card => {
						//开摆，直接随机弃牌，不考虑有的没的
						return 1 + Math.random();
					})
					.forResult();
				if (!result?.cards?.length || result.cards[0] === card) {
					player.logSkill("mbsaojian", null, null, null, [3]);
					break;
				}
			}
		},
		chooseCard(player, eventId, videoId, source) {
			const dialog = get.idDialog(videoId),
				forced = player === source;
			return player
				.chooseButton([1, 2])
				.set("dialog", dialog)
				.set("ai", button => {
					if (!get.event().forced) {
						return 1 + Math.random();
					}
					return 1 + Math.random() + button._mbsaojian_choose?.length;
				})
				.set("forced", forced)
				.set("filterButton", () => !ui.selected.buttons.length)
				.set("id", eventId)
				.set("_global_waiting", true);
		},
	},
};

export const translate = {
	jsrg_yangqiu: "衰阳球",
	jsrg_yangqiu_prefix: "衰",
	jsrgsaojian: "扫奸",
	jsrgsaojian_info: "出牌阶段限一次，你可以观看一名其他角色的手牌，然后展示其中的一张（对该角色自己不可见）。然后该角色重复弃置一张手牌，直到其以此法弃置了五张牌／弃置了你选择的牌／没有可弃置的手牌。若其弃置完成后的手牌数大于你，则你失去１点体力。",
	mbsaojian: "扫奸",
	mbsaojian_info: "出牌阶段限一次，你可以观看一名其他角色的手牌并选择其中的一张，然后该角色重复弃置一张手牌，直到其以此法弃置了五张牌／弃置了你选择的牌／没有可弃置的手牌。",
	"#jsrgsaojian1": "今某作司隶，此曹子安得容乎！",
	"#jsrgsaojian2": "满朝虫豸，何以言政，必诛之！",
	"#jsrgsaojian3": "哎，奸路既生，再难尽除！",
	"#jsrg_yangqiu:die": "臣何敢违君言？但恐生祸患啊！",
};

export const characterTitle = {
	jsrg_yangqiu: "身蹈水火",
};

export const rank = "bp";

export const rarity = "rare";
