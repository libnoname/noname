import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sunsháo: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["mbganjue", "mbzhuji"],
	},
};

export const skill = {
	//孙韶
	mbganjue: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.countCards("e") > 0;
		},
		filterCard: true,
		position: "e",
		viewAs: {
			name: "sha",
			storage: { mbganjue: true },
		},
		viewAsFilter(player) {
			if (!player.countCards("e")) {
				return false;
			}
		},
		prompt: "将装备区的一张牌当【杀】使用或打出",
		check(card) {
			return 6 - get.value(card);
		},
		async precontent(event, trigger, player) {
			event.getParent().addCount = false;
			event.result._apply_args = {
				oncard: (card, currentPlayer) => {
					const evt = get.event();
					evt.directHit.addArray(
						evt.targets.filter(target => {
							return !target.hasCard(cardx => get.suit(cardx, target) == get.suit(card), "h");
						})
					);
				},
			};
		},
		ai: {
			order(item, player) {
				return get.order({ name: "sha" }, player) - 0.2;
			},
			result: { player: 1 },
		},
		locked: false,
		mod: {
			cardUsable(card, player) {
				if (card?.storage?.mbganjue) {
					return Infinity;
				}
			},
			targetInRange(card, player, target) {
				if (card?.storage?.mbganjue) {
					return true;
				}
			},
		},
	},
	mbzhuji: {
		audio: 4,
		trigger: { player: "phaseUseEnd" },
		filter(event, player) {
			return player.countCards("h") > 0;
		},
		logAudio: index => (typeof index === "number" ? "mbzhuji" + index + ".mp3" : 2),
		popup: false,
		async cost(event, trigger, player) {
			const list = get.addNewRowList(player.getCards("h"), "suit", player);
			const result = await player
				.chooseButton([
					[
						[[`${get.translation(event.skill)}：请选择一个花色的牌`], "addNewRow"],
						[
							dialog => {
								dialog.classList.add("fullheight");
								dialog.forcebutton = false;
								dialog._scrollset = false;
							},
							"handle",
						],
						list.map(item => [Array.isArray(item) ? item : [item], "addNewRow"]),
					],
				])
				.set("filterButton", button => {
					const player = get.player();
					if (!button.links.length || button.links.some(card => !lib.filter.cardDiscardable(card, player, get.event().getParent().name))) {
						return false;
					}
					return true;
				})
				.set("ai", button => {
					const player = get.player();
					const es = player.countCards("e");
					if (!es) {
						return 4 - button.links.length;
					}
					if (button.links.length > es && button.links.length <= 3) {
						return 5 - button.links.length;
					}
					return 0;
				})
				.forResult();
			if (result?.bool && result?.links?.length) {
				event.result = {
					bool: result?.bool,
					cost_data: result?.links,
					cards: player.getCards("h").filter(card => result?.links?.includes(get.suit(card, player))),
				};
			}
		},
		async content(event, trigger, player) {
			const cards = event.cards;
			const suit = get.suit(cards[0], player);
			//官方结算是对比弃牌前的
			const es = player.countCards("e");
			const next = player.modedDiscard(cards);
			await next;
			const card = get.cardPile2(card => get.type(card) == "equip" && get.suit(card) == suit);
			if (!card) {
				player.chat(`孩子们，牌堆没有${get.translation(suit)}装备牌了`);
				return;
			}
			await player.gain(card, "draw");
			if (player.hasCard(cardx => cardx == card, "h")) {
				await player.chooseUseTarget(card, true);
			}
			const num = next.cards.length;
			player.logSkill("mbzhuji", null, null, null, [num >= es ? get.rand(1, 2) : get.rand(3, 4)]);
			if (num >= es) {
				const result = await player
					.chooseButton(
						[
							"筑墼：选择一项执行",
							[
								[
									["draw", "摸两张牌"],
									["recover", "回复1点体力"],
									["hujia", "获得1点护甲"],
								],
								"textbutton",
							],
						],
						true
					)
					.set("filterButton", button => {
						const player = get.player();
						if (button.link == "recover") {
							return player.isDamaged();
						}
						if (button.link == "hujia") {
							return player.hujia < 5;
						}
						return true;
					})
					.set("ai", button => {
						if (button.link == "recover") {
							return get.recoverEffect(player, player, player) > 0 ? 1 : 0;
						}
						return Math.random();
					})
					.forResult();
				if (!result?.bool || !result.links?.length) {
					return;
				}
				switch (result.links[0]) {
					case "draw": {
						await player.draw(2);
						break;
					}
					case "recover": {
						await player.recover();
						break;
					}
					case "hujia": {
						await player.changeHujia(1, null, true);
						break;
					}
				}
			}
		},
	},
};

export const translate = {
	sunsháo: "势孙韶",
	sunsháo_prefix: "势",
	mbganjue: "敢决",
	mbganjue_info: "出牌阶段限一次，你可以将一张装备区的牌当做不计入次数且无距离和次数限制的普通【杀】使用，若目标角色没有与此【杀】花色相同的手牌，其不可响应此【杀】。",
	mbzhuji: "筑墼",
	mbzhuji_info: "出牌阶段结束时，你可弃置一种花色的所有手牌（至少一张），获得并使用牌堆中一张该花色的装备牌。若你弃置的牌数大于等于你弃牌时装备区的牌数，你选择一项：1.摸两张牌；2.回复1点体力；3.获得1点护甲。",
	"#mbzhuji1": "有此金汤之固，何惧远征之敌。",
	"#mbzhuji2": "甲坚兵利，敌军自是难攻。",
	"#mbzhuji3": "起楼橹，修器备，以御敌寇。",
	"#mbzhuji4": "若无城甲之坚，何以拒敌之外。",
	"#mbganjue1": "坚毅果敢，勇而有决，大丈夫当如是也。",
	"#mbganjue2": "将贵及时应变，早溃敌军。",
	"#sunsháo:die": "至尊恩遇，臣恐不能报还……",
};

export const characterTitle = {
	sunsháo: "明敌御疆",
};

export const characterIntro = {
	sunsháo: "孙韶（188年一241年），字公礼，吴郡富春（今浙江杭州富阳区）人，三国时期吴国宗室、将领。孙韶的伯父孙河，本姓俞，孙策很喜爱他，便赐姓孙，将他列名孙氏家族之中。建安九年（204年），孙河被杀，孙韶统帅孙河的军队，被孙权任命为承烈校尉。后任广陵太守、偏将军。黄初二年（221年），孙权受封吴王。升任他为扬威将军，封建德侯。黄武四年（225年）十月，孙韶派遣将领高寿等人率领五百敢死士兵，从小路夜袭魏文帝曹丕的军队，曹丕大惊，高寿等人夺得其车盖而回。黄龙元年（229年），孙权称帝，任命孙韶为镇北将军。孙权后加任孙韶兼任幽州牧，假节。赤乌四年（241年），孙韶去世。",
};

export const rank = "b";

export const rarity = "rare";
