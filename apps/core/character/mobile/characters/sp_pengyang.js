import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_pengyang: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["spdaming", "spxiaoni"],
	},
};

export const skill = {
	// 彭羕
	spdaming: {
		audio: 3,
		trigger: { global: "phaseBefore", player: "enterGame" },
		global: "spdaming_give",
		filter(event, player) {
			return event.name != "phase" || game.phaseNumber == 0;
		},
		change(player, num) {
			if (!player.storage.spdaming) {
				player.storage.spdaming = 0;
			}
			if (!num) {
				return;
			}
			player.storage.spdaming += num;
			player.markSkill("spdaming");
			game.log(player, (num > 0 ? "获得了" : "减少了") + get.cnNumber(Math.abs(num)) + "点“达命”值");
		},
		forced: true,
		locked: false,
		logAudio: () => 2,
		async content(event, trigger, player) {
			lib.skill.spdaming.change(player, 3);
		},
		intro: {
			name: "达命值",
			markcount(storage, player) {
				return (storage || 0).toString();
			},
			content: "当前有#点“达命”值",
		},
		subSkill: {
			used: { charlotte: true },
			give: {
				audio: ["spdaming", 2],
				enable: "phaseUse",
				forceaudio: true,
				nopop: true,
				filter(event, player) {
					if (!player.countCards("he")) {
						return false;
					}
					return game.hasPlayer(current => {
						return current != player && current.hasSkill("spdaming") && !current.hasSkill("spdaming_used");
					});
				},
				selectCard: 1,
				filterCard: true,
				filterTarget(card, player, target) {
					return target.hasSkill("spdaming") && !target.hasSkill("spdaming_used");
				},
				selectTarget() {
					const player = get.player();
					const targets = game.filterPlayer(current => {
						return current != player && current.hasSkill("spdaming") && !current.hasSkill("spdaming_used");
					});
					return targets.length > 1 ? 1 : -1;
				},
				complexSelect: true,
				prompt() {
					const player = get.player();
					const targets = game.filterPlayer(current => {
						return current != player && current.hasSkill("spdaming") && !current.hasSkill("spdaming_used");
					});
					return "将一张牌交给" + get.translation(targets) + (targets.length > 1 ? "中的一人" : "");
				},
				position: "he",
				discard: false,
				lose: false,
				delay: false,
				check(card) {
					const player = get.player();
					if (
						game.hasPlayer(current => {
							return lib.skill.spdaming_give.filterTarget(null, player, current) && get.attitude(player, current) > 0;
						})
					) {
						return 6 + Math.random() - get.value(card) / 15;
					}
					return 0;
				},
				async content(event, trigger, player) {
					const { cards, target } = event;
					await player.give(cards, target);
					target.addTempSkill("spdaming_used", "phaseUseAfter");
					if (!game.hasPlayer(current => current != player && current != target && get.owner(cards[0]) == target)) {
						await target.give(cards, player);
						return;
					}
					const type = get.type(cards[0], "trick", target);
					const str = get.translation(type),
						user = get.translation(player);
					const result = await target
						.chooseTarget(
							"达命：选择另一名其他角色",
							`若该角色有${str}牌，其将一张该类型的牌交给${user}，你获得1点“达命”值；否则你将${get.translation(cards)}交给${user}`,
							(card, player, target) => {
								return target != player && target != get.event().getParent().player;
							},
							true
						)
						.set("ai", target => 1 - get.attitude(get.player(), target))
						.forResult();
					if (!result?.bool || !result?.targets?.length) {
						return;
					}
					const [targetx] = result.targets;
					target.line(targetx);
					if (targetx.countCards("he", card => get.type2(card) == type)) {
						await targetx
							.chooseToGive(player, `交给${get.translation(player)}一张${get.translation(type)}牌`, "he", true, card => {
								return get.type2(card) == get.event().cardtype;
							})
							.set("ai", card => 10 - get.value(card))
							.set("cardtype", type);
						targetx.line(player);
						lib.skill.spdaming.change(target, 1);
						await game.delayx();
					} else if (get.owner(cards[0]) == target) {
						await target.give(cards, player);
						game.broadcastAll(() => {
							if (lib.config.background_speak) {
								game.playAudio("skill", "spdaming3");
							}
						});
					}
				},
				ai: {
					expose: 0.2,
					order: 10,
					result: { target: 1 },
				},
			},
		},
	},
	spxiaoni: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		locked: false,
		filter(event, player) {
			return player.hasMark("spdaming") && player.countCards("hes") && get.inpileVCardList(info => (info[0] == "trick" && get.tag({ name: info[2] }, "damage")) || info[2] == "sha");
		},
		chooseButton: {
			dialog(event, player) {
				const list = get.inpileVCardList(info => (info[0] == "trick" && get.tag({ name: info[2] }, "damage")) || info[2] == "sha");
				return ui.create.dialog("嚣逆", [list, "vcard"]);
			},
			filter(button, player) {
				return lib.filter.filterCard({ name: button.link[2] }, player, get.event().getParent());
			},
			check(button) {
				const player = get.player();
				if (player.countCards("hs", button.link[2]) > 0) {
					return 0;
				}
				const effect = player.getUseValue({ name: button.link[2], nature: button.link[3] });
				if (effect > 0) {
					return effect;
				}
				return 0;
			},
			backup(links, player) {
				return {
					filterCard: true,
					audio: "spxiaoni",
					selectCard: 1,
					popname: true,
					check(card) {
						return 6 - get.value(card);
					},
					position: "hes",
					viewAs: { name: links[0][2], nature: links[0][3] },
					onuse(result, player) {
						lib.skill.spdaming.change(player, -result.targets.length);
					},
				};
			},
			prompt(links, player) {
				return "将一张牌当" + (get.translation(links[0][3]) || "") + "【" + get.translation(links[0][2]) + "】使用";
			},
		},
		mod: {
			maxHandcardBase(player, num) {
				return Math.min(Math.max(0, player.countMark("spdaming")), player.hp);
			},
			cardUsable(card, player, num) {
				if (card.name == "sha") {
					const numx = Math.max(player.countMark("spdaming"), player.hp) - num;
					return num + numx;
				}
			},
		},
		ai: {
			order: 4,
			result: { player: 1 },
			threaten: 1.4,
			combo: "spdaming",
		},
		subSkill: { backup: {} },
	},
};

export const translate = {
	sp_pengyang: "手杀彭羕",
	sp_pengyang_prefix: "手杀",
	spdaming: "达命",
	spdaming_info: "①游戏开始时，你获得3点“达命”值。②其他角色A的出牌阶段限一次。其可以交给你一张牌，然后你选择另一名其他角色B。若B有与此牌相同类型的牌，其将一张该类型的牌交给A，你获得1点“达命”值；否则你将此牌交给A。",
	spxiaoni: "嚣逆",
	spxiaoni_info: "①出牌阶段限一次。若你的“达命”值大于0，你可以将一张牌当任意一种【杀】或伤害类锦囊牌使用。然后你减少等同于此牌指定目标数的“达命”值。②你的手牌上限基数为“达命”值和体力值中较小的一项，【杀】的次数上限为其中较大的一项。",
	"#spdaming1": "幸蒙士元斟酌，诣公于葭萌，达命于蜀川。",
	"#spdaming2": "论治图王，助吾主成就大业。",
	"#spdaming3": "心大志广，愧公知遇之恩。",
	"#spxiaoni1": "织席贩履之辈，果无用人之能乎？",
	"#spxiaoni2": "古今天下，岂有重屠沽之流而轻贤达者乎？",
	"#sp_pengyang:die": "招祸自咎，无不自己……",
};

export const characterTitle = {
	sp_pengyang: "难别菽麦",
};

export const rank = "bm";

export const rarity = "rare";
