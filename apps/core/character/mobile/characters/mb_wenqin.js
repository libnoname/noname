import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_wenqin: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["mbbeiming", "mbchoumang"],
	},
};

export const skill = {
	//文钦
	mbbeiming: {
		audio: 2,
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		filter(event, player) {
			return event.name != "phase" || game.phaseNumber == 0;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt(event.name.slice(0, -5)), "令至多两名角色获得武器牌", [1, 2])
				.set("ai", target => {
					return get.attitude(get.player(), target);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const targets = event.targets;
			for (const target of targets) {
				const suits = [];
				for (const card of target.getCards("h")) {
					suits.add(get.suit(card));
				}
				const equip = get.cardPile2(card => {
					if (get.subtype(card) != "equip1") {
						return false;
					}
					const info = get.info(card, false);
					if (!info) {
						return false;
					}
					if (!info.distance || typeof info.distance.attackFrom != "number") {
						return suits.length == 1;
					}
					return 1 - info.distance.attackFrom == suits.length;
				});
				if (equip) {
					await target.gain(equip, "gain2");
				}
			}
		},
	},
	mbchoumang: {
		audio: 2,
		trigger: {
			player: "useCardToPlayered",
			target: "useCardToTargeted",
		},
		usable: 1,
		filter(event, player) {
			return event.card.name == "sha" && event.targets.length == 1;
		},
		async cost(event, trigger, player) {
			const list = ["选项一", "选项二"],
				target = event.triggername == "useCardToPlayered" ? trigger.target : trigger.player;
			if (player.getEquip(1) || target.getEquip(1)) {
				list.push("背水！");
			}
			list.push("cancel2");
			const result = await player
				.chooseControl(list)
				.set("choiceList", ["令此【杀】伤害+1", "若此【杀】被【闪】抵消，你可以获得你距离1以内的一名其他角色区域里的一张牌", "背水！弃置你与其装备区的武器牌并执行所有选项"])
				.set("prompt", get.prompt(event.skill))
				.set(
					"resultx",
					(function () {
						let eff = 0;
						for (const targetx of trigger.targets) {
							eff += get.effect(targetx, trigger.card, trigger.player, player);
						}
						const bool = game.hasPlayer(current => player != current && get.distance(player, current) <= 1 && get.effect(current, { name: "shunshou_copy2" }, player, player) > 0);
						if (list.includes("背水！") && eff > 0 && bool) {
							return "背水！";
						}
						if (bool) {
							return "选项二";
						}
						if (eff > 0) {
							return "选项一";
						}
						return "cancel2";
					})()
				)
				.set("ai", function () {
					return _status.event.resultx;
				})
				.forResult();
			event.result = {
				bool: result.control != "cancel2",
				targets: [target],
				cost_data: result.control,
			};
		},
		async content(event, trigger, player) {
			const result = event.cost_data,
				target = event.targets[0];
			if (result == "背水！") {
				const list = [];
				if (player.getEquips(1).length) {
					list.push([player, player.getEquips(1)]);
				}
				if (target.getEquips(1).length) {
					list.push([target, target.getEquips(1)]);
				}
				await game
					.loseAsync({
						lose_list: list,
						discarder: player,
					})
					.setContent("discardMultiple");
			}
			if (result != "选项二") {
				trigger.getParent().baseDamage++;
				await game.delay();
			}
			if (result != "选项一") {
				player.addTempSkill("mbchoumang_effect");
				player.markAuto("mbchoumang_effect", trigger.card);
			}
		},
		subSkill: {
			effect: {
				audio: "mbchoumang",
				trigger: { global: "shaMiss" },
				filter(event, player) {
					if (!player.getStorage("mbchoumang_effect").includes(event.card)) {
						return false;
					}
					return game.hasPlayer(current => player != current && get.distance(player, current) <= 1 && current.hasGainableCards(player, "hej"));
				},
				charlotte: true,
				onremove: true,
				async cost(event, trigger, player) {
					event.result = await player
						.chooseTarget("仇铓：是否获得你距离1以内的一名其他角色区域里的一张牌？", function (card, player, target) {
							return player != target && get.distance(player, target) <= 1 && target.hasGainableCards(player, "hej");
						})
						.set("ai", function (target) {
							const player = _status.event.player;
							return get.effect(target, { name: "shunshou_copy2" }, player, player);
						})
						.forResult();
				},
				async content(event, trigger, player) {
					const target = event.targets[0];
					await player.gainPlayerCard(target, "hej", true);
					player.unmarkAuto(event.name, [trigger.card]);
					if (!player.getStorage(event.name).length) {
						player.removeSkill(event.name);
					}
				},
			},
		},
	},
};

export const translate = {
	mb_wenqin: "玄文钦",
	mb_wenqin_prefix: "玄",
	mbbeiming: "孛明",
	mbbeiming_info: "游戏开始时，你可令至多两名角色获得牌堆中一张攻击范围为X的武器牌（X为其手牌中的花色数）。",
	mbchoumang: "仇铓",
	mbchoumang_info: `每回合限一次，你使用【杀】指定唯一目标或成为【杀】的唯一目标后，可以选择一项：①令此【杀】伤害+1；②若此【杀】被【闪】抵消，你可以获得你距离1以内的一名其他角色区域里的一张牌；③${get.poptip("rule_beishui")}：弃置你与其装备栏里的武器牌。`,
	"#mbbeiming1": "孛星起于吴楚，吾等应举刀兵！",
	"#mbbeiming2": "尽点淮南兵马，以讨司马逆臣！",
	"#mbchoumang1": "司马氏之罪，尽洛水亦难清！",
	"#mbchoumang2": "汝司马氏世受魏恩，今安敢如此！",
	"#mb_wenqin:die": "伺君兵败之日，必报此仇于九泉！",
};

export const characterTitle = {
	mb_wenqin: "淮山骄腕",
};

export const rank = "am";

export const rarity = "epic";
