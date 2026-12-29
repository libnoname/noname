import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	huaxiong: {
		sex: "male",
		group: "qun",
		hp: 6,
		skills: ["yaowu"],
	},
};

export const skill = {
	yaowu: {
		trigger: { player: "damageBegin3" },
		audio: 2,
		filter(event, player) {
			return event.card?.name === "sha" && get.color(event.card) === "red" && event.source?.isIn();
		},
		forced: true,
		check() {
			return false;
		},
		async content(event, trigger, player) {
			await trigger.source.chooseDrawRecover({ forced: true });
		},
		ai: {
			neg: true,
			effect: {
				target(card, player, target, current) {
					if (card.name === "sha" && get.color(card) === "red") {
						return [1, -2];
					}
				},
			},
		},
	},
	new_jiangchi: {
		audio: "jiangchi",
		trigger: {
			player: "phaseDrawEnd",
		},
		logAudio: (event, player, name, indexedData, costResult) => (costResult.cost_data.control === "弃牌" ? "jiangchi2.mp3" : "jiangchi1.mp3"),
		async cost(event, trigger, player) {
			const list = ["弃牌", "摸牌", "cancel2"];
			if (!player.hasCards("he")) {
				list.remove("弃牌");
			}
			const { control } = await player
				.chooseControl({
					prompt: get.prompt2(event.skill),
					controls: list,
					ai() {
						const player = _status.event.player;
						if (list.includes("弃牌")) {
							if (player.countCards("h") > 3 && player.countCards("h", "sha") > 1) {
								return "弃牌";
							}
							if (player.countCards("h", "sha") > 2) {
								return "弃牌";
							}
						}
						if (!player.hasCards("h", "sha")) {
							return "摸牌";
						}
						return "cancel2";
					},
				})
				.forResult();
			if (control === "cancel2") {
				event.result = { bool: false };
			} else {
				event.result = {
					bool: true,
					cost_data: { control },
				};
			}
		},
		async content(event, trigger, player) {
			const { control } = event.cost_data;

			if (control === "弃牌") {
				player.addTempSkill("jiangchi2", "phaseUseEnd");
				await player.chooseToDiscard({
					position: "he",
					forced: true,
				});
			} else if (control === "摸牌") {
				player.addTempSkill("new_jiangchi3", "phaseEnd");
				await player.draw();
			}
		},
	},
	new_jiangchi3: {
		mod: {
			cardEnabled(card) {
				if (card.name === "sha") {
					return false;
				}
			},
			cardRespondable(card) {
				if (card.name === "sha") {
					return false;
				}
			},
			ignoredHandcard(card, player) {
				if (get.name(card) === "sha") {
					return true;
				}
			},
			cardDiscardable(card, player, name) {
				if (name === "phaseDiscard" && get.name(card) === "sha") {
					return false;
				}
			},
		},
	},
};

export const translate = {
	huaxiong: "华雄",
	yaowu: "耀武",
	yaowu_info: "锁定技，一名角色使用红色【杀】对你造成伤害时，该角色回复1点体力或摸一张牌。",
	new_jiangchi: "将驰",
	new_jiangchi_info: "摸牌阶段结束时，你可以选择一项：1、摸一张牌，若如此做，你本回合内不能使用或打出【杀】且【杀】不计入手牌上限。 2、弃置一张牌，若如此做，出牌阶段你使用【杀】无距离限制且你可以额外使用一张【杀】，直到回合结束。",
	"#yaowu1": "大人有大量，不和你计较！",
	"#yaowu2": "哼，先让你尝点甜头！",
	"#huaxiong:die": "这，怎么可能……",
};

export const characterTitle = {
	huaxiong: "飞扬跋扈",
};

export const characterIntro = {
	huaxiong: "董卓旗下名将，自荐抵抗山东地区反对董卓的诸侯联军于汜水关前，他先后斩杀济北相鲍信之弟鲍忠和孙坚部将祖茂、以及袁术部将俞涉和韩馥手下潘凤等人，最后关东联军派出关羽与之一对一决斗而被杀。",
};

export const rank = "d";

export const rarity = "junk";
