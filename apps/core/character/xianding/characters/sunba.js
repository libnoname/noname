import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sunba: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["dcjiedang", "dcjidi"],
	},
};

export const skill = {
	//孙霸
	dcjiedang: {
		audio: 2,
		trigger: { player: "phaseBegin" },
		frequent: true,
		logTarget: () => game.filterPlayer().sortBySeat(),
		async content(event, trigger, player) {
			for (const target of event.targets) {
				if (!target.isIn() || !target.countCards("he")) {
					continue;
				}
				const result = await target
					.chooseCard([1, Infinity], "he", "allowChooseAll")
					.set("ai", card => {
						const { targetx, player } = get.event();
						const att = get.attitude(player, targetx);
						if (att <= 0) {
							return 0;
						}
						if (player === targetx) {
							return 7.5 - get.value(card);
						}
						if (!ui.selected.cards.length) {
							return 6 - get.value(card);
						}
						return 0;
					})
					.set("targetx", player)
					.set("prompt", `是否响应${get.translation(player)}的【结党】？`)
					.set("prompt2", `将任意张牌置于${get.translation(player)}的武将牌上`)
					.forResult();
				if (result?.bool && result?.cards?.length) {
					target.chat("我没意见");
					target.line(player);
					const next = player.addToExpansion(result.cards, target, "give");
					next.gaintag.add(event.name);
					await next;
					await target.draw();
				} else {
					target.chat("但是我拒绝");
				}
			}
		},
		marktext: "党",
		intro: {
			markcount: "expansion",
			content: "expansion",
		},
		onremove(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		group: "dcjiedang_lose",
		subSkill: {
			lose: {
				audio: "dcjiedang",
				trigger: { player: ["phaseUseBegin", "phaseJieshuBegin", "dying"] },
				filter(event, player) {
					return player.getExpansions("dcjiedang").length > 0;
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					const expansions = player.getExpansions("dcjiedang");
					const list = expansions.map(card => get.type2(card)).unique();
					const dialog = ["结党：移去一种类别的所有“结党”牌并摸等量张牌"];
					for (let i = 0; i < list.length; i++) {
						const type = list[i];
						const cards = expansions.filter(card => get.type2(card) === type);
						if (cards.length) {
							dialog.addArray([`<span class="text center">${get.translation(type)}</span>`, cards]);
						}
					}
					const result =
						list.length > 1
							? await player
									.chooseControl(list)
									.set("ai", () => {
										const { player, controls, expansions } = get.event();
										return controls.sort((a, b) => {
											return expansions.filter(card => get.type2(card) === b).length - expansions.filter(card => get.type2(card) === a).length;
										})[0];
									})
									.set("dialog", dialog)
									.set("expansions", expansions)
									.forResult()
							: { control: list[0] };
					const control = result?.control;
					if (control) {
						const lose = expansions.filter(card => get.type2(card) === control);
						if (!lose.length) {
							return;
						}
						await player.loseToDiscardpile(lose);
						await player.draw(lose.length);
					}
				},
			},
		},
	},
	dcjidi: {
		audio: 2,
		trigger: {
			player: "damageBegin4",
		},
		forced: true,
		filter(event, player) {
			const { source } = event;
			if (!source) {
				return false;
			}
			return source.getHp() > player.getHp() || source.countCards("h") > player.countCards("h");
		},
		async content(event, trigger, player) {
			const { source } = trigger;
			if (source.getHp() > player.getHp()) {
				await source.loseHp();
			}
			if (source.countCards("h") > player.countCards("h")) {
				await source.randomDiscard(2);
			}
		},
	},
};

export const translate = {
	sunba: "孙霸",
	dcjiedang: "结党",
	dcjiedang_info: "①回合开始时，你可以令所有角色依次选择是否将任意张牌置于你的武将牌上，因此失去牌的角色摸一张牌。②出牌阶段开始时/结束阶段/当你进入濒死状态时，你移去你武将牌上的一种类别的所有“结党”牌并摸等量张牌。",
	dcjidi: "觊嫡",
	dcjidi_info: "锁定技，当你受到其他角色造成的伤害时，若其体力值/手牌数大于你，其失去1点体力/随机弃置两张牌。",
	"#dcjiedang1": "我固君子，亦群亦党。",
	"#dcjiedang2": "众卿拥立，霸当仁不让。",
	"#dcjidi1": "这太子之位，他孙和坐得，我亦坐得！",
	"#dcjidi2": "自古唯贤愚之分，无庶嫡之别！",
	"#sunba:die": "殿陛之争，非胜即死。",
};

export const characterTitle = {
	sunba: "庶怨嫡位",
};

export const characterIntro = {
	sunba: "孙霸（？—250年），字子威，吴郡富春（今浙江杭州市富阳区）人。三国时期吴国宗室，吴大帝孙权第四子，会稽王孙亮、景帝孙休异母兄。赤乌五年（242年），孙霸受封为鲁王。颇有盛宠，与太子孙和不相上下，因而萌生夺嫡争储之心，结交大臣和全公主陷害太子，造成朝野动乱，史称“南鲁之争”“二宫并阙”。",
};

export const rank = "b";

export const rarity = "rare";
