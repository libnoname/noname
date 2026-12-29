import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_xushu: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["rezhuhai", "xsqianxin"],
	},
};

export const skill = {
	//十周年徐庶
	rezhuhai: {
		audio: 2,
		trigger: { global: "phaseJieshuBegin" },
		direct: true,
		filter(event, player) {
			return player != event.player && event.player.getHistory("sourceDamage").length > 0 && event.player.isIn() && (player.countCards("h") > 0 || player.canUse("guohe", event.player));
		},
		async content(event, trigger, player) {
			const target = trigger.player;
			let result;

			// step 0
			var choiceList = ["将一张手牌当做【杀】对其使用", "视为对其使用一张【过河拆桥】"];
			var bool = false,
				hs = player.getCards("h");
			for (var i of hs) {
				if (game.checkMod(i, player, "unchanged", "cardEnabled2", player) !== false && player.canUse(get.autoViewAs({ name: "sha" }, [i]), target, false)) {
					bool = true;
					break;
				}
			}
			var choices = [];
			if (bool) {
				choices.push("选项一");
			} else {
				choiceList[0] = '<span style="opacity:0.5">' + choiceList[0] + "</span>";
			}
			if (player.canUse("guohe", target)) {
				choices.push("选项二");
			} else {
				choiceList[1] = '<span style="opacity:0.5">' + choiceList[1] + "</span>";
			}
			choices.push("cancel2");
			result = await player
				.chooseControl(choices)
				.set("choiceList", choiceList)
				.set("prompt", get.prompt("rezhuhai", target))
				.set("ai", function () {
					var choices = _status.event.controls;
					var eff1 = 0,
						eff2 = 0;
					var player = _status.event.player,
						target = _status.event.getTrigger().player;
					if (choices.includes("选项一")) {
						eff1 = get.effect(target, { name: "sha" }, player, player);
					}
					if (choices.includes("选项二")) {
						eff2 = get.effect(target, { name: "guohe" }, player, player);
					}
					if (eff1 > 0 && ((player.hasSkill("xsqianxin") && player.isDamaged()) || eff1 > eff2)) {
						return "选项一";
					}
					if (eff2 > 0) {
						return "选项二";
					}
					return "cancel2";
				})
				.forResult();

			// step 1
			if (result.control != "cancel2") {
				if (result.control == "选项一") {
					result = await player
						.chooseCard(
							"h",
							true,
							function (card, player) {
								if (!game.checkMod(card, player, "unchanged", "cardEnabled2", player)) {
									return false;
								}
								return player.canUse(get.autoViewAs({ name: "sha" }, [card]), _status.event.getTrigger().player, false);
							},
							"选择一张手牌当做【杀】对" + get.translation(trigger.player) + "使用"
						)
						.set("ai", function (card) {
							var player = _status.event.player;
							return get.effect(_status.event.getTrigger().player, get.autoViewAs({ name: "sha" }, [card]), player, player) / Math.max(1, get.value(card));
						})
						.forResult();

					// step 2
					if (result.bool) {
						await player.useCard({ name: "sha" }, result.cards, "rezhuhai", trigger.player, false).forResult();
					}
				} else {
					await player.useCard({ name: "guohe", isCard: true }, trigger.player, "rezhuhai").forResult();
				}
			}
		},
	},
	xsqianxin: {
		audio: 2,
		trigger: { source: "damageSource" },
		juexingji: true,
		forced: true,
		skillAnimation: true,
		animationColor: "orange",
		filter(event, player) {
			return player.isDamaged();
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.loseMaxHp();
			await player.addSkills("rejianyan");
		},
		derivation: "rejianyan",
	},
	rejianyan: {
		audio: 2,
		enable: "phaseUse",
		usable: 2,
		filter(event, player) {
			return game.hasPlayer(current => current.group == "key" || current.hasSex("male"));
		},
		chooseButton: {
			dialog() {
				return ui.create.dialog("###荐言###" + get.translation("rejianyan_info"));
			},
			chooseControl(event, player) {
				const list = [],
					storage = player.getStorage("rejianyan_used");
				if (!storage.includes("color")) {
					list.addArray(["red", "black"]);
				}
				if (!storage.includes("type")) {
					list.addArray(["basic", "trick", "equip"]);
				}
				list.push("cancel2");
				return list;
			},
			check() {
				if (!_status.event.player.getStorage("rejianyan_used").includes("color")) {
					return "red";
				}
				return "trick";
			},
			backup(result, player) {
				return {
					audio: "rejianyan",
					filterCard: () => false,
					selectCard: -1,
					info: result.control,
					async content(event, trigger, player) {
						let result;

						// step 0
						let card = false;
						let info = lib.skill.rejianyan_backup.info;
						let info2 = info in lib.color ? "color" : "type";
						player.addTempSkill("rejianyan_used", "phaseUseEnd");
						let func = card => get[info2 == "type" ? "type2" : "color"](card) == info;
						player.markAuto("rejianyan_used", info2);
						card = get.cardPile2(func, "top");
						event.card = card;
						if (!card) {
							if (get.discardPile(func, "top")) {
								await game.washCard();
								card = get.cardPile2(func, "top");
							}
							if (!card) {
								return;
							}
						}
						player.showCards(card, get.translation(player) + "发动了【荐言】");

						// step 1
						result = await player
							.chooseTarget(true, "选择一名角色获得" + get.translation(card), function (card, player, target) {
								return target.group == "key" || target.hasSex("male");
							})
							.set("ai", function (target) {
								var player = _status.event.player,
									att = get.attitude(player, target);
								if (target.hasSkill("nogain")) {
									att /= 10;
								}
								return att / Math.sqrt(get.distance(player, target, "absolute"));
							})
							.forResult();

						// step 2
						if (result.bool) {
							var target = result.targets[0];
							player.line(target, "green");
							target.gain(card, "gain2");
						}
					},
					ai: { result: { player: 1 } },
				};
			},
		},
		ai: {
			order: 8,
			result: {
				player(player, target) {
					if (game.hasPlayer(current => (current.group == "key" || current.hasSex("male")) && get.attitude(player, current) > 0)) {
						return 1;
					}
					return 0;
				},
			},
		},
		subSkill: { used: { charlotte: true, onremove: true }, backup: {} },
	},
};

export const translate = {
	dc_xushu: "新杀徐庶",
	dc_xushu_prefix: "新杀",
	rezhuhai: "诛害",
	rezhuhai_info: "其他角色的结束阶段开始时，若其本回合内造成过伤害，则你可以选择一项：⒈将一张手牌当做【杀】对其使用。⒉视为对其使用一张【过河拆桥】。",
	xsqianxin: "潜心",
	xsqianxin_info: `觉醒技，当你造成伤害后，若你已受伤，则你减1点体力上限并获得${get.poptip("rejianyan")}。`,
	rejianyan: "荐言",
	rejianyan_info: "出牌阶段每项各限一次。你可选择一种颜色或一种牌的类别，然后系统从牌堆中检索出一张满足该条件的牌并展示之。然后你将此牌交给一名男性角色或Key势力角色。",
	"#rezhuhai1": "霜刃出鞘，诛恶方还。",
	"#rezhuhai2": "心有不平，拔剑相向。",
	"#xsqianxin1": "弃剑执笔，修习韬略。",
	"#xsqianxin2": "休武兴文，专研筹划。",
	"#dc_xushu:die": "忠孝之德，庶两者皆空……",
	"#rejianyan1": "此人之才，胜吾十倍。",
	"#rejianyan2": "先生大才，请受此礼。",
};

export const characterTitle = {
	dc_xushu: "化剑为犂",
};

export const rank = "bp";

export const rarity = "rare";
