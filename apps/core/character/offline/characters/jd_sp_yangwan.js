import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jd_sp_yangwan: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["jdmingxuan", "spxianchou"],
		dieAudios: ["sp_yangwan"],
	},
};

export const skill = {
	//九鼎-杨婉
	jdmingxuan: {
		audio: "spmingxuan",
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			const num = Math.min(
				player
					.getCards("h")
					.slice()
					.map(i => get.suit(i, player))
					.unique().length,
				game.countPlayer(current => current !== player && !player.getStorage("jdmingxuan").includes(current))
			);
			return num > 0;
		},
		forced: true,
		async content(event, trigger, player) {
			const num = Math.min(
				player
					.getCards("h")
					.slice()
					.map(i => get.suit(i, player))
					.unique().length,
				game.countPlayer(current => current !== player && !player.getStorage("jdmingxuan").includes(current))
			);
			const result = await player
				.chooseCard("h", true, [1, num], `瞑昡：请选择至多${get.cnNumber(num)}张花色各不相同的手牌`, (card, player) => {
					if (!ui.selected.cards.length) {
						return true;
					}
					return !ui.selected.cards.some(i => get.suit(i, player) === get.suit(card));
				})
				.set("complexCard", true)
				.set("ai", card => 6 - get.value(card))
				.forResult();
			if (result?.bool && result.cards?.length > 0) {
				const cards = result.cards.slice().randomSort();
				const targets = game.filterPlayer(current => current !== player && !player.getStorage("jdmingxuan").includes(current)).sortBySeat(player);
				const dialog = ui.create.dialog("瞑昡", cards, true);
				_status.dieClose.push(dialog);
				dialog.videoId = lib.status.videoId++;
				event.dialogID = dialog.videoId;
				game.addVideo("cardDialog", null, ["瞑昡", get.cardsInfo(cards), dialog.videoId]);
				game.broadcast(
					(cards, id) => {
						const dialog = ui.create.dialog("瞑昡", cards, true);
						_status.dieClose.push(dialog);
						dialog.videoId = id;
					},
					cards,
					dialog.videoId
				);
				while (cards.length && targets.length) {
					await game.delayx();
					const target = targets.shift();
					const resultx = await target
						.chooseButton(true, button => get.value(button.link, _status.event.player))
						.set("dialog", event.dialogID)
						.set("closeDialog", false)
						.set("dialogdisplay", true)
						.set("cardFilter", cards.slice())
						.set("filterButton", button => _status.event.cardFilter.includes(button.link))
						.forResult();
					if (resultx?.bool && resultx.links?.length) {
						const card = resultx.links[0];
						if (card) {
							cards.remove(card);
							const capt = `${get.translation(target)}选择了${get.translation(card)}`;
							game.broadcastAll(
								(card, id, name, capt) => {
									const dialog = get.idDialog(id);
									if (dialog) {
										dialog.content.firstChild.innerHTML = capt;
										for (const button of dialog.buttons) {
											if (button.link === card) {
												game.createButtonCardsetion(name, button);
												break;
											}
										}
										game.addVideo("dialogCapt", null, [dialog.videoId, dialog.content.firstChild.innerHTML]);
									}
								},
								card,
								event.dialogID,
								target.getName(true),
								capt
							);
							await target.gain(card, player, "give");
						}
						const resulty = await target
							.chooseToUse(
								function (card, player, event) {
									if (get.name(card) !== "sha") {
										return false;
									}
									return lib.filter.filterCard.apply(this, arguments);
								},
								`对${get.translation(player)}使用一张杀，否则交给其一张牌且其摸一张牌`
							)
							.set("targetRequired", true)
							.set("complexSelect", true)
							.set("complexTarget", true)
							.set("filterTarget", function (card, player, target) {
								if (target !== _status.event.sourcex && !ui.selected.targets.includes(_status.event.sourcex)) {
									return false;
								}
								return lib.filter.filterTarget.apply(this, arguments);
							})
							.set("sourcex", player)
							.set("addCount", false)
							.forResult();
						if (resulty?.bool) {
							player.markAuto("jdmingxuan", [target]);
						} else {
							await target.chooseToGive("he", true, player, `交给${get.translation(player)}一张牌`);
							await player.draw();
						}
					}
				}
				for (const dialog of ui.dialogs) {
					if (dialog.videoId === event.dialogID) {
						const dialogx = dialog;
						dialogx.close();
						_status.dieClose.remove(dialogx);
						break;
					}
				}
				game.broadcast(id => {
					const dialog = get.idDialog(id);
					if (dialog) {
						dialog.close();
						_status.dieClose.remove(dialog);
					}
				}, event.dialogID);
				game.addVideo("cardDialog", null, event.dialogID);
			}
		},
		intro: { content: "已被$使用过杀" },
	},
};

export const translate = {
	jd_sp_yangwan: "九鼎杨婉",
	jd_sp_yangwan_prefix: "九鼎",
	jdmingxuan: "瞑昡",
	jdmingxuan_info: "锁定技，出牌阶段开始时，你须选择至多X张花色各不相同的手牌（X为未选择过选项一的角色）展示之。然后从你的下家开始，未选择过选项一的角色依次选择获得其中的一张牌，然后选择一项：⒈对你使用一张【杀】。⒉交给你一张牌，然后你摸一张牌。",
};

export const characterTitle = {
	jd_sp_yangwan: "融沫之鲡",
};

export const rank = "bp";

export const rarity = "rare";
