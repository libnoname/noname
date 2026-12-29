import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_caozhang: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["xinjiangchi"],
	},
};

export const skill = {
	//界曹彰
	xinjiangchi: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		direct: true,
		async content(event, trigger, player) {
			const list = ["摸一张牌", "摸两张牌，本回合内不能使用或打出【杀】"];
			if (
				player.countCards("he", function (card) {
					return lib.filter.cardDiscardable(card, player, "xinjiangchi") > 0;
				}) > 0
			) {
				list.push("弃置一张牌，本回合可以多使用一张【杀】且无距离限制");
			}
			const result = await player
				.chooseControl("cancel2")
				.set("prompt", get.prompt("xinjiangchi"))
				.set("choiceList", list)
				.set("ai", function () {
					var player = _status.event.player;
					if (
						!player.countCards("hs", function (card) {
							return get.name(card) == "sha" && player.hasValueTarget(card, false);
						})
					) {
						return 1;
					}
					return 0;
				})
				.forResult();
			if (result.control != "cancel2") {
				player.logSkill("xinjiangchi");
				switch (result.index) {
					case 0: {
						player.draw();
						break;
					}
					case 1: {
						await player.draw(2);
						player.addTempSkill("xinjiangchi_less");
						break;
					}
					case 2: {
						await player.chooseToDiscard("he", true);
						player.addTempSkill("xinjiangchi_more");
						break;
					}
				}
			}
		},
		subSkill: {
			less: {
				mod: {
					cardEnabled(card) {
						if (card.name == "sha") {
							return false;
						}
					},
					cardRespondable(card) {
						if (card.name == "sha") {
							return false;
						}
					},
				},
				charlotte: true,
			},
			more: {
				mod: {
					cardUsable(card, player, num) {
						if (card.name == "sha") {
							return num + 1;
						}
					},
					targetInRange(card) {
						if (card.name == "sha") {
							return true;
						}
					},
				},
				charlotte: true,
			},
		},
	},
};

export const translate = {
	re_caozhang: "界曹彰",
	re_caozhang_prefix: "界",
	xinjiangchi: "将驰",
	xinjiangchi_info: "出牌阶段开始时，你可选择：①摸一张牌。②摸两张牌，然后本回合内不能使用或打出【杀】。③弃置一张牌，然后本回合内可以多使用一张【杀】，且使用【杀】无距离限制。",
	"#xinjiangchi1": "率师而行，所向皆破！",
	"#xinjiangchi2": "数从征伐，志意慷慨，不避险阻！",
	"#re_caozhang:die": "奈何病薨！",
};

export const characterTitle = {
	re_caozhang: "黄须儿",
};

export const rank = "bm";

export const rarity = "rare";
