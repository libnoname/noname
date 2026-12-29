import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jin_wangyuanji: {
		sex: "female",
		group: "jin",
		hp: 3,
		skills: ["shiren", "yanxi"],
		hasHiddenSkill: true,
	},
};

export const skill = {
	shiren: {
		audio: 2,
		trigger: { player: "showCharacterAfter" },
		hiddenSkill: true,
		logTarget() {
			return _status.currentPhase;
		},
		filter(event, player) {
			if (!event.toShow?.some(i => get.character(i).skills?.includes("shiren"))) {
				return false;
			}
			var target = _status.currentPhase;
			return target && target != player && target.isAlive() && target.countCards("h") > 0;
		},
		async content(event, trigger, player) {
			const next = game.createEvent("yanxi", false);
			next.player = player;
			next.target = _status.currentPhase;
			next.setContent(lib.skill.yanxi.content);
			await next;
		},
	},
	yanxi: {
		audio: 2,
		usable: 1,
		enable: "phaseUse",
		filter(event, player) {
			return game.hasPlayer(current => current !== player && current.hasCards());
		},
		filterTarget(card, player, target) {
			return target !== player && target.hasCards();
		},
		async content(event, trigger, player) {
			const target = event.target;
			const card = target.getCards("h").randomGet();
			let pileCards = get.cards(2);
			let cards = pileCards.concat(card);
			while (pileCards.length > 0) {
				ui.cardPile.insertBefore(pileCards.pop().fix(), ui.cardPile.firstChild);
			}
			if (get.mode() == "guozhan") {
				const num = ui.cardPile.childElementCount;
				let num1 = get.rand(1, num - 1);
				let num2 = get.rand(1, num - 1);
				if (num1 == num2) {
					if (num1 == 0) {
						num2++;
					} else {
						num1--;
					}
				}
				cards = [card, ui.cardPile.childNodes[num1], ui.cardPile.childNodes[num2]];
			}
			game.updateRoundNumber();
			cards.randomSort();
			game.log(player, "展示了", cards);
			const videoId = lib.status.videoId++;
			const str = `${get.translation(player)}对${get.translation(target)}发动了【宴戏】`;
			game.broadcastAll(
				(str, id, cards) => {
					const dialog = ui.create.dialog(str, cards);
					dialog.videoId = id;
				},
				str,
				videoId,
				cards
			);
			game.addVideo("showCards", player, [str, get.cardsInfo(cards)]);
			await game.delay(2);
			const updateDialog = (id, target) => {
				const dialog = get.idDialog(id);
				if (dialog) {
					dialog.content.firstChild.innerHTML = "猜猜哪张是" + get.translation(target) + "的手牌？";
				}
			};
			if (player == game.me) {
				updateDialog(videoId, target);
			} else if (player.isOnline()) {
				player.send(updateDialog, videoId, target);
			}
			const next = player.chooseButton({
				forced: true,
				ai(button) {
					const evt = get.event();
					if (evt.answer) {
						return button.link == evt.answer ? 1 : 0;
					}
					return get.value(button.link, evt.player);
				},
			});
			next.set("dialog", videoId);
			if (card.isKnownBy(player) || player.hasSkillTag("viewHandcard", null, target, true)) {
				next.set("answer", card);
			}
			const result = await next.forResult();
			game.broadcastAll("closeDialog", videoId);
			player.addTempSkill("yanxi2");
			const card2 = result.links[0];
			if (card2 !== card) {
				player.popup("杯具");
				await player.gain({
					cards: [card2],
					animate: "gain2",
					gaintag: ["yanxi"],
				});
				return;
			}
			player.popup("洗具");
			cards.remove(card2);
			player.$gain2(cards);
			await player.gain({
				cards,
				log: true,
				gaintag: ["yanxi"],
			});
			await player.gain({
				cards: [card],
				source: target,
				bySelf: true,
				animate: "give",
				gaintag: ["yanxi"],
			});
		},
		ai: {
			order: 6,
			result: {
				player: 1,
				target: -0.6,
			},
		},
	},
	yanxi2: {
		mod: {
			ignoredHandcard(card, player) {
				if (card.hasGaintag("yanxi")) {
					return true;
				}
			},
			cardDiscardable(card, player, name) {
				if (name == "phaseDiscard" && card.hasGaintag("yanxi")) {
					return false;
				}
			},
		},
		onremove(player) {
			player.removeGaintag("yanxi");
		},
	},
};

export const translate = {
	jin_wangyuanji: "晋王元姬",
	jin_wangyuanji_prefix: "晋",
	shiren: "识人",
	shiren_info: `隐匿技，你于其他角色的回合内登场时，若其有手牌，则你可对其发动${get.poptip("yanxi")}。`,
	yanxi: "宴戏",
	yanxi2: "宴戏",
	yanxi_info: `出牌阶段限一次，你可选择一名有手牌的其他角色。你将该角色的一张随机手牌与牌堆顶的两张牌混合后展示，并选择其中一张。若你以此法选择的是该角色的手牌，则你获得这三张牌。否则你获得选择的牌。你通过${get.poptip("yanxi")}得到的牌，不计入当前回合的手牌上限。`,
	yanxi_info_guozhan: `出牌阶段限一次，你可选择一名有手牌的其他角色。你将该角色的一张随机手牌与牌堆中的两张随机牌混合后展示，并选择其中一张。若你以此法选择的是该角色的手牌，则你获得这三张牌。否则你获得选择的牌。你通过${get.poptip("yanxi")}得到的牌，不计入当前回合的手牌上限。`,
	"#shiren1": "宠过必乱，不可大任。",
	"#shiren2": "开卷有益，识人有法。",
	"#yanxi1": "宴会嬉趣，其乐融融。",
	"#yanxi2": "宴中趣玩，得遇知己。",
	"#jin_wangyuanji:die": "祖父已逝，哀凄悲戚……",
};

export const characterTitle = {
	jin_wangyuanji: "文明皇后",
};

export const rank = "b";

export const rarity = "epic";
