import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	shixie: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["olbiluan", "relixia"],
	},
};

export const skill = {
	//士燮
	biluan: {
		audio: 2,
		trigger: { player: "phaseDrawBegin1" },
		check(event, player) {
			if (player.countCards("h") > player.hp) {
				return true;
			}
			if (player.hasJudge("lebu")) {
				return true;
			}
			var ng = [];
			var players = game.filterPlayer();
			for (var i = 0; i < players.length; i++) {
				if (players[i].group != "unknown") {
					ng.add(players[i].group);
				}
			}
			ng = ng.length;
			if (ng < 2) {
				return false;
			}
			var nai = 0;
			for (var i = 0; i < players.length; i++) {
				if (players[i] != player) {
					var dist = get.distance(players[i], player, "attack");
					if (dist <= 1 && dist + ng > 1) {
						nai++;
					}
				}
			}
			return nai >= 2;
		},
		filter(event, player) {
			return (
				!event.numFixed &&
				game.hasPlayer(function (current) {
					return current != player && get.distance(current, player) <= 1;
				})
			);
		},
		async content(event, trigger, player) {
			if (!player.hasSkill("rebiluan2")) {
				player.addSkill("rebiluan2");
			}
			const ng = [];
			const players = game.filterPlayer();
			for (const current of players) {
				if (current.group !== "unknown") {
					ng.add(current.group);
				}
			}
			player.$damagepop(ng.length, "unknownx");
			player.storage.rebiluan2 += ng.length;
			player.markSkill("rebiluan2");
			game.addVideo("storage", player, ["biluan", player.storage.rebiluan2]);
			trigger.changeToZero();
		},
	},
	lixia: {
		audio: 2,
		trigger: { global: "phaseJieshuBegin" },
		filter(event, player) {
			return event.player.isIn() && event.player != player && !event.player.inRange(player);
		},
		forced: true,
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget(
					function (card, player, target) {
						return target == player || target == _status.event.source;
					},
					true,
					"礼下：选择一个目标摸一张牌"
				)
				.set("ai", function (target) {
					if (get.attitude(player, trigger.player) > 2) {
						return 114514 - target.countCards();
					}
					return player == target ? 1 : 0;
				})
				.set("source", trigger.player)
				.forResult();
			const drawNext = result.targets.length ? result.targets[0].draw() : null;
			if (result.targets.length) {
				player.line(result.targets[0], "green");
			}
			if (!player.hasSkill("rebiluan2")) {
				player.addSkill("rebiluan2");
			}
			player.storage.rebiluan2--;
			player.markSkill("rebiluan2");
			game.addVideo("storage", player, ["biluan", player.storage.rebiluan2]);
			if (drawNext) {
				await drawNext;
			}
		},
		ai: {
			combo: "biluan",
			halfneg: true,
		},
	},
	olbiluan: {
		audio: "biluan",
		trigger: { player: "phaseJieshuBegin" },
		checkx(player) {
			var ng = Math.min(4, game.countPlayer());
			var nai = 0;
			for (var i = 0; i < game.players.length; i++) {
				if (game.players[i] != player) {
					var dist = get.distance(game.players[i], player, "attack");
					if (dist <= 1 && dist + ng > 1) {
						nai++;
					}
				}
			}
			return nai >= 2;
		},
		filter(event, player) {
			return (
				player.countCards("he") &&
				game.hasPlayer(function (current) {
					return current != player && get.distance(current, player) <= 1;
				})
			);
		},
		direct: true,
		async content(event, trigger, player) {
			const result = await player
				.chooseToDiscard("he", get.prompt2("olbiluan"))
				.set("logSkill", "olbiluan")
				.set("ai", function (card) {
					if (_status.event.check) {
						return 6 - get.value(card);
					}
					return 0;
				})
				.set("check", lib.skill.olbiluan.checkx(player))
				.forResult();
			if (result.bool) {
				player.addSkill("rebiluan2");
				const num = game.countGroup();
				player.$damagepop(num, "unknownx");
				player.storage.rebiluan2 += num;
				player.markSkill("rebiluan2");
				game.addVideo("storage", player, ["rebiluan2", player.storage.rebiluan2]);
			}
		},
	},
	ollixia: {
		audio: "lixia",
		trigger: { global: "phaseJieshuBegin" },
		filter(event, player) {
			return event.player.isIn() && event.player != player && !event.player.inRange(player);
		},
		forced: true,
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget(
					function (card, player, target) {
						return target == player || target == _status.event.source;
					},
					true,
					"礼下：请选择一个目标令其摸牌并减少你与其他角色的距离"
				)
				.set("ai", function (target) {
					return player == target ? 1 : 0;
				})
				.set("source", trigger.player)
				.forResult();
			const drawNext = result.targets.length ? result.targets[0].draw(result.targets[0] == player ? 1 : 2) : null;
			if (result.targets.length) {
				player.line(result.targets[0], "green");
			}
			if (!player.hasSkill("rebiluan2")) {
				player.addSkill("rebiluan2");
			}
			player.storage.rebiluan2--;
			player.markSkill("rebiluan2");
			game.addVideo("storage", player, ["rebiluan2", player.storage.rebiluan]);
			if (drawNext) {
				await drawNext;
			}
		},
		ai: {
			combo: "rebiluan",
			halfneg: true,
		},
	},
	rebiluan2: {
		mark: true,
		charlotte: true,
		intro: {
			content(storage) {
				if (storage > 0) {
					return "其他角色计算与你的距离时+" + storage;
				} else if (storage < 0) {
					return "其他角色计算与你的距离时" + storage;
				} else {
					return "无距离变化";
				}
			},
		},
		init(player) {
			if (typeof player.storage.rebiluan2 != "number") {
				player.storage.rebiluan2 = 0;
			}
		},
		mod: {
			globalTo(from, to, distance) {
				if (typeof to.storage.rebiluan2 == "number") {
					return distance + to.storage.rebiluan2;
				}
			},
		},
	},
	rebiluan: {
		audio: "biluan",
		trigger: { player: "phaseJieshuBegin" },
		checkx(player) {
			var ng = Math.min(4, game.countPlayer());
			var nai = 0;
			for (var i = 0; i < game.players.length; i++) {
				if (game.players[i] != player) {
					var dist = get.distance(game.players[i], player, "attack");
					if (dist <= 1 && dist + ng > 1) {
						nai++;
					}
				}
			}
			return nai >= 2;
		},
		filter(event, player) {
			return (
				player.countCards("he") &&
				game.hasPlayer(function (current) {
					return current != player && get.distance(current, player) <= 1;
				})
			);
		},
		direct: true,
		async content(event, trigger, player) {
			const result = await player
				.chooseToDiscard("he", get.prompt2("rebiluan"))
				.set("logSkill", "rebiluan")
				.set("check", lib.skill.rebiluan.checkx(player))
				.set("ai", function (card) {
					if (_status.event.check) {
						return 6 - get.value(card);
					}
					return 0;
				})
				.forResult();
			if (result.bool) {
				player.addSkill("rebiluan2");
				const ng = Math.min(4, game.countPlayer());
				player.$damagepop(ng, "unknownx");
				player.storage.rebiluan2 += ng;
				player.markSkill("rebiluan2");
				game.addVideo("storage", player, ["rebiluan2", player.storage.rebiluan2]);
			}
		},
	},
	relixia: {
		audio: "lixia",
		trigger: { global: "phaseJieshuBegin" },
		filter(event, player) {
			return event.player.isIn() && event.player != player && !player.inRangeOf(event.player);
		},
		forced: true,
		async content(event, trigger, player) {
			let result;
			if (trigger.player.isDead()) {
				event._result = { bool: true, links: [0] };
				result = event._result;
			} else {
				const list = ["令自己摸一张牌", "令XXX摸两张牌", "令XXX回复1点体力"];
				const card = get.translation(trigger.player);
				result = await player
					.chooseButton(
						[
							"【礼下】：请选择一至两项",
							[
								list.map((item, index) => {
									return [index, item.replace(/XXX/g, card)];
								}),
								"textbutton",
							],
						],
						true,
						[1, 2]
					)
					.set("dialog", event.videoId)
					.set("filterButton", function (button) {
						if (button.link == 2) {
							return _status.event.bool1;
						}
						return true;
					})
					.set("bool1", trigger.player.isDamaged())
					.set("ai", function (button) {
						var player = _status.event.player;
						var event = _status.event.getTrigger();
						if (button.link && get.attitude(player, event.player) <= 0) {
							return 0;
						}
						return button.link * Math.random();
					})
					.forResult();
			}
			const nexts = [];
			const map = [
				function (trigger, player, event) {
					nexts.push(player.draw());
				},
				function (trigger, player, event) {
					if (!result.links.includes(2)) {
						player.line(trigger.player);
					}
					nexts.push(trigger.player.draw(2));
				},
				function (trigger, player, event) {
					player.line(trigger.player);
					nexts.push(trigger.player.recover());
				},
			];
			result.links.sort();
			for (let i = 0; i < result.links.length; i++) {
				game.log(player, "选择了", "#g【礼下】", "的", "#y选项" + get.cnNumber(result.links[i] + 1, true));
				map[result.links[i]](trigger, player, event);
			}
			player.addSkill("rebiluan2");
			player.storage.rebiluan2 -= result.links.length;
			player.markSkill("rebiluan2");
			game.addVideo("storage", player, ["rebiluan2", player.storage.rebiluan2]);
			for (const next of nexts) {
				await next;
			}
		},
		ai: {
			combo: "olbiluan",
			halfneg: true,
		},
	},
};

export const translate = {
	shixie: "士燮",
	biluan: "避乱",
	biluan_info: "摸牌阶段开始时，若有与你距离不大于1的其他角色，你可以放弃摸牌。若如此做，本局内其他角色计算与你的距离时+X（X为势力数）。",
	lixia: "礼下",
	lixia_info: "锁定技，其他角色的结束阶段开始时，若你不在其攻击范围内，你摸一张牌或令其摸一张牌。本局内其他角色计算与你的距离时-1。",
	olbiluan: "避乱",
	olbiluan_info: "结束阶段开始时，若有与你距离不大于1的其他角色，你可以弃置一张牌。若如此做，本局内其他角色计算与你的距离时+X（X为场上的势力数）。",
	relixia: "礼下",
	relixia_info: "锁定技，其他角色的结束阶段开始时，若你不在其攻击范围内，你选择一至两项：1.摸一张牌；2.其摸两张牌；3.其回复1点体力。本局内其他角色计算与你的距离时-X（X为你选择的选项数）。",
	rebiluan: "避乱",
	rebiluan2: "避乱",
	rebiluan_info: "结束阶段开始时，若有与你距离不大于1的其他角色，你可以弃置一张牌。若如此做，本局内其他角色计算与你的距离时+X（X为场上角色数且至多为4）。",
	ollixia: "礼下",
	ollixia_info: "锁定技，其他角色的结束阶段开始时，若你不在其攻击范围内，你摸一张牌或令其摸两张牌。本局内其他角色计算与你的距离时-1。",
	"#biluan1": "身处乱世，自保足矣。",
	"#biluan2": "避一时之乱，求长世安稳。",
	"#lixia1": "英雄可安身立命于交州之地。",
	"#lixia2": "将军真乃国之栋梁。",
	"#shixie:die": "我这一生，足矣……",
};

export const characterTitle = {
	shixie: "雄长百越",
};

export const characterIntro = {
	shixie: "割据交州（今越南）一带的军阀，年少时师事刘陶，经逐渐升迁任交趾太守。后被朝廷加职绥南中郎将，迁安远将军，封龙度亭侯。在步骘接管交州时积极配合，归附孙权，被孙权加为左将军；此后又因诱降益州豪族雍闿而迁任卫将军，进封龙编侯。任交趾太守四十年。",
};

export const rank = "bp";

export const rarity = "legend";
