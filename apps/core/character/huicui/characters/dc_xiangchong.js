import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_xiangchong: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["dcguying", "dcmuzhen"],
	},
};

export const skill = {
	//新杀向宠
	dcguying: {
		getNum(player) {
			const history = player.getAllHistory("useSkill", evt => evt.skill == "dcguying");
			let count = 1;
			for (let i = history.length - 1; i >= 0; i--) {
				const record = history[i];
				if (record["dcguying_mark"] === true) {
					count++;
				} else {
					break;
				}
			}
			return count;
		},
		init(player, skill) {
			const num = get.info(skill).getNum(player);
			player.setStorage(skill, num, true);
			player.addTip(skill, `${get.translation(skill)} ${player.getStorage(skill)}`);
		},
		onremove(player, skill) {
			delete player.storage[skill];
			player.removeTip(skill);
		},
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		async cost(event, trigger, player) {
			const num = get.info(event.skill).getNum(player);
			player.setStorage(event.skill, num, true);
			player.addTip(event.skill, `${get.translation(event.skill)} ${player.getStorage(event.skill)}`);
			event.result = await player
				.chooseTarget(get.prompt(event.skill), [1, num], `令至多${get.cnNumber(num)}名角色获得以下效果直到你的下个结束阶段开始前：下次受到伤害后，摸体力上限张牌（至多摸五张），然后将X张手牌交给你（X为其手牌数减体力上限）。若在此期间此效果未触发，你下次发动〖固营〗可以多选择一名角色。`)
				.set("ai", target => get.attitude(get.player(), target) / target.hp)
				.forResult();
		},
		async content(event, trigger, player) {
			const history = player.getAllHistory("useSkill", evt => evt.skill == event.name);
			if (history.length) {
				history[history.length - 1][event.name + "_mark"] = true;
			}
			const targets = event.targets,
				skill = event.name + "_effect";
			player.addTempSkill(skill, { player: "phaseJieshuBegin" });
			player.markAuto(skill, targets);
		},
		intro: { content: "当前【固营】角色数上限：#" },
		subSkill: {
			effect: {
				charlotte: true,
				onremove(player, skill) {
					delete player.storage[skill];
					lib.skill.dcguying.init(player, "dcguying");
				},
				marktext: "营",
				intro: { content: "$下次受到伤害后，摸体力上限张牌（至多摸五张），然后将超出体力上限的手牌交给你" },
				audio: "dcguying",
				trigger: { global: "damageEnd" },
				filter(event, player) {
					return event.num > 0 && player.getStorage("dcguying_effect").includes(event.player);
				},
				forced: true,
				logTarget: "player",
				async content(event, trigger, player) {
					const history = player.getAllHistory("useSkill", evt => evt.skill == "dcguying");
					if (history.length) {
						history[history.length - 1]["dcguying_mark"] = false;
					}
					lib.skill.dcguying.init(player, "dcguying");
					const target = trigger.player;
					player.unmarkAuto(event.name, target);
					if (!player.getStorage(event.name).length) {
						player.removeSkill(event.name);
					}
					await target.draw(Math.min(5, target.maxHp));
					const num = target.countCards("h") - target.maxHp;
					if (num > 0 && target != player) {
						await target
							.chooseToGive(`固营：将${get.cnNumber(num)}张手牌交给${get.translation(player)}`, player, num, true)
							.set("ai", card => {
								return (get.event().goon > 0 ? 8 : 6) - get.value(card);
							})
							.set("goon", get.attitude(target, player));
					}
				},
			},
		},
	},
	dcmuzhen: {
		audio: 2,
		enable: "phaseUse",
		onChooseToUse(event) {
			if (game.online) {
				return;
			}
			const count = event.player.getHistory("useSkill", evt => evt.skill == "dcmuzhen" && evt.event.getParent("phaseUse") === event.getParent()).length + 1;
			event.set("dcmuzhen_count", count);
		},
		filter(event, player) {
			const types = player
					.getCards("he")
					.map(card => get.type2(card))
					.unique(),
				count = event.dcmuzhen_count;
			return types.length > 0 && types.some(type => !player.getStorage("dcmuzhen_used").includes(type) && player.countCards("he", card => get.type2(card, player) == type) >= count);
		},
		filterTarget: lib.filter.notMe,
		filterCard(card, player) {
			const selected = ui.selected.cards,
				type = get.type2(card, player),
				bool = !player.getStorage("dcmuzhen_used").includes(type);
			if (!selected.length) {
				return bool;
			}
			return get.type2(selected[0], player) == type && bool;
		},
		selectCard() {
			const count = get.event().dcmuzhen_count;
			return count;
		},
		position: "he",
		complexCard: true,
		lose: false,
		discard: false,
		delay: false,
		async content(event, trigger, player) {
			const cards = event.cards,
				num = cards.length,
				type = get.type2(cards[0], player),
				target = event.targets[0],
				str = get.translation(target);
			player.addTempSkill(event.name + "_used", ["phaseChange", "phaseAfter"]);
			player.markAuto(event.name + "_used", type);
			await player.give(cards, target);
			const list = [`令${str}弃置等量其他类型的牌`, `获得${str}场上等量的牌`, `令${str}展示牌堆顶等量的牌，并获得其中类型相同的牌`],
				controls = [1, 2, 3].map(num => "选项" + (num == 2 ? "二" : get.cnNumber(num)));
			if (!target.countGainableCards(player, "ej")) {
				list[1] = `<span style="opacity:0.5; ">${list[1]}</span>`;
				controls.remove(controls[1]);
			}
			const result = await player
				.chooseControl(controls)
				.set("choiceList", list)
				.set("prompt", `睦阵：令${str}执行一项`)
				.set("ai", () => {})
				.forResult();
			if (!result?.control) {
				return;
			}
			if (result.control == "选项一") {
				const resultx = await target
					.chooseToDiscard(`睦阵：请弃置${num}张类型不为${get.translation(type)}的牌`, "he", num, true, card => get.event().cardsx?.includes(card))
					.set(
						"cardsx",
						target.getCards("he", card => get.type2(card, target) != type)
					)
					.forResult();
				if (resultx?.cards?.length < num) {
					await target.showHandcards();
				}
			} else if (result.control == "选项二") {
				await player.gainPlayerCard(target, "ej", num, true);
			} else if (result.control == "选项三") {
				const cardsx = get.cards(num, true);
				await target.showCards(cardsx);
				const gain = cardsx.filter(card => get.type(card, false) === type);
				if (gain.length) {
					await target.gain(gain, "gain2");
				}
			}
		},
		subSkill: {
			used: {
				onremove: true,
				charlotte: true,
				intro: {
					content: "已交出过<span class=thundertext>$</span>",
				},
			},
		},
	},
};

export const translate = {
	dc_xiangchong: "新杀向宠",
	dc_xiangchong_prefix: "新杀",
	dcguying: "固营",
	dcguying_info: `结束阶段，你可以选择一名角色，其获得以下效果直到你的下个结束阶段开始前：下次受到伤害后，摸体力上限张牌（至多摸五张），然后将X张手牌交给你（X为其手牌数减体力上限）。若在此期间此效果未触发，你下次发动此技能可以多选择一名角色。`,
	dcmuzhen: "睦阵",
	dcmuzhen_info: "出牌阶段，你可以将一种类型的X张牌交给一名其他角色(X为本阶段此技能发动次数，每种类型限一次），然后选择一项:1.令其弃置等量其他类型的牌， 不足则全弃并展示手牌；2、获得其场上等量的牌；3、令其展示牌堆顶等量的牌，并获得其中类型相同的牌。",
	"#dcguying1": "孤石逆潮，暂挽大浪将倾。",
	"#dcguying2": "深垒为营，何惧江东宵小。",
	"#dcmuzhen1": "既为袍泽，当全手足之恩。",
	"#dcmuzhen2": "统御兵马，调和众心，诸君当同仇敌忾。",
	"#dc_xiangchong:die": "宠愧负丞相表书之恩。",
};

export const characterTitle = {
	dc_xiangchong: "镇军之岳",
};

export const rank = "b";

export const rarity = "epic";
