import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_yuuki: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["yuuki_yicha"],
		names: "冰室|忧希",
	},
};

export const skill = {
	//冰室忧希
	yuuki_yicha: {
		trigger: { player: "phaseUseBegin" },
		frequent: true,
		createDialog(id) {
			let dialog = ui.create.dialog("hidden");
			(dialog.textPrompt = dialog.add("异插")).style.textAlign = "center";
			dialog.cards = [];
			dialog.rawButtons = [];
			dialog.videoId = id;
			let cards = [];
			for (let i = 0; i < 3; i++) {
				let card = ui.create.card(null, null, true);
				card.pos = i;
				card.pos_x = i;
				card.pos_y = 0;
				cards.push(card);
				dialog.rawButtons.push(card);
			}
			dialog.add(cards);
			cards = [];
			for (let i = 0; i < 3; i++) {
				let card = ui.create.card(null, null, true);
				card.pos = i + 3;
				card.pos_x = i;
				card.pos_y = 1;
				cards.push(card);
				dialog.rawButtons.push(card);
			}
			dialog.add(cards);
			for (const i of dialog.buttons) {
				i.pos_x = i.link.pos_x;
				i.pos_y = i.link.pos_y;
				i.link = i.link.pos;
			}
			dialog.open();
		},
		addCard(card, id, pos) {
			let dialog = get.idDialog(id);
			if (!dialog) {
				return;
			}
			for (let i = 0; i < dialog.buttons.length; i++) {
				let button = dialog.buttons[i];
				if (button.link == pos) {
					let card2 = ui.create.button(card, "card");
					card2.pos = button.link;
					card2.pos_x = button.pos_x;
					card2.pos_y = button.pos_y;
					card2.classList.add("noclick");
					button.parentNode.insertBefore(card2, button);
					dialog.cards.push(card2);
					button.remove();
					dialog.buttons.splice(i, 1);
					break;
				}
			}
		},
		changePrompt(str, id) {
			let dialog = get.idDialog(id);
			if (!dialog) {
				return;
			}
			dialog.textPrompt.innerHTML = str;
		},
		async content(event, trigger, player) {
			const next = game.createEvent("cardsGotoOrdering");
			next.cards = [];
			next.setContent("cardsGotoOrdering");
			event.videoId = lib.status.videoId++;
			event.forceDie = true;
			const cards = [];
			const positions = [0, 1, 2, 3, 4, 5];
			const videoId = event.videoId;
			game.broadcastAll(id => {
				lib.skill.yuuki_yicha.createDialog(id);
			}, videoId);
			const makeCallback = () => {
				return () => {
					event.getParent().orderingCards.remove(event.judgeResult.card);
					event.getParent(2).orderingCards.add(event.judgeResult.card);
				};
			};
			player.judge().set("callback", makeCallback());

			let judgeResult = await player.judge().set("callback", makeCallback()).forResult();
			let firstPos = null;
			if (get.position(judgeResult.card, true) == "o") {
				const pos = positions.randomRemove();
				firstPos = pos;
				game.broadcastAll(
					(card, id, player, pos) => {
						lib.skill.yuuki_yicha.addCard(card, id, pos);
						lib.skill.yuuki_yicha.changePrompt(get.translation(player) + "放置了" + get.translation(card), id);
					},
					judgeResult.card,
					videoId,
					player,
					pos
				);
				cards.push(judgeResult.card);
				game.delay(2);
			}

			judgeResult = await player.judge().set("callback", makeCallback()).forResult();
			if (get.position(judgeResult.card, true) == "o") {
				let list = positions.slice();
				if (get.isLuckyStar(player) && firstPos !== null) {
					const index = get.color(cards[0], false) == get.color(judgeResult.card, false) ? 0 : 1;
					list = list.filter(i => Math.abs((i % 2) - (firstPos % 2)) == index);
				}
				const pos = list.randomRemove();
				game.broadcastAll(
					(card, id, player, pos) => {
						lib.skill.yuuki_yicha.addCard(card, id, pos);
						lib.skill.yuuki_yicha.changePrompt(get.translation(player) + "放置了" + get.translation(card), id);
					},
					judgeResult.card,
					videoId,
					player,
					pos
				);
				cards.push(judgeResult.card);
				game.delay(2);
			}

			if (!cards.length) {
				game.broadcastAll("closeDialog", videoId);
				event.finish();
				return;
			}

			for (let count = 4; count > 0; count--) {
				const judgeResult = await player.judge().set("callback", makeCallback()).forResult();
				const card = judgeResult.card;
				const str = "请选择一个位置放置" + get.translation(card);
				if (player == game.me || player.isUnderControl()) {
					lib.skill.yuuki_yicha.changePrompt(str, videoId);
				} else if (player.isOnline()) {
					player.send(
						(str, id) => {
							lib.skill.yuuki_yicha.changePrompt(str, id);
						},
						str,
						videoId
					);
				}
				const posResult = await player
					.chooseButton()
					.set("dialog", videoId)
					.set("filterButton", button => {
						const posx = button.pos_x;
						const posy = button.pos_y;
						const adjacents = [];
						const dialogCards = ui.dialog.cards;
						for (const i of dialogCards) {
							if (i.pos_x == posx && Math.abs(i.pos_y - posy) == 1) adjacents.push(i.link);
							if (i.pos_y == posy && Math.abs(i.pos_x - posx) == 1) adjacents.push(i.link);
						}
						if (!adjacents.length) return false;
						const color = get.color(adjacents[0], false);
						if (adjacents.length > 1) {
							for (let i = 1; i < adjacents.length; i++) {
								if (get.color(adjacents[i]) != color) return false;
							}
						}
						return get.color(_status.event.card, false) != color;
					})
					.set("card", card)
					.forResult();
				if (posResult.bool) {
					cards.push(card);
					positions.remove(posResult.links[0]);
					game.broadcastAll(
						(card, id, pos, player) => {
							lib.skill.yuuki_yicha.addCard(card, id, pos);
							lib.skill.yuuki_yicha.changePrompt(get.translation(player) + "放置了" + get.translation(card), id);
						},
						card,
						videoId,
						posResult.links[0],
						player
					);
					game.delay(2);
				}
			}

			game.broadcastAll("closeDialog", videoId);
			const targetResult = await player
				.chooseTarget("令一名角色获得" + get.translation(cards), true)
				.set("ai", target => {
					return get.attitude(_status.event.player, target);
				})
				.forResult();
			if (targetResult.bool && targetResult.targets && targetResult.targets.length) {
				const target = targetResult.targets[0];
				player.line(target, "green");
				target.gain({ cards, animate: "gain2" });
			}
		},
	},
};

export const translate = {
	key_yuuki: "冰室忧希",
	yuuki_yicha: "异插",
	yuuki_yicha_info: "出牌阶段开始时，你可依次进行两次判定并将判定牌依次置入两行三列方阵的两个随机位置中。然后你依次进行四次判定，每次可将当前判定牌置入空方格，且须与相邻方格的牌颜色均不同。若如此做，你令一名角色获得方阵内的所有牌。",
};

export const rank = "ap";

export const rarity = "legend";
