import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	clan_lutan: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["clankuanqu", "clananliu", "clanzelie"],
		clans: ["吴郡陆氏"],
	},
};

export const skill = {
	//族陆昙
	clankuanqu: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		locked: false,
		mod: {
			cardEnabled(card, player) {
				if (card?.storage?.clankuanqu) {
					return true;
				}
			},
		},
		filter(event, player) {
			return player.countCards("hes") > 1;
		},
		chooseButton: {
			dialog(event, player) {
				return ui.create.dialog("款曲", [["sha", "tao"], "vcard"], "hidden");
			},
			filter(button, player) {
				return lib.filter.cardEnabled(
					get.autoViewAs(
						{
							name: button.link[2],
							storage: { clankuanqu: true },
						},
						"unsure"
					),
					player,
					"forceEnable"
				);
			},
			check(button) {
				const card = get.autoViewAs(
						{
							name: button.link[2],
							storage: { clankuanqu: true },
						},
						"unsure"
					),
					player = get.player();
				return Math.max.apply(
					Math,
					game
						.filterPlayer(target => {
							return lib.filter.targetEnabled2(card, player, target) && lib.filter.targetInRange(card, player, target);
						})
						.map(target => {
							return get.effect(target, card, player, player);
						})
				);
			},
			backup(links, player) {
				return {
					viewAs: {
						name: links[0][2],
						storage: { clankuanqu: true },
					},
					filterCard: true,
					selectCard: 2,
					position: "hes",
					popname: true,
					filterTarget(card, player, target) {
						if (!card) {
							card = get.card();
						}
						return lib.filter.targetEnabled2(card, player, target) && lib.filter.targetInRange(card, player, target);
					},
					selectTarget: 1,
					ignoreMod: true,
					filterOk: () => true,
					log: false,
					async precontent(event, trigger, player) {
						player.logSkill("clankuanqu");
						const target = event.result.targets[0];
						player
							.when({ global: "useCardAfter" })
							.filter(evt => evt.getParent() == event.getParent())
							.step(async (event, trigger, player) => {
								const pos = player == target ? "e" : "he";
								if (target?.isIn() && [player, target].some(current => current.getHp() == current.countCards("h")) && target.hasCards(pos)) {
									await player.gainPlayerCard({ forced: true, target, position: "he" });
								}
							});
					},
				};
			},
			prompt(links, player) {
				return "将两张牌当做【" + get.translation(links[0][2]) + "】使用";
			},
		},
		ai: {
			order: 5,
			result: {
				player: 1,
			},
		},
	},
	clananliu: {
		audio: 2,
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return game.hasPlayer(current => current.hasCards("h"));
		},
		async cost(event, trigger, player) {
			const num = Math.min(
				5,
				game.countPlayer(current => current.countCards("h") == player.countCards("h"))
			);
			event.result = await player
				.chooseTarget({
					prompt: get.prompt(event.skill),
					prompt2: `令至多${get.cnNumber(num)}名角色各弃置一张牌`,
					filterTarget(card, player, target) {
						return target.hasCards("he");
					},
					selectTarget: [1, num],
					ai(target) {
						const player = get.player();
						return get.effect(target, { name: "guohe_copy", position: "he" }, target, player);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const targets = event.targets.sortBySeat();
			await game.doAsyncInOrder(targets, async target => {
				await target.chooseToDiscard({ forced: true, position: "he" });
			});
			const num = Math.min(
				5,
				game.countPlayer(current => current.countCards("h") == player.countCards("h"))
			);
			await player.draw({ num });
		},
	},
	clanzelie: {
		audio: 2,
		audioname: ["clan_lujing", "clan_luyusheng", "clan_lutan"],
		trigger: { global: ["loseAfter", "equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"] },
		getIndex(event, player) {
			return game
				.filterPlayer(current => {
					if (current.countCards("ej") || (!current.hasClan("吴郡陆氏") && current != player)) {
						return false;
					}
					const evt = event.getl(current);
					return evt?.es?.length || evt?.js?.length;
				})
				.sortBySeat(_status.currentPhase);
		},
		filter: (event, player, name, target) => target?.isIn(),
		clanSkill: true,
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					ai(target) {
						const player = get.player();
						return Math.max(get.effect(target, { name: "draw" }, player, player), get.effect(target, { name: "guohe_copy2" }, player, player)) * (_status.currentPhase === target ? 3 : 1);
					},
					//相信后人智慧
					//后人玩三国杀玩傻了
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const result = await player
				.chooseControl({
					prompt: `${get.translation(event.name)}：请选择一项`,
					controls: ["摸牌", "弃牌"],
					choiceList: [`令${get.translation(target)}本回合下次摸牌后摸一张牌`, `令${get.translation(target)}本回合下次弃牌后弃置一张牌`],
					target,
					ai() {
						const { player, target } = get.event();
						return get.effect(target, { name: "draw" }, player, player) > get.effect(target, { name: "guohe_copy2" }, player, player) ? 0 : 1;
					},
				})
				.forResult();
			if (typeof result?.index === "number") target.addTempSkill(`${event.name}_effect${result.index}`);
		},
		ai: {
			noe: true,
			skillTagFilter(player, tag, arg) {
				return player.countCards("ej") === 1;
			},
		},
		subSkill: {
			effect0: {
				charlotte: true,
				trigger: {
					player: "gainAfter",
					global: "loseAsyncAfter",
				},
				filter(event, player) {
					return event.getParent().name === "draw";
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					player.removeSkill(event.name);
					await player.draw();
				},
				mark: true,
				intro: { content: "本回合下次摸牌后摸一张牌" },
			},
			effect1: {
				charlotte: true,
				trigger: {
					player: "loseAfter",
					global: "loseAsyncAfter",
				},
				filter(event, player) {
					return event.type === "discard" && event.getl(player).cards2.length;
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					player.removeSkill(event.name);
					await player.chooseToDiscard("he", true);
				},
				mark: true,
				intro: { content: "本回合下次弃牌后弃置一张牌" },
			},
		},
	},
};

export const translate = {
	clanzelie: "泽烈",
	clanzelie_info: "宗族技，当你或一名吴郡陆氏角色失去其场上的所有牌后，你可令一名角色本回合下次摸牌/弃置牌后，其摸一张牌/弃置一张牌。",
	clan_lutan: "族陆昙",
	clan_lutan_prefix: "族",
	clankuanqu: "款曲",
	clankuanqu_info: "出牌阶段限一次，你可将两张牌当【杀】或【桃】对一名角色使用。然后若你或其手牌数等于体力值，你获得其一张牌。",
	clananliu: "暗流",
	clananliu_info: "当你受到伤害后，你可令至多X名角色各弃置一张牌，然后你摸X张牌（X为与你手牌数相同的角色数且至多为5）。",
	"#clankuanqu1": "敬我几分薄面，还你一个人情。",
	"#clankuanqu2": "谅你拳拳款曲，留你一个全尸。",
	"#clananliu1": "两帜旌旗明眼，暗里无数刀锋。",
	"#clananliu2": "大江奔涌入海，下接三千暗流。",
	"#clan_lutan:die": "一生大业，终散入江湖……",
	"#clanzelie1": "遍览日月星辰，泽其光，沐其烈。",
	"#clanzelie2": "为政以德，如北宸之烈烈。",
	"#clanzelie_clan_lutan1": "湖上川泽，藏尽多少英烈尸骨。",
	"#clanzelie_clan_lutan2": "润泽无声，虚名留与后世评说。",
};

export const rank = "a";

export const rarity = "epic";
