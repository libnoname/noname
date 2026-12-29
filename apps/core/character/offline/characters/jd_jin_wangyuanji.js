import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jd_jin_wangyuanji: {
		sex: "female",
		group: "jin",
		hp: 3,
		skills: ["jdshiren", "jdyanxi"],
		hasHiddenSkill: true,
		dieAudios: ["jin_wangyuanji"],
	},
};

export const skill = {
	//九鼎--王元姬
	jdshiren: {
		audio: "shiren",
		trigger: { player: "showCharacterAfter" },
		filter(event, player) {
			if (!event.toShow?.some(i => get.character(i).skills?.includes("jdshiren"))) {
				return false;
			}
			const target = _status.currentPhase;
			return target && target !== player && target.isAlive() && target.countCards("h") > 0;
		},
		logTarget: () => _status.currentPhase,
		hiddenSkill: true,
		async content(event, trigger, player) {
			const next = game.createEvent("jdyanxi", false);
			next.player = player;
			next.target = _status.currentPhase;
			next.setContent(lib.skill["jdyanxi"].content);
		},
	},
	jdyanxi: {
		audio: "yanxi",
		inherit: "yanxi",
		async content(event, trigger, player) {
			const target = event.target;
			const {
				cards: [card],
			} = await player.choosePlayerCard(target, "h", true).forResult();
			if (card) {
				const videoId = lib.status.videoId++;
				game.addVideo("showCards", player, [`${get.translation(player)}对${get.translation(target)}发动了【宴戏】`, get.cardsInfo([card])]);
				game.broadcastAll(
					(card, id, player, target) => {
						let dialog;
						if (player === game.me) {
							dialog = ui.create.dialog(`${get.translation(target)}手牌展示中...`);
						} else {
							dialog = ui.create.dialog(`${get.translation(player)}对${get.translation(target)}发动了【宴戏】`, [card]);
						}
						dialog.forcebutton = true;
						dialog.videoId = id;
					},
					card,
					videoId,
					player,
					target
				);
				await game.delay(2);
				game.broadcastAll("closeDialog", videoId);
				let cards = [card].concat(get.cards(2)).randomSort();
				game.log(player, "展示了", cards);
				const videoIdx = lib.status.videoId++;
				const str = `${get.translation(player)}对${get.translation(target)}发动了【宴戏】`;
				game.broadcastAll(
					(str, id, cards) => {
						const dialog = ui.create.dialog(str, cards);
						dialog.videoId = id;
					},
					str,
					videoIdx,
					cards
				);
				game.addVideo("showCards", player, [str, get.cardsInfo(cards)]);
				const func = (id, target) => {
					const dialog = get.idDialog(id);
					if (dialog) {
						dialog.content.firstChild.innerHTML = `猜猜哪张是${get.translation(target)}的手牌？`;
					}
				};
				if (player === game.me) {
					func(videoIdx, target);
				} else if (player.isOnline()) {
					player.send(func, videoIdx, target);
				}
				const next = player.chooseButton(true);
				next.set("dialog", videoIdx);
				next.set("ai", button => {
					const evt = get.event();
					if (evt.answer) {
						return button.link === evt.answer ? 1 : 0;
					}
					return get.value(button.link, evt.player);
				});
				if (player.hasSkillTag("viewHandcard", null, target, true)) {
					next.set("answer", card);
				}
				const result = await next.forResult();
				game.broadcastAll("closeDialog", videoIdx);
				if (result.bool) {
					const card2 = result.links[0];
					cards.remove(card2);
					if (card2 === card) {
						player.popup("洗具");
						player.$gain2(cards);
						await player.gain(cards, "log");
						await player.gain(card, target, "bySelf", "give");
					} else {
						player.popup("杯具");
						await player.gain(card2, "gain2");
						const result = await player
							.chooseToMove("宴戏：将剩余的牌以任意顺序置于牌堆顶", true)
							.set("list", [["牌堆顶", cards]])
							.set("reverse", _status.currentPhase?.next && get.attitude(player, _status.currentPhase.next) > 0)
							.set("processAI", list => {
								const cards = list[0][1].slice(0);
								cards.sort((a, b) => (_status.event.reverse ? 1 : -1) * (get.value(b) - get.value(a)));
								return [cards];
							})
							.forResult();
						if (!result.bool) {
							return;
						}
						cards = result.moved[0];
						cards.reverse();
						if (cards.includes(card)) {
							target.$throw(1, 1000);
							await target.lose([card], ui.special);
						}
						await game.cardsGotoPile(cards, "insert");
						game.log(player, "将", cards, "置于了牌堆顶");
					}
				}
			}
		},
	},
};

export const translate = {
	jd_jin_wangyuanji: "九鼎王元姬",
	jd_jin_wangyuanji_prefix: "九鼎",
	jdshiren: "识人",
	jdshiren_info: `隐匿技，当你于其他角色的回合内登场时，若其有手牌，则你可对其发动${get.poptip("jdyanxi")}。`,
	jdyanxi: "宴戏",
	jdyanxi_info: "出牌阶段限一次，你可以选择一名有手牌的其他角色，其将此牌给场上其他角色展示，然后你将此牌与牌堆顶的两张牌混合后展示，然后你选择其中一张。若你以此法选择的是该角色展示的手牌，则你获得这三张牌；否则你获得选择的牌，然后将剩余的牌以任意顺序置于牌堆顶。",
};

export const characterTitle = {
	jd_jin_wangyuanji: "越女采薇",
};

export const rank = "b";

export const rarity = "epic";
