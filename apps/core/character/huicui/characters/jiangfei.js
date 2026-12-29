import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jiangfei: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["reshengxi", "dcshoucheng"],
		names: "蒋|琬-费|祎",
	},
};

export const skill = {
	//蒋琬费祎
	dcshoucheng: {
		audio: "shoucheng",
		global: "dcshoucheng_ai",
		trigger: {
			global: ["equipAfter", "addJudgeAfter", "loseAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		filter(event, player) {
			const target = _status.currentPhase;
			return game.hasPlayer(current => {
				if (target && current == target) {
					return false;
				}
				let evt = event.getl(current);
				return evt && evt.hs && evt.hs.length && current.countCards("h") == 0;
			});
		},
		async cost(event, trigger, player) {
			const targetx = _status.currentPhase;
			const targets = game
				.filterPlayer(current => {
					if ((targetx && current == targetx) || !current.isIn()) {
						return false;
					}
					let evt = trigger.getl(current);
					return evt && evt.hs && evt.hs.length && current.countCards("h") == 0;
				})
				.sortBySeat(targetx || player);
			event.result = await player
				.chooseTarget("是否对" + (targets.length > 1 ? "其中一名角色" : get.translation(targets[0])) + "发动【守成】？", "令其摸两张牌", (card, player, target) => {
					return get.event().targets.includes(target);
				})
				.set("targets", targets)
				.set("ai", target => get.attitude(get.event().player, target))
				.forResult();
		},
		usable: 1,
		async content(event, trigger, player) {
			const target = event.targets[0];
			if (get.mode() != "identity" || player.identity != "nei") {
				player.addExpose(0.2);
			}
			target.draw(2);
		},
		subSkill: {
			ai: {
				ai: {
					noh: true,
					skillTagFilter(player, tag, arg) {
						if (player === _status.currentPhase || player.countCards("h") != 1) {
							return false;
						}
						return game.hasPlayer(current => {
							return current.hasSkill("dcshoucheng") && get.attitude(current, player) > 0;
						});
					},
				},
			},
		},
	},
};

export const translate = {
	jiangfei: "蒋琬费祎",
	dcshoucheng: "守成",
	dcshoucheng_info: "每回合限一次，当一名角色于其回合外失去手牌后，若其没有手牌，你可令其摸两张牌。",
	"#jiangfei:die": "墨守成规，终为其害啊……",
	"#shengxi1": "国之生计，在民生息。",
	"#shengxi2": "安民止战，兴汉室！",
	"#shoucheng1": "待吾等助将军一臂之力！",
	"#shoucheng2": "国库盈余，可助军威！",
};

export const characterTitle = {
	jiangfei: "社稷股肱",
};

export const rank = "b";

export const rarity = "rare";
