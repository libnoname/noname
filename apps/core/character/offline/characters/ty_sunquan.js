import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ty_sunquan: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["tyfuhan", "tychende", "tywansu"],
	},
};

export const skill = {
	//蜀孙权-孩子们，其实我早就是蜀国人了
	tyfuhan: {
		trigger: {
			global: ["gainAfter", "loseAsyncAfter"],
		},
		getIndex(event, player) {
			if (event.name === "loseAsync" && event.type !== "gain") {
				return [];
			}
			if (!event.getl || !event.getg) {
				return [];
			}
			const cardsx = event.getl(player).cards2;
			const cardsy = event.getg(player);
			return game
				.filterPlayer(current => {
					if (current === player) {
						return false;
					}
					if (cardsx.length) {
						const cards = event.getg(current);
						if (cards?.length && cards.some(card => cardsx.includes(card))) {
							return true;
						}
					}
					if (cardsy.length) {
						const evt = event.getl(current);
						if (evt?.cards2?.length && evt.cards2.some(card => cardsy.includes(card))) {
							return true;
						}
					}
					return false;
				})
				.sortBySeat();
		},
		filter(event, player, name, target) {
			if (!target.isIn()) {
				return false;
			}
			return true;
		},
		async cost(event, trigger, player) {
			const target = event.indexedData;
			const dialog = [get.prompt(event.skill, player, target)];
			const list1 = [];
			const list2 = [];
			let bool = false;
			for (let i = 1; i < 6; i++) {
				if (player.hasEnabledSlot(i)) {
					list1.push(i);
				}
				if (player.hasDisabledSlot(i)) {
					list2.push(i);
				}
			}
			if (list2.length && trigger.getl(player)?.cards2?.length && trigger.getg(target).some(card => trigger.getl(player).cards2.includes(card))) {
				dialog.push("恢复其一个装备栏");
				dialog.push([list2.map(i => [[i, true], `${get.translation(`equip${i}`)}栏`]), "tdnodes"]);
				bool = true;
			}
			if (list1.length && trigger.getg(player) && trigger.getl(target)?.cards2.some(card => trigger.getg(player).includes(card))) {
				dialog.push("废除其一个装备栏");
				dialog.push([list1.map(i => [[i, false], `${get.translation(`equip${i}`)}栏`]), "tdnodes"]);
				bool = true;
			}
			if (bool) {
				const result = await target
					.chooseButton(dialog)
					.set("ai", button => {
						const type = button.link[1];
						if (_status.event.att > 0) {
							if (!_status.event.used || type) {
								return 1 + Math.random();
							}
							return 0;
						}
						return type ? 0 : 1 + Math.random();
					})
					.set("used", player.getHistory("useSkill", evt => evt.skill === "tyfuhan").length > 0)
					.set("att", get.attitude(target, _status.currentPhase))
					.forResult();
				event.result = {
					bool: result.bool,
					targets: [target],
					cost_data: result.links?.[0],
				};
			} else {
				event.result = { bool: false };
			}
		},
		async content(event, trigger, player) {
			const cost = event.cost_data;
			if (cost[1]) {
				await player.enableEquip(cost[0]);
			} else {
				await player.disableEquip(cost[0]);
			}
		},
		group: "tyfuhan_draw",
		subSkill: {
			draw: {
				trigger: {
					global: "phaseEnd",
				},
				filter(event, player) {
					if (!_status.currentPhase || _status.currentPhase.countCards("h") >= _status.currentPhase.maxHp) {
						return false;
					}
					return player.getHistory("useSkill", evt => evt.skill === "tyfuhan").length;
				},
				forced: true,
				locked: true,
				logTarget: () => _status.currentPhase,
				async content(event, trigger, player) {
					await event.targets[0].drawTo(event.targets[0].maxHp);
				},
			},
		},
	},
	tychende: {
		enable: "phaseUse",
		filterCard: true,
		selectCard: [2, Infinity],
		filter(event, player) {
			return player.countCards("h") > 1;
		},
		check(card) {
			const player = get.player();
			if (ui.selected.cards.length >= 2) {
				return 0;
			}
			if (player.getUseValue(card)) {
				return 10 - get.value(card);
			}
			return 6 - get.value(card);
		},
		position: "h",
		lose: false,
		delay: false,
		discard: false,
		filterTarget: lib.filter.notMe,
		allowChooseAll: true,
		async content(event, trigger, player) {
			const target = event.target;
			const cards = event.cards;
			await player.showCards(`${get.translation(player)}发动了【臣德】`, cards);
			await player.give(cards, target, true);
			const list = [];
			for (const card of cards) {
				if (player.hasUseTarget(card, true, true) && ["trick", "basic"].includes(get.type(card))) {
					list.push([get.type(card), "", get.name(card, false), get.nature(card, false)]);
				}
			}
			if (!list.length) {
				return;
			}
			const result = await player
				.chooseButton(["臣德：是否视为使用其中一张？", [list, "vcard"]])
				.set("ai", button => get.player().getUseValue(button.link[2]))
				.forResult();
			if (result.bool) {
				await player.chooseUseTarget({ name: result.links[0][2], nature: result.links[0][3] }, true);
			}
		},
		ai: {
			order: 6,
			result: {
				target: 1,
			},
		},
	},
	tywansu: {
		trigger: {
			global: ["useCard", "damageBefore"],
		},
		filter(event, player) {
			if (!event.card || !get.is.virtualCard(event.card)) {
				return false;
			}
			if (event.name === "useCard") {
				return game.players.some(target => target.hasDisabledSlot());
			}
			return true;
		},
		forced: true,
		logTarget(event, player) {
			if (event.name === "useCard") {
				return game.players.filter(target => target.hasDisabledSlot());
			}
			return event.player;
		},
		async content(event, trigger, player) {
			if (trigger.name === "useCard") {
				trigger.directHit.addArray(event.targets);
			} else {
				trigger.cancel();
				trigger.player.loseHp(trigger.num);
			}
		},
		ai: {
			jueqing: true,
		},
	},
};

export const translate = {
	ty_sunquan: "桃孙权",
	ty_sunquan_prefix: "桃",
	tyfuhan: "辅汉",
	tyfuhan_info: "当你获得其他角色的手牌后/其他角色获得你的手牌后，该角色可以废除/恢复你的一个装备栏。一名角色的回合结束时，若你本回合发动过【辅汉】，你令当前回合角色将手牌摸至体力上限。",
	tychende: "臣德",
	tychende_info: "出牌阶段，你可以展示并交给其他角色至少两张手牌，然后你可以视为使用其中一张基本牌或普通锦囊牌。",
	tywansu: "完夙",
	tywansu_info: "锁定技，有装备栏被废除的角色不能响应虚拟牌；一张虚拟牌即将造成的伤害视为体力流失。",
};

export const characterTitle = {
	ty_sunquan: "大汉吴王",
};

export const characterIntro = {
	ty_sunquan: "公元二百二十四年，先主挟夷陵之余威，挥师东进，直捣吴都建邺，吴主孙权并大都督陆逊，见事不可为，率群臣出降。江东膏腴之地，自此尽入炎汉彀中。先主既克建邺，颁诏大赦，广开言路，招揽贤才。更约法三章，施以宽政，留其旧制，以安民心。<br>先主此举，旨在抚慰江南，彰大汉仁德。吴地上下，无不感激涕零。自此六郡归心，昔日之敌，融为一炉。上下一心，共图国泰民安，传为一时佳话。",
};

export const rank = "b";

export const rarity = "rare";
