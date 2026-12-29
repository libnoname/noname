import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_yui: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["yui_jiang", "yui_lieyin", "yui_takaramono"],
		names: "芳冈|由依",
	},
};

export const skill = {
	//由依
	yui_jiang: {
		audio: 2,
		audioname: ["sp_lvmeng", "re_sunben", "re_sunce"],
		trigger: {
			player: "useCardToPlayered",
			target: "useCardToTargeted",
		},
		filter(event, player) {
			if (!(event.card.name == "juedou" || (event.card.name == "sha" && get.color(event.card) == "red"))) {
				return false;
			}
			return player == event.target || event.getParent().triggeredTargets3.length == 1;
		},
		frequent: true,
		async content(event, trigger, player) {
			await player.draw();
		},
		ai: {
			effect: {
				target_use(card, player, target) {
					if (card.name == "sha" && get.color(card) == "red") {
						return [1, 0.6];
					}
				},
				player_use(card, player, target) {
					if (card.name == "sha" && get.color(card) == "red") {
						return [1, 1];
					}
				},
			},
		},
	},
	yui_lieyin: {
		trigger: { player: "phaseUseBegin" },
		locked: true,
		async cost(event, trigger, player) {
			const list = [];
			if (player.storage._ichiban_no_takaramono) {
				list.push("cancel2");
			}
			const { control, index } = await player
				.chooseControl(...list)
				.set("choiceList", ["令此阶段内的所有红色牌视为【杀】", "令此阶段内的所有【杀】视为【决斗】"])
				.set("prompt", player.storage._ichiban_no_takaramono ? get.prompt(event.skill) : "烈音：请选择一项")
				.set("ai", function () {
					let player = _status.event.player;
					let shas = player.countCards("h", "sha");
					if (shas > 0) {
						if (
							game.hasPlayer(current => {
								return get.attitude(player, current) < 0 && player.canUse("juedou", current) && !current.hasSha() && get.effect(current, { name: "juedou" }, player, player) > 0;
							})
						) {
							return 1;
						}
						if (player.storage._ichiban_no_takaramono) {
							return "cancel2";
						}
					}
					if (
						player.countCards("h", card => {
							return get.color(card) == "red" && card.name != "sha" && player.hasValueTarget(card);
						}) == 0
					) {
						return 0;
					}
					if (player.storage._ichiban_no_takaramono) {
						return "cancel2";
					}
					return 1;
				})
				.forResult();
			if (control !== "cancel2") {
				event.result = {
					bool: true,
					cost_data: { index },
				};
			}
		},
		async content(event, trigger, player) {
			player.addTempSkill(`yui_lieyin${event.cost_data.index}`, "phaseUseEnd");
		},
	},
	yui_lieyin0: {
		mod: {
			cardname(card) {
				if (get.color(card) == "red") {
					return "sha";
				}
			},
		},
	},
	yui_lieyin1: {
		mod: {
			cardname(card) {
				if (card.name == "sha") {
					return "juedou";
				}
			},
		},
	},
	yui_takaramono: {
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		juexingji: true,
		skillAnimation: true,
		animationColor: "key",
		filter(event, player) {
			let num = 0;
			if (player.hp <= 1) {
				num++;
			}
			if (game.dead.length > 0) {
				num++;
			}
			if (num != 1) {
				return num > 1;
			}
			let draw = 0;
			player.getAllHistory("gain", function (evt) {
				if (evt.getParent(2).name == "yui_jiang") {
					draw += evt.cards.length;
				}
			});
			return draw >= 3;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			player.storage._ichiban_no_takaramono = true;
			await player.addSkills("yui_yinhang");
			await player.gainMaxHp();
			await player.recover();
		},
		derivation: "yui_yinhang",
	},
	yui_yinhang: {
		trigger: { player: "changeHp" },
		locked: true,
		getIndex: event => Math.abs(event.changedHp),
		line: { color: [253, 153, 182] },
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget([1, 2], get.prompt(event.skill), "令至多两名角色各摸一张牌")
				.set("ai", target => {
					return get.attitude(_status.event.player, target);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const targets = event.targets;
			targets.sortBySeat();
			await game.asyncDraw(targets);
		},
	},
};

export const translate = {
	key_yui: "芳冈由依",
	yui_jiang: "激昂",
	yui_jiang_info: "每当你使用（指定目标后）或被使用（成为目标后）一张【决斗】或红色的【杀】时，你可以摸一张牌。",
	yui_lieyin: "烈音",
	yui_lieyin_info: "锁定技，出牌阶段开始时，你选择一项：①本阶段内的红色牌均视为【杀】；②本阶段内的【杀】均视为【决斗】。",
	yui_takaramono: "珍宝",
	yui_takaramono_info: `觉醒技，准备阶段，若你满足以下条件中的至少两个：①体力值不大于1；②场上有已死亡的角色；③已因${get.poptip("yui_jiang")}累计获得过至少三张牌；则你获得技能${get.poptip("yui_yinhang")}，将${get.poptip("yui_lieyin")}描述中的「你选择」改为「你可选择」，然后加1点体力上限并回复1点体力。`,
	//ユイ/孙笨双将组合时，孙笨的〖激昂〗不计入〖珍宝〗的次数统计
	yui_yinhang: "引吭",
	yui_yinhang_info: "锁定技，当你的体力值变化1点时，你可以令至多两名角色摸一张牌。",
	"#yui_jiang1": "みんな、こんなものかぁーー！？",
	"#yui_jiang2": "盛り上がって行くぜぇー！！",
	"#yui_lieyin1": "いくぞー！ワン、ツー、スリー、フォー！！",
	"#yui_lieyin2": "さあ、皆さん、演奏スタートですっ",
	"#yui_takaramono1": "よかった…",
	"#yui_takaramono2": "ほんとに…あたしが打ったの…？",
	"#key_yui:die": "あたしの…幸せ、ぜんぶ奪っていったんだ…",
};

export const rank = "s";

export const rarity = "legend";
