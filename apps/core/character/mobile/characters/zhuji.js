import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhuji: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["potjiezhu", "pothuanshi"],
	},
};

export const skill = {
	//朱绩
	potjiezhu: {
		audio: 2,
		audioname: ["zhuji_shadow"],
		enable: "chooseToUse",
		getOnlyNum(player, isDiscard) {
			let num = player.countCards("h");
			if (isDiscard) {
				const list = game.filterPlayer(target => target != player && target.countCards("h") < num).map(target => target.countCards("h"));
				while (true) {
					num--;
					if (!list.includes(num)) {
						return num;
					}
					if (num <= 0) {
						break;
					}
				}
			} else {
				const list = game.filterPlayer(target => target != player && target.countCards("h") > num).map(target => target.countCards("h"));
				while (true) {
					num++;
					if (!list.includes(num)) {
						return num;
					}
				}
			}
			return null;
		},
		viewAsFilter(player) {
			return get.info("potjiezhu").getOnlyNum(player, true) >= 0 && player.countDiscardableCards(player, "h") > 0;
		},
		selectTarget() {
			return [1, ui.selected.cards.length];
		},
		selectCard() {
			const player = get.player();
			return player.countCards("h") - get.info("potjiezhu").getOnlyNum(player, true);
		},
		filterCard: lib.filter.cardDiscardable,
		usable: 1,
		log: false,
		viewAs: {
			name: "sha",
			isCard: true,
			suit: "none",
			number: void 0,
			color: "none",
			cards: [],
			storage: {
				potjiezhu: true,
			},
		},
		ignoreMod: true,
		async precontent(event, trigger, player) {
			const skill = "potjiezhu";
			player.logSkill(skill);
			const { cards } = event.result;
			const num = cards.length;
			await player.modedDiscard({ cards });
			event.getParent().oncard = () => {
				const { player, card } = get.event();
				player
					.when({ global: "useCardAfter" })
					.filter(evt => evt.card == card)
					.then(async (event, trigger, player) => {
						const { targets, card } = trigger;
						if (targets.length == num && targets.every(target => target.hasHistory("damage", evt => evt.card == card))) {
							const num = get.info("potjiezhu").getOnlyNum(player);
							if (num > 0) {
								await player.drawTo(num);
							}
						}
					});
			};
			event.result.cards = [];
		},
		locked: false,
		mod: {
			targetInRange(card, player, target) {
				if (card.storage?.potjiezhu) {
					return true;
				}
			},
		},
	},
	pothuanshi: {
		audio: 3,
		dutySkill: true,
		locked: false,
		group: ["pothuanshi_achieve", "pothuanshi_damage"],
		mod: {
			cardEnabled(card, player) {
				if (get.name(card) == "jiu" && !player.isDying()) {
					return false;
				}
			},
			cardSavable(card, player) {
				if (get.name(card) == "jiu" && !player.isDying()) {
					return false;
				}
			},
		},
		enable: "phaseUse",
		filter(event, player) {
			return player.hasCard(card => get.name(card) == "jiu" && player.canRecast(card), "h");
		},
		prompt: "你可以重铸一张【酒】",
		filterCard(card, player) {
			return get.name(card) == "jiu" && player.canRecast(card);
		},
		lose: false,
		discard: false,
		delay: false,
		logAudio: () => "pothuanshi2.mp3",
		derivation: ["potjianlv"],
		async content(event, trigger, player) {
			await player.recast(event.cards);
		},
		subSkill: {
			damage: {
				audio: "pothuanshi1.mp3",
				forced: true,
				inherit: "zf_cardDamage",
				filter(event, player) {
					return event.card.name == "sha" && player.getHistory("useCard", evt => evt.card.name == "sha").indexOf(event) == 0;
				},
			},
			achieve: {
				audio: "pothuanshi3.mp3",
				forced: true,
				locked: false,
				trigger: {
					player: "damageEnd",
					source: "damageSource",
				},
				filter(event, player) {
					return event.num == player.hp;
				},
				skillAnimation: true,
				animationColor: "wood",
				async content(event, trigger, player) {
					player.awakenSkill("pothuanshi");
					game.log(player, "成功完成使命");
					player.changeSkin({ characterName: "zhuji" }, "zhuji_shadow");
					game.broadcastAll(
						(player, name) => {
							if (player.name == "zhuji" || player.name1 == "zhuji") {
								player.node.name.innerHTML = name;
							}
							if (player.name2 == "zhuji") {
								player.node.name2.innerHTML = name;
							}
						},
						player,
						"施绩"
					);
					await player.addSkills("potjianlv");
				},
			},
		},
	},
	potjianlv: {
		audio: 2,
		onremove: true,
		intro: {
			content: "已发动#次",
		},
		trigger: {
			player: "loseAfter",
			global: "loseAsyncAfter",
		},
		filter(event, player) {
			return event.type == "discard" && event.getl(player)?.cards2?.length >= player.countMark("potjianlv") + 1;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget: lib.filter.notMe,
					ai(target) {
						return get.damageEffect(target, get.player(), get.player());
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			player.addMark(event.name, 1, false);
			const next = target.damage();
			await next;
			if (
				game.hasGlobalHistory("everything", evt => {
					return evt.name == "die" && evt.player == target && evt.reason == next;
				})
			) {
				const result = await player
					.chooseTarget({
						prompt: "兼虑：你对一名其他角色造成1点伤害，或者取消并重置此技能的X",
						filterTarget: lib.filter.notMe,
						ai(target) {
							const player = get.player();
							if (player.countMark("potjianlv") > 3) {
								return 0;
							}
							return get.damageEffect(target, player, player);
						},
					})
					.forResult();
				if (result.bool) {
					const { targets } = result;
					player.line(targets, "yellow");
					await targets[0].damage();
				} else {
					game.log(player, "重置了技能", `#g${get.translation(event.name)}`, "的X");
					player.clearMark(event.name, false);
				}
			}
		},
	},
};

export const translate = {
	zhuji: "朱绩",
	potjiezhu: "竭逐",
	potjiezhu_info: "每回合限一次，你可将手牌弃置至最接近的唯一值，视为使用一张指定至多X名角色为目标，无距离限制的普通【杀】（X为弃置牌数）。此【杀】结算后，若此【杀】目标数为X且对所有目标造成伤害，你将手牌摸至最接近的唯一值。",
	pothuanshi: "还施",
	pothuanshi_info: `使命技，你每回合使用首张【杀】伤害+1；你于非濒死状态时无法使用但可重铸【酒】。成功：你造成或受到伤害后，若本次伤害值等于你体力值，你获得${get.poptip("potjianlv")}。`,
	potjianlv: "兼虑",
	potjianlv_info: "你一次性弃置至少X张牌时（X为本技能已触发次数+1），你可对一名其他角色造成1点伤害。若其因此死亡，你选择一项：1.重置此技能的X；2.对一名其他角色造成1点伤害。",
	"#potjiezhu1": "趁魏军退走，我等可急令进军。",
	"#potjiezhu2": "虽攻敌不足，然退守有余矣。",
	"#pothuanshi1": "当效父之胆，拒犯我之贼！",
	"#pothuanshi2": "美酒虽好，不可误我政事。",
	"#pothuanshi3": "养育之恩虽重，血脉之源难断！",
	"#potjianlv1": "今观曹魏之兵，更胜当年十倍。",
	"#potjianlv2": "蜀汉若灭，恐唇亡齿寒啊。",
	"#potjianlv3": "卫护江东，以全节义。",
	"#zhuji:die": "诸葛融何以引军不发，致我有此惨败。",
	"#potjiezhu_zhuji_shadow1": "城头旌旗不倒，吴土寸步不让！",
	"#potjiezhu_zhuji_shadow2": "魏虏虽众，岂能撼我吴疆！",
	"#zhuji_shadow:die": "哎，内忧至此，回天无力啊。",
};

export const characterTitle = {
	zhuji: "克绍箕裘",
};

export const characterIntro = {
	zhuji: "朱绩（？—270年），字公绪，丹阳故鄣（今浙江安吉）人，三国时期孙吴名将。本为左大司马、当阳侯朱然之子，后于吴少帝孙亮五凤年间（254年—256年）改回其父本姓“施”，故史书多称施绩。年轻时因父荫任郎官，后拜建忠都尉，随太常潘濬征讨五溪蛮，以胆勇著称，迁偏将军、营下督，执法不偏不倚。鲁王孙霸欲与之结交，朱绩推辞不受，保持中立。赤乌十二年（249年），朱然去世，朱绩袭爵当阳侯，拜平魏将军、乐乡督，负责荆州防务。次年，曹魏征南将军王昶攻江陵不克而退，朱绩率军追击，先胜后败，损将钟离茂、许旻，然孙权仍嘉其勇，斥责失约未至的诸葛融，朱绩由此与诸葛兄弟结怨。孙权死后，朱绩历任镇东将军、骠骑将军。孙綝秉政时，朝中猜疑不安，朱绩恐魏国乘虚而入，曾密结蜀汉共御强敌。永安元年（258年），孙休即位，诛孙綝，任朱绩为上大将军、都护督，统辖巴丘至西陵一线军务。元兴元年（264年），孙皓即位，拜朱绩为左大司马，为当时东吴最高武职。建衡二年（270年），朱绩去世。陈寿评其“咸有将领之才，克绍堂构”，为东吴中后期柱石之臣。",
};

export const rank = "b";

export const rarity = "rare";
