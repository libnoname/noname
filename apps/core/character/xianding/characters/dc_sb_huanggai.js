import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_sb_huanggai: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["dcsblieji", "dcsbquzhou"],
	},
};

export const skill = {
	//谋黄盖
	//时代的♿otto♿
	dcsblieji: {
		audio: 2,
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			return get.type2(event.card) === "trick" && player.hasCard(card => get.is.damageCard(card), "h");
		},
		frequent: true,
		async content(event, trigger, player) {
			const skill = "dcsblieji_effect";
			player.addTempSkill(skill);
			const cards = player.getCards("h", card => get.is.damageCard(card));
			for (const card of cards) {
				let tag = card.gaintag?.find(tag => tag.startsWith(skill));
				if (tag) {
					player.removeGaintag(tag, [card]);
				}
				tag = tag ? skill + parseFloat(parseInt(tag.slice(skill.length)) + 1) : "dcsblieji_effect1";
				game.addTempTag(tag, `烈计+${tag.slice(skill.length)}`);
				player.addGaintag([card], tag);
			}
		},
		subSkill: {
			effect: {
				audio: "dcsblieji",
				charlotte: true,
				onremove(player, skill) {
					let tags = player.getCards("h", card => card.gaintag?.some(tag => tag.startsWith(skill)));
					if (tags.length) {
						tags = tags
							.slice()
							.map(card => card.gaintag.find(tag => tag.startsWith(skill)))
							.unique();
						tags.forEach(tag => player.removeGaintag(tag));
					}
				},
				trigger: { player: "useCard" },
				filter(event, player) {
					if (!event.card) {
						return false;
					}
					return player.hasHistory(
						"lose",
						evtx =>
							evtx.getParent() === event &&
							Object.keys(evtx.gaintag_map).some(i => {
								return evtx.gaintag_map[i].some(tag => tag.startsWith("dcsblieji_effect"));
							})
					);
				},
				forced: true,
				logTarget: "player",
				async content(event, trigger, player) {
					const skill = event.name;
					const evt = trigger;
					const evtx = player.getHistory(
						"lose",
						evtx =>
							evtx.getParent() === evt &&
							Object.keys(evtx.gaintag_map).some(i => {
								return evtx.gaintag_map[i].some(tag => tag.startsWith(skill));
							})
					)[0];
					trigger.baseDamage += Object.keys(evtx.gaintag_map).reduce((sum, i) => {
						const tag = evtx.gaintag_map[i].find(tag => tag.startsWith(skill));
						if (tag) {
							sum += parseInt(tag.slice(skill.length));
						}
						return sum;
					}, 0);
				},
			},
		},
	},
	dcsbquzhou: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		manualConfirm: true,
		async content(event, trigger, player) {
			const cards = [];
			while (true) {
				const card = get.cards()[0];
				await game.cardsGotoOrdering(card);
				const judgestr = `${get.translation(player)}亮出的第${get.cnNumber(cards.length + 1, true)}张【趋舟】牌`;
				const videoId = lib.status.videoId++;
				game.addVideo("judge1", player, [get.cardInfo(card), judgestr, event.videoId]);
				game.broadcastAll(
					(player, card, str, id, cardid) => {
						let event;
						if (game.online) {
							event = {};
						} else {
							event = _status.event;
						}
						if (game.chess) {
							event.node = card.copy("thrown", "center", ui.arena).addTempClass("start");
						} else {
							event.node = player.$throwordered(card.copy(), true);
						}
						if (lib.cardOL) {
							lib.cardOL[cardid] = event.node;
						}
						event.node.cardid = cardid;
						event.node.classList.add("thrownhighlight");
						ui.arena.classList.add("thrownhighlight");
						event.dialog = ui.create.dialog(str);
						event.dialog.classList.add("center");
						event.dialog.videoId = id;
					},
					player,
					card,
					judgestr,
					videoId,
					get.id()
				);
				game.log(player, "亮出了牌堆顶的", card);
				await game.delay(2);
				game.broadcastAll(id => {
					const dialog = get.idDialog(id);
					if (dialog) {
						dialog.close();
					}
					ui.arena.classList.remove("thrownhighlight");
				}, videoId);
				game.addVideo("judge2", null, videoId);
				if (card.name === "sha") {
					if (cards.length) {
						game.broadcastAll(() => ui.clear());
						await game.cardsDiscard(cards);
					}
					if (player.hasUseTarget(card)) {
						await player.chooseUseTarget(card, true, false);
					}
					break;
				} else {
					cards.add(card);
					let result;
					if (cards.length < game.countPlayer()) {
						result = await player.chooseBool("是否继续亮出牌堆顶的牌？").forResult();
					} else {
						result = { bool: false };
					}
					if (!result.bool) {
						game.broadcastAll(() => ui.clear());
						await player.gain(cards, "gain2");
						break;
					}
				}
			}
		},
		ai: {
			order: 1,
			result: { player: 1 },
		},
	},
};

export const translate = {
	dc_sb_huanggai: "新杀谋黄盖",
	dc_sb_huanggai_prefix: "新杀谋",
	dcsblieji: "烈计",
	dcsblieji_info: "当你使用锦囊牌后，你可以令手牌中所有伤害牌造成的伤害+1直到回合结束。",
	dcsbquzhou: "趋舟",
	dcsbquzhou_info: "出牌阶段限一次，你可以亮出牌堆顶的一张牌，然后若此牌：为【杀】，你使用此牌；不为【杀】，你选择一项：①获得所有亮出的牌；②若亮出的牌数小于存活角色数，重复此流程。",
	"#dcsblieji1": "计烈如火，敌将休想逃脱！",
	"#dcsblieji2": "计如风，势如火，烧尽万千逆贼！",
	"#dcsbquzhou1": "♿冲！冲！♿",
	"#dcsbquzhou2": "♿靠近！靠近！♿",
	"#dc_sb_huanggai:die": "被那曹贼看穿了。",
};

export const characterTitle = {
	dc_sb_huanggai: "毁身纾难",
};

export const rank = "am";

export const rarity = "junk";
