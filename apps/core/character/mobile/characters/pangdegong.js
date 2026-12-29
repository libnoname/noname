import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pangdegong: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["xinfu_pingcai", "xinfu_pdgyingshi"],
	},
};

export const skill = {
	xinfu_pingcai: {
		subSkill: { backup: {} },
		async wolong_card(event, trigger, player) {
			const ingame = game.hasPlayer(function (current) {
				const translate = get.translation(current);
				return ["诸葛亮", "卧龙", "孔明", "诸葛孔明"].some(name => translate.includes(name));
			})
				? true
				: false;
			let prompt = "请选择";
			prompt += ingame ? "至多两名" : "一名";
			prompt += "角色，对其造成1点火焰伤害";
			const range = ingame ? [1, 2] : [1, 1];
			const result = await player
				.chooseTarget(prompt, range)
				.set("ai", function (target) {
					var player = _status.event.player;
					return get.damageEffect(target, player, player, "fire");
				})
				.forResult();
			if (result.bool && result.targets.length) {
				player.line(result.targets, "fire");
				result.targets.sortBySeat();
				for (var i = 0; i < result.targets.length; i++) {
					await result.targets[i].damage("fire");
				}
			}
		},
		async fengchu_card(event, trigger, player) {
			const ingame = game.hasPlayer(function (current) {
				const translate = get.translation(current);
				return ["庞统", "庞士元", "凤雏"].some(name => translate.includes(name));
			})
				? true
				: false;
			let prompt = "请选择";
			prompt += ingame ? "至多四名" : "至多三名";
			prompt += "要横置的角色";
			const range = ingame ? [1, 4] : [1, 3];
			const result = await player
				.chooseTarget(prompt, range, (card, player, target) => {
					return !target.isLinked();
				})
				.set("ai", function (target) {
					var player = _status.event.player;
					return get.effect(target, { name: "tiesuo" }, player, player);
				})
				.forResult();
			if (result.bool && result.targets.length) {
				player.line(result.targets, "green");
				result.targets.sortBySeat();
				for (var i = 0; i < result.targets.length; i++) {
					await result.targets[i].link();
				}
			}
		},
		async xuanjian_card(event, trigger, player) {
			const ingame = game.hasPlayer(function (current) {
				const translate = get.translation(current);
				return ["徐庶", "徐元直", "单福"].some(name => translate.includes(name));
			})
				? true
				: false;
			let prompt = "请选择一名角色，令其回复1点体力并摸一张牌";
			prompt += ingame ? "，然后你摸一张牌。" : "。";
			const result = await player
				.chooseTarget(prompt)
				.set("ai", function (target) {
					var player = _status.event.player;
					return get.attitude(player, target) * (target.isDamaged() ? 2 : 1);
				})
				.forResult();
			if (result.bool && result.targets.length) {
				const target = result.targets[0];
				player.line(target, "thunder");
				await target.draw();
				await target.recover();
				if (ingame) {
					await player.draw();
				}
			}
		},
		async shuijing_card(event, trigger, player) {
			const ingame = game.hasPlayer(function (current) {
				const translate = get.translation(current);
				return ["司马徽"].some(name => translate.includes(name));
			})
				? true
				: false;
			let prompt = "将一名角色装备区中的";
			prompt += ingame ? "一张牌" : "防具牌";
			prompt += "移动到另一名角色的装备区中";
			const result = await player
				.chooseTarget(2, function (card, player, target) {
					if (ui.selected.targets.length) {
						if (!_status.event.ingame) {
							var cards = ui.selected.targets[0].getEquips(2);
							return cards.some(card => target.canEquip(card));
						}
						var from = ui.selected.targets[0];
						if (target.isMin()) {
							return false;
						}
						var es = from.getCards("e");
						for (var i = 0; i < es.length; i++) {
							if (target.canEquip(es[i])) {
								return true;
							}
						}
						return false;
					} else {
						if (!event.ingame) {
							if (target.getEquips(2).length) {
								return true;
							}
							return false;
						}
						return target.countCards("e") > 0;
					}
				})
				.set("ingame", ingame)
				.set("ai", function (target) {
					var player = _status.event.player;
					var att = get.attitude(player, target);
					if (ui.selected.targets.length == 0) {
						if (att < 0) {
							if (
								game.hasPlayer(function (current) {
									if (get.attitude(player, current) > 0) {
										var es = target.getCards("e");
										for (var i = 0; i < es.length; i++) {
											if (current.canEquip(es[i])) {
												return true;
											}
										}
										return false;
									}
								})
							) {
								return -att;
							}
						}
						return 0;
					}
					if (att > 0) {
						var es = ui.selected.targets[0].getCards("e");
						var i;
						for (i = 0; i < es.length; i++) {
							if (target.canEquip(es[i])) {
								break;
							}
						}
						if (i == es.length) {
							return 0;
						}
					}
					return -att * get.attitude(player, ui.selected.targets[0]);
				})
				.set("multitarget", true)
				.set("targetprompt", ["被移走", "移动目标"])
				.set("prompt", prompt)
				.forResult();
			if (!result.bool) {
				return;
			}
			player.line2(result.targets, "green");
			const targets = result.targets;
			await game.delay();
			if (targets.length == 2) {
				let links;
				if (!ingame) {
					const cards = targets[0].getEquips(2);
					if (cards.length == 1) {
						links = cards;
					} else {
						const chooseResult = await player
							.choosePlayerCard(
								"e",
								true,
								function (button) {
									return get.equipValue(button.link);
								},
								targets[0]
							)
							.set("targets0", targets[0])
							.set("targets1", targets[1])
							.set("filterButton", function (button) {
								if (!get.subtypes(button.link, false).includes("equip2")) {
									return false;
								}
								var targets1 = _status.event.targets1;
								return targets1.canEquip(button.link);
							})
							.forResult();
						if (chooseResult.bool && chooseResult.links.length) {
							links = chooseResult.links;
						}
					}
				} else {
					const chooseResult = await player
						.choosePlayerCard(
							"e",
							true,
							function (button) {
								return get.equipValue(button.link);
							},
							targets[0]
						)
						.set("targets0", targets[0])
						.set("targets1", targets[1])
						.set("filterButton", function (button) {
							var targets1 = _status.event.targets1;
							return targets1.canEquip(button.link);
						})
						.forResult();
					if (chooseResult.bool && chooseResult.links.length) {
						links = chooseResult.links;
					}
				}
				if (links?.length) {
					const link = links[0];
					if (get.position(link) == "e") {
						await targets[1].equip(link);
					} else if (link.viewAs) {
						await targets[1].addJudge({ name: link.viewAs }, [link]);
					} else {
						await targets[1].addJudge(link);
					}
					targets[0].$give(link, targets[1], false);
					await game.delay();
				}
			}
		},
		audio: 5,
		enable: "phaseUse",
		usable: 1,
		prompt: "点击确定来选择要擦拭的宝物",
		chooseButton: {
			dialog() {
				var list = ["wolong", "fengchu", "xuanjian", "shuijing"];
				for (var i = 0; i < list.length; i++) {
					list[i] = ["", "", list[i] + "_card"];
				}
				return ui.create.dialog("评才", [list, "vcard"]);
			},
			check(button) {
				var name = button.link[2];
				var player = _status.event.player;
				if (name == "xuanjian_card") {
					if (
						game.hasPlayer(function (current) {
							return current.isDamaged() && current.hp < 3 && get.attitude(player, current) > 1;
						})
					) {
						return 1 + Math.random();
					} else {
						return 1;
					}
				} else if (name == "wolong_card") {
					if (
						game.hasPlayer(function (current) {
							return get.damageEffect(current, player, player, "fire") > 0;
						})
					) {
						return 1.2 + Math.random();
					} else {
						return 0.5;
					}
				} else {
					return 0.6;
				}
			},
			backup(links, player) {
				return {
					audio: "xinfu_pingcai1.mp3",
					filterCard: () => false,
					selectCard: -1,
					takara: links[0][2],
					content: lib.skill.xinfu_pingcai.contentx,
				};
			},
		},
		async contentx(event, trigger, player) {
			event.pingcai_delayed = true;
			const name = lib.skill.xinfu_pingcai_backup.takara;
			event.cardname = name;
			event.videoId = lib.status.videoId++;
			if (player.isUnderControl()) {
				game.swapPlayerAuto(player);
			}
			var switchToAuto = function () {
				game.pause();
				game.countChoose();
				event.timeout = setTimeout(function () {
					_status.imchoosing = false;
					event._result = {
						bool: true,
					};
					game.resume();
				}, 9000);
			};
			var createDialog = function (player, id, name) {
				if (player == game.me) {
					return;
				}
				var dialog = ui.create.dialog("forcebutton", "hidden");
				var str = get.translation(player) + "正在擦拭宝物上的灰尘…";
				var canSkip = !_status.connectMode;
				if (canSkip) {
					str += "<br>（点击宝物可以跳过等待AI操作）";
				}
				dialog.textPrompt = dialog.add('<div class="text center">' + str + "</div>");
				dialog.classList.add("fixed");
				dialog.classList.add("scroll1");
				dialog.classList.add("scroll2");
				dialog.classList.add("fullwidth");
				dialog.classList.add("fullheight");
				dialog.classList.add("noupdate");
				dialog.videoId = id;

				var canvas2 = document.createElement("canvas");
				dialog.canvas_viewer = canvas2;
				dialog.appendChild(canvas2);
				canvas2.classList.add("grayscale");
				canvas2.style.position = "absolute";
				canvas2.style.width = "249px";
				canvas2.style.height = "249px";
				canvas2.style["border-radius"] = "6px";
				canvas2.style.left = "calc(50% - 125px)";
				canvas2.style.top = "calc(50% - 125px)";
				canvas2.width = 249;
				canvas2.height = 249;
				canvas2.style.border = "3px solid";

				var ctx2 = canvas2.getContext("2d");
				var img = new Image();
				img.src = lib.assetURL + "image/card/" + name + ".png";
				img.onload = function () {
					ctx2.drawImage(this, 0, 0, this.width, this.height, 0, 0, canvas2.width, canvas2.height);
				};
				if (canSkip) {
					var skip = function () {
						if (event.pingcai_delayed) {
							delete event.pingcai_delayed;
							clearTimeout(event.timeout);
							event._result = {
								bool: true,
							};
							game.resume();
							canvas2.removeEventListener(lib.config.touchscreen ? "touchend" : "click", skip);
						}
					};
					canvas2.addEventListener(lib.config.touchscreen ? "touchend" : "click", skip);
				}
				dialog.open();
			};
			var chooseButton = function (id, name) {
				var event = _status.event;
				_status.xinfu_pingcai_finished = false;

				var dialog = ui.create.dialog("forcebutton", "hidden");
				dialog.textPrompt = dialog.add('<div class="text center">擦拭掉宝物上的灰尘吧！</div>');
				event.switchToAuto = function () {
					event._result = {
						bool: _status.xinfu_pingcai_finished,
					};
					game.resume();
					_status.imchoosing = false;
					_status.xinfu_pingcai_finished = true;
				};
				dialog.classList.add("fixed");
				dialog.classList.add("scroll1");
				dialog.classList.add("scroll2");
				dialog.classList.add("fullwidth");
				dialog.classList.add("fullheight");
				dialog.classList.add("noupdate");
				dialog.videoId = id;

				var canvas = document.createElement("canvas");
				var canvas2 = document.createElement("canvas");

				dialog.appendChild(canvas2);
				dialog.appendChild(canvas);

				canvas.style.position = "absolute";
				canvas.style.width = "249px";
				canvas.style.height = "249px";
				canvas.style["border-radius"] = "6px";
				canvas.style.left = "calc(50% - 125px)";
				canvas.style.top = "calc(50% - 125px)";
				canvas.width = 249;
				canvas.height = 249;
				canvas.style.border = "3px solid";

				canvas2.style.position = "absolute";
				canvas2.style.width = "249px";
				canvas2.style.height = "249px";
				canvas2.style["border-radius"] = "6px";
				canvas2.style.left = "calc(50% - 125px)";
				canvas2.style.top = "calc(50% - 125px)";
				canvas2.width = 249;
				canvas2.height = 249;
				canvas2.style.border = "3px solid";

				var ctx = canvas.getContext("2d");
				var ctx2 = canvas2.getContext("2d");

				var img = new Image();
				img.src = lib.assetURL + "image/card/" + name + ".png";
				img.onload = function () {
					ctx2.drawImage(this, 0, 0, this.width, this.height, 0, 0, canvas2.width, canvas2.height);
				};

				ctx.fillStyle = "lightgray";
				ctx.fillRect(0, 0, canvas.width, canvas.height);

				canvas.onmousedown = function (ev) {
					//if(_status.xinfu_pingcai_finished) return;
					canvas.onmousemove = function (e) {
						if (_status.xinfu_pingcai_finished) {
							return;
						}
						ctx.beginPath();
						ctx.clearRect(e.offsetX - 16, e.offsetY - 16, 32, 32);
						var data = ctx.getImageData(canvas.width * 0.1, canvas.height * 0.1, canvas.width * 0.8, canvas.height * 0.8).data;
						var sum = 0;
						for (var i = 3; i < data.length; i += 4) {
							if (data[i] == 0) {
								sum++;
							}
						}
						if (sum >= canvas.width * canvas.height * 0.6) {
							//ctx.clearRect(0,0,canvas.width,canvas.height);
							if (!_status.xinfu_pingcai_finished) {
								_status.xinfu_pingcai_finished = true;
								event.switchToAuto();
							}
						}
					};
				};
				canvas.ontouchstart = function (ev) {
					//if(_status.xinfu_pingcai_finished) return;
					canvas.ontouchmove = function (e) {
						if (_status.xinfu_pingcai_finished) {
							return;
						}
						ctx.beginPath();
						var rect = canvas.getBoundingClientRect();
						var X = ((e.touches[0].clientX - rect.left) / rect.width) * canvas.width;
						var Y = ((e.touches[0].clientY - rect.top) / rect.height) * canvas.height;
						ctx.clearRect(X - 16, Y - 16, 32, 32);
						var data = ctx.getImageData(canvas.width * 0.1, canvas.height * 0.1, canvas.width * 0.8, canvas.height * 0.8).data;
						var sum = 0;
						for (var i = 3; i < data.length; i += 4) {
							if (data[i] == 0) {
								sum++;
							}
						}
						if (sum >= canvas.width * canvas.height * 0.6) {
							if (!_status.xinfu_pingcai_finished) {
								_status.xinfu_pingcai_finished = true;
								event.switchToAuto();
							}
						}
					};
				};
				canvas.onmouseup = function (ev) {
					canvas.onmousemove = null;
				};
				canvas.ontouchend = function (ev) {
					canvas.ontouchmove = null;
				};

				dialog.open();

				game.pause();
				game.countChoose();
			};
			//event.switchToAuto=switchToAuto;
			game.broadcastAll(createDialog, player, event.videoId, name);
			if (event.isMine()) {
				chooseButton(event.videoId, name);
			} else if (event.isOnline()) {
				event.player.send(chooseButton, event.videoId, name);
				event.player.wait();
				game.pause();
			} else {
				switchToAuto();
			}
			await game.pause();
			let result = event.result || event._result;
			if (!result) {
				result = { bool: false };
			}
			event._result = result;
			game.broadcastAll(
				function (id, result, player) {
					_status.xinfu_pingcai_finished = true;
					var dialog = get.idDialog(id);
					if (dialog) {
						dialog.textPrompt.innerHTML = '<div class="text center">' + (get.translation(player) + "擦拭宝物" + (result.bool ? "成功！" : "失败…")) + "</div>";
						if (result.bool && dialog.canvas_viewer) {
							dialog.canvas_viewer.classList.remove("grayscale");
						}
					}
					if (!_status.connectMode) {
						delete event.pingcai_delayed;
					}
				},
				event.videoId,
				result,
				player
			);
			await game.delay(2.5);
			game.broadcastAll("closeDialog", event.videoId);
			if (result.bool) {
				player.logSkill("pcaudio_" + event.cardname);
				event.insert(lib.skill.xinfu_pingcai[event.cardname], {
					player: player,
				});
			}
		},
		ai: {
			order: 7,
			fireAttack: true,
			threaten: 1.7,
			result: {
				player: 1,
			},
		},
	},
	xinfu_pdgyingshi: {
		mod: {
			targetEnabled(card, player, target) {
				if (get.type(card) == "delay") {
					return false;
				}
			},
		},
		trigger: {
			player: ["phaseZhunbeiBefore", "phaseJieshuBefore"],
		},
		forced: true,
		group: "xinfu_pdgyingshi2",
		async content(event, trigger, player) {
			trigger.cancel();
			game.log(player, "跳过了", event.triggername == "phaseZhunbeiBefore" ? "准备阶段" : "结束阶段");
		},
	},
	xinfu_pdgyingshi2: {
		popup: false,
		trigger: {
			player: "phaseJudgeBefore",
		},
		forced: true,
		sourceSkill: "xinfu_pdgyingshi",
		async content(event, trigger, player) {
			trigger.cancel();
			game.log(player, "跳过了判定阶段");
		},
	},
	pcaudio_wolong_card: {
		audio: "xinfu_pingcai2.mp3",
	},
	pcaudio_fengchu_card: {
		audio: "xinfu_pingcai3.mp3",
	},
	pcaudio_shuijing_card: {
		audio: "xinfu_pingcai4.mp3",
	},
	pcaudio_xuanjian_card: {
		audio: "xinfu_pingcai5.mp3",
	},
};

export const translate = {
	xinfu_pingcai: "评才",
	xinfu_pingcai_info: "出牌阶段限一次，你可以挑选一个宝物并擦拭掉其上面的灰尘。然后，你可以根据宝物类型执行对应的效果。",
	xinfu_pdgyingshi: "隐世",
	xinfu_pdgyingshi2: "隐世",
	xinfu_pdgyingshi_info: "锁定技，你始终跳过准备阶段，判定阶段，结束阶段。你不能被选择为延时锦囊牌的目标。",
	pcaudio_wolong_card: "卧龙",
	pcaudio_wolong_card_info: "",
	pcaudio_fengchu_card: "凤雏",
	pcaudio_fengchu_card_info: "",
	pcaudio_shuijing_card: "水镜",
	pcaudio_shuijing_card_info: "",
	pcaudio_xuanjian_card: "玄剑",
	pcaudio_xuanjian_card_info: "",
	pangdegong: "手杀庞德公",
	pangdegong_prefix: "手杀",
	"#xinfu_pingcai1": "吾有众好友，分为卧龙、凤雏、水镜、元直。",
	"#xinfu_pingcai2": "孔明能借天火之势。",
	"#xinfu_pingcai3": "士元虑事环环相扣。",
	"#xinfu_pingcai4": "德操深谙处世之道。",
	"#xinfu_pingcai5": "元直侠客惩恶扬善。",
	"#pangdegong:die": "吾知人而不自知，何等荒唐……",
};

export const characterTitle = {
	pangdegong: "德懿举世",
};

export const rank = "b";

export const rarity = "rare";
