import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_zhaoyun: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["ollongdan", "chongzhen"],
	},
};

export const skill = {
	chongzhen: {
		audio: 2,
		audioname: ["huan_zhaoyun"],
		trigger: { player: ["useCard", "respond"] },
		filter(event, player) {
			if (event.card.name != "sha" && event.card.name != "shan") {
				return false;
			}
			if (!event.skill || event.skill.indexOf("fanghun") + event.skill.indexOf("longdan") == -2) {
				return false;
			}
			const target = lib.skill.chongzhen.logTarget(event, player);
			return target && target.isIn();
		},
		logTarget(event, player) {
			if (event.name == "respond") {
				return event.source;
			}
			if (event.card.name == "sha") {
				return event.targets[0];
			}
			return event.respondTo[0];
		},
		async cost(event, trigger, player) {
			const target = lib.skill.chongzhen.logTarget(trigger, player);
			const canGain = target.countGainableCards(player, "h") > 0;
			const controls = [];
			if (canGain) {
				controls.push("获得其一张手牌");
			}
			controls.push("对其造成1点伤害");
			controls.push("cancel2");
			let choice = controls.indexOf("对其造成1点伤害");
			if (get.attitude(player, target) > 0) {
				choice = controls.indexOf("cancel2");
			} else if (canGain && target.hp > 1) {
				choice = controls.indexOf("获得其一张手牌");
			}
			const result = await player
				.chooseControl({
					controls,
					prompt: get.prompt2(event.skill, target, player),
				})
				.set("choice", choice)
				.forResult();
			if (typeof result?.control == "string" && result.control != "cancel2") {
				event.result = {
					bool: true,
					cost_data: result.control,
				};
			}
		},
		async content(event, trigger, player) {
			const target = lib.skill.chongzhen.logTarget(trigger, player);
			let draw = false;
			if (event.cost_data == "获得其一张手牌") {
				const count = target.countCards("h");
				const gain = await player.gainPlayerCard({ target, position: "h", forced: true }).forResult();
				if (count == 1 && gain.cards?.length) {
					draw = true;
				}
			} else {
				const damage = target.damage({ num: 1, source: player, nocard: true });
				await damage;
				if (damage._dyinged) {
					draw = true;
				}
			}
			if (draw) {
				await player.draw(2);
			}
		},
		ai: {
			combo: "ollongdan",
			mingzhi: false,
			effect: {
				target(card, player, target, current) {
					if (get.tag(card, "respondShan") || get.tag(card, "respondSha")) {
						if (get.attitude(target, player) <= 0) {
							if (current > 0) {
								return;
							}
							if (target.countCards("h") == 0) {
								return 1.6;
							}
							if (target.countCards("h") == 1) {
								return 1.2;
							}
							if (target.countCards("h") == 2) {
								return [0.8, 0.2, 0, -0.2];
							}
							return [0.4, 0.7, 0, -0.7];
						}
					}
				},
			},
		},
	},
};

export const translate = {
	sp_zhaoyun: "SP赵云",
	sp_zhaoyun_prefix: "SP",
	chongzhen: "冲阵",
	chongzhen_info: `当你因发动${get.poptip("ollongdan")}而使用或打出【杀】或【闪】时，你可以获得对方的一张手牌或对对方造成1点伤害。若其因此失去了最后一张手牌或进入了濒死状态，你摸两张牌。`,
	"#chongzhen1": "八面威风杀气飘，勤王保驾显功劳。",
	"#chongzhen2": "臣定保幼主周全！",
	"#sp_zhaoyun:die": "魂归在何处，仰天长问三两声。",
	"#longdan_sha_sp_zhaoyun1": "大将军，岂可有勇无谋？",
	"#longdan_sha_sp_zhaoyun2": "一技闯天下，何有所惧!",
};

export const characterTitle = {
	sp_zhaoyun: "真龙之意",
};

export const rank = "b";

export const rarity = "rare";
