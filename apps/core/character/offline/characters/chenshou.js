import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	chenshou: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["hschenzhi", "hsdianmo", "hszaibi"],
	},
};

export const skill = {
	//陈寿
	//用扑克牌打牌神将
	poker_record: {
		mark: true,
		marktext: "🃏",
		intro: {
			name: "扑克牌堆",
			markcount(storage, player) {
				const pile = _status.pokerPile;
				const discarded = _status.pokerDiscarded;
				if (!pile || !discarded) {
					return 0;
				}
				return `${discarded.length || 0}/${pile.length || 0}`;
			},
			mark(dialog, storage, player) {
				const pile = _status.pokerPile;
				const discarded = _status.pokerDiscarded;
				if (pile.length) {
					dialog.addText("牌堆");
					dialog.addText(`共${pile.length}张牌`);
				}
				if (discarded.length) {
					dialog.addText("弃牌堆");
					dialog.addSmall(discarded);
				}
				if (!pile.length && !discarded.length) {
					dialog.addText("空空如也");
				}
			},
		},
		charlotte: true,
	},
	hschenzhi: {
		//初始化扑克牌堆
		init(player, skill) {
			if (!lib.commonArea.has("pokerPile")) {
				lib.commonArea.set("pokerPile", {
					translate: "扑克牌堆",
					areaStatusName: "pokerPile",
					isUnseen: true,
					toName: "toPokerPile",
					fromName: "fromPokerPile",
					async addHandeler(event, trigger, player) {
						const { cards } = event;
						_status.pokerPile.addArray(cards.filter(card => !card.willBeDestroyed("pokerPile", null, event.relatedEvent)));
						lib.skill.hschenzhi.update();
					},
					/** 处理从相应区域中移出的卡牌*/
					async removeHandeler(event, trigger, player) {
						_status.pokerPile.removeArray(event.cards);
						lib.skill.hschenzhi.update();
					},
				});
			}
			if (!lib.commonArea.has("pokerDiscarded")) {
				lib.commonArea.set("pokerDiscarded", {
					translate: "扑克弃牌堆",
					areaStatusName: "pokerDiscarded",
					toName: "toPokerDiscarded",
					fromName: "fromPokerDiscarded",
					async addHandeler(event, trigger, player) {
						const { cards } = event;
						_status.pokerDiscarded.addArray(cards.filter(card => !card.willBeDestroyed("pokerDiscarded", null, event.relatedEvent)));
						game.log(cards, "被移入扑克弃牌堆");
						lib.skill.hschenzhi.update();
					},
					/** 处理从相应区域中移出的卡牌*/
					async removeHandeler(event, trigger, player) {
						_status.pokerDiscarded.removeArray(event.cards);
						lib.skill.hschenzhi.update();
					},
				});
			}
			player.addSkill("poker_record");
			if (!_status.pokerPile) {
				lib.skill[skill].initPile();
			}
		},
		//初始化单张扑克
		initPoker(suit = "none", number = "none") {
			const card = game.createCard2("hschenzhi_poker", suit, number);
			game.broadcastAll(
				(card, suit) => {
					//card.node.image.setBackgroundImage(`image/card/lukai_${suit}.png`);
					//处理移出游戏的部分
					card.destroyed = (card, position, player, event) => {
						//如果要移入的位置是弃牌堆，直接转移到special
						if (position === "discardPile") {
							lib.skill.hschenzhi.discard(card, true);
						}
						return false;
					};
				},
				card,
				suit
			);
			return card;
		},
		//初始化牌堆
		initPile(nocardpile) {
			const suits = lib.suit.slice();
			const cards = [];
			if (nocardpile) {
				game.broadcastAll(() => {
					_status.pokerPile ??= [];
					_status.pokerDiscarded ??= [];
				});
			} else {
				for (const suit of suits) {
					for (let i = 1; i < 14; i++) {
						const card = lib.skill.hschenzhi.initPoker(suit, i);
						cards.add(card);
					}
				}
				cards.randomSort();
				_status.pokerPile ??= cards;
				_status.pokerDiscarded ??= [];
				game.cardsGotoSpecial(cards);
			}
			lib.skill.hschenzhi.update();
		},
		//扑克牌堆洗牌
		washCard() {
			if (!_status.pokerPile || !_status.pokerDiscarded) {
				lib.skill.hschenzhi.initPile(true);
			}
			if (!_status.pokerPile.length && !_status.pokerDiscarded.length) {
				return;
			}
			const cards = _status.pokerPile.concat(_status.pokerDiscarded);
			_status.pokerDiscarded = [];
			cards.randomSort();
			_status.pokerPile = cards;
			lib.skill.hschenzhi.update();
		},
		//更新扑克牌堆
		update() {
			game.broadcast(
				(pile, discard) => {
					_status.pokerPile = pile;
					_status.pokerDiscarded = discard;
				},
				_status.pokerPile,
				_status.pokerDiscarded
			);
			game.filterPlayer(target => target.hasSkill("poker_record")).forEach(target => target.markSkill("poker_record"));
		},
		//从扑克牌堆获得牌
		getCards(num) {
			if (typeof num !== "number") {
				num = 1;
			}
			if (num <= 0) {
				return [];
			}
			const list = [];
			while (num > 0) {
				if (!_status.pokerPile.length) {
					lib.skill.hschenzhi.washCard();
				}
				if (!_status.pokerPile.length) {
					break;
				}
				const cardx = _status.pokerPile.shift();
				if (!cardx) {
					break;
				}
				cardx.original = "s";
				list.push(cardx);
				num--;
			}
			list.slice()
				.reverse()
				.forEach(card => _status.pokerPile.unshift());
			//数量不够，用牌堆补一下
			if (num > 0) {
				list.addArray(get.cards(num, true));
			}
			lib.skill.hschenzhi.update();
			return list;
		},
		//将扑克牌放回牌堆或弃置
		discard(card, noinsert) {
			if (card.name !== "hschenzhi_poker") {
				card.discard(false);
				return;
			}
			if (noinsert) {
				game.cardsGotoSpecial(card, "toPokerDiscarded");
			} else {
				ui.special.appendChild(card);
				_status.pokerPile.splice(get.rand(0, _status.pokerPile.length - 1), 0, card);
				lib.skill.hschenzhi.update();
			}
		},
		trigger: {
			player: "drawBegin",
			global: ["gameDrawBegin", "replaceHandcardsBegin"],
		},
		forced: true,
		lastDo: true,
		filter(event, player) {
			if (event.name === "draw") {
				return event.num > 0;
			}
			return true;
		},
		async content(event, trigger, player) {
			if (trigger.name === "draw") {
				trigger.set("otherGetCards", lib.skill.hschenzhi.getCards);
			} else {
				if (!trigger.otherPile) {
					trigger.set("otherPile", {});
				}
				//第一个元素放获得牌相关的，第二个放弃置牌相关的
				trigger.otherPile[player.playerid] = {
					getCards: lib.skill.hschenzhi.getCards,
					discard: lib.skill.hschenzhi.discard,
				};
			}
		},
		ai: {
			sortCardByNum: true,
			combo: "hsdianmo",
		},
	},
	hsdianmo: {
		init(player, skill) {
			lib.skill[skill].initList();
		},
		initList() {
			//先用许劭评鉴那个函数初始化一下角色列表
			if (!_status.characterlist) {
				game.initCharacterList();
			}
			const characters = _status.characterlist.slice();
			//获取各个角色的技能并去重
			const skills = characters
				.map(i => get.character(i, 3))
				.flat()
				.unique();
			const list = [];
			/*for(let skill of skills){
				const info = get.info(skill);
				//去除觉醒技、隐匿技、势力技、主公技
				if (!info || info.silent || info.juexingji || info.hiddenSkill || info.groupSkill || info.zhuSkill) continue;
				//去除有联动的技能和负面技能
				if (info.ai && (info.ai.combo || info.ai.notemp || info.ai.neg)) continue;
				//筛选跟转化相关的
				const str = get.plainText(get.skillInfoTranslation(skill));
				if (!["当","当做","当作"].some(s=>str.includes(s))) continue;
				list.add(skill);
			}*/

			//展开技能
			game.expandSkills(skills, true);
			//筛选技能
			for (let skill of skills) {
				let info = get.info(skill);
				//判断是否有印牌效果
				if (info.viewAs) {
					info = info.viewAs;
					//有些viewAs是函数形式，就转成字符串了，其他的按键值对处理即可
					if (typeof info === "function") {
						const str = info?.toString();
						if (!str || str.includes("isCard: true")) {
							continue;
						}
					} else if (info.isCard === true) {
						continue;
					}
				} else if (info.chooseButton?.backup) {
					//backup基本都是函数，也要转字符串
					info = info.chooseButton?.backup;
					const str = info?.toString();
					if (!str || !str.includes("viewAs: ") || str.includes("isCard: true")) {
						continue;
					}
				} else {
					continue;
				}
				skill = get.sourceSkillFor(skill);
				info = get.info(skill);
				//去除觉醒技、隐匿技、势力技、主公技
				if (!info || info.silent || info.juexingji || info.hiddenSkill || info.groupSkill || info.zhuSkill) {
					continue;
				}
				//去除有联动的技能和负面技能
				if (info.ai && (info.ai.combo || info.ai.notemp || info.ai.neg)) {
					continue;
				}
				const str = get.skillInfoTranslation(skill);
				if (!["当", "当做", "当作"].some(s => str.includes(s))) {
					continue;
				}
				list.add(skill);
			}

			//最后用全局变量存储，就不需要反复执行这个函数了
			_status.viewAsSkills = list;
		},
		keepSkill: true,
		trigger: { player: ["phaseZhunbeiBegin", "damageEnd"] },
		filter(event, player) {
			if (event.name === "damage") {
				return player.getHistory("damage", evt => evt.num > 0).indexOf(event) === 0;
			}
			return true;
		},
		async cost(event, trigger, player) {
			if (!_status.viewAsSkills) {
				lib.skill[event.skill].initList();
			}
			const list = _status.viewAsSkills.filter(skill => !player.hasSkill(skill, null, null, false));
			if (!list.length) {
				return;
			}
			const skills = list.randomGets(2);
			const result = await player
				.chooseButton({
					createDialog: [
						`${get.prompt2(event.skill)}<span class=thundertext style="font-weight:bold;">当前拥有技能：${get.translation(player.additionalSkills["hsdianmo"])}</span>`,
						[
							[
								["gain", "获得技能"],
								["replace", "替换技能"],
								["draw", "直接摸牌"],
							],
							"tdnodes",
						],
						[skills, "skill"],
					],
					selectButton: () => {
						if (ui.selected.buttons.length && ui.selected.buttons[0].link === "draw") {
							return 1;
						}
						return 2;
					},
					filterButton: button => {
						const actions = ["gain", "replace", "draw"];
						const len = get.player().additionalSkills["hsdianmo"]?.length || 0;
						if (!ui.selected.buttons.length) {
							if (button.link === "gain") {
								return len < 4;
							}
							if (button.link === "replace") {
								return len > 0;
							}
							if (button.link === "draw") {
								return len < 4;
							}
							return false;
						}
						return ui.selected.buttons[0].link === "draw" ? false : !actions.includes(button.link);
					},
					complexSelect: true,
					ai: () => Math.random(),
				})
				.forResult();
			if (result?.links?.length) {
				event.result = {
					bool: true,
					cost_data: result.links,
				};
			}
		},
		async content(event, trigger, player) {
			const skill = event.cost_data[1];
			const action = event.cost_data[0];
			const skills = player.additionalSkills[event.name]?.slice() || [];
			if (action === "replace") {
				if (!skills.length) {
					return;
				}
				const result = await player
					.chooseButton({
						createDialog: [`###点墨：请选择一个要替换的技能###${get.translation(skill)}：${get.translation(`${skill}_info`)}`, [skills, "skill"]],
						forced: true,
						ai: () => Math.random(),
					})
					.forResult();
				if (!result?.links?.length) {
					return;
				}
				const replaced = result.links[0];
				skills.remove(replaced);
			}
			if (action !== "draw") {
				skills.add(skill);
				await player.addAdditionalSkills(event.name, skills);
			}
			await player.draw(4 - (player.additionalSkills[event.name]?.length || 0));
		},
	},
	hszaibi: {
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.countCards("he", card => player.canRecast(card)) > 1;
		},
		filterCard(card, player) {
			const selected = ui.selected.cards.slice();
			if (!selected.length) {
				return player.canRecast(card);
			}
			selected.add(card);
			const nums = selected
				.map(card => get.number(card, get.player()))
				.unique()
				.sort((a, b) => a - b);
			if (nums.length === selected.length && nums.length > 1) {
				if (nums[nums.length - 1] - nums[0] === nums.length - 1) {
					return player.canRecast(card);
				}
			}
			return false;
		},
		position: "he",
		selectCard: [2, Infinity],
		complexCard: true,
		lose: false,
		discard: false,
		delay: false,
		async content(event, trigger, player) {
			const cards = event.cards;
			await player.recast(cards);
			const card = game.createCard2("chunqiubi", "heart", 5);
			if (player.canEquip(card, true)) {
				await player.equip(card);
			}
		},
		ai: {
			order: 7,
			result: {
				player: 1,
			},
		},
	},
	chunqiubi_skill: {
		enable: "phaseUse",
		usable: 1,
		prompts: ["起：失去1点体力", "承：摸已损失体力值张牌", "转：回复1点体力", "合：弃置已损失体力值张手牌"],
		async content(event, trigger, player) {
			let funcs = [
				async target => {
					await target.loseHp();
				},
				async target => {
					if (!target.getDamagedHp()) {
						return;
					}
					await target.draw(target.getDamagedHp());
				},
				async target => {
					if (!target.isDamaged()) {
						return;
					}
					await target.recover();
				},
				async target => {
					if (!target.countDiscardableCards(target, "he") || !target.isDamaged()) {
						return;
					}
					await target.chooseToDiscard({
						position: "he",
						selectCard: target.getDamagedHp(),
						forced: true,
					});
				},
			];
			let prompts = lib.skill.chunqiubi_skill.prompts.slice();
			const selected = prompts.randomGet();
			const char = selected.slice(0, 1);
			const index = prompts.indexOf(selected);
			prompts = prompts.slice(index, 4).concat(prompts.slice(0, index));
			funcs = funcs.slice(index, 4).concat(funcs.slice(0, index));
			game.log(player, "抽中了", `#y${char}`);
			const result = await player
				.chooseButtonTarget({
					createDialog: [
						`###春秋笔：令一名角色正序或逆序执行以下项（上面为正序。下面为逆序）###${prompts.join("<br>")}<br><br>${[prompts[0]].concat(prompts.slice(1, 4).reverse()).join("<br>")}`,
						[
							[
								["forward", "正序"],
								["reverse", "逆序"],
							],
							"tdnodes",
						],
					],
					forced: true,
					filterButton: true,
					filterTarget: true,
					ai1(button) {},
					ai2(target) {},
				})
				.forResult();
			if (result?.bool) {
				const target = result.targets[0];
				const link = result.links[0];
				player.line(target);
				if (link === "reverse") {
					funcs = [funcs[0]].concat(funcs.slice(1, 4).reverse());
				}
				for (const func of funcs) {
					if (!target.isIn()) {
						break;
					}
					await func(target);
				}
			}
		},
		ai: {
			order: 5,
			ai: {
				player: 1,
			},
		},
	},
};

export const translate = {
	chenshou: "青史陈寿",
	chenshou_prefix: "青史",
	//eternal_poker: "invisible",
	hschenzhi_poker: "扑克",
	hschenzhi_poker_info: "扑克牌，牌名字数为0、无效果且类型为poker的牌。",
	hschenzhi: "沉滞",
	hschenzhi_info: "锁定技，你摸牌改为从一副扑克牌中摸牌（包含初始手牌）；扑克牌拥有独立的弃牌堆。",
	hsdianmo: "点墨",
	hsdianmo_info: "准备阶段或当你每回合首次受到伤害后，你可以观看两个转化牌类的技能，选择是否获得其中一个（至多4个）或用其中一个替换另一个以此法获得的技能，然后摸空置的技能数张牌。",
	hszaibi: "载笔",
	hszaibi_info: "出牌阶段限一次，你可以重铸至少两张点数连续的牌，然后将游戏外的【春秋笔】置入你的装备区。",
	chunqiubi_skill: "春秋笔",
};

export const characterTitle = {
	chenshou: "青史陈寿",
};

export const characterIntro = {
	chenshou: "陈寿（233年—297年），字承祚，巴西郡安汉县（现四川省南充市）人，蜀汉至西晋时期的历史学者。年轻时好学，曾师事于同郡的谯周，在蜀汉曾任观阁令史，屡被谴黜。蜀汉亡国后则仕于西晋，当时晋国司空张华爱其才，便举为孝廉，除佐著作郎，补阳平令。时人称其善叙事，有良史之才，当时夏侯湛也著有《魏书》，见陈寿所作的《三国志》的魏书部分，便销毁自己的著作。著有《蜀相诸葛亮集》、《三国志》六十五篇、《古国志》五十篇、《益部耆旧传》十篇，余文章传于世。",
};

export const rank = "a";

export const rarity = "legend";
