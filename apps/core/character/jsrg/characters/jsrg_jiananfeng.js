import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	//兴
	jsrg_jiananfeng: {
		sex: "female",
		group: "jin",
		hp: 3,
		skills: ["jsrgshanzheng", "jsrgxiongbao", "jsrgliedu"],
	},
};

export const skill = {
	//江山如故·兴
	//贾南风
	jsrgshanzheng: {
		audio: 4,
		logAudio: index => (typeof index === "number" ? "jsrgshanzheng" + index + ".mp3" : 2),
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(current => current != player);
		},
		filterTarget: lib.filter.notMe,
		selectTarget: [1, Infinity],
		multitarget: true,
		multiline: true,
		async content(event, trigger, player) {
			await player
				.chooseToDebate(
					game.filterPlayer(current => {
						return current == player || event.targets.includes(current);
					})
				)
				.set("callback", lib.skill.jsrgshanzheng.callback);
		},
		async callback(event, trigger, player) {
			const result = event.debateResult;
			if (result.bool && result.opinion) {
				if (result.opinion == "red") {
					const targets = game.filterPlayer(current => !result.targets.includes(current));
					if (!targets.length) {
						return;
					}
					const resultx = await player
						.chooseTarget("擅政：你可以对一名未参与议事的角色造成1点伤害", (card, player, target) => {
							return get.event().targets.includes(target);
						})
						.set("targets", targets)
						.set("ai", target => {
							const player = get.player();
							return get.damageEffect(target, player, player);
						})
						.forResult();
					if (resultx?.bool) {
						player.logSkill("jsrgshanzheng", resultx.targets, null, null, [3]);
						player.line(resultx.targets.sortBySeat(), "green");
						for (const target of resultx.targets.sortBySeat()) {
							await target.damage();
						}
					}
				} else if (result.opinion == "black") {
					const cards = [],
						targets = [];
					for (const color of result.opinions) {
						if (result[color]?.length) {
							cards.addArray(result[color].map(i => i[1]).filter(card => get.itemtype(card) == "card"));
							targets.addArray(result[color].map(i => i[0]));
						}
					}
					targets.remove(player);
					player.logSkill("jsrgshanzheng", targets, null, null, [4]);
					if (cards.length) {
						await player.gain(cards, "give");
					}
				}
			}
		},
		ai: {
			order: 8,
			result: {
				target(player, target) {
					return 0.5 - Math.random();
				},
			},
		},
	},
	jsrgxiongbao: {
		audio: 2,
		trigger: { global: "chooseToDebateBegin" },
		filter(event, player) {
			if (!event.list.includes(player)) {
				return false;
			}
			if (event.fixedResult?.some(key => key[0] == player)) {
				return false;
			}
			return player.countCards("h") > 1;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCard(get.prompt2(event.skill), 2)
				.set("ai", card => {
					let val = 6 - get.value(card);
					if (!ui.selected.cards.length) {
						if ((player.hasCard(cardx => card != cardx && get.color(cardx) == get.color(card)), "h")) {
							val += 3;
						}
						return val;
					}
					if (get.color(card) == get.color(ui.selected.cards[0])) {
						val += 3;
					}
					return val;
				})
				.forResult();
		},
		async content(event, trigger, player) {
			if (!Array.isArray(trigger.fixedResult)) {
				trigger.fixedResult = [];
			}
			trigger.fixedResult.push([player, event.cards[0]]);
			trigger.fixedResult.push([player, event.cards[1]]);
			for (const current of trigger.list) {
				if (current == player || !current.countCards("h")) {
					continue;
				}
				player.line(current, "thunder");
				trigger.fixedResult.push([current, current.getCards("h").randomGet()]);
			}
		},
	},
	jsrgliedu: {
		audio: 2,
		forced: true,
		trigger: {
			player: "useCard",
		},
		filter(event, player) {
			return game.hasPlayer(function (current) {
				return current != player && (current.hasSex("female") || current.countCards("h") > player.countCards("h"));
			});
		},
		async content(event, trigger, player) {
			trigger.directHit.addArray(
				game.filterPlayer(function (current) {
					return current != player && (current.hasSex("female") || current.countCards("h") > player.countCards("h"));
				})
			);
		},
		ai: {
			directHit_ai: true,
			skillTagFilter(player, tag, arg) {
				return arg.target.hasSex("female") || arg.target.countCards("h") > player.countCards("h");
			},
		},
	},
};

export const translate = {
	//江山如故·兴
	jsrg_jiananfeng: "兴贾南风",
	jsrg_jiananfeng_prefix: "兴",
	jsrgshanzheng: "擅政",
	jsrgshanzheng_info: "出牌阶段限一次，你可以与任意名角色议事，若结果为：红色，你可对一名未参加议事的角色造成1点伤害；黑色，你获得所有意见牌。",
	jsrgxiongbao: "凶暴",
	jsrgxiongbao_info: "你参与议事时，可以额外展示一张手牌，若如此做，其他角色改为随机展示手牌。",
	jsrgliedu: "烈妒",
	jsrgliedu_info: "锁定技，其他女性角色和手牌数大于你的角色不能响应你使用的牌。",
	"#jsrgshanzheng1": "陛下于此道不明，本后且代为理政。",
	"#jsrgshanzheng2": "诏命皆从我出，诸君当知谁为这一国之主。",
	"#jsrgshanzheng3": "哼！再有犯者，皆有如此人。",
	"#jsrgshanzheng4": "尔等罪证，可俱在本宫手中。",
	"#jsrgxiongbao1": "不论汝用何法，本后只要死的。",
	"#jsrgxiongbao2": "且慢，若事有不获大可行雷霆手段。",
	"#jsrgliedu1": "好个贱婢，看来留不得你。",
	"#jsrgliedu2": "待本后开膛破肚，一验是子是女。",
	"#jsrg_jiananfeng:die": "只恨未早下杀手，致有今日险境。",
};

export const characterTitle = {
	jsrg_jiananfeng: "凤啸峻旹",
};

export const rank = "ap";

export const rarity = "legend";
