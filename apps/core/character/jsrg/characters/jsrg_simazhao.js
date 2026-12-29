import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_simazhao: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["jsrgqiantun", "jsrgxiezheng", "jsrgzhaoxiong"],
		names: "司马|昭",
	},
};

export const skill = {
	//司马昭
	jsrgqiantun: {
		audio: 4,
		logAudio: index => (typeof index === "number" ? "jsrgqiantun" + index + ".mp3" : 2),
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return player.canCompare(target) && target.countCards("h") && target != player;
		},
		async content(event, trigger, player) {
			const target = event.target,
				cards = target.getCards("h").sort((a, b) => get.number(a, target) - get.number(b, target));
			const result = await target
				.chooseCard("展示任意张手牌，只能用这些牌拼点", [1, Infinity], "h", true, "allowChooseAll")
				.set("maxNum", get.number(cards[cards.length - 1], target))
				.set("minNum", get.number(cards[0], target))
				.set("ai", card => {
					const { player, maxNum, minNum } = get.event();
					if (maxNum > 12) {
						return 2;
					}
					if (minNum < 2) {
						if (get.number(card, player) == minNum) {
							return 2;
						}
						return 0;
					}
					if ([minNum, maxNum].some(num => get.number(card, player) == num)) {
						return 1;
					}
					return Math.random() - 0.5;
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			await target.showCards(result.cards);
			target.addGaintag(result.cards, "jsrgqiantun_tag");
			const next = player.chooseToCompare(target);
			next.set("filterCard", (card, player) => {
				const bool = cardx => cardx.hasGaintag("jsrgqiantun_tag");
				return !player?.countCards("h", bool) || bool(card);
			});
			if (target.countCards("h") + 1 > result.cards.length * 2) {
				next.set("small", true);
			}
			const result3 = await next.forResult();
			target.removeGaintag("jsrgqiantun_tag");
			if (result3.winner == player) {
				player.logSkill("jsrgqiantun", [target], null, null, [3]);
				const cards = target.getCards("h", card => result.cards.includes(card));
				if (cards.length) {
					await target.give(cards, player);
				}
			} else {
				player.logSkill("jsrgqiantun", [target], null, null, [4]);
				const cards = target.getCards("h", card => !result.cards.includes(card));
				if (cards.length) {
					await target.give(cards, player);
				}
			}
			await player.showHandcards(get.translation(player) + "发动了【谦吞】");
		},
		ai: {
			order: 8,
			result: {
				target: -1,
			},
		},
	},
	jsrgxiezheng: {
		audio: 2,
		audioname: ["jin_jsrg_simazhao"],
		trigger: {
			player: "phaseJieshuBegin",
		},
		filter(event, player) {
			return game.hasPlayer(current => current.countCards("h"));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), [1, 3], function (card, player, target) {
					return target.countCards("h");
				})
				.set(
					"goon",
					(function () {
						return (
							player.hasValueTarget({ name: "binglinchengxiax" }) &&
							(player.hp > 2 ||
								!player.hasAllHistory("useSkill", evt => {
									return evt.skill == "jsrgxiezheng";
								}))
						);
					})()
				)
				.set("ai", target => {
					const { player, goon } = get.event();
					if (!goon) {
						return 0;
					}
					let val = 0;
					if (ui.selected.targets.length) {
						val -= get.sgnAttitude(player, target);
					}
					val += get.sgnAttitude(player, target);
					if (target.mayHaveSha(player, null, null, "odds") > 0.5) {
						val *= 2;
					}
					return val;
				})
				.forResult();
		},
		async content(event, trigger, player) {
			for (const target of event.targets.sortBySeat()) {
				if (!target.countCards("h")) {
					continue;
				}
				const result = await target
					.chooseCard("h", true, "将一张手牌置于牌堆顶")
					.set("targetx", player)
					.set("ai", card => {
						const { player, targetx } = get.event();
						let att = 0;
						if (player && targetx) {
							att = get.sgnAttitude(player, targetx);
						}
						let val = 7 - get.value(card);
						if (card.name == "sha") {
							val += att * 4;
						}
						return val;
					})
					.forResult();
				if (result?.bool && result?.cards?.length) {
					target.$throw(1, 1000);
					game.log(target, "将", "#y一张手牌", "置于了牌堆顶");
					await target.lose(result.cards, ui.cardPile, "insert");
					game.updateRoundNumber();
				}
			}
			const card = { name: "binglinchengxiax", isCard: true, xiezheng: true };
			if (player.hasUseTarget(card)) {
				await player.chooseUseTarget(card, true);
			}
			if (
				!game.hasPlayer2(current => {
					return current.getHistory("damage", evt => evt.getParent(card.name)?.card?.xiezheng).length;
				}, true)
			) {
				await player.loseHp();
			}
		},
	},
	jsrgzhaoxiong: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		limited: true,
		skillAnimation: true,
		animationColor: "thunder",
		filter(event, player) {
			return player.isDamaged() && player.hasAllHistory("useSkill", evt => evt.skill == "jsrgxiezheng");
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			player.changeSkin({ characterName: "jsrg_simazhao" }, "jin_jsrg_simazhao");
			await player.changeGroup("jin");
			await player.changeSkills(["jsrgweisi", "jsrgdangyi"], ["jsrgqiantun"]);
		},
		derivation: ["jsrgweisi", "jsrgdangyi"],
		ai: {
			combo: "jsrgxiezheng",
		},
	},
};

export const translate = {
	jsrg_simazhao: "梦司马昭",
	jsrg_simazhao_prefix: "梦",
	jsrgqiantun: "谦吞",
	jsrgqiantun_info: "出牌阶段限一次，你可以令一名其他角色展示至少一张手牌，然后与其拼点，其本次拼点只能从展示牌中选择。若你赢，你获得其展示的手牌；若你没赢，你获得其未展示的手牌。然后你展示手牌。",
	jsrgqiantun_tag: "invisible",
	jsrgxiezheng: "挟征",
	jsrgxiezheng_info: "结束阶段，你可以令至多三名角色依次将一张手牌置于牌堆顶，然后视为你使用一张【兵临城下】；此牌结算完成后若未造成伤害，你失去1点体力。",
	jsrgzhaoxiong: "昭凶",
	jsrgzhaoxiong_info: `限定技，准备阶段，若你已受伤且发动过${get.poptip("jsrgxiezheng")}，你可以变更势力为晋，失去${get.poptip("jsrgqiantun")}并获得${get.poptip("jsrgweisi")}和${get.poptip("jsrgdangyi")}。`,
	"#jsrgxiezheng1": "烈祖明皇帝乘舆仍出，陛下何妨效之。",
	"#jsrgxiezheng2": "陛下宜誓临戎，使将士得凭天威。",
	"#jsrgqiantun1": "辅国臣之本分，何敢图于禄勋。",
	"#jsrgqiantun2": "蜀贼吴寇未灭，臣未可受此殊荣。",
	"#jsrgqiantun3": "陛下一国之君，不可使以小性。",
	"#jsrgqiantun4": "讲经宴筵，实非治国之道也。",
	"#jsrgzhaoxiong1": "若得灭蜀之功，何不可受禅为帝。",
	"#jsrgzhaoxiong2": "已极人臣之贵，当一尝人主之威。",
	"#jsrg_simazhao:die": "曹髦小儿竟有如此肝胆……我实不甘。",
};

export const characterTitle = {
	jsrg_simazhao: "堕节肇业",
};

export const characterIntro = {
	jsrg_simazhao: "司马昭，字子上，早年受荫庇于父兄，不慕霸业。及父兄殂谢，昭承继家业、负谋魏自立之责，野心渐起，虽心气才学不及父兄，仍弹竭经营大业 笼人心，除异己，欲令百官贵胃俯首。<br>唯诸葛诞拥兵自重，独据淮南、昭恐其不利手宗族大业、欲除之以建战功，威服四方。昭乃使计逼反诸葛诞，又担忧曹髦为乱后方，乃挟之以同征淮南，临戎除逆。<br>昭惯施权谋，建高墙于寿春城外，围而不攻，为彰显恩德，围城期间每有归降者，皆宽救旧罪。昭收服叛逃倒戈者众，诞、安等屡次突围皆大败而归。<br>昭自觉宗族夙愿将成之际，雷声滚滚，大雨倾盆，围墙塌落，魏军困于泥沼，诸葛诞趁势突围、文鸯乘乱欲劫天子。昭恐宗族大业尽毁于己手，积怨缠身，方寸惊乱，亲率三军攻城、誓荡平淮南，讨灭天下不臣，成大业，慰父兄。",
};

export const rank = "b";

export const rarity = "junk";
