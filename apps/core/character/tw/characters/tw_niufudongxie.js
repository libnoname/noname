import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_niufudongxie: {
		sex: "double",
		group: "qun",
		hp: 4,
		skills: ["twjuntun", "twxiongxi", "twxiafeng"],
		names: "牛|辅-董|翓",
	},
};

export const skill = {
	//牛董
	twjuntun: {
		audio: 2,
		trigger: {
			global: ["phaseBefore", "dieAfter"],
			player: "enterGame",
		},
		init(player) {
			lib.skill.baonvezhi.change(player, 0);
		},
		derivation: ["twxiongjun", "baonvezhi_faq"],
		group: "twjuntun_extra",
		filter(event, player) {
			return (
				(event.name !== "phase" || game.phaseNumber === 0) &&
				game.hasPlayer(current => {
					return !current.hasSkill("twxiongjun");
				})
			);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt(event.skill),
					prompt2: "令一名角色获得〖凶军〗",
					filterTarget: (_card, _player, target) => !target.hasSkill("twxiongjun"),
					ai: target => get.attitude(player, target) - 2,
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			target.addSkills("twxiongjun");
			if (target !== player) {
				player.addExpose(0.25);
			}
		},
		subSkill: {
			extra: {
				audio: 2,
				trigger: { global: "damageSource" },
				forced: true,
				locked: false,
				filter(event, player) {
					return event.source && event.source.hasSkill("twxiongjun") && event.source !== player;
				},
				logTarget: "source",
				async content(event, trigger, player) {
					lib.skill.baonvezhi.change(player, trigger.num);
				},
			},
		},
	},
	baonvezhi: {
		audio: 2,
		trigger: {
			player: "damageEnd",
			source: "damageSource",
		},
		silent: true,
		forced: true,
		charlotte: true,
		baonvezhi_max: 5,
		change(player, num) {
			var baonvezhi_max = lib.skill.baonvezhi.baonvezhi_max;
			player.addSkill("baonvezhi");
			var tmp = player.countMark("baonvezhi");
			if (tmp + num > baonvezhi_max) {
				num = baonvezhi_max - tmp;
			} else if (tmp + num < 0) {
				num = -tmp;
			}
			if (num === 0) {
				return;
			}
			player[num > 0 ? "addMark" : "removeMark"]("baonvezhi", Math.abs(num), false);
			game.log(player, num >= 0 ? "获得了" : "失去了", get.cnNumber(Math.abs(num)) + '点<span class="firetext">暴虐值</span>');
			player[player.countMark("baonvezhi") > 0 ? "markSkill" : "unmarkSkill"]("baonvezhi");
		},
		filter(event, player) {
			return player.countMark("baonvezhi") < lib.skill.baonvezhi.baonvezhi_max;
		},
		async content(event, trigger, player) {
			lib.skill.baonvezhi.change(player, trigger.num);
		},
		marktext: "暴",
		intro: {
			name: "暴虐值",
			content(storage, player) {
				return get.translation(player) + "的暴虐值为" + (player.storage.baonvezhi || 0);
			},
		},
	},
	baonvezhi_faq: {},
	twxiongjun: {
		init(player) {
			lib.skill.baonvezhi.change(player, 0);
		},
		audio: 2,
		trigger: { source: "damageSource" },
		forced: true,
		usable: 1,
		async content(event, trigger, player) {
			const targets = game.filterPlayer(current => current.hasSkill("twxiongjun")).sortBySeat();
			player.line(targets, "green");
			game.asyncDraw(targets);
		},
	},
	twxiongxi: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		init(player) {
			lib.skill.baonvezhi.change(player, 0);
		},
		filterCard: () => true,
		selectCard() {
			return (lib.skill.baonvezhi.baonvezhi_max || 5) - _status.event.player.countMark("baonvezhi");
		},
		check(card) {
			return 8 - get.value(card);
		},
		position: "he",
		filterTarget(card, player, target) {
			return target != player;
		},
		async content(event, trigger, player) {
			const { target } = event;
			target.damage();
		},
		ai: {
			combo: "twjuntun",
			expose: 0.25,
			order: 1,
			result: {
				player(player, target) {
					let num = -ui.selected.cards.length;
					if (player.hasSkill("twxiongjun") && !player.storage.counttrigger?.twxiongjun) {
						num += game.countPlayer(current => {
							if (current.hasSkill("twxiongjun")) {
								return get.sgnAttitude(player, current);
							}
						});
					}
					return num * get.effect(player, { name: "draw" }, player, player);
				},
				target(player, target) {
					return get.damageEffect(target, player, target);
				},
			},
		},
	},
	twxiafeng: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return player.countMark("baonvezhi") > 0;
		},
		init(player) {
			lib.skill.baonvezhi.change(player, 0);
		},
		async cost(event, trigger, player) {
			const result = await player
				.chooseButton({
					createDialog: ["黠凤：选择要消耗的暴虐值", [["tw_bn_1", "tw_bn_2", "tw_bn_3"], "vcard"]],
					filterButton: button => {
						const link = button.link[2];
						return link[link.length - 1] * 1 <= player.storage.baonvezhi;
					},
					ai: button => {
						let num = player.countCards("hs", card => get.tag(card, "damage") && game.hasPlayer(current => get.effect(current, card, player, player) > 0));
						if (num <= 0) {
							return 0;
						}
						if (num >= 3) {
							num = 3;
						}
						if (button.link[2] === `tw_bn_${num}`) {
							return 10;
						}
						return 1;
					},
				})
				.forResult();
			event.result = {
				bool: result.bool,
				cost_data: result.links,
			};
		},
		async content(event, trigger, player) {
			const link = event.cost_data[0][2];
			const num = link[link.length - 1] * 1;
			player.addTempSkill("twxiafeng_effect");
			player.storage.twxiafeng_effect = num;
			lib.skill.baonvezhi.change(player, -num);
		},
		subSkill: {
			effect: {
				audio: "twxiafeng",
				trigger: { player: "useCard" },
				filter(event, player) {
					return !player.storage.twxiafeng_effect2;
				},
				forced: true,
				async content(event, trigger, player) {
					const count = player.getHistory("useCard", evt => evt.getParent("phaseUse").player === player).length;
					if (count === player.storage.twxiafeng_effect) {
						player.storage.twxiafeng_effect2 = true;
					}
					if (count <= player.storage.twxiafeng_effect) {
						trigger.directHit.addArray(game.players);
						if (trigger.addCount !== false) {
							trigger.addCount = false;
							const stat = player.getStat().card;
							const name = trigger.card.name;
							if (typeof stat[name] === "number") {
								stat[name]--;
							}
						}
					}
				},
				onremove(player) {
					delete player.storage.twxiafeng_effect;
					delete player.storage.twxiafeng_effect2;
				},
				mod: {
					targetInRange(card, player, target, now) {
						if (!player.storage.twxiafeng_effect2) {
							return true;
						}
					},
					cardUsableTarget(card, player, target) {
						if (!player.storage.twxiafeng_effect2) {
							return true;
						}
					},
					maxHandcard(player, num) {
						return num + (player.storage.twxiafeng_effect || 0);
					},
				},
			},
		},
		ai: {
			combo: "twjuntun",
		},
	},
};

export const translate = {
	tw_niufudongxie: "牛辅董翓",
	baonvezhi_faq: "关于暴虐值",
	baonvezhi_faq_info: "<br><li>当你造成或受到伤害后，你获得等量的暴虐值；<li>暴虐值的上限为5。",
	twjuntun: "军屯",
	twjuntun_info: `①游戏开始时或当其他角色死亡后，你可令一名角色获得${get.poptip("twxiongjun")}。②当其他角色造成伤害后，若其拥有${get.poptip("twxiongjun")}，你获得等同于此次伤害值的暴虐值。`,
	twxiongxi: "凶袭",
	twxiongxi_info: "出牌阶段限一次。你可以弃置X张牌对一名其他角色造成1点伤害（X为你的暴虐值与暴虐值上限之差）。",
	twxiafeng: "黠凤",
	twxiafeng_info: "出牌阶段开始时，你可消耗至多3点暴虐值并获得如下效果直到回合结束：你使用的前X张牌没有距离和次数限制且不可被响应，你的手牌上限+X（X为你以此法消耗的暴虐值）。",
	twxiongjun: "凶军",
	twxiongjun_info: `锁定技，每回合限一次。当你造成伤害后，所有拥有${get.poptip("twxiongjun")}的角色摸一张牌。`,
	"#twjuntun1": "屯安邑之地，慑山东之贼。",
	"#twjuntun2": "长安丰饶，当以军养军。",
	"#twxiongxi1": "凶兵厉袭，片瓦不存！",
	"#twxiongxi2": "尽起西凉狼兵，袭掠中原之地！",
	"#twxiafeng1": "穷奇凶戾，黠凤诡诈。",
	"#twxiafeng2": "鸾凤襄蛟，黠风殷狰。",
	"#tw_niufudongxie:die": "董公遗命，谁可继之……",
	"#twxiongjun1": "凶兵愤戾，尽诛长安之民！",
	"#twxiongjun2": "继董公之命，逞凶历之兵！",
};

export const characterTitle = {
	tw_niufudongxie: "虺伴蝎行",
};

export const rank = "bp";

export const rarity = "legend";
