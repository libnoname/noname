import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_fazheng: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["sbxuanhuo", "sbenyuan"],
	},
};

export const skill = {
	//法正
	sbxuanhuo: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		group: "sbxuanhuo_rob",
		filterTarget(card, player, target) {
			return !target.hasMark("sbxuanhuo_mark") && player !== target;
		},
		filterCard: true,
		position: "he",
		discard: false,
		lose: false,
		delay: false,
		onremove(player) {
			delete player.storage.sbxuanhuo;
			player.unmarkSkill("sbxuanhuo");
		},
		check(card) {
			return 6.5 - get.value(card);
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const cards = event.cards;
			await player.give(cards, target);
			if (player.storage[event.name] && player.storage[event.name][target.playerid]) {
				delete player.storage[event.name][target.playerid];
			}
			target.addMark(`${event.name}_mark`);
			const history = target.getAllHistory("lose");
			if (history.length) {
				history[history.length - 1][`${event.name}_mark`] = true;
			}
		},
		getNum(current, skill, mark) {
			let num = 0;
			const history = current.getAllHistory("lose");
			if (history.length) {
				for (const evt of history.slice().reverse()) {
					if (evt[mark]) {
						break;
					}
					if (typeof skill === "string") {
						if (evt.getParent(2).name === skill || evt.getParent(3).name === skill) {
							num += evt.cards2.length;
						}
					} else {
						const evtx = evt.getParent();
						const player = skill;
						if (evtx.name === "gain") {
							const cards = evtx.cards;
							if (evtx.player === player && cards.length > 0) {
								num += cards.length;
							}
						} else if (evtx.name === "loseAsync") {
							if (evtx.type !== "gain" || evtx.giver) {
								return false;
							}
							const cards = evtx.getl(current).cards2;
							const cardsx = evtx.getg(player);
							if (cardsx.length > 0) {
								num += cardsx.length;
							}
						}
					}
				}
			}
			return num;
		},
		ai: {
			order: 9,
			result: {
				target(player, target) {
					return -Math.sqrt(Math.max(target.hp, 1));
				},
			},
		},
		marktext: "惑",
		intro: {
			content(storage, player) {
				if (!storage || get.is.empty(storage)) {
					return "未得到过牌";
				}
				const map = _status.connectMode ? lib.playerOL : game.playerMap;
				let str = "已得到";
				for (const i in storage) {
					str += `${get.translation(map[i])}的${get.cnNumber(storage[i])}张牌、`;
				}
				return str.slice(0, -1);
			},
		},
		subSkill: {
			mark: {
				marktext: "眩",
				intro: {
					name: "眩惑",
					name2: "眩",
					markcount: () => 0,
					content: "已获得“眩”标记",
				},
			},
			rob: {
				audio: "sbxuanhuo",
				trigger: {
					global: ["gainAfter", "loseAsyncAfter"],
				},
				filter(event, player, name, target) {
					return target?.isIn();
				},
				getIndex(event, player) {
					const evt = event.getParent("phaseDraw");
					if (evt?.name === "phaseDraw") {
						return false;
					}
					return game
						.filterPlayer(current => {
							if (!event.getg(current).length || !current.hasMark("sbxuanhuo_mark")) {
								return false;
							}
							if (evt?.player === current) {
								return false;
							}
							if (lib.skill.sbxuanhuo.getNum(current, "sbxuanhuo_rob", "sbxuanhuo_mark") >= 5) {
								return false;
							}
							return current.hasCard(card => lib.filter.canBeGained(card, current, player), "he");
						})
						.sortBySeat();
				},
				logTarget(event, player, triggername, target) {
					return target;
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					const target = event.targets[0];
					const hs = target.getCards("h", card => lib.filter.canBeGained(card, target, player));
					if (hs.length) {
						await player.gain({ cards: [hs.randomGet()], source: target, animate: "giveAuto" });
						if (!player.storage.sbxuanhuo) {
							player.storage.sbxuanhuo = {};
						}
						player.storage.sbxuanhuo[target.playerid] = lib.skill.sbxuanhuo.getNum(target, "sbxuanhuo_rob", "sbxuanhuo_mark");
						player.markSkill("sbxuanhuo");
					}
				},
			},
		},
	},
	sbenyuan: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player, name, target) {
			return target?.isIn();
		},
		getIndex(event, player) {
			return game.filterPlayer(target => target.hasMark("sbxuanhuo_mark")).sortBySeat();
		},
		logTarget(event, player, triggername, target) {
			return target;
		},
		logAudio: index => (typeof index === "number" ? `sbenyuan${index}.mp3` : 2),
		direct: true,
		locked: true,
		async content(event, trigger, player) {
			const target = event.targets[0];
			target.clearMark("sbxuanhuo_mark");
			for (const current of game.players) {
				const storage = current.storage.sbxuanhuo;
				if (storage && storage[target.playerid]) {
					delete storage[target.playerid];
				}
				if (storage && get.is.empty(storage)) {
					delete current.storage.sbxuanhuo;
					current.unmarkSkill("sbxuanhuo");
				}
			}
			const num = lib.skill.sbxuanhuo.getNum(target, player, "sbxuanhuo_mark");
			player.logSkill("sbenyuan", target, null, null, [num >= 3 ? 1 : 2]);
			if (num >= 3) {
				const num = Math.min(player.countCards("he"), 3);
				if (num) {
					await player.chooseToGive({ target, prompt: `恩怨：交给${get.translation(target)}${get.cnNumber(num)}张牌`, forced: true, selectCard: num, position: "he" });
				}
			} else {
				await target.loseHp();
				await player.recover();
			}
		},
		ai: {
			combo: "sbxuanhuo",
		},
	},
};

export const translate = {
	sb_fazheng_prefix: "谋",
	sb_fazheng: "谋法正",
	sbxuanhuo: "眩惑",
	sbxuanhuo_info: "①出牌阶段限一次。你可以将一张牌交给一名没有“眩”标记的其他角色，然后令其获得“眩”标记。②当有“眩”的其他角色于摸牌阶段外得到牌后，若你以此法于其本次获得“眩”的期间内得到其的牌数小于5，你随机获得其一张手牌。",
	sbenyuan: "恩怨",
	sbenyuan_info: "锁定技，准备阶段，若场上存在有“眩”的角色，你移去该角色的“眩”，且你于其本次获得“眩”的期间内得到其的牌数：不小于3，你交给其三张牌；小于3，其失去1点体力，你回复1点体力。",
	"#sbxuanhuo1": "虚名虽然无用，可沽万人之心。",
	"#sbxuanhuo2": "效金台碣馆之事，布礼贤仁德之名。",
	"#sbenyuan1": "恩如泰山，当还以东海。",
	"#sbenyuan2": "汝既负我，哼哼，休怪军法无情！",
	"#sb_fazheng:die": "蜀翼双折，吾主王业，就靠孔明了……",
};

export const characterTitle = {
	sb_fazheng: "经学思谋",
};

export const rank = "c";

export const rarity = "rare";
