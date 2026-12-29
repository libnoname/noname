import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ps2063_zhaoyun: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["psqijin", "psqichu", "pslongxin"],
	},
};

export const skill = {
	//官盗S赵云·二版
	psqijin: {
		trigger: { player: "phaseDrawBegin1" },
		filter(event, player) {
			return !event.numFixed;
		},
		async content(event, trigger, player) {
			trigger.changeToZero();
			const cards = get.cards(7);
			const orderingEvent = game.cardsGotoOrdering(cards);
			const videoId = lib.status.videoId++;
			game.broadcastAll(
				(player, id, cards) => {
					const title = player === game.me && !_status.auto ? "七进：获得一种颜色的所有牌" : "七进";
					const dialog = ui.create.dialog(title, cards);
					dialog.videoId = id;
				},
				player,
				videoId,
				cards
			);
			const startTime = get.utc();
			game.addVideo("showCards", player, ["七进", get.cardsInfo(cards)]);
			game.addVideo("delay", null, 2);
			await orderingEvent;

			const list = [];
			for (const card of cards) {
				list.add(get.color(card, false));
			}
			list.sort();
			let choice = list[0];
			if (list.length > 0) {
				const cards1 = cards.filter(card => get.color(card) === list[0]);
				const cards2 = cards.filter(card => get.color(card) === list[1]);
				choice = get.value(cards1) * cards1.length > get.value(cards2) * cards2.length ? list[0] : list[1];
			}
			const result = await player
				.chooseControl(list)
				.set("ai", () => _status.event.choice)
				.set("choice", choice)
				.forResult();
			const remainingTime = 1000 - (get.utc() - startTime);
			if (remainingTime > 0) {
				await game.delay(0, remainingTime);
			}
			game.broadcastAll("closeDialog", videoId);
			await player.gain(
				cards.filter(card => get.color(card, false) === result.control),
				"gain2"
			);
		},
		ai: {
			threaten: 1.5,
		},
	},
	psqichu: {
		enable: ["chooseToUse", "chooseToRespond"],
		hiddenCard(player, name) {
			if (player !== _status.currentPhase && !player.hasSkill("psqichu_used") && get.type(name) === "basic" && lib.inpile.includes(name)) {
				return true;
			}
		},
		filter(event, player) {
			if (event.responded || player === _status.currentPhase || player.hasSkill("psqichu_used")) {
				return false;
			}
			for (const name of lib.inpile) {
				if (get.type(name) === "basic" && event.filterCard({ name }, player, event)) {
					return true;
				}
			}
			return false;
		},
		delay: false,
		async content(event, trigger, player) {
			player.addTempSkill("psqichu_used");
			const parentEvent = event.getParent(2);
			const cards = get.cards(2, true);
			const hasAozhan = player.hasSkill("aozhan");
			const buttonResult = await player
				.chooseButton([`七出：选择要${parentEvent.name === "chooseToUse" ? "使用" : "打出"}的牌`, cards])
				.set("filterButton", button => _status.event.cards.includes(button.link))
				.set(
					"cards",
					cards.filter(card => {
						if (get.type(card) !== "basic") {
							return false;
						}
						if (hasAozhan && card.name === "tao") {
							return (
								parentEvent.filterCard(
									{
										name: "sha",
										isCard: true,
										cards: [card],
									},
									parentEvent.player,
									parentEvent
								) ||
								parentEvent.filterCard(
									{
										name: "shan",
										isCard: true,
										cards: [card],
									},
									parentEvent.player,
									parentEvent
								)
							);
						}
						return parentEvent.filterCard(card, parentEvent.player, parentEvent);
					})
				)
				.set("ai", button => {
					const chooseEvent = _status.event.getParent(3);
					if (!chooseEvent?.ai) {
						return 1;
					}
					const currentEvent = _status.event;
					_status.event = chooseEvent;
					const result = (chooseEvent.ai || event.ai1)(button.link, _status.event.player, chooseEvent);
					_status.event = currentEvent;
					return result;
				})
				.forResult();
			if (!buttonResult.bool || !buttonResult.links?.length) {
				parentEvent.goto(0);
				return;
			}
			const selectedCard = buttonResult.links[0];
			let name = selectedCard.name;
			const aozhan = player.hasSkill("aozhan") && name === "tao";
			if (aozhan) {
				name = parentEvent.filterCard(
					{
						name: "sha",
						isCard: true,
						cards: [event.card],
					},
					parentEvent.player,
					parentEvent
				)
					? "sha"
					: "shan";
			}
			if (parentEvent.name !== "chooseToUse") {
				delete parentEvent.result.used;
				delete parentEvent.result.skill;
				parentEvent.result.card = get.autoViewAs(selectedCard);
				if (aozhan) {
					parentEvent.result.card.name = name;
				}
				parentEvent.result.cards = [selectedCard];
				parentEvent.redo();
				return;
			}
			game.broadcastAll(
				(card, name) => {
					lib.skill.psqichu_backup.viewAs = {
						name,
						cards: [card],
						isCard: true,
					};
					lib.skill.psqichu_backup.prompt = `选择${get.translation(card)}的目标`;
				},
				selectedCard,
				name
			);
			parentEvent.set("_backupevent", "psqichu_backup");
			parentEvent.backup("psqichu_backup");
			parentEvent.goto(0);
		},
		ai: {
			effect: {
				target(card, player, target, effect) {
					if (target.hasSkill("psqichu_used")) {
						return;
					}
					if (get.tag(card, "respondShan")) {
						return 0.7;
					}
					if (get.tag(card, "respondSha")) {
						return 0.7;
					}
				},
			},
			order: 11,
			respondShan: true,
			respondSha: true,
			result: {
				player(player) {
					if (_status.event.dying) {
						return get.attitude(player, _status.event.dying);
					}
					return 1;
				},
			},
		},
		subSkill: {
			backup: {
				async precontent(event) {
					const name = event.result.card.name;
					event.result.cards = event.result.card.cards;
					event.result.card = get.autoViewAs(event.result.cards[0]);
					event.result.card.name = name;
					event.result._apply_args = { addSkillCount: false };
				},
				filterCard: () => false,
				selectCard: -1,
				log: false,
			},
			used: { charlotte: true },
		},
	},
	pslongxin: {
		trigger: { player: "phaseJudgeBegin" },
		filter(event, player) {
			return player.hasCards("j") && player.hasCards("h");
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseToDiscard({
					prompt: get.prompt2("pslongxin"),
					filterCard: { type: "equip" },
					position: "he",
					chooseonly: true,
					ai: card => (_status.event.goon ? 15 - get.value(card) : 0),
				})
				.set(
					"goon",
					player.hasCard(card => {
						const cardj = card.viewAs ? { name: card.viewAs } : card;
						return get.effect(player, cardj, player, player) < 0;
					}, "j")
				)
				.forResult();
		},
		async content(event, trigger, player) {
			await player.discard({
				cards: event.cards,
				discarder: player,
			});
			await player.discardPlayerCard({
				target: player,
				position: "j",
				forced: true,
			});
		},
	},
};

export const translate = {
	ps2063_zhaoyun: "★赵云",
	ps2063_zhaoyun_prefix: "★",
	psqijin: "七进",
	psqijin_info: "摸牌阶段，你可以改为亮出牌堆顶的七张牌，并获得其中一种颜色的所有牌。",
	psqichu: "七出",
	psqichu_info: "每回合限一次。当你于回合外需要使用或打出一张基本牌时，你可以观看牌堆顶的两张牌。若其中有此牌，你可以使用或打出之。",
	pslongxin: "龙心",
	pslongxin_info: "判定阶段开始时，你可以弃置一张装备牌，然后弃置你判定区里的一张牌。",
};

export const characterTitle = {
	ps2063_zhaoyun: "寒光凛然",
};

export const rank = "a";

export const rarity = "legend";
