import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	guotufengji: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["jigong", "shifei"],
		names: "郭|图-逢|纪",
	},
};

export const skill = {
	jigong: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		check(event, player) {
			var nh = player.countCards("h") - player.countCards("h", { type: "equip" });
			if (nh <= 1) {
				return true;
			}
			if (player.countCards("h", "tao")) {
				return false;
			}
			if (nh <= 2) {
				return Math.random() < 0.7;
			}
			if (nh <= 3) {
				return Math.random() < 0.4;
			}
			return false;
		},
		async content(event, trigger, player) {
			player.draw(2);
			player.addTempSkill("jigong2");
		},
	},
	jigong2: {
		mod: {
			maxHandcardBase(player, num) {
				var damage = player.getStat().damage;
				if (typeof damage == "number") {
					return damage;
				}
				return 0;
			},
		},
	},
	shifei: {
		audio: 2,
		audioname: ["re_guotufengji"],
		enable: ["chooseToRespond", "chooseToUse"],
		filter(event, player) {
			if (!_status.currentPhase || event.shifei) {
				return false;
			}
			if (!event.filterCard({ name: "shan", isCard: true }, player, event)) {
				return false;
			}
			if (event.name != "chooseToUse" && !lib.filter.cardRespondable({ name: "shan", isCard: true }, player, event)) {
				return false;
			}
			return true;
		},
		delay: false,
		checkx(player) {
			if (get.attitude(player, _status.currentPhase) > 0) {
				return true;
			}
			var nh = _status.currentPhase.countCards("h") + 1;
			var players = game.filterPlayer();
			for (var i = 0; i < players.length; i++) {
				if (players[i].countCards("h") >= nh) {
					if (!player.countCards("h", "shan") || get.attitude(player, players[i]) <= 0) {
						return true;
					}
				}
			}
			return false;
		},
		async content(event, trigger, player) {
			player.line(_status.currentPhase, "green");
			await _status.currentPhase.draw();
			const evt = event.getParent(2);
			if (evt == null) {
				return;
			}
			if (_status.currentPhase.isMaxHandcard(true)) {
				evt.set("shifei", true);
				evt.goto(0);
				return;
			}
			const targets = game.filterPlayer(current => current.isMaxHandcard());
			let target;
			if (targets.length == 1) {
				target = targets[0];
			} else if (targets.length) {
				const result = await player
					.chooseTarget({
						prompt: "选择一名角色弃置其一张牌",
						filterTarget(card, player, target) {
							return get.event().targets.includes(target);
						},
						forced: true,
						ai(target) {
							return -get.attitude(_status.event.player, target);
						},
					})
					.set("targets", targets)
					.forResult();
				if (result.targets?.length) {
					target = result.targets[0];
				}
			}
			if (target) {
				player.line(target, "green");
				await player.discardPlayerCard({
					target,
					position: "he",
					forced: true,
				});
				evt.result = { bool: true, card: { name: "shan", isCard: true }, cards: [] };
				evt.redo();
				return;
			}
			evt.set("shifei", true);
			evt.goto(0);
		},
		ai: {
			respondShan: true,
			effect: {
				target_use(card, player, target, current) {
					if (get.tag(card, "respondShan") && current < 0) {
						var nh = player.countCards("h");
						var players = game.filterPlayer();
						for (var i = 0; i < players.length; i++) {
							if (players[i].countCards("h") > nh) {
								return 0.4;
							}
						}
					}
				},
			},
			order: 8,
			result: {
				player(player) {
					return lib.skill.shifei.checkx(player) ? 1 : 0;
				},
			},
		},
	},
};

export const translate = {
	guotufengji: "郭图逢纪",
	jigong: "急攻",
	jigong_info: "出牌阶段开始时，你可以摸两张牌。若如此做，你本回合的手牌上限改为X（X为你此阶段造成的伤害点数之和）。",
	shifei: "饰非",
	shifei_info: "当你需要使用或打出【闪】时，你可以令当前回合角色摸一张牌。然后若其手牌数不为全场唯一最多，则你弃置全场手牌数最多（或之一）角色的一张牌，视为你使用或打出了一张【闪】。",
	"#jigong1": "曹贼势颓，主公速击之。",
	"#jigong2": "不惜一切代价，拿下此人！",
	"#shifei1": "良谋失利，罪在先锋！",
	"#shifei2": "计略周详，怎奈指挥不当。",
	"#guotufengji:die": "大势已去，无力回天……",
};

export const characterTitle = {
	guotufengji: "凶蛇两端",
};

export const characterIntro = {
	guotufengji: "两人均是袁绍帐下谋士。曾联手献计，利用公孙瓒攻击韩馥，又劝说韩馥请袁绍抵挡公孙瓒，终替袁绍拿下冀州。官渡之战期间，两人进谗逼反张郃高览，逼死田丰。使得袁绍的实力大损。",
};

export const rank = "bm";

export const rarity = "rare";
