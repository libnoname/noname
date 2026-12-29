import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_yukito: {
		sex: "male",
		group: "key",
		hp: 4,
		skills: ["yukito_kongwu", "yukito_yaxiang"],
		names: "国崎|往人",
	},
};

export const skill = {
	//国崎往人
	yukito_kongwu: {
		enable: "phaseUse",
		usable: 1,
		content: [
			async (event, trigger, player) => {
				if (_status.connectMode) {
					event.time = lib.configOL.choose_timeout;
				}
				event.videoId = lib.status.videoId++;
				if (player.isUnderControl()) {
					game.swapPlayerAuto(player);
				}
				const switchToAuto = () => {
					game.pause();
					game.countChoose();
					setTimeout(() => {
						_status.imchoosing = false;
						event._result = {
							bool: true,
							score: get.rand(1, 5),
						};
						if (event.dialog) event.dialog.close();
						if (event.control) event.control.close();
						game.resume();
					}, 5000);
				};
				const createDialog = (player, id) => {
					if (_status.connectMode) lib.configOL.choose_timeout = "30";
					if (player == game.me) return;
					const str = get.translation(player) + "正在表演《小空飞天》...<br>";
					ui.create.dialog(str).videoId = id;
				};
				const chooseButton = () => {
					lib.skill.yufeng.$playFlappyBird(5, "小空飞天");
				};
				game.broadcastAll(createDialog, player, event.videoId);
				if (event.isMine()) {
					chooseButton();
				} else if (event.isOnline()) {
					event.player.send(chooseButton);
					event.player.wait();
					game.pause();
				} else {
					switchToAuto();
				}
			},
			async (event, trigger, player) => {
				game.broadcastAll(
					(id, time) => {
						if (_status.connectMode) lib.configOL.choose_timeout = time;
						const dialog = get.idDialog(id);
						if (dialog) dialog.close();
					},
					event.videoId,
					event.time
				);
				const result = event.result || event._result;
				game.log(player, "获得了", "#g" + result.score + "分");
				if (!result.score) {
					player.chooseToDiscard(2, true, "he");
					return;
				}
				const list = [];
				const list2 = [];
				for (let i = 0; i < 5; i++) {
					if (lib.skill.yukito_kongwu.moves[i].filter(player, true)) {
						list.push(i);
					} else {
						list2.push(i);
					}
				}
				const chosenList = list.length >= result.score ? list.randomGets(result.score) : list.concat(list2.randomGets(result.score - list.length));
				chosenList.sort();
				const next = player.chooseButton(["控物：请选择一项", [chosenList.map(i => [i, lib.skill.yukito_kongwu.moves[i].prompt]), "textbutton"]]);
				next.set("forced", true);
				next.set("filterButton", button => {
					return lib.skill.yukito_kongwu.moves[button.link].filter(_status.event.player);
				});
				next.set("ai", button => {
					return lib.skill.yukito_kongwu.moves[button.link].filter(_status.event.player, true) ? 1 + Math.random() : Math.random();
				});
				const chooseResult = await next.forResult();
				const num = chooseResult.links[0];
				let branchResult;
				switch (num) {
					case 4:
						player.moveCard(true);
						event.finish();
						return;
					case 0:
						branchResult = await player
							.chooseTarget(true, "令一名角色摸两张牌")
							.set("ai", target => {
								let att = get.attitude(_status.event.player, target) / Math.sqrt(1 + target.countCards("h"));
								if (target.hasSkillTag("nogain")) att /= 10;
								return att;
							})
							.forResult();
						if (branchResult.bool) {
							const target = branchResult.targets[0];
							player.line(target, "green");
							target.draw(2);
						}
						break;
					case 1:
						branchResult = await player
							.chooseTarget(true, "对一名角色造成1点伤害")
							.set("ai", target => {
								return get.damageEffect(target, _status.event.player, _status.event.player);
							})
							.forResult();
						if (branchResult.bool) {
							const target = branchResult.targets[0];
							player.line(target, "green");
							target.damage();
						}
						break;
					case 2:
						branchResult = await player
							.chooseTarget(true, "令一名已受伤的角色回复1点体力", (card, player, target) => {
								return target.isDamaged();
							})
							.set("ai", target => {
								return get.recoverEffect(target, _status.event.player, _status.event.player);
							})
							.forResult();
						if (branchResult.bool) {
							const target = branchResult.targets[0];
							player.line(target, "green");
							target.recover();
						}
						break;
					case 3:
						branchResult = await player
							.chooseTarget(true, "弃置一名角色区域内的两张牌", (card, player, target) => {
								return target.countDiscardableCards(player, "hej") > 0;
							})
							.set("ai", target => {
								return -get.attitude(_status.event.player, target);
							})
							.forResult();
						if (branchResult.bool) {
							const target = branchResult.targets[0];
							player.line(target, "green");
							player.discardPlayerCard(target, "hej", true, 2);
						}
						break;
				}
			},
		],
		moves: [
			{
				prompt: "令一名角色摸两张牌",
				filter: () => true,
			},
			{
				prompt: "对一名角色造成1点伤害",
				filter(player, ai) {
					if (!ai) {
						return true;
					}
					return game.hasPlayer(current => {
						return get.damageEffect(current, player, player) > 0;
					});
				},
			},
			{
				prompt: "令一名已受伤的角色回复1点体力",
				filter(player, ai) {
					return game.hasPlayer(current => {
						if (current.isDamaged()) {
							return !ai || get.recoverEffect(current, player, player) > 0;
						}
					});
				},
			},
			{
				prompt: "弃置一名角色区域内的两张牌",
				filter(player, ai) {
					return game.hasPlayer(function (current) {
						return (
							current.countDiscardableCards(player, "hej", function (card) {
								if (!ai) {
									return true;
								}
								return (
									get.buttonValue({
										link: card,
									}) *
										get.attitude(player, current) >
									0
								);
							}) >= (ai ? 1 : Math.min(2, current.countDiscardableCards(player, "hej")))
						);
					});
				},
			},
			{
				prompt: "移动场上的一张牌",
				filter(player, ai) {
					return player.canMoveCard(ai);
				},
			},
		],
		ai: {
			order: 10,
			result: { player: 1 },
			threaten: 3.2,
		},
	},
	yukito_yaxiang: {
		forceunique: true,
		enable: "chooseToUse",
		limited: true,
		filter(event, player) {
			return event.type == "dying" && (player.name1 == "key_yukito" || player.name2 == "key_yukito");
		},
		filterTarget(card, player, target) {
			return target == _status.event.dying;
		},
		selectTarget: -1,
		skillAnimation: true,
		animationColor: "key",
		async content(event, trigger, player) {
			const target = event.targets[0];
			await player.awakenSkill(event.name);
			await player.reinitCharacter("key_yukito", "key_crow", false);
			if (target.hp < 3) {
				await target.recover(3 - target.hp);
			}
			const cards = target.getCards("j");
			if (cards.length) {
				await target.discard(cards);
			}
			await target.addSkills("misuzu_zhongyuan");
		},
		derivation: "misuzu_zhongyuan",
		ai: {
			save: true,
			order: 4,
			result: {
				target(player, target) {
					if (get.attitude(player, target) < 4) {
						return false;
					}
					if (
						player.countCards("h", card => {
							let mod2 = game.checkMod(card, player, "unchanged", "cardEnabled2", player);
							if (mod2 != "unchanged") {
								return mod2;
							}
							let mod = game.checkMod(card, player, target, "unchanged", "cardSavable", player);
							if (mod != "unchanged") {
								return mod;
							}
							let savable = get.info(card).savable;
							if (typeof savable == "function") {
								savable = savable(card, player, target);
							}
							return savable;
						}) >=
						1 - target.hp
					) {
						return false;
					}
					if (target == player || target == get.zhu(player)) {
						return true;
					}
					return !player.hasUnknown();
				},
			},
		},
	},
	misuzu_zhongyuan: {
		trigger: { player: "judge" },
		limited: true,
		skillAnimation: true,
		animationColor: "key",
		logTarget: "player",
		async cost(event, trigger, player) {
			const str = "你的" + (trigger.judgestr || "") + "判定为" + get.translation(trigger.player.judging[0]) + "，是否发动【终愿】修改判定结果？";
			if (player.isUnderControl()) {
				game.swapPlayerAuto(player);
			}
			const chooseButton = (player, str) => {
				return new Promise(resolve => {
					const evt = _status.event;
					const p = player || evt.player;
					if (!evt._result) {
						evt._result = {};
					}
					const dialog = ui.create.dialog(str, "forcebutton", "hidden");
					evt.dialog = dialog;
					dialog.addText("花色");
					const table = document.createElement("div");
					table.classList.add("add-setting");
					table.style.margin = "0";
					table.style.width = "100%";
					table.style.position = "relative";
					const listi = ["spade", "heart", "club", "diamond"];
					let resolved = false;
					for (const suit of listi) {
						const td = ui.create.div(".shadowed.reduce_radius.pointerdiv.tdnode");
						td.link = suit;
						table.appendChild(td);
						td.innerHTML = "<span>" + get.translation(suit) + "</span>";
						td.addEventListener(lib.config.touchscreen ? "touchend" : "click", function () {
							if (_status.dragged || _status.justdragged) {
								return;
							}
							_status.tempNoButton = true;
							setTimeout(() => {
								_status.tempNoButton = false;
							}, 500);
							const link = this.link;
							const current = this.parentNode.querySelector(".bluebg");
							if (current) {
								current.classList.remove("bluebg");
							}
							this.classList.add("bluebg");
							evt._result.suit = link;
						});
					}
					dialog.content.appendChild(table);
					dialog.addText("点数");
					const table2 = document.createElement("div");
					table2.classList.add("add-setting");
					table2.style.margin = "0";
					table2.style.width = "100%";
					table2.style.position = "relative";
					for (let i = 1; i < 14; i++) {
						const td = ui.create.div(".shadowed.reduce_radius.pointerdiv.tdnode");
						td.link = i;
						table2.appendChild(td);
						td.innerHTML = "<span>" + get.strNumber(i) + "</span>";
						td.addEventListener(lib.config.touchscreen ? "touchend" : "click", function () {
							if (_status.dragged || _status.justdragged) {
								return;
							}
							_status.tempNoButton = true;
							setTimeout(() => {
								_status.tempNoButton = false;
							}, 500);
							const link = this.link;
							const current = this.parentNode.querySelector(".bluebg");
							if (current) {
								current.classList.remove("bluebg");
							}
							this.classList.add("bluebg");
							evt._result.number = link;
						});
					}
					dialog.content.appendChild(table2);
					dialog.add("　　");
					evt.dialog.open();
					evt.switchToAuto = function () {
						if (resolved) {
							return;
						}
						resolved = true;
						evt.dialog.close();
						evt.control.close();
						_status.imchoosing = false;
						resolve({ bool: false });
					};
					evt.control = ui.create.control("ok", "cancel2", function (link) {
						if (resolved) {
							return;
						}
						const result = evt._result;
						if (link != "cancel2") {
							if (!result.number || !result.suit) {
								return;
							}
							result.bool = true;
						} else {
							result.bool = false;
						}
						resolved = true;
						evt.dialog.close();
						evt.control.close();
						_status.imchoosing = false;
						resolve(result);
					});
					for (const button of evt.dialog.buttons) {
						button.classList.add("selectable");
					}
				});
			};
			let map;
			if (event.isMine()) {
				map = await chooseButton(player, str);
			} else if (event.isOnline()) {
				event.player.send(chooseButton, event.player, str);
				map = await new Promise(resolve => {
					event.player.wait();
					const origResume = game.resume.bind(game);
					let resolved = false;
					game.resume = function () {
						if (resolved) {
							return;
						}
						resolved = true;
						game.resume = origResume;
						origResume();
						resolve(event._result || { bool: false });
					};
					game.pause();
					game.countChoose();
				});
			} else {
				_status.imchoosing = false;
				map = { bool: false };
			}
			if (map.bool) {
				event.result = {
					bool: true,
					cost_data: map,
				};
			}
		},
		async content(event, trigger, player) {
			let map = event.cost_data;
			player.awakenSkill(event.name);
			game.log(player, "将判定结果修改为了", "#g" + get.translation(map.suit + 2) + get.strNumber(map.number));
			trigger.fixedResult = {
				suit: map.suit,
				color: get.color({ suit: map.suit }),
				number: map.number,
			};
			player.popup(get.translation(map.suit + 2) + get.strNumber(map.number), "thunder");
			event.getParent("arrangeTrigger").finish();
		},
	},
};

export const translate = {
	key_yukito: "国崎往人",
	yukito_kongwu: "控物",
	yukito_kongwu_info: "出牌阶段限一次，你可以表演《小空飞天》。若如此做，你从以下项目中随机选择X项，并执行其中的一项：①令一名角色摸两张牌。②对一名角色造成1点伤害。③令一名已受伤的角色回复1点体力。④弃置一名角色区域内的两张牌。⑤移动场上的一张牌。若X=0，则你弃置两张牌。（X为你的得分）",
	yukito_yaxiang: "鸦翔",
	yukito_yaxiang_info: `限定技，当有角色进入濒死状态时，你可移去此武将牌，然后令该角色将体力值回复至3点，弃置判定区的所有牌并获得技能${get.poptip("misuzu_zhongyuan")}。`,
	misuzu_zhongyuan: "终愿",
	misuzu_zhongyuan_info: "限定技，当你的判定结果生效时，你可将判定结果改为任意花色和点数并结束此时机。",
};

export const rank = "ap";

export const rarity = "epic";
