import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xin_caifuren: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["xinqieting", "xianzhou"],
		names: "蔡|null",
	},
};

export const skill = {
	//蔡夫人
	xinqieting: {
		audio: 2,
		trigger: { global: "phaseEnd" },
		direct: true,
		filter(event, player) {
			return (
				player != event.player &&
				event.player.getHistory("sourceDamage", function (evt) {
					return evt.player != event.player;
				}).length == 0
			);
		},
		async content(event, trigger, player) {
			const target = trigger.player;
			const str = get.translation(target);
			event.target = target;
			event.addIndex = 0;
			const list = ["摸一张牌"];
			if (target.countCards("h") > 0) {
				list.push("观看" + str + "的两张手牌并获得其中一张");
			} else {
				event.addIndex++;
			}
			if (
				target.countCards("e", function (card) {
					return player.canEquip(card);
				}) > 0
			) {
				list.push("将" + str + "装备区内的一张牌移动至自己的装备区");
			}
			const result1 = await player
				.chooseControl("cancel2")
				.set("choiceList", list)
				.set("prompt", get.prompt("xinqieting", target))
				.set("ai", function () {
					var evt = _status.event.getParent();
					if (get.attitude(evt.player, evt.target) > 0) {
						return 0;
					}
					var val = evt.target.hasSkillTag("noe") ? 6 : 0;
					if (
						evt.target.countCards("e", function (card) {
							return evt.player.canEquip(card) && get.value(card, evt.target) > val && get.effect(evt.player, card, evt.player, evt.player) > 0;
						}) > 0
					) {
						return 2 - evt.addIndex;
					}
					if (evt.target.countCards("h") > 0) {
						return 1;
					}
					return 0;
				})
				.forResult();
			if (result1.control == "cancel2") {
				return;
			}
			player.logSkill("xinqieting", target);
			if (result1.index == 0) {
				await player.draw();
				return;
			}
			if (result1.index + event.addIndex == 1) {
				const result2 = await player.choosePlayerCard(target, "h", 2, true).forResult();
				player.addExpose(0.2);
				if (result2.bool) {
					const result3 = await player.chooseButton(["选择获得一张牌", result2.cards], true).forResult();
					if (result3.bool) {
						const card = result3.links[0];
						if (lib.filter.canBeGained(card, player, target)) {
							await player.gain(card, target, "giveAuto", "bySelf");
						} else {
							game.log("但", card, "不能被", player, "获得！");
						}
					}
				}
				return;
			}
			player.addExpose(0.1);
			const result4 = await player
				.choosePlayerCard(target, "e", true)
				.set("filterButton", function (button) {
					return _status.event.player.canEquip(button.link);
				})
				.set("ai", function (button) {
					var player = _status.event.player;
					return get.effect(player, button.link, player, player);
				})
				.forResult();
			if (result4.bool) {
				const card = result4.cards[0];
				target.$give(card, player, false);
				await game.delay(0.5);
				await player.equip(card);
			}
		},
	},
};

export const translate = {
	xin_caifuren: "手杀界蔡夫人",
	xin_caifuren_prefix: "手杀界",
	xinqieting: "窃听",
	xinqieting_info: "其他角色的回合结束时，若其本回合内未对其他角色造成过伤害，则你可选择一项：①摸一张牌。②观看其两张手牌并获得其中的一张。③将其装备区内的一张牌移动至你的装备区。",
	"#xinqieting1": "密言？哼！早已入我耳中。",
	"#xinqieting2": "此子不除，久必为患！",
	"#xin_caifuren:die": "琮儿！啊啊……",
	"#xianzhou_xin_caifuren1": "既是诸位之议，妾身复有何疑？",
	"#xianzhou_xin_caifuren2": "我虽女流，亦知献州乃为长久之计。",
};

export const characterTitle = {
	xin_caifuren: "襄江的蒲苇",
};

export const rank = "b";

export const rarity = "rare";
