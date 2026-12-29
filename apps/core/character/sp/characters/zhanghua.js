import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhanghua: {
		sex: "male",
		group: "jin",
		hp: 3,
		skills: ["olbihun", "oljianhe", "olchuanwu"],
	},
};

export const skill = {
	//张华
	olbihun: {
		audio: 2,
		trigger: { player: "useCardToPlayer" },
		forced: true,
		filter(event, player) {
			return event.isFirstTarget && player.countCards("h") > player.getHandcardLimit() && event.targets.some(target => target != player);
		},
		//group:'olbihun_give',
		async content(event, trigger, player) {
			if (trigger.targets.length === 1) {
				const cards = trigger.cards.filterInD();
				if (cards.length) {
					game.delayx();
					trigger.targets[0].gain({ cards, animate: "gain2" });
				}
			}
			const targets = trigger.targets.filter(target => target !== player);
			trigger.targets.removeArray(targets);
			trigger.getParent().triggeredTargets1.removeArray(targets);
		},
		ai: {
			threaten: 0.8,
			neg: true,
			effect: {
				player(card, player, target) {
					if ((!card.isCard || !card.cards) && get.itemtype(card) != "card") {
						return;
					}
					let cs = 0;
					if (
						target &&
						player != target &&
						player.countCards("h", i => {
							if (card === i || (card.cards && card.cards.includes(i))) {
								cs++;
								return false;
							}
							return true;
						}) > player.getHandcardLimit()
					) {
						let targets = [],
							evt = _status.event.getParent("useCard");
						targets.addArray(ui.selected.targets);
						if (evt && evt.card == card) {
							targets.addArray(evt.targets);
						}
						if (targets.length) {
							if (targets.length > 1 || !targets.includes(target)) {
								return "zeroplayertarget";
							}
							return;
						}
						let info = get.info(card);
						if (!info || info.notarget || !info.filterTarget) {
							return;
						}
						let range,
							select = get.copy(info.selectTarget),
							filter;
						if (select === undefined) {
							range = [1, 1];
						} else if (typeof select === "number") {
							range = [select, select];
						} else if (get.itemtype(select) === "select") {
							range = select;
						} else if (typeof select === "function") {
							range = select(card, player);
							if (typeof range == "number") {
								range = [range, range];
							}
						}
						if (info.singleCard) {
							range = [1, 1];
						}
						game.checkMod(card, player, range, "selectTarget", player);
						if (range[1] < -1) {
							range = [1, 1];
						} else if (range[0] < 0) {
							if (info.filterTarget === true) {
								filter = game.players.length;
							} else {
								filter = game.countPlayer(current => {
									return info.filterTarget(card, player, current);
								});
							}
							range = [filter, filter];
						}
						if (range && range[0] > 1 && range[1] > 1) {
							return "zeroplayertarget";
						}
						return [0, 0, 0, 1];
					}
				},
			},
		},
		/*subSkill:{
			give:{
				trigger:{player:'useCardAfter'},
				filter:function(event,player){
					return event._olbihun&&event._olbihun.isIn()&&event.cards.filterInD().length;
				},
				forced:true,
				popup:false,
				content:function(){
					trigger._olbihun.gain(trigger.cards.filterInD(),'gain2');
				}
			}
		}*/
	},
	olchuanwu: {
		audio: 2,
		trigger: {
			player: "damageEnd",
			source: "damageSource",
		},
		forced: true,
		filter(event, player) {
			return player.getAttackRange() > 0;
		},
		async content(event, trigger, player) {
			let skills = game.filterSkills(
				player.getStockSkills(true, true).filter(skill => {
					const info = get.info(skill);
					return !info.persevereSkill || !info.charlotte;
				}),
				player
			);
			const num = Math.min(player.getAttackRange(), skills.length);
			skills = skills.slice(0, num);
			player.disableSkill("olchuanwu", skills);
			player.addTempSkill("olchuanwu_restore");
			let str = "";
			for (const i of skills) {
				str += `【${get.translation(i)}】、`;
				player.popup(i);
			}
			str = str.slice(0, -1);
			game.log(player, "的技能", `#g${str}`, "失效了");
			player.draw(num);
		},
		subSkill: {
			restore: {
				charlotte: true,
				forced: true,
				popup: false,
				onremove(player) {
					player.enableSkill("olchuanwu");
					game.log(player, "恢复了技能");
				},
			},
		},
	},
	oljianhe: {
		audio: 2,
		enable: "phaseUse",
		filterTarget(card, player, target) {
			return !player.getStorage("oljianhe_used").includes(target);
		},
		filterCard(card, player) {
			if (ui.selected.cards.length) {
				var cardx = ui.selected.cards[0];
				if (get.type(cardx) == "equip") {
					return get.type(card) == "equip";
				}
				return get.name(card) == get.name(cardx);
			}
			var cards = player.getCards("he");
			for (var cardx of cards) {
				if (card != cardx) {
					if (get.type(cardx) == "equip" && get.type(card) == "equip") {
						return true;
					}
					if (get.name(card) == get.name(cardx)) {
						return true;
					}
				}
			}
			return false;
		},
		selectCard: [2, Infinity],
		position: "he",
		complexCard: true,
		discard: false,
		lose: false,
		delay: 0.5,
		check(card) {
			if (get.type(card) == "equip") {
				return 10 - get.value(card);
			}
			return 7 - get.value(card);
		},
		async content(event, trigger, player) {
			const { cards, target } = event;
			event.type = get.type2(cards[0], player);
			const next = player.recast(cards);
			player.addTempSkill("oljianhe_used", "phaseUseAfter");
			player.markAuto("oljianhe_used", [target]);
			await next;
			const type = event.type;
			const result = await target
				.chooseCard(get.translation(player) + "对你发动了【剑合】", "请重铸" + get.cnNumber(cards.length) + "张" + get.translation(type) + "牌，或点“取消”受到1点雷电伤害", cards.length, "he", (card, player) => {
					return get.type2(card) == _status.event.type && player.canRecast(card);
				})
				.set("ai", card => {
					if (_status.event.goon) {
						return (get.type(card) == "equip" ? 15 : 7) - get.value(card);
					}
					return 0;
				})
				.set("type", type)
				.set("goon", get.damageEffect(target, player, target, "thunder") < 0)
				.forResult();
			if (result.bool) {
				await target.recast(result.cards);
			} else {
				await target.damage(player, "thunder");
			}
			await game.delayx();
		},
		ai: {
			order(item, player) {
				if (player.hasSkill("olbihun") && player.countCards("h") > player.getHandcardLimit()) {
					return 11;
				}
				return 4;
			},
			threaten: 2.4,
			expose: 0.1,
			result: {
				player: 1,
				target(player, target) {
					const cards = ui.selected.cards,
						type = get.type2(cards[0]),
						damage = get.damageEffect(target, player, target, "thunder");
					if (player === target) {
						if (
							target.countCards("he", card => {
								return !cards.includes(card) && get.type(card) === type && get.value(card) < 6;
							}) >= cards.length
						) {
							return Math.max(2, damage);
						}
						return damage;
					}
					const he = target.getCards("he"),
						known = target.getKnownCards(player);
					let num = 0;
					if (type === "basic") {
						num = 0.42;
					} else if (type === "equip") {
						num = 0.1;
					} else if (type === "trick") {
						num = 0.25;
					}
					if (
						known.filter(card => {
							return get.type(card) === type && get.value(card) < 6;
						}).length +
							(he - known.length) * num >=
						cards.length
					) {
						return Math.max(3, damage);
					}
					return damage;
				},
			},
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
				intro: { content: "本阶段已对$发动过技能" },
			},
		},
	},
};

export const translate = {
	zhanghua: "张华",
	olbihun: "弼昏",
	olbihun_info: "锁定技，当你使用牌指定其他角色为目标时，若你的手牌数大于手牌上限，取消之；然后若此牌的目标数为1，其获得此牌。",
	olchuanwu: "穿屋",
	olchuanwu_info: "锁定技，当你造成或受到伤害后，你令武将牌上的前X个未失效的技能失效直到回合结束。然后你摸等同于你此次失效的技能数张牌（X为你的攻击范围）。",
	oljianhe: "剑合",
	oljianhe_info: "出牌阶段每名角色限一次。你可以重铸至少两张同名牌或至少两张装备牌，然后令一名角色选择一项：1.重铸等量张与你以此法重铸的牌类型相同的牌；2.受到你造成的1点雷电伤害。",
	"#olbihun1": "辅弼天家，以扶朝纲。",
	"#olbihun2": "为国治政，尽忠匡辅。",
	"#oljianhe1": "身临朝阙，腰悬太阿。",
	"#oljianhe2": "位登三事，当配龙泉。",
	"#olchuanwu1": "祝融侵库，剑怀远志。",
	"#olchuanwu2": "斩蛇穿屋，其志绥远。",
	"#zhanghua:die": "桑化为柏，此非不祥乎？",
};

export const characterTitle = {
	zhanghua: "双剑化龙",
};

export const characterIntro = {
	zhanghua: "张华（232年－300年），字茂先。范阳郡方城县（今河北固安）人。西晋时期政治家、文学家、藏书家，西汉留侯张良的十六世孙。张华出身范阳张氏，自少贫苦，因才学过人而受同乡名臣卢钦、刘放、阮籍等人的赞赏。在曹魏时，他历任太常博士、河南尹丞、佐著作郎、中书郎等职。西晋建立后，拜黄门侍郎，封关内侯，逐渐受到晋武帝的重用。后拜中书令，加散骑常侍，与大将杜预坚决支持武帝伐吴，于战时任度支尚书。吴国灭亡后，以功进封广武县侯。其后遭到排挤，出镇幽州，政绩卓然。之后返朝任太常，终武帝之世未得参与政事。晋惠帝继位后，累官至司空，封壮武郡公，被皇后贾南风委以朝政。张华尽忠辅佐，使天下仍然保持相对安宁。永康元年（300年），♯♯司马伦发动政变，张华惨遭杀害，年六十九。太安二年（303年），获得♯♯，追复官爵。张华工于诗赋，词藻华丽，又雅爱书籍，精于目录学，编纂有中国第一部博物学著作《博物志》；还曾与荀勖等人依照刘向《别录》整理典籍。《宣和书谱》载有其草书《得书帖》及行书《闻时帖》。《隋书·经籍志》有《张华集》十卷，今已佚。明人张溥辑有《张茂先集》。",
};

export const rank = "am";

export const rarity = "epic";
