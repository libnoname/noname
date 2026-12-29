import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_zhenji: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["sbluoshen", "qingguo"],
	},
};

export const skill = {
	//甄宓
	sbluoshen: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2("sbluoshen"),
					ai: target => {
						let eff = 0;
						const num = Math.ceil(game.countPlayer() / 2);
						const players = game
							.filterPlayer(current => current !== player)
							.sortBySeat(target)
							.slice(0, num);
						for (const targetx of players) {
							eff += get.attitude(player, targetx) * Math.sqrt(targetx.countCards("h"));
						}
						return 1 - eff;
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const firstTarget = event.targets[0];
			player.addTempSkill("sbluoshen_add");
			const targets = game
				.filterPlayer(current => current !== player)
				.sortBySeat(firstTarget)
				.slice(0, Math.ceil(game.countPlayer() / 2));
			for (const target of targets) {
				player.line(target);
				if (!target.hasCards("h")) {
					continue;
				}
				const result = await target
					.chooseCard({
						prompt: "展示一张手牌",
						forced: true,
						ai: card => {
							const val = _status.event.goon ? 15 : 5;
							if (get.color(card) === "black") {
								return val - get.value(card);
							}
							return 7 - get.value(card);
						},
					})
					.set("goon", get.attitude(target, player) > 0)
					.forResult();
				if (!result.bool) {
					continue;
				}
				const card = result.cards[0];
				await target.showCards(card, `${get.translation(target)}【洛神】展示`);
				const color = get.color(card);
				if (color === "black") {
					await player.gain({
						cards: [card],
						source: target,
						animate: "give",
						bySelf: true,
						gaintag: ["sbluoshen"],
					});
				} else if (color === "red") {
					await target.discard({ cards: [card] });
				}
			}
		},
		subSkill: {
			add: {
				mod: {
					ignoredHandcard(card, player) {
						if (card.hasGaintag("sbluoshen")) {
							return true;
						}
					},
					cardDiscardable(card, player, name) {
						if (name === "phaseDiscard" && card.hasGaintag("sbluoshen")) {
							return false;
						}
					},
				},
				onremove(player) {
					player.removeGaintag("sbluoshen");
				},
			},
		},
	},
};

export const translate = {
	sb_zhenji_prefix: "谋",
	sb_zhenji: "谋甄宓",
	sbluoshen: "洛神",
	sbluoshen_info: "准备阶段，你可以选择一名角色。从其开始按逆时针方向的X名其他角色依次执行（X为角色数的一半，向上取整）：展示一张手牌，若此牌为黑色，你获得之且此牌不计入本回合手牌上限；若此牌为红色，其弃置之。",
	"#sbluoshen1": "凌波荡兮微步，香罗袜兮生尘。",
	"#sbluoshen2": "辛夷展兮修裙，紫藤舒兮绣裳。",
	"#sb_zhenji:die": "秀目回兮难得，徒逍遥兮莫离……",
	"#qingguo_sb_zhenji1": "商灵缤兮恭迎，伞盖纷兮若云。",
	"#qingguo_sb_zhenji2": "晨张兮细帷，夕茸兮兰櫋。",
};

export const characterTitle = {
	sb_zhenji: "薄幸幽兰",
};

export const rank = "c";

export const rarity = "junk";
