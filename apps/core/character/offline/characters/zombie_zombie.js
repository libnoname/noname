import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zombie_zombie: {
		sex: "male",
		group: "qun",
		hp: 2,
		maxHp: 4,
		skills: ["zombieshibian", "zombieganran"],
		isUnseen: true,
	},
};

export const skill = {
	zombieshibian: {
		trigger: { player: "changeCharacterAfter" },
		filter(event, player) {
			return event.getParent().name === "zombielongmu" || event.getParent().name === "zombieganran";
		},
		forced: true,
		async content(event, trigger, target) {
			const parent = trigger.getParent();
			let player = parent.player;
			const skills = parent.skills;
			player = player["zombieshibian"] || player;
			if (skills.length) {
				await target.addSkills(skills);
			}
			game.broadcastAll(
				(player, target) => {
					target["zombieshibian"] = player;
					const identity = (target.identity = (identity => {
						switch (identity) {
							case "zhu":
							case "mingzhong":
								return "zhong";
							case "zhu_false":
								return "zhong_false";
							case "bZhu":
								return "bZhong";
							case "rZhu":
								return "rZhong";
							default:
								return identity;
						}
					})(player.identity));
					if (!lib.translate[identity]) {
						lib.translate[identity] = "尸";
					}
					const goon = player !== game.me && target !== game.me && player.node.identity.classList.contains("guessing") && !player.identityShown;
					if (goon) {
						if (target.identityShown) {
							delete target.identityShown;
						}
						if (!target.node.identity.classList.contains("guessing")) {
							target.node.identity.classList.add("guessing");
						}
					}
					target.setIdentity(goon ? "cai" : undefined);
					if (target.node.dieidentity) {
						target.node.dieidentity.innerHTML = get.translation(target.identity + 2);
					}
					if (typeof player.ai?.shown === "number" && target.ai) {
						target.ai.shown = player.ai.shown;
					}
					if (typeof player.side === "boolean") {
						target.side = player.side;
						target.node.identity.firstChild.innerHTML = player.node.identity.firstChild.innerHTML;
						target.node.identity.dataset.color = player.node.identity.dataset.color;
					}
					if (_status._zombieshibian) {
						return;
					}
					_status.zombieshibian = true;
					//检测游戏胜负
					if (typeof game.checkResult === "function") {
						const origin_checkResult = game.checkResult;
						game.checkResult = function () {
							const player = game.me._trueMe || game.me;
							if (game.players.filter(i => i !== player).every(i => i["zombieshibian"] === (player["zombieshibian"] || player))) {
								game.over(true);
							}
							return origin_checkResult.apply(this, arguments);
						};
					}
					if (typeof game.checkOnlineResult === "function") {
						const origin_checkOnlineResult = game.checkOnlineResult;
						game.checkOnlineResult = function (player) {
							if (game.players.filter(i => i !== player).every(i => i["zombieshibian"] === (player["zombieshibian"] || player))) {
								return true;
							}
							return origin_checkOnlineResult.apply(this, arguments);
						};
					}
					/*/检测态度
					if (typeof get.attitude === "function") {
						const origin_attitude = get.attitude;
						get.attitude = function (from, to) {
							if ((from["zombieshibian"] || from) === (to["zombieshibian"] || to)) {
								return 114514;
							}
							return origin_attitude.apply(this, arguments);
						};
					}
					if (typeof get.rawAttitude === "function") {
						const origin_rawAttitude = get.rawAttitude;
						get.rawAttitude = function (from, to) {
							if ((from["zombieshibian"] || from) === (to["zombieshibian"] || to)) {
								return 114514;
							}
							return origin_rawAttitude.apply(this, arguments);
						};
					}*/
					//敌友判定
					//实际上只是友方，敌方不用写
					if (typeof lib.element.player.getFriends === "function") {
						const origin_getFriends = lib.element.player.getFriends;
						const getFriends = function (func, includeDie) {
							const player = this;
							return [...origin_getFriends.apply(this, arguments), ...game[includeDie ? "filterPlayer2" : "filterPlayer"](target => (target["zombieshibian"] || target) === (player["zombieshibian"] || player))]
								.filter(i => i !== player || func === true)
								.unique()
								.sortBySeat(player);
						};
						lib.element.player.getFriends = getFriends;
						[...game.players, ...game.dead].forEach(i => (i.getFriends = getFriends));
					}
					if (typeof lib.element.player.isFriendOf === "function") {
						const origin_isFriendOf = lib.element.player.isFriendOf;
						const isFriendOf = function (player) {
							if ((this["zombieshibian"] || this) === (player["zombieshibian"] || player)) {
								return true;
							}
							return origin_isFriendOf.apply(this, arguments);
						};
						lib.element.player.isFriendOf = isFriendOf;
						[...game.players, ...game.dead].forEach(i => (i.isFriendOf = isFriendOf));
					}
					if (typeof lib.element.player.getEnemies === "function") {
						const origin_getEnemies = lib.element.player.getEnemies;
						const getEnemies = function (func, includeDie) {
							if (this["zombieshibian"]) {
								return this["zombieshibian"].getEnemies(func, includeDie);
							}
							const player = this;
							return [...origin_getEnemies.apply(this, arguments), ...game[includeDie ? "filterPlayer2" : "filterPlayer"](target => origin_getEnemies.apply(this, arguments).includes(target["zombieshibian"] || target))]
								.filter(i => player !== (i["zombieshibian"] || i))
								.unique()
								.sortBySeat(player);
						};
						lib.element.player.getEnemies = getEnemies;
						[...game.players, ...game.dead].forEach(i => (i.getEnemies = getEnemies));
					}
				},
				player,
				target
			);
			target.ai.modAttitudeFrom = (from, to) => {
				if (to === from["zombieshibian"]) {
					return 114514;
				}
				return get.attitude(from["zombieshibian"] || from, to["zombieshibian"] || to);
			};
			target.ai.modAttitudeTo = (from, to, att) => {
				if (from === to["zombieshibian"]) {
					return 7;
				}
				return get.attitude(from["zombieshibian"] || from, to["zombieshibian"] || to);
			};
		},
		mark: true,
		intro: {
			content(_storage, player) {
				return `made in ${player?.["zombieshibian"] ? get.translation(player["zombieshibian"]) : "东汉"}`;
			},
		},
	},
	zombieganran: {
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return game.dead.some(target => {
				if (target["zombieshibian"] || get.is.playerNames(target, "zombie_zombie")) {
					return false;
				}
				return game.getGlobalHistory("everything", evt => evt.name === "die" && evt.player === target && evt.source === player).length > 0;
			});
		},
		forced: true,
		logTarget(event, player) {
			return game.dead
				.filter(target => {
					if (target["zombieshibian"] || get.is.playerNames(target, "zombie_zombie")) {
						return false;
					}
					return game.getGlobalHistory("everything", evt => evt.name === "die" && evt.player === target && evt.source === player).length > 0;
				})
				.sortBySeat();
		},
		async content(event, trigger, player) {
			for (const target of event.targets) {
				const names = get.nameList(target).filter(i => i !== "zombie_zombie");
				const result =
					names.length > 1
						? await player
								.chooseControl(names)
								.set("ai", () => {
									const { controls } = get.event();
									return controls.slice().sort((a, b) => get.rank(b, true) - get.rank(a, true));
								})
								.set("prompt", "请选择替换的武将牌")
								.forResult()
						: { control: names[0] };
				if (result.control) {
					game.broadcastAll(player => player.revive(2), target);
					let doubleDraw = false;
					const num = (get.character("zombie_zombie").maxHp || get.character("zombie_zombie").hp) - (get.character(result.control).maxHp || get.character(result.control).hp);
					if (num !== 0) {
						if (typeof target.singleHp === "boolean") {
							if (num % 2 !== 0) {
								if (target.singleHp) {
									target.maxHp += (num + 1) / 2;
									target.singleHp = false;
								} else {
									target.maxHp += (num - 1) / 2;
									target.singleHp = true;
									doubleDraw = true;
								}
							} else {
								target.maxHp += num / 2;
							}
						} else {
							target.maxHp += num;
						}
						target.update();
					}
					event.skills = get.character(result.control).skills || [];
					await target.reinitCharacter(result.control, "zombie_zombie");
					if (doubleDraw) {
						await target.doubleDraw();
					}
				}
				if (player.isDamaged()) {
					const num = player.getDamagedHp();
					await player.recover(num);
					await player.draw(num);
				}
			}
		},
	},
};

export const translate = {
	zombie_zombie: "丧尸",
	zombieshibian: "尸变",
	zombieshibian_info: "锁定技。①你保留被替换武将牌的技能。②你的身份和胜利条件改为和神贾诩一致。",
	zombieganran: "感染",
	zombieganran_info: "锁定技，结束阶段，你令本回合被你杀死且未拥有“丧尸”武将牌的角色复活，然后你将体力值回复至上限并摸等量张牌。",
};

export const characterTitle = {
	zombie_zombie: "丧尸围城",
};
