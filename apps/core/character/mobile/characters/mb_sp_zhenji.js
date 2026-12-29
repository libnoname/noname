import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_sp_zhenji: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["mbbojian", "mbjiwei"],
	},
};

export const skill = {
	//SP甄宓
	mbbojian: {
		audio: 2,
		trigger: { player: "phaseUseEnd" },
		forced: true,
		getCards(event, player) {
			const history = player.getHistory("useCard", evt => evt.getParent("phaseUse") === event);
			return history.reduce((list, evt) => list.addArray(evt.cards.filterInD("d")), []);
		},
		filter(event, player) {
			return get.info("mbbojian").getCards(event, player).length > 0;
		},
		async content(event, trigger, player) {
			const cards = get.info("mbbojian").getCards(trigger, player);
			if (!cards.length) {
				return;
			}
			const result = await player
				.chooseButtonTarget({
					createDialog: ["博鉴：请选择一张牌交给一名角色", cards],
					forced: true,
					filterTarget: true,
					ai1(button) {
						return get.value(button.link);
					},
					ai2(target) {
						const card = ui.selected.buttons[0].link;
						return get.value(card, target) * get.attitude(get.player(), target);
					},
				})
				.forResult();
			if (result.bool) {
				const target = result.targets[0];
				player.line(target, "green");
				await target.gain({
					cards: result.links,
					animate: "gain2",
				});
			}
		},
	},
	mbjiwei: {
		audio: 4,
		trigger: { global: "phaseEnd" },
		forced: true,
		getNum() {
			let num = 0;
			if (game.hasPlayer2(current => current.hasHistory("lose"))) {
				num++;
			}
			if (game.hasPlayer2(current => current.hasHistory("damage"))) {
				num += 2;
			}
			return num;
		},
		filter(event, player) {
			return event.player !== player && get.info("mbjiwei").getNum() > 0;
		},
		async content(event, trigger, player) {
			await player.draw(get.info("mbjiwei").getNum());
			if (player.countCards("h") < game.countPlayer()) {
				return;
			}
			const descriptions = {
				ban: "本轮〖济危〗失效",
				loseHp: "失去1点体力",
				black: "分配任意张黑色手牌",
				red: "分配任意张红色手牌",
			};
			const used = player.getStorage("mbjiwei_round");
			const canGive = game.hasPlayer(current => current !== player);
			const choices = Object.keys(descriptions).filter(key => {
				if (used.includes(key)) {
					return false;
				}
				return key === "ban" || key === "loseHp" || (canGive && player.hasCard(card => get.color(card) === key, "h"));
			});
			if (!choices.length) {
				return;
			}
			let choice = choices[0];
			if (choices.length > 1) {
				const { index } = await player
					.chooseControl({
						prompt: "济危：请选择一项",
						choiceList: choices.map(key => descriptions[key]),
						ai() {
							const { player, choices } = get.event();
							const hasFriend = game.hasPlayer(current => current !== player && get.attitude(player, current) > 0);
							const scores = choices.map(key => {
								if (key === "ban") {
									return 0;
								}
								if (key === "loseHp") {
									return player.hp > 2 || get.effect(player, { name: "losehp" }, player, player) > 0 ? 1 : -1;
								}
								if (!hasFriend) {
									return -2;
								}
								const cards = player.getCards("h", card => get.color(card) === key);
								return 7 - Math.min(...cards.map(card => get.value(card, player)));
							});
							return scores.indexOf(Math.max(...scores));
						},
					})
					.set("choices", choices)
					.forResult();
				choice = choices[index];
			}
			player.addTempSkill("mbjiwei_round", "roundStart");
			player.markAuto("mbjiwei_round", [choice]);
			if (choice === "ban") {
				player.tempBanSkill("mbjiwei", "roundStart");
				return;
			}
			if (choice === "loseHp") {
				await player.loseHp();
				return;
			}
			if (_status.connectMode) {
				game.broadcastAll(() => {
					_status.noclearcountdown = true;
				});
			}
			const given = new Map();
			while (player.hasCard(card => get.color(card) === choice && !card.hasGaintag("mbjiwei_given"), "h")) {
				const result = await player
					.chooseCardTarget({
						prompt: `济危：请选择要分配的${get.translation(choice)}手牌和目标${given.size ? "（取消结束分配）" : ""}`,
						forced: !given.size,
						position: "h",
						selectCard: [1, Infinity],
						allowChooseAll: true,
						filterCard(card) {
							return get.color(card) === get.event().color && !card.hasGaintag("mbjiwei_given");
						},
						filterTarget: lib.filter.notMe,
						ai1(card) {
							return get.event().forced && !ui.selected.cards.length ? 8 - get.value(card) : 0;
						},
						ai2(target) {
							return get.value(ui.selected.cards[0], target) * get.attitude(get.player(), target);
						},
					})
					.set("color", choice)
					.forResult();
				if (!result.bool) {
					break;
				}
				const { cards, targets } = result;
				const target = targets[0];
				if (!given.has(target)) {
					given.set(target, []);
				}
				given.get(target).push(...cards);
				player.addGaintag(cards, "mbjiwei_given");
			}
			if (_status.connectMode) {
				game.broadcastAll(() => {
					delete _status.noclearcountdown;
					game.stopCountChoose();
				});
			}
			if (given.size) {
				player.removeGaintag("mbjiwei_given");
				await game
					.loseAsync({
						gain_list: Array.from(given),
						player,
						cards: Array.from(given.values()).flat(),
						giver: player,
						animate: "giveAuto",
					})
					.setContent("gaincardMultiple");
			}
		},
		subSkill: {
			round: {
				charlotte: true,
				onremove: true,
			},
		},
	},
};

export const translate = {
	mb_sp_zhenji: "手杀SP甄宓",
	mb_sp_zhenji_prefix: "手杀SP",
	mbbojian: "博鉴",
	mbbojian_info: "锁定技，出牌阶段结束时，你选择此阶段你使用过的且在弃牌堆中的一张牌，然后你将此牌交给一名角色。",
	mbjiwei: "济危",
	mbjiwei_info: "锁定技，一名其他角色的回合结束时，若本回合有角色失去过牌，你摸一张牌；有角色受到过伤害，你摸两张牌。然后若你的手牌数大于等于场上存活角色数，你选择本轮未选择过的一项：1.本轮此技能失效；2.失去1点体力；3.分配任意张黑色手牌；4.分配任意张红色手牌。",
	mbjiwei_given: "已分配",
	"#mbbojian1": "闻古者贤女，未有不学前事成败而以为己诫。",
	"#mbbojian2": "视字辄识，方知何为礼义。",
	"#mbjiwei1": "乱世之宝，非金银田产，而在仁心。",
	"#mbjiwei2": "匹夫怀璧为罪，更况吾豪门大族。",
	"#mbjiwei3": "左右乡邻，当共力时艰。",
	"#mbjiwei4": "民不逢时，吾又何忍视其饥苦。",
	"#mb_sp_zhenji:die": "悔入帝王家，万愿皆成空……",
};

export const characterTitle = {
	mb_sp_zhenji: "明珠锦玉",
};

export const rank = "b";

export const rarity = "rare";
