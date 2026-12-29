import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_sb_xuyou: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["olsbqianfu", "olsbyushi", "olsbfenchao"],
	},
};

export const skill = {
	//谋许攸
	olsbqianfu: {
		audio: 2,
		zhuanhuanji: true,
		marktext: "☯",
		mark: true,
		intro: {
			content(storage, player) {
				if (!storage) {
					return `转换技，出牌阶段，你可以将一张黑色牌当【过河拆桥】使用。结算后，你可将因此弃置的牌置于牌堆顶。`;
				}
				return `转换技，出牌阶段，你可以将一张红色牌当【火攻】使用。结算后，你可将因此弃置的牌置于牌堆顶。`;
			},
		},
		group: "olsbqianfu_put",
		enable: "phaseUse",
		filter(event, player) {
			const bool = player.storage.olsbqianfu;
			return player.countCards("hes", card => get.color(card, player) == (!bool ? "black" : "red")) && event.filterCard(get.autoViewAs({ name: !bool ? "guohe" : "huogong" }, "unsure"), player, event) && (player.hasSkill("olsbqianfu_remove") ? !player.getStorage("olsbqianfu_used").includes(!bool ? "guohe" : "huogong") : true);
		},
		filterCard(card, player) {
			return get.color(card, player) === (!player.storage[get.event().skill] ? "black" : "red");
		},
		position: "hes",
		check(card) {
			return 7 - get.value(card);
		},
		viewAs(cards, player) {
			const filter = get.event()._backup.filterCard;
			const viewAs = { name: !player.storage[get.event().skill] ? "guohe" : "huogong" };
			if (!filter(get.autoViewAs(viewAs, "unsure"))) {
				return null;
			}
			return viewAs;
		},
		prompt(event) {
			const name = !event.player.storage[event.skill] ? "guohe" : "huogong";
			const color = !event.player.storage[event.skill] ? "black" : "red";
			return `将一张${get.translation(color)}牌当作${get.translation(name)}使用`;
		},
		async precontent(event, trigger, player) {
			player.changeZhuanhuanji(event.name.slice(4));
			if (player.hasSkill(event.name.slice(4) + "_remove")) {
				player.addTempSkill(event.name.slice(4) + "_used", "phaseChange");
				player.markAuto(event.name.slice(4) + "_used", event.result.card.name);
			}
		},
		ai: {
			order: 6,
			result: {
				player: 1,
			},
		},
		subSkill: {
			put: {
				audio: "olsbqianfu",
				trigger: { player: "useCardAfter" },
				filter(event, player) {
					return event.skill == "olsbqianfu" && get.info("olsbqianfu_put").getCards(event).length;
				},
				getCards(event) {
					const cards = game.players.reduce((list, target) => {
						const history = target.getHistory("lose", evt => {
							return evt.type == "discard" && evt.getlx !== false && evt.getParent(4) === event;
						});
						if (!history.length) {
							return list;
						}
						return list.addArray(history.reduce((listx, evt) => [...listx, ...evt.cards], []));
					}, []);
					return cards.filterInD("d");
				},
				prompt2(event, player) {
					return `将${get.translation(get.info("olsbqianfu_put").getCards(event))}置于牌堆顶`;
				},
				async content(event, trigger, player) {
					const cards = get.info("olsbqianfu_put").getCards(trigger);
					game.log(player, "将", cards, "置于牌堆顶");
					await game.cardsGotoPile(cards, "insert");
				},
			},
			used: {
				charlotte: true,
				onremove: true,
				intro: {
					content: "已转化：$",
				},
			},
			remove: {
				charlotte: true,
				forced: true,
				popup: false,
				trigger: {
					player: "loseAfter",
					global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
				},
				filter(event, player) {
					if (player.countCards("h")) {
						return false;
					}
					var evt = event.getl(player);
					return evt && evt.hs && evt.hs.length;
				},
				async content(event, trigger, player) {
					player.removeSkill(event.name);
					await player.removeSkills("olsbqianfu");
				},
			},
		},
	},
	olsbyushi: {
		audio: 2,
		trigger: {
			source: "damageSource",
			player: "damageEnd",
		},
		getSkills(target) {
			return target.getSkills(null, false, false).filter(skill => get.is.zhuanhuanji(skill, target));
		},
		async cost(event, trigger, player) {
			const next = player.chooseTarget(get.prompt2(event.skill)).set("ai", target => {
				const bool = !!get.info("olsbyushi").getSkills(target).length;
				const att = get.attitude(get.player(), target);
				if (!bool) {
					return att;
				}
				return false;
			});
			next.set(
				"targetprompt2",
				next.targetprompt2.concat([
					target => {
						if (!target?.isIn() || !target.classList.contains("selectable")) {
							return;
						}
						return get.info("olsbyushi").getSkills(target).length ? "有转换技" : "无转换技";
					},
				])
			);
			event.result = await next.forResult();
		},
		async content(event, trigger, player) {
			const [target] = event.targets;
			const skills = get.info("olsbyushi").getSkills(target);
			if (!skills.length) {
				target.addSkill("olsbqianfu_remove");
				await target.addSkills("olsbqianfu");
			} else {
				const result = await player.chooseButton([`驭势：选择变更${get.translation(target)}一个技能的状态`, [skills, "skill"]], true).forResult();
				if (result?.links?.length) {
					const skill = result.links[0];
					game.log(target, "的", "#g【" + get.translation(skill) + "】", "发生了状态变更");
					target.popup(skill, "wood");
					target.changeZhuanhuanji(skill);
				}
			}
		},
		group: ["olsbyushi_draw"],
		subSkill: {
			draw: {
				audio: "olsbyushi",
				forced: true,
				locked: false,
				trigger: { global: "changeZhuanhuanji" },
				filter(event, player) {
					const index = game.getRoundHistory("everything", evt => evt.name == "changeZhuanhuanji").indexOf(event);
					return index >= 0 && index < player.maxHp;
				},
				async content(event, trigger, player) {
					await player.draw();
				},
			},
		},
	},
	olsbfenchao: {
		audio: 2,
		limited: true,
		skillAnimation: true,
		animationColor: "metal",
		trigger: { player: "phaseJieshuBegin" },
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill))
				.set("ai", target => get.attitude(get.player(), target))
				.forResult();
		},
		async content(event, trigger, player) {
			const [target] = event.targets;
			player.awakenSkill(event.name);
			let cards = Array.from(ui.discardPile.childNodes).filter(card => get.is.damageCard(card));
			if (cards.length > game.players.length) {
				cards = cards.randomGets(game.players.length);
			}
			target.addSkill(event.name + "_fire");
			if (cards.length) {
				const next = target.gain(cards, "gain2");
				next.gaintag.add(event.name + "_fire");
				await next;
			}
		},
		subSkill: {
			fire: {
				charlotte: true,
				forced: true,
				trigger: {
					global: "damageBegin1",
				},
				filter(event, player) {
					return (
						event.card &&
						player.hasHistory("lose", evt => {
							const evtx = evt.relatedEvent || evt.getParent();
							if (evtx.card !== event.card) {
								return false;
							}
							return Object.values(evt.gaintag_map).flat().includes("olsbfenchao_fire");
						})
					);
				},
				async content(event, trigger, player) {
					game.setNature(trigger, "fire");
				},
			},
		},
	},
};

export const translate = {
	ol_sb_xuyou: "OL谋许攸",
	ol_sb_xuyou_prefix: "OL谋",
	olsbqianfu: "迁附",
	olsbqianfu_info: "转换技，出牌阶段，阳：你可以将一张黑色牌当【过河拆桥】使用：阴：你可以将一张红色牌当【火攻】使用。结算后，你可将因此弃置的牌置于牌堆顶。",
	olsbyushi: "驭势",
	olsbyushi_info: `你造成或受到伤害后，你可令一名：有转换技的角色切换其一个转换技的状态：无转换技的角色获得出牌阶段各限一次的${get.poptip("olsbqianfu")}，直到其失去最后的手牌。每轮前X次，有转换技切换状态后，你摸一张牌（X为你的体力上限）。`,
	olsbfenchao: "焚巢",
	olsbfenchao_info: "限定技，结束阶段，你可以令一名角色获得弃牌堆中的伤害牌（不超过存活人数）且令这些牌造成伤害时改为火焰伤害。",
	"#olsbqianfu1": "今从孟德，定能助其成霸业。",
	"#olsbqianfu2": "良臣，当为明主筹谋。",
	"#olsbyushi1": "势者，非由天定，乃凭人谋。",
	"#olsbyushi2": "袁曹相争，乱中取利。",
	"#olsbfenchao1": "袁本初，你一生的心血就此付之一炬吧！",
	"#olsbfenchao2": "这一把火起，定叫他军心大乱！",
	"#ol_sb_xuyou:die": "孟德小儿，你…你过河拆桥！",
};

export const dynamicTranslate = {
	olsbqianfu(player) {
		const bool = player.storage.olsbqianfu;
		let yang = "你可以将一张黑色牌当【过河拆桥】使用",
			yin = "你可以将一张红色牌当【火攻】使用";
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = `转换技，出牌阶段${player.hasSkill("olsbqianfu_remove") ? "各限一次" : ""}，`,
			end = "。结算后，你可将因此弃置的牌置于牌堆顶。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
};

export const characterTitle = {
	ol_sb_xuyou: "帷幄擎炬",
};
