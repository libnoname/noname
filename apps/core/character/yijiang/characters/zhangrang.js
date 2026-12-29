import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhangrang: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["taoluan"],
		trashBin: ["sex:male_castrated"],
	},
};

export const skill = {
	taoluan: {
		hiddenCard(player, name) {
			return !player.getStorage("taoluan").includes(name) && player.countCards("hes") > 0 && lib.inpile.includes(name);
		},
		audio: 2,
		enable: "chooseToUse",
		filter(event, player) {
			return player.hasCard(
				card =>
					lib.inpile.some(name => {
						if (player.getStorage("taoluan").includes(name)) {
							return false;
						}
						if (get.type(name) != "basic" && get.type(name) != "trick") {
							return false;
						}
						if (event.filterCard({ name: name, isCard: true, cards: [card] }, player, event)) {
							return true;
						}
						if (name == "sha") {
							for (var nature of lib.inpile_nature) {
								if (event.filterCard({ name: name, nature: nature, isCard: true, cards: [card] }, player, event)) {
									return true;
								}
							}
						}
						return false;
					}),
				"hes"
			);
		},
		onremove: true,
		chooseButton: {
			dialog(event, player) {
				var list = [];
				for (var name of lib.inpile) {
					if (get.type(name) == "basic" || get.type(name) == "trick") {
						if (player.getStorage("taoluan").includes(name)) {
							continue;
						}
						list.push([get.translation(get.type(name)), "", name]);
						if (name == "sha") {
							for (var j of lib.inpile_nature) {
								list.push(["基本", "", "sha", j]);
							}
						}
					}
				}
				return ui.create.dialog("滔乱", [list, "vcard"]);
			},
			filter(button, player) {
				return _status.event.getParent().filterCard({ name: button.link[2] }, player, _status.event.getParent());
			},
			check(button) {
				var player = _status.event.player;
				var card = { name: button.link[2], nature: button.link[3] };
				if (player.countCards("hes", cardx => cardx.name == card.name)) {
					return 0;
				}
				return _status.event.getParent().type == "phase" ? player.getUseValue(card) : 1;
			},
			backup(links, player) {
				return {
					audio: "taoluan",
					filterCard: true,
					popname: true,
					check(card) {
						return 7 - get.value(card);
					},
					position: "hes",
					viewAs: { name: links[0][2], nature: links[0][3] },
					onuse(result, player) {
						player.markAuto("taoluan", [result.card.name]);
					},
				};
			},
			prompt(links, player) {
				return "将一张牌当做" + (get.translation(links[0][3]) || "") + get.translation(links[0][2]) + "使用";
			},
		},
		ai: {
			save: true,
			respondSha: true,
			respondShan: true,
			skillTagFilter(player, tag, arg) {
				if (!player.countCards("hes") || player.isTempBanned("taoluan")) {
					return false;
				}
				if (tag == "respondSha" || tag == "respondShan") {
					if (arg == "respond") {
						return false;
					}
					return !player.getStorage("taoluan").includes(tag == "respondSha" ? "sha" : "shan");
				}
				return !player.getStorage("taoluan").includes("tao") || (!player.getStorage("taoluan").includes("jiu") && arg == player);
			},
			order: 4,
			result: {
				player(player) {
					var allshown = true,
						players = game.filterPlayer();
					for (var i = 0; i < players.length; i++) {
						if (players[i].ai.shown == 0) {
							allshown = false;
						}
						if (players[i] != player && players[i].countCards("h") && get.attitude(player, players[i]) > 0) {
							return 1;
						}
					}
					if (allshown) {
						return 1;
					}
					return 0;
				},
			},
			threaten: 1.9,
		},
		group: "taoluan2",
	},
	taoluan2: {
		charlotte: true,
		trigger: { player: "useCardAfter" },
		sourceSkill: "taoluan",
		filter(event, player) {
			if (!game.hasPlayer(current => current != player)) {
				return false;
			}
			return event.skill == "taoluan_backup";
		},
		forced: true,
		popup: false,
		async content(event, trigger, player) {
			let result = await player
				.chooseTarget({
					prompt: '滔乱<br /><br /><div class="text center">令一名其他角色选择一项：1.交给你一张与你以此法使用的牌类别不同的牌；2.你失去1点体力',
					filterTarget: lib.filter.notMe,
					forced: true,
					ai(target) {
						const current = _status.event.player;
						if (get.attitude(current, target) > 0) {
							if (get.attitude(target, current) > 0) {
								return target.countCards("he");
							}
							return target.countCards("he") / 2;
						}
						return 0;
					},
				})
				.forResult();
			const target = result.targets[0];
			player.line(target, "green");
			const type = get.type(trigger.card, "trick");
			result = await target
				.chooseCard({
					prompt: `滔乱<br><br><div class="text center">交给${get.translation(player)}一张不为${get.translation(type)}牌的牌，或令其失去1点体力且滔乱无效直到回合结束`,
					position: "he",
					filterCard(card) {
						return get.type(card, "trick") !== get.event().cardType;
					},
					ai(card) {
						if (get.event().att) {
							return 11 - get.value(card);
						}
						return 0;
					},
				})
				.set("cardType", type)
				.set("att", get.attitude(target, player) > 0)
				.forResult();
			if (!result.bool) {
				player.tempBanSkill("taoluan");
				await player.loseHp();
				return;
			}
			await target.give(result.cards, player);
		},
	},
	taoluan_backup: {},
};

export const translate = {
	zhangrang: "张让",
	taoluan: "滔乱",
	taoluan_backup: "滔乱",
	taoluan_info: `你可以将一张牌当做任意一张基本牌或普通锦囊牌使用（此牌不得是本局游戏你以此法使用过的牌），然后你令一名其他角色选择一项：1.交给你一张与你以此法使用的牌类别不同的牌；2.你失去1点体力且此技能无效直到回合结束。`,
	"#taoluan1": "睁开你的眼睛看看，现在是谁说了算？",
	"#taoluan2": "国家承平，神器稳固，陛下勿忧。",
	"#zhangrang:die": "臣等殄灭，唯陛下自爱……（跳水声）",
};

export const characterTitle = {
	zhangrang: "窃幸绝禋",
};

export const characterIntro = {
	zhangrang: "汉中常侍。同赵忠、曹节、段珪等为“十常侍”，为灵帝所宠。让等专权乱政、卖官索财，朝野皆痛恨之。郎中张钧上书奏请诛杀十常侍，帝不允，让等阴杀钧。及灵帝崩，大将军何进欲杀让等，让阴结何太后，招进入宫，斩杀之。部将袁绍引兵攻让，让等劫帝走河上。追急，让投水自尽。",
};

export const rank = "am";

export const rarity = "legend";
