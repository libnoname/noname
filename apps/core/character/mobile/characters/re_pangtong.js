import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_pangtong: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["xinlianhuan", "niepan"],
	},
};

export const skill = {
	//庞统
	xinlianhuan: {
		audio: 2,
		audioname: ["ol_pangtong"],
		inherit: "lianhuan",
		group: "xinlianhuan_add",
		subSkill: {
			add: {
				audio: "xinlianhuan",
				audioname: ["ol_pangtong"],
				trigger: { player: "useCard2" },
				filter(event, player) {
					if (event.card.name != "tiesuo") {
						return false;
					}
					var info = get.info(event.card);
					if (info.allowMultiple == false) {
						return false;
					}
					if (event.targets && !info.multitarget) {
						if (
							game.hasPlayer(current => {
								return !event.targets.includes(current) && lib.filter.targetEnabled2(event.card, player, current);
							})
						) {
							return true;
						}
					}
					return false;
				},
				charlotte: true,
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const result = await player
						.chooseTarget(get.prompt("xinlianhuan"), "为" + get.translation(trigger.card) + "额外指定一个目标", (card, player, target) => {
							return !_status.event.sourcex.includes(target) && lib.filter.targetEnabled2(_status.event.card, player, target);
						})
						.set("sourcex", trigger.targets)
						.set("ai", function (target) {
							var player = _status.event.player;
							return get.effect(target, _status.event.card, player, player);
						})
						.set("card", trigger.card)
						.forResult();
					if (!result.bool) {
						return;
					}
					if (!event.isMine() && !event.isOnline()) {
						await game.delayex();
					}
					var targets = result.targets;
					player.logSkill("xinlianhuan_add", targets);
					trigger.targets.addArray(targets);
					game.log(targets, "也成为了", trigger.card, "的目标");
				},
			},
		},
	},
};

export const translate = {
	re_pangtong: "手杀界庞统",
	re_pangtong_prefix: "手杀界",
	xinlianhuan: "连环",
	xinlianhuan_info: "你可以将一张♣手牌当【铁索连环】使用或重铸。你使用【铁索连环】选择目标后，可以给此牌增加一个目标。",
	"#xinlianhuan1": "将多兵众，不可以敌，使其自累，以杀其势。",
	"#xinlianhuan2": "善用兵者，运巧必防损，立谋虑中变。",
	"#re_pangtong:die": "落……凤……坡……",
	"#niepan_re_pangtong1": "凤凰折翅，涅槃再生。",
	"#niepan_re_pangtong2": "九天之志，展翅翱翔。",
};

export const characterTitle = {
	re_pangtong: "凤雏",
};

export const rank = "s";

export const rarity = "legend";
