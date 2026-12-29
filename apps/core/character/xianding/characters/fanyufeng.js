import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	fanyufeng: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["bazhan", "jiaoying"],
	},
};

export const skill = {
	//樊玉凤
	bazhan: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		zhuanhuanji: true,
		marktext: "☯",
		mark: true,
		intro: {
			content(storage, player) {
				return `出牌阶段限一次，${storage ? "你可以获得一名其他角色的至多两张手牌。" : "你可以将至多两张手牌交给一名其他角色。"}若以此法移动的牌包含【酒】或♥牌，则你可令得到牌的角色执行一项：①回复1点体力。②复原武将牌。`;
			},
		},
		filter(event, player) {
			if (player.storage.bazhan) {
				return game.hasPlayer(current => current !== player && current.hasGainableCards(player, "h"));
			}
			return player.hasCards("h");
		},
		filterCard: true,
		discard: false,
		lose: false,
		selectCard() {
			if (_status.event.player.storage.bazhan) {
				return 0;
			}
			return [1, 2];
		},
		filterTarget(card, player, target) {
			if (player === target) {
				return false;
			}
			if (player.storage.bazhan) {
				return target.hasGainableCards(player, "h");
			}
			return true;
		},
		prompt() {
			if (_status.event.player.storage.bazhan) {
				return "获得一名其他角色的至多两张手牌";
			}
			return "将至多两张手牌交给一名其他角色";
		},
		delay: false,
		check(card) {
			const player = _status.event.player;
			let bool1 = false;
			let bool2 = false;
			for (const current of game.players) {
				if (get.attitude(player, current) <= 0 || player === current) {
					continue;
				}
				bool1 = true;
				if (current.isDamaged() || current.isTurnedOver()) {
					bool2 = true;
					break;
				}
			}
			if (bool2 && !ui.selected.cards.length && (get.suit(card, player) === "heart" || get.name(card, player) === "jiu")) {
				return 10;
			}
			if (bool1) {
				return 9 - get.value(card);
			}
			if (get.color(card) === "red") {
				return 5 - get.value(card);
			}
			return 0;
		},
		async content(event, trigger, player) {
			let moveEvent;
			const target = player.storage.bazhan ? player : event.target;
			if (player.storage.bazhan) {
				moveEvent = player.gainPlayerCard({
					target: event.target,
					position: "h",
					forced: true,
					visibleMove: true,
					selectButton: [1, 2],
				});
			} else {
				moveEvent = player.give(event.cards, event.target);
			}
			player.changeZhuanhuanji(event.name);
			const result = await moveEvent.forResult();
			let cards = event.cards;
			if (result?.bool && result.cards?.length) {
				cards = result.cards;
			}
			if (!cards || !target?.isIn() || !target.hasCards("h", card => cards.includes(card)) || !cards.some(card => get.suit(card, target) === "heart" || get.name(card, target) === "jiu")) {
				return;
			}
			const list = [];
			let addIndex = 0;
			const str = get.translation(target);
			if (target.isDamaged()) {
				list.push(`令${str}回复1点体力`);
			} else {
				addIndex++;
			}
			if (target.isLinked() || target.isTurnedOver()) {
				list.push(`令${str}复原武将牌`);
			}
			if (!list.length) {
				return;
			}
			const choice = await player
				.chooseControl({
					controls: ["cancel2"],
					choiceList: list,
					ai: () => {
						if (get.attitude(player, target) < 0) {
							return "cancel2";
						}
						if (target.hp > 1 && target.isTurnedOver()) {
							return 1 - addIndex;
						}
						return 0;
					},
				})
				.forResult();
			if (choice.control === "cancel2") {
				return;
			}
			if (choice.index + addIndex === 0) {
				await target.recover();
				return;
			}
			if (target.isLinked()) {
				await target.link();
			}
			if (target.isTurnedOver()) {
				await target.turnOver();
			}
		},
		ai: {
			order: 7,
			result: {
				target(player, target) {
					if (player.storage.bazhan) {
						return -1;
					}
					if (ui.selected.cards.length) {
						const cards = ui.selected.cards;
						const card = cards[0];
						if (get.value(cards, target) < 0) {
							return -0.5;
						}
						if (get.attitude(player, target) > 0) {
							if ((target.isDamaged() || target.isTurnedOver()) && (get.suit(card, target) === "heart" || get.name(card, target) === "jiu")) {
								return 3;
							}
							if (target.hasUseTarget(card) && target.getUseValue(card) > player.getUseValue(card, null, true)) {
								return 1.4;
							}
							return 1;
						}
					}
					return 0;
				},
			},
		},
	},
	jiaoying: {
		audio: 2,
		trigger: {
			global: ["gainAfter", "loseAsyncAfter"],
		},
		forced: true,
		getIndex(event, player) {
			if (!event.getl || !event.getg) {
				return [];
			}
			const evt = event.getl(player);
			if (!evt || !evt.hs || !evt.hs.length) {
				return [];
			}
			return game.filterPlayer(current => event.getg(current)?.some(card => evt.hs.includes(card))).sortBySeat();
		},
		logTarget(_1, _2, _3, target) {
			return target;
		},
		async content(event, trigger, player) {
			const target = event.indexedData;
			if (!target.storage.jiaoying2) {
				target.storage.jiaoying2 = [];
			}
			const cs = trigger.getl(player).hs;
			const cards = trigger.getg(target).filter(card => cs.includes(card));
			for (const card of cards) {
				target.storage.jiaoying2.add(get.color(card, player));
			}
			target.addTempSkill("jiaoying2");
			target.markSkill("jiaoying2");
			player.addTempSkill("jiaoying3");
			if (!player.storage.jiaoying3) {
				player.storage.jiaoying3 = [];
			}
			player.storage.jiaoying3.add(target);
		},
		ai: {
			directHit_ai: true,
			skillTagFilter(player, tag, arg) {
				const target = arg.target;
				if (target.getStorage("jiaoying2").includes("red") && get.tag(arg.card, "respondShan") && !target.hasSkillTag("respondShan", true, null, true)) {
					return true;
				}
				return false;
			},
		},
	},
	jiaoying2: {
		onremove: true,
		charlotte: true,
		mod: {
			cardEnabled2(card, player) {
				if (player.getStorage("jiaoying2").includes(get.color(card))) {
					return false;
				}
			},
		},
		intro: {
			content: "本回合内不能使用或打出$牌",
		},
	},
	jiaoying3: {
		onremove: true,
		trigger: { global: "useCard1" },
		silent: true,
		firstDo: true,
		charlotte: true,
		sourceSkill: "jiaoying",
		filter(event, player) {
			return player.storage.jiaoying3.includes(event.player);
		},
		async content(event, trigger, player) {
			player.storage.jiaoying3 = player.storage.jiaoying3.filter(target => target !== trigger.player);
			if (!player.storage.jiaoying3.length) {
				player.removeSkill("jiaoying3");
			}
		},
		group: "jiaoying3_draw",
	},
	jiaoying3_draw: {
		trigger: { global: "phaseEnd" },
		direct: true,
		charlotte: true,
		sourceSkill: "jiaoying",
		filter(event, player) {
			return player.getStorage("jiaoying3").length > 0 && game.hasPlayer(current => current.countCards("h") < 5);
		},
		async content(event, trigger, player) {
			for (let canContinue = lib.skill.jiaoying3_draw.filter(null, player); canContinue; canContinue = lib.skill.jiaoying3_draw.filter(null, player)) {
				player.storage.jiaoying3.shift();
				const result = await player
					.chooseTarget({
						prompt: "醮影：令一名角色将手牌摸至五张",
						filterTarget: (card, player, target) => target.countCards("h") < 5,
						ai: target => {
							const att = get.attitude(player, target);
							if (att > 2) {
								return 5 - target.countCards("h");
							}
							return att / 3;
						},
					})
					.forResult();
				if (!result.bool) {
					break;
				}
				player.logSkill("jiaoying", result.targets);
				for (const target of result.targets) {
					await target.drawTo(5);
				}
			}
		},
	},
};

export const translate = {
	fanyufeng: "樊玉凤",
	bazhan: "把盏",
	bazhan_info: "转换技，出牌阶段限一次，阳：你可以将至多两张手牌交给一名其他角色。阴：你可以获得一名其他角色的至多两张手牌。若以此法移动的牌包含【酒】或♥牌，则你可令得到牌的角色执行一项：①回复1点体力。②复原武将牌。",
	jiaoying: "醮影",
	jiaoying2: "醮影",
	jiaoying3: "醮影",
	jiaoying3_draw: "醮影",
	jiaoying_info: "锁定技，其他角色得到你的手牌后，该角色本回合不能使用或打出与此牌颜色相同的牌。然后此回合结束时，若其本回合没有再使用牌，你令一名角色将手牌摸至五张。",
	"#bazhan1": "此酒，当配将军。",
	"#bazhan2": "这杯酒，敬于将军。",
	"#jiaoying1": "独酌清醮，霓裳自舞。",
	"#jiaoying2": "醮影倩丽，何人爱怜。",
	"#fanyufeng:die": "醮妇再遇良人难……",
};

export const dynamicTranslate = {
	bazhan(player) {
		const bool = player.storage.bazhan;
		let yang = "你可以将至多两张手牌交给一名其他角色",
			yin = "你可以获得一名其他角色的至多两张手牌";
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "转换技，出牌阶段限一次。",
			end = "。若以此法移动的牌包含【酒】或♥牌，则你可令得到此牌的角色执行一项：①回复1点体力。②复原武将牌。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
};

export const characterTitle = {
	fanyufeng: "红鸾寡宿",
};

export const characterIntro = {
	fanyufeng: "樊夫人，东汉末年人物，昔桂阳太守赵范寡嫂。赵云随刘备平定江南四郡后，刘备以赵云为桂阳太守。赵范居心叵测，要将自己的嫂嫂樊氏嫁给赵云，但遭到赵云的拒绝。后来，赵范逃走，樊氏也下落不明。2001年，应日本日中青少年文化中心成立50周年之邀，北京京剧院赴日进行40场巡回演出，这次访日的剧目都不同程度地进行了加工改编，以符合日本观众的需求。《取桂阳》是根据老本重新排演的，叶金援饰赵云，王怡饰樊玉凤。剧中的樊玉凤成为文武双全的巾帼英雄，被赵云收降，后来在《龙凤呈祥》中也参与堵截东吴的追兵。",
};

export const rank = "am";

export const rarity = "rare";
