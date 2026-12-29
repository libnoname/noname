import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	hm_shen_zhangjiao: {
		sex: "male",
		group: "shen",
		hp: 4,
		skills: ["hm_fudao", "hm_zongfu", "hm_dangjing", "hm_sanshou"],
	},
};

export const skill = {
	//神张角
	hm_fudao: {
		trigger: {
			global: ["phaseBefore", "useSkill_hm_fudao"],
			player: "enterGame",
		},
		filter(event, player) {
			return event.name !== "phase" || game.phaseNumber === 0;
		},
		async cost(event, trigger, player) {
			const result = await player
				.chooseVCardButton(["hm_zhong_heart", "hm_zhong_diamond", "hm_zhong_club", "hm_zhong_spade"])
				.set("ai", button => Math.random())
				.forResult();
			event.result = {
				bool: result.bool,
				cost_data: result.links,
			};
		},
		async content(event, trigger, player) {
			const { cost_data } = event;
			const result = await player.chooseControl(lib.suit.slice()).set("prompt", "请选择【众】的花色").forResult();
			const card = game.createCard(cost_data[0][2], result.control, 1);
			player.chooseUseTarget(card, true);
		},
	},
	hm_zongfu: {
		trigger: { global: "roundStart" },
		async cost(event, trigger, player) {
			const next = player.chooseButton(["###众附：是否声明一种花色？###", [lib.suit.map(i => ["", "", `lukai_${i}`]), "vcard"]]);
			next.set("ai", button => Math.random());
			const result = await next.forResult();
			event.result = {
				bool: result.bool,
				cost_data: result.links,
			};
		},
		async content(event, trigger, player) {
			const { cost_data } = event;
			const suit = cost_data[0][2];
			game.log(player, "声明了", `#y${get.translation(suit)}`);
			player.storage.hm_zongfu = suit.replace("lukai_", "");
			const targets = game.filterPlayer(p => p.isMinHandcard());
			for (const i of targets) {
				const next = i.chooseCard("将一张牌置于牌堆顶，否则按“取消”从牌堆底摸一张牌", "he");
				next.set("ai", card => {
					if (get.attitude(i, player) < 0) {
						return 0;
					}
					if (get.suit(card) === suit.replace("lukai_", "")) {
						return 8 - get.value(card);
					}
					return 6 - get.value(card);
				});
				const result = await next.forResult();
				if (result.bool) {
					await i.lose(result.cards, ui.cardPile, "insert");
					game.log(i, "将一张牌置于牌堆顶");
					i.addTempSkill("hm_zongfu_lose", { global: "roundStart" });
				} else {
					await i.draw("bottom");
				}
			}
		},
		derivation: "hm_fudao",
		group: "hm_zongfu_useSkill",
		subSkill: {
			lose: {
				charlotte: true,
			},
			useSkill: {
				trigger: {
					global: "damageSource",
				},
				charlotte: true,
				silent: true,
				filter(event, player) {
					return event.source?.hasSkill("hm_zongfu_lose");
				},
				async content(event, trigger, player) {
					event.trigger("useSkill_hm_fudao");
				},
			},
		},
	},
	hm_dangjing: {
		trigger: { player: ["hm_zongfuAfter", "hm_dangjing_callback"] },
		filter(event, player) {
			return player.isMaxEquip();
		},
		async cost(event, trigger, player) {
			const next = player.chooseTarget("令一名角色进行一次判定");
			next.set("ai", target => {
				const player = get.player();
				return get.damageEffect(target, player, player, "thunder");
			});
			const result = await next.forResult();
			event.result = result;
		},
		async content(event, trigger, player) {
			const { targets } = event;
			const next = targets[0].judge(card => {
				const evt = get.event();
				if (get.suit(card) === evt.suitx) {
					return -4;
				}
				return 0;
			});
			next.judge2 = result => result.bool === false;
			next.set("suitx", player.storage.hm_zongfu);
			const result = await next.forResult();
			if (result.suit === player.storage.hm_zongfu) {
				targets[0].damage("thunder", player);
				event.trigger("hm_dangjing_callback");
			}
		},
		ai: { combo: "hm_zongfu" },
	},
	//三兄弟都有的玩意
	hm_sanshou: {
		trigger: {
			player: "phaseChange",
		},
		filter(event, player) {
			if (event.phaseList[event.num].startsWith("phaseZhunbei") || event.phaseList[event.num].startsWith("phaseJieshu")) {
				return true;
			}
			return false;
		},
		forced: true,
		async content(event, trigger, player) {
			trigger.phaseList[trigger.num] = `phaseUse|${event.name}`;
			const newPair = [];
			for (const i of [player.name1, player.name2]) {
				if (!i) {
					continue;
				}
				if (i === "hm_shen_zhangjiao") {
					const next = player.chooseButton(["请选择变身对象", [["hm_shen_zhangbao", "hm_shen_zhangliang"], "character"]], true);
					next.set("ai", button => Math.random() - 1);
					const result = await next.forResult();
					if (result.bool) {
						newPair.push(result.links[0]);
					}
				} else {
					newPair.push(i);
				}
			}
			await player.changeCharacter(newPair);
			player.addSkill("hm_sanshou_back");
		},
		subSkill: {
			back: {
				trigger: {
					player: "phaseUseAfter",
				},
				silent: true,
				charlotte: true,
				async content(event, trigger, player) {
					const newPair = [];
					for (const i of [player.name1, player.name2]) {
						if (!i) {
							continue;
						}
						if (["hm_shen_zhangbao", "hm_shen_zhangliang"].includes(i)) {
							newPair.push("hm_shen_zhangjiao");
						} else {
							newPair.push(i);
						}
					}
					await player.changeCharacter(newPair);
					player.removeSkill("hm_sanshou_back");
				},
			},
		},
	},
};

export const translate = {
	hm_shen_zhangjiao: "汉末神张角",
	hm_shen_zhangjiao_prefix: "汉末神",
	hm_sanshou: "三首",
	hm_sanshou_info: `锁定技，你的准备阶段和结束阶段改为出牌阶段，并在此阶段将武将牌改为${get.poptip({
		id: "character_hm_shen_zhangbao",
		name: "张宝",
		type: "character",
		dialog: "characterDialog",
	})}或${get.poptip({
		id: "character_hm_shen_zhangliang",
		name: "张梁",
		type: "character",
		dialog: "characterDialog",
	})}。此阶段结束后把武将牌替换回${get.poptip({
		id: "character_hm_shen_zhangjiao",
		name: "张角",
		type: "character",
		dialog: "characterDialog",
	})}。`,
	hm_fudao: "覆道",
	hm_fudao_info: "游戏开始时，你可以将一张【众】置入你的装备区。",
	hm_zongfu: "众附",
	hm_zongfu_info: `每轮开始时，你可以声明一种花色，然后令手牌最少的角色依次选择一项：1.将一张牌置于牌堆顶；2.从牌堆底摸一张牌，当以此法失去牌的角色造成伤害，你发动一次${get.poptip("hm_fudao")}。`,
	hm_dangjing: "荡京",
	hm_dangjing_info: `当你发动${get.poptip("hm_zongfu")}后，若你伤害/回复值为全场最高，你可以令一名角色进行一次判定，若结果为你${get.poptip("hm_zongfu")}声明的花色，你对其造成1点雷电伤害并重复此流程。`,
};

export const characterTitle = {
	hm_shen_zhangjiao: "庇佑万千",
};

export const rank = "a";

export const rarity = "legend";
