import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_sunquan: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["sbzhiheng", "sbtongye", "sbjiuyuan"],
		isZhugong: true,
	},
};

export const skill = {
	//孙权
	sbzhiheng: {
		audio: 2,
		audioname: ["shen_caopi"],
		locked: false,
		mod: {
			aiOrder(player, card, num) {
				if (num <= 0 || get.itemtype(card) !== "card" || get.type(card) !== "equip") {
					return num;
				}
				const eq = player.getEquip(get.subtype(card));
				if (eq && get.equipValue(card) - get.equipValue(eq) < Math.max(1.2, 6 - player.hp)) {
					return 0;
				}
			},
		},
		enable: "phaseUse",
		usable: 1,
		position: "he",
		filterCard: lib.filter.cardDiscardable,
		discard: false,
		lose: false,
		delay: false,
		selectCard: [1, Infinity],
		allowChooseAll: true,
		check(card) {
			const player = _status.event.player;
			if (
				get.position(card) === "h" &&
				!player.countCards("h", "du") &&
				(player.hp > 2 ||
					!player.countCards("h", i => {
						return get.value(i) >= 8;
					}))
			) {
				return 1;
			}
			if (get.position(card) === "e") {
				const subs = get.subtypes(card);
				if (subs.includes("equip2") || subs.includes("equip3")) {
					return player.getHp() - get.value(card);
				}
			}
			return 6 - get.value(card);
		},
		//抄的裴秀
		prompt(event, player) {
			if (!game.online) {
				event.custom ??= {};
				event.custom.add ??= {};
				if (!event.custom.add.card?._sbzhiheng) {
					const addCard = event.custom.add.card;
					const fn = function () {
						const evt = get.event();
						if (evt && evt.skill == "sbzhiheng") {
							const cards = ui.selected.cards;
							let num = cards.length;
							const nums = ["h", "e", "j"].map(pos => player.countCards(pos, card => !cards.includes(card)));
							const count = {};
							for (const i of nums) {
								count[i] = (count[i] || 0) + 1;
							}
							if (Math.max(...Object.values(count)) > 1) {
								num += Math.max(...Object.values(count));
							}
							const text = num > 0 && cards.length > 0 ? `<div style="width:100%;text-align:center">将获得${num}张牌</div>` : "弃置任意张牌并摸对应数量的牌";
							const dialog = evt.skillDialog;
							if (dialog && get.objtype(dialog) == "div") {
								const captions = dialog.querySelectorAll(".caption");
								if (captions.length > 1) {
									captions[captions.length - 1].innerHTML = text;
								}
							}
						}
						if (typeof addCard == "function") {
							addCard.call(this);
						}
					};
					fn._sbzhiheng = true;
					event.custom.add.card = fn;
				}
			}
			return "弃置任意张牌并摸等量+X张牌（X为你因此弃置牌后牌数相等的区域数且不可为1）";
		},
		async content(event, trigger, player) {
			const discard = player.modedDiscard({ cards: event.cards });
			await discard;
			const { cards } = discard;
			let num = cards.length;
			const nums = ["h", "e", "j"].map(p => player.countCards(p));
			const count = {};
			for (const i of nums) {
				count[i] = (count[i] || 0) + 1;
			}
			if (Math.max(...Object.values(count)) > 1) {
				num += Math.max(...Object.values(count));
			}
			await player.draw({ num });
		},
		ai: {
			order(item, player) {
				player ??= get.player();
				if (player.hasCard(i => get.value(i) > Math.max(6, 9 - player.hp), "he")) {
					return 1;
				}
				return 10;
			},
			result: {
				player: 1,
			},
			nokeep: true,
			skillTagFilter(player, tag, arg) {
				if (tag === "nokeep") {
					return (!arg || (arg && arg.card && get.name(arg.card) === "tao")) && player.isPhaseUsing() && !player.getStat().skill.sbzhiheng && player.hasCard(card => get.name(card) !== "tao", "h");
				}
			},
			threaten: 1.56,
		},
	},
	sbtongye: {
		audio: 2,
		trigger: { player: "phaseEnd" },
		forced: true,
		filter(event, player) {
			return ["h", "e", "j"].every(pos => {
				return game.hasPlayer(current => {
					return current !== player && current.countCards(pos) === player.countCards(pos);
				});
			});
		},
		async content(event, trigger, player) {
			const card = get.cardPile(card => !player.getStorage(`${event.name}_used`).includes(card.name));
			if (card) {
				await player.gain({ cards: [card], animate: "gain2" });
				player.addSkill(`${event.name}_used`);
				player.markAuto(`${event.name}_used`, [card.name]);
			} else {
				player.chat("无牌可得");
			}
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
		},
	},
	sbjiuyuan: {
		audio: 2,
		trigger: { global: "useCard" },
		forced: true,
		zhuSkill: true,
		group: "sbjiuyuan_recover",
		filter(event, player) {
			return event.card.name === "tao" && player !== event.player && event.player.group === "wu" && event.player.isIn() && player.hasZhuSkill("sbjiuyuan", event.player);
		},
		async content(event, trigger, player) {
			await player.draw();
		},
		subSkill: {
			recover: {
				audio: "sbjiuyuan",
				trigger: { target: "taoBegin" },
				zhuSkill: true,
				forced: true,
				filter(event, player) {
					if (event.player === player) {
						return false;
					}
					if (!player.hasZhuSkill("sbjiuyuan", event.player)) {
						return false;
					}
					if (event.player.group !== "wu") {
						return false;
					}
					return true;
				},
				async content(event, trigger, player) {
					trigger.baseDamage++;
				},
			},
		},
	},
};

export const translate = {
	sb_sunquan_prefix: "谋",
	sb_sunquan: "谋孙权",
	sbzhiheng: "制衡",
	sbzhiheng_info: "出牌阶段限一次，你可弃置任意张牌并摸等量+X张牌（X为你因此弃置牌后牌数相等的区域数且不可为1）。",
	sbtongye: "统业",
	sbtongye_info: "锁定技，回合结束时，若你每个区域均有与你此区域牌数相同的其他角色，你从牌堆或弃牌堆中随机获得一张未以此法获得过的牌名的牌。",
	sbjiuyuan: "救援",
	sbjiuyuan_info: "主公技，锁定技。①其他吴势力角色使用【桃】时，你摸一张牌。②其他吴势力角色对你使用的【桃】的回复量+1。",
	"#sbzhiheng1": "待孤熟虑一番，再行定夺吧。",
	"#sbzhiheng2": "江东兴亡，尽在孤的此番考量之中。",
	"#sbtongye1": "有众卿相佐，何忧曹贼万众！",
	"#sbtongye2": "广纳贤才，不辱父兄基业！",
	"#sbjiuyuan1": "有爱卿这等良将，孤有何所惧。",
	"#sbjiuyuan2": "幸有爱卿相助啊。",
	"#sb_sunquan:die": "仲谋竟然辜负了……父兄所托……",
};

export const characterTitle = {
	sb_sunquan: "江东大帝",
};

export const rank = "b";

export const rarity = "rare";
