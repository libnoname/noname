import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	//衰
	jsrg_yuanshao: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["jsrgzhimeng", "jsrgtianyu", "jsrgzhuni", "jsrghezhi"],
		isZhugong: true,
	},
};

export const skill = {
	//梦袁绍
	jsrgzhimeng: {
		trigger: { player: "phaseZhunbeiBegin" },
		logTarget() {
			return game.filterPlayer(current => current.countCards("h") > 0).sortBySeat();
		},
		prompt: "是否发动【执盟】？",
		async content(event, trigger, player) {
			const cards = get.cards(game.countPlayer());
			await game.cardsGotoOrdering(cards);
			await player.showCards(cards, `${get.translation(player)}发动了【执盟】`);
			const targets = game.filterPlayer(current => current.countCards("h") > 0).sortBySeat();
			//选牌
			const showCardEvent = player.chooseCardOL(targets, `${get.translation(player)}发动了【执盟】，请展示一张手牌`, true);
			showCardEvent.set("ai", card => {
				if (get.event()._suits.includes(get.suit(card))) {
					return 1 + Math.random();
				}
				return (1 - get.value(card)) * Math.random();
			});
			showCardEvent.set(
				"_suits",
				cards.map(card => get.suit(card, false))
			);
			showCardEvent.set("source", player);
			showCardEvent.set("aiCard", target => {
				const hs = target.getCards("h");
				return { bool: true, cards: [hs.randomGet()] };
			});
			showCardEvent._args.remove("glow_result");
			const result = await showCardEvent.forResult();
			//选完了 展示牌
			const cardsToShown = [];
			for (let i = 0; i < targets.length; i++) {
				cardsToShown.push(result[i].cards[0]);
			}
			await player
				.showCards(cardsToShown, get.translation(player) + "发动了【执盟】")
				.set("customButton", button => {
					const target = get.owner(button.link);
					if (target) {
						game.createButtonCardsetion(`${target.getName(true)}`, button);
					}
				})
				.set("delay_time", 4)
				.set("multipleShow", true);
			//展示完了 开始拿牌
			const suitsMap = {};
			for (let i = 0; i < targets.length; i++) {
				const target = targets[i],
					card = cardsToShown[i],
					suit = get.suit(card, target);
				if (!(suit in suitsMap)) {
					suitsMap[suit] = target;
				} else {
					suitsMap[suit] = null;
				}
			}
			const gain_list = [];
			for (const data of Object.entries(suitsMap)) {
				const [suit, target] = data;
				if (target) {
					const cardsToGain = cards.filter(card => get.suit(card, false) === suit);
					if (cardsToGain.length) {
						gain_list.push([target, cardsToGain]);
					}
				}
			}
			if (gain_list.length) {
				await game
					.loseAsync({
						gain_list,
						animate: "gain2",
					})
					.setContent("gaincardMultiple");
			}
		},
	},
	jsrgtianyu: {
		trigger: { global: ["loseAsyncAfter", "cardsDiscardAfter"] },
		// frequent: true,
		getIndex(event) {
			return lib.skill.jsrgtianyu.getCards(event);
		},
		filter(event, player, triggername, card) {
			return get.position(card, true) === "d";
		},
		frequent(event, player, triggername, card) {
			return get.value(card, player) > 0;
		},
		getCards(event) {
			const cards = event.getd().filter(card => {
				return get.type(card, null, false) === "equip" || get.tag(card, "damage", null, false) > 0;
			});
			if (!cards.length) {
				return [];
			}
			game.checkGlobalHistory("cardMove", evt => {
				if (evt.name === "lose") {
					cards.removeArray(evt.cards);
				}
			});
			return cards;
		},
		prompt2(event, player, triggername, card) {
			return `获得即将进入弃牌堆的${get.translation(card)}`;
		},
		async content(event, trigger, player) {
			const cards = event.indexedData;
			await player.gain(cards, "gain2");
		},
	},
	jsrgzhuni: {
		enable: "phaseUse",
		usable: 1,
		filterTarget: true,
		selectTarget: -1,
		multitarget: true,
		multiline: true,
		async content(event, trigger, player) {
			let targets = event.targets.slice(0),
				results = [],
				forceTargets = [];
			//XXX自选选择目标
			if (player.hasSkill("jsrghezhi")) {
				forceTargets = targets.filter(current => current !== player && current.group === "qun");
				targets.removeArray(forceTargets);
			}
			const map = await game.chooseAnyOL(targets, get.info(event.name).chooseTarget, [player]).forResult();
			for (const chooser of targets) {
				const result = map.get(chooser);
				let target;
				if (!result?.targets || result === "ai") {
					target = game.filterPlayer(current => current !== player).randomGet();
				} else {
					target = result.targets[0];
				}
				results.push([chooser, target]);
				if (chooser === player) {
					forceTargets.forEach(current => results.push([current, target]));
				}
			}
			//统计票数
			const ticketsMap = new Map();
			results.forEach(data => {
				const [source, current] = data;
				source.line(current);
				game.log(source, forceTargets.includes(source) ? "自愿选择" : "选择了", current, "作为讨伐目标");
				ticketsMap.set(current, (ticketsMap.get(current) || 0) + 1);
			});
			let maxTicket = 0;
			const target = ticketsMap.entries().reduce((target, data) => {
				const [current, ticket] = data;
				if (ticket > maxTicket) {
					maxTicket = ticket;
					return current;
				} else if (ticket === maxTicket) {
					return false;
				} else {
					return target;
				}
			}, false);
			//上Buff
			if (target) {
				game.log(target, "成为了", "#g【诛逆】", "的讨伐目标");
				player.addTempSkill("jsrgzhuni_effect");
				player.markAuto("jsrgzhuni_effect", [target]);
			}
			event.getParent().maxTicket = maxTicket;
		},
		ai: {
			order: 10,
			result: { player: 1 },
			threaten: 1.8,
		},
		chooseTarget(player, source) {
			const next = player.chooseTarget(`${get.translation(source)}发动了【诛逆】，请选择一名讨伐目标`, (card, player, target) => target !== source, true);
			next.set("ai", target => -get.attitude(get.player(), target));
			next.set("animate", false);
			next.set("_global_waiting", true);
			return next;
		},
		subSkill: {
			effect: {
				onremove: true,
				mod: {
					targetInRange(card, player, target) {
						if (player.getStorage("jsrgzhuni_effect").includes(target)) {
							return true;
						}
					},
					cardUsableTarget(card, player, target) {
						if (player.getStorage("jsrgzhuni_effect").includes(target)) {
							return true;
						}
					},
				},
				charlotte: true,
				intro: {
					content: "对$使用牌无距离和次数限制",
				},
			},
		},
	},
	jsrghezhi: {
		zhuSkill: true,
		locked: true,
	},
	//江山如故·合
	//蓄谋临时禁用
	xumou_jsrg_temp: {
		charlotte: true,
		onremove: true,
		mod: {
			cardEnabled(card, player) {
				if (!card.storage || !card.storage.xumou_jsrg) {
					return;
				}
				if (player.getStorage("xumou_jsrg_temp").includes(get.name(card, false))) {
					return false;
				}
			},
		},
	},
};

export const translate = {
	jsrg_yuanshao: "梦袁绍",
	jsrg_yuanshao_prefix: "梦",
	jsrgzhimeng: "执盟",
	jsrgzhimeng_info: "准备阶段，你可以亮出牌堆顶的X张牌（X为存活角色数），然后令所有角色同时展示一张手牌。若有角色展示的手牌花色与其他角色均不同，则这些角色从亮出牌中获得该花色的所有牌。",
	jsrgtianyu: "天予",
	jsrgtianyu_info: "当一张具有“伤害”标签的牌或装备牌被置入弃牌堆时，若此牌本回合内未处于过任何角色的手牌区或装备区，则你可以获得之。",
	jsrgzhuni: "诛逆",
	jsrgzhuni_info: "出牌阶段限一次，你可以令所有角色同时选择一名除你之外的其他角色。若有角色本回合内被指定过的次数唯一最多，则你本回合内对该角色使用牌没有次数和距离限制。",
	jsrghezhi: "合志",
	jsrghezhi_info: `主公技，锁定技。其他群势力角色需要因${get.poptip("jsrgzhuni")}而选择角色时，改为选择你本次选择的角色。`,
};

export const characterTitle = {
	jsrg_yuanshao: "号令天下",
};

export const characterIntro = {
	jsrg_yuanshao: "太祖圣武皇帝，汝南汝阳人也，姓袁，讳绍,字本初。太祖于黎阳梦有一神授一宝刀，及觉，果在卧所，铭日思召。解之曰：思召，绍字也。 ……灵帝崩，少帝继位。卓议欲废立，太祖拒之，卓案剑吆曰：“竖子敢然！天下之事，岂不在我/我欲为之，谁敢不从！”绍勃然曰：“天下健者，岂惟董乎！”横剑径出。世人方知太祖贤名非以权势取之。实乃英雄气也。初平元年，太祖于勃海起兵，其从弟后将军术等十余位诸侯同时俱起，兴兵讨董。是时，豪杰既多附招，州郡蜂起，莫不以袁氏为名。……太祖既得冀州，尝出猎白登山，见一白鹿口含宝剑而来，获之，剑名中兴。或曰：汉失其鹿，陈逐而获之。建安五年，太祖与曹操战于官渡，曹操欲夜袭乌巢，恰有流星如火,光长十余丈照于曹营，昼有云如坏山，当营而陨, 不及地尺而散，吏士皆以为不详，太祖并兵俱攻大破之，操自军破后，头风病发，六年夏五月死。",
};

export const rank = "bp";

export const rarity = "rare";
