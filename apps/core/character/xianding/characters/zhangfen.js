import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhangfen: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["dcwanglu", "dcxianzhu", "dcchaixie"],
	},
};

export const skill = {
	//张奋和大风车
	dcwanglu: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		async content(event, trigger, player) {
			if (!player.hasEquipableSlot(5) || player.getEquip("dagongche")) {
				const evt = trigger.getParent("phase", true, true);
				if (evt?.phaseList) {
					evt.phaseList.splice(evt.num + 1, 0, `phaseUse|${event.name}`);
				}
			} else {
				const card = game.createCard("dagongche", "spade", 9);
				player.$gain2(card);
				game.delayx();
				player.equip(card);
			}
		},
		broadcast(player) {
			const card = player.getEquip("dagongche");
			if (card) {
				game.broadcast(
					(card, storage) => {
						card.storage = storage;
					},
					card,
					card.storage
				);
			}
		},
	},
	dcxianzhu: {
		audio: 2,
		trigger: { source: "damageSource" },
		filter(event, player) {
			if (!event.card || event.card.name !== "sha") {
				return false;
			}
			const card = player.getEquip("dagongche");
			if (!card) {
				return false;
			}
			let num = 0;
			for (let i = 1; i <= 3; i++) {
				const key = `大攻车选项${get.cnNumber(i, true)}`;
				if (card.storage[key]) {
					num += card.storage[key];
				}
			}
			return num < 5;
		},
		async cost(event, trigger, player) {
			const choiceList = ["令【杀】无距离限制且无视防具", "令【杀】的可选目标数+1", "令后续的弃牌数量+1"];
			const list = [];
			const card = player.getEquip("dagongche");
			for (let i = 1; i <= 3; i++) {
				const key = `大攻车选项${get.cnNumber(i, true)}`;
				const num = card.storage[key];
				if (i === 1) {
					if (!num) {
						list.push("选项一");
					} else {
						choiceList[0] = `<span style="opacity:0.5; ">${choiceList[0]}（已强化）</span>`;
					}
				} else {
					list.push(`选项${get.cnNumber(i, true)}`);
					if (num) {
						choiceList[i - 1] += `（已强化${num}次）`;
					}
				}
			}
			const result = await player
				.chooseControl({
					controls: [...list, "cancel2"],
					prompt: "是否发动【陷筑】强化【大攻车】？",
					choiceList,
					ai: () => {
						const player = _status.event.player;
						const controls = _status.event.controls.slice(0);
						const getval = choice => {
							const card = player.getEquip("dagongche");
							if (choice === "选项一") {
								card.storage.大攻车选项一 = 1;
								const goon = game.hasPlayer(current => {
									let eff1 = 0;
									let eff2 = 0;
									const cardx = { name: "sha", isCard: true };
									if (player.canUse(cardx, current)) {
										eff1 = get.effect(current, cardx, player, player);
									}
									cardx.storage = { dagongche: true };
									if (player.canUse(cardx, current)) {
										eff2 = get.effect(current, cardx, player, player);
									}
									return eff2 > eff1;
								});
								delete card.storage.大攻车选项一;
								if (goon) {
									return 5;
								}
								return 0;
							} else if (choice === "选项二") {
								let num = 1;
								if (card.storage.大攻车选项二) {
									num += card.storage.大攻车选项二;
								}
								const cardx = { name: "sha", isCard: true };
								if (game.countPlayer(current => player.canUse(cardx, current) && get.effect(current, cardx, player, player) > 0) > num) {
									return 2;
								}
							} else if (choice === "选项三") {
								return 1;
							}
							return 0;
						};
						let eff = 0;
						let current = "cancel2";
						for (const control of controls) {
							const effx = getval(control);
							if (effx > eff) {
								eff = effx;
								current = control;
							}
						}
						return current;
					},
				})
				.forResult();
			event.result = {
				bool: result.control !== "cancel2",
				cost_data: result.control,
			};
		},
		async content(event, trigger, player) {
			const equip = player.getEquip("dagongche");
			const key = `大攻车${event.cost_data}`;
			if (!equip.storage[key]) {
				equip.storage[key] = 0;
			}
			equip.storage[key]++;
			lib.skill.dcwanglu.broadcast(player);
		},
		ai: {
			combo: "dcwanglu",
		},
	},
	dcchaixie: {
		audio: 2,
		trigger: {
			player: ["loseAfter"],
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		forced: true,
		filter(event, player) {
			const evt = event.getl(player);
			if (!evt || !evt.es || !evt.es.length) {
				return false;
			}
			for (const card of evt.es) {
				if (card.name === "dagongche") {
					for (let i = 1; i <= 3; i++) {
						if (card.storage[`大攻车选项${get.cnNumber(i, true)}`]) {
							return true;
						}
					}
				}
			}
			return false;
		},
		async content(event, trigger, player) {
			let num = 0;
			const evt = trigger.getl(player);
			for (const card of evt.es) {
				if (card.name === "dagongche") {
					for (let i = 1; i <= 3; i++) {
						const key = `大攻车选项${get.cnNumber(i, true)}`;
						if (card.storage[key]) {
							num += card.storage[key];
						}
					}
				}
			}
			player.draw(num);
		},
		ai: {
			combo: "dcwanglu",
		},
	},
	dagongche_skill: {
		trigger: { player: "phaseUseBegin" },
		direct: true,
		filter(event, player) {
			const cardx = {
				name: "sha",
				isCard: true,
				storage: { dagongche: true },
			};
			return player.hasUseTarget(cardx);
		},
		equipSkill: true,
		async content(event, trigger, player) {
			const card = {
				name: "sha",
				isCard: true,
				storage: { dagongche: true },
			};
			lib.skill.dcwanglu.broadcast(player);
			player.chooseUseTarget(card, "大攻车：是否视为使用【杀】？", false).logSkill = "dagongche_skill";
		},
		mod: {
			targetInRange(card, player, target) {
				if (card.storage && card.storage.dagongche) {
					const cardx = player.getEquip("dagongche");
					if (cardx && cardx.storage.大攻车选项一) {
						return true;
					}
				}
			},
			selectTarget(card, player, range) {
				if (card.storage && card.storage.dagongche && range[1] !== -1) {
					const cardx = player.getEquip("dagongche");
					if (cardx && cardx.storage.大攻车选项二) {
						range[1] += cardx.storage.大攻车选项二;
					}
				}
			},
			canBeDiscarded(card, player, target) {
				if (card.name === "dagongche" && get.position(card) === "e" && player !== target) {
					for (let i = 1; i <= 3; i++) {
						if (card.storage[`大攻车选项${get.cnNumber(i, true)}`]) {
							return;
						}
					}
					return false;
				}
			},
		},
		ai: {
			unequip: true,
			skillTagFilter(player, tag, arg) {
				if (!arg || !arg.card || !arg.card.storage || !arg.card.storage.dagongche) {
					return false;
				}
				const card = player.getEquip("dagongche");
				if (!card || !card.storage.大攻车选项一) {
					return false;
				}
			},
		},
		group: "dagongche_skill_discard",
		subSkill: {
			discard: {
				trigger: { source: "damageSource" },
				equipSkill: true,
				forced: true,
				filter(event, player) {
					if (!event.card || !event.card.storage || !event.card.storage.dagongche) {
						return false;
					}
					if (event.getParent().type !== "card") {
						return false;
					}
					return event.player.hasCard(card => {
						return lib.filter.canBeDiscarded(card, event.player, player);
					}, "he");
				},
				logTarget: "player",
				async content(event, trigger, player) {
					let num = 1;
					const cardx = player.getEquip("dagongche");
					if (cardx && cardx.storage.大攻车选项三) {
						num += cardx.storage.大攻车选项三;
					}
					player.discardPlayerCard(trigger.player, true, num, "he");
				},
			},
		},
	},
};

export const translate = {
	zhangfen: "张奋",
	dcwanglu: "望橹",
	dcwanglu_info: "锁定技，准备阶段开始时，若你的装备区内：有【大攻车】，则你获得一个额外的出牌阶段；没有【大攻车】，则你将一张【大攻车】置入装备区。",
	dcxianzhu: "陷筑",
	dcxianzhu_info: "当你造成渠道为【杀】伤害后，你可以为你装备区内的【大攻车】选择一项强化（每张【大攻车】最多被强化五次）：⒈通过【大攻车】使用【杀】无视距离和防具；⒉通过此【大攻车】使用的【杀】可以额外选择1个目标（可叠加）；⒊通过此【大攻车】使用的【杀】造成伤害后的弃置牌数+1（可叠加）。",
	dcchaixie: "拆械",
	dcchaixie_info: "锁定技，当你的【大攻车】被销毁后，你摸X张牌（X为此【大攻车】被强化过的次数）。",
	dagongche_skill: "大攻车",
	"#dcwanglu1": "大攻车前，坚城弗当。",
	"#dcwanglu2": "大攻既作，天下可望！",
	"#dcxianzhu1": "敌垒已陷，当长驱直入！",
	"#dcxianzhu2": "舍命陷登，击蛟蟒于狂澜！",
	"#dcchaixie1": "利器经久，拆合自用。",
	"#dcchaixie2": "损一得十，如鲸落宇。",
	"#zhangfen:die": "身陨外，愿魂归江东……",
};

export const characterTitle = {
	zhangfen: "御驰大攻",
};

export const characterIntro = {
	zhangfen: "张奋，徐州彭城（今江苏徐州）人。三国时期孙吴将领，辅吴将军张昭的侄子。善于制作攻城器械。在步骘举荐下，担任将军，累迁平州都督，册封乐乡亭侯，病逝于任上。",
};

export const rank = "b";

export const rarity = "rare";
