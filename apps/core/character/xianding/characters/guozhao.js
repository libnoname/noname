import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	guozhao: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["pianchong", "zunwei"],
	},
};

export const skill = {
	//郭照
	pianchong: {
		audio: 2,
		trigger: { player: "phaseDrawBegin1" },
		filter(event, player) {
			return !event.numFixed;
		},
		check(event, player) {
			return player.getStorage("pianchong_effect").length < 2 || event.num <= 2;
		},
		async content(event, trigger, player) {
			trigger.changeToZero();
			const cards = [];
			const card1 = get.cardPile2(card => get.color(card, false) === "red");
			if (card1) {
				cards.push(card1);
			}
			const card2 = get.cardPile2(card => get.color(card, false) === "black");
			if (card2) {
				cards.push(card2);
			}
			if (cards.length) {
				await player.gain(cards, "gain2");
			}
			const effect = `${event.name}_effect`;
			const { control } = await player
				.chooseControl("red", "black")
				.set("prompt", "偏宠：请选择一种颜色。直至你的下回合开始时，失去该颜色的一张牌后，从牌堆获得另一种颜色的一张牌。")
				.set("ai", () => {
					const { player, effect, controls } = get.event();
					if (!effect.length) {
						let red = 0;
						let black = 0;
						const cards = player.getCards("he");
						for (const i of cards) {
							let add = 1;
							const color = get.color(i, player);
							if (get.position(i) === "e") {
								add = 0.5;
							} else if (get.name(i, player) !== "sha" && player.hasValueTarget(i)) {
								add = 1.5;
							}
							if (color === "red") {
								red += add;
							} else {
								black += add;
							}
						}
						if (black > red) {
							return "black";
						}
						return "red";
					} else if (effect.length === 1) {
						return controls.remove(effect[0])[0];
					} else {
						return controls.randomGet();
					}
				})
				.set("effect", player.getStorage(effect))
				.forResult();
			if (!["red", "black"].includes(control)) {
				return;
			}
			player.markAuto(effect, control);
			player.addTempSkill(effect, { player: "phaseBeginStart" });
			player.popup(control, control === "red" ? "fire" : "thunder");
			game.log(player, "声明了", `#y${get.translation(control)}`);
		},
		subSkill: {
			effect: {
				audio: "pianchong",
				trigger: {
					player: "loseAfter",
					global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
				},
				forced: true,
				charlotte: true,
				onremove: true,
				filter(event, player) {
					const evt = event.getl(player);
					return evt?.cards2?.some(card => player.getStorage("pianchong_effect").includes(get.color(card, player)));
				},
				async content(event, trigger, player) {
					const cardsx = trigger
						.getl(player)
						.cards2.filter(card => player.getStorage(event.name).includes(get.color(card, player)))
						.slice(0);
					const cards = [];
					while (cardsx.length) {
						const precard = cardsx.shift();
						const card = get.cardPile2(card => !cards.includes(card) && get.color(card, false) !== get.color(precard, false));
						if (card) {
							cards.push(card);
						} else {
							break;
						}
					}
					if (cards.length) {
						await player.gain(cards, "gain2", false);
					}
				},
				mark: true,
				intro: { content: "失去一张$牌后，从牌堆中获得一张与此牌颜色不同的牌" },
			},
		},
		ai: { threaten: 4.8 },
	},
	zunwei: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			const storage = player.getStorage("zunwei");
			return storage.length < 3 && game.hasPlayer(current => (player.isDamaged() && current.getHp() > player.getHp() && !storage.includes(0)) || (current.countCards("h") > player.countCards("h") && !storage.includes(1)) || (current.countCards("e") > player.countCards("e") && !storage.includes(2)));
		},
		chooseButton: {
			dialog(event, player) {
				const list = ["选择体力值大于你的一名角色", "选择手牌数大于你的一名角色", "选择装备数大于你的一名角色"];
				const choiceList = ui.create.dialog("尊位：请选择一项", "forcebutton", "hidden");
				choiceList.add([
					list.map((item, i) => {
						if (player.getStorage("zunwei").includes(i)) {
							item = `<span style="text-decoration: line-through;">${item}</span>`;
						}
						return [i, item];
					}),
					"textbutton",
				]);
				return choiceList;
			},
			filter(button) {
				const player = get.player();
				if (player.getStorage("zunwei").includes(button.link)) {
					return false;
				}
				if (button.link === 0) {
					if (!player.isDamaged()) {
						return false;
					}
					return game.hasPlayer(current => current.getHp() > player.getHp());
				}
				if (button.link === 1) {
					return game.hasPlayer(current => current.countCards("h") > player.countCards("h"));
				}
				if (button.link === 2) {
					return game.hasPlayer(current => current.countCards("e") > player.countCards("e"));
				}
			},
			backup(links) {
				const next = get.copy(lib.skill.zunwei.backups[links[0]]);
				next.audio = "zunwei";
				next.filterCard = () => false;
				next.selectCard = -1;
				return next;
			},
			check(button) {
				const player = _status.event.player;
				switch (button.link) {
					case 0: {
						const target = game.findPlayer(current => current.isMaxHp());
						return (Math.min(target.hp, player.maxHp) - player.hp) * 2;
					}
					case 1: {
						const target = game.findPlayer(current => current.isMaxHandcard());
						return Math.min(5, target.countCards("h") - player.countCards("h")) * 0.8;
					}
					case 2: {
						const target = game.findPlayer(current => current.isMaxEquip());
						return (target.countCards("e") - player.countCards("e")) * 1.4;
					}
				}
			},
			prompt(links) {
				return ["选择一名体力值大于你的其他角色，将体力值回复至与其相同", "选择一名手牌数大于你的其他角色，将手牌数摸至与其相同", "选择一名装备区内牌数大于你的其他角色，依次使用牌堆中的装备牌，直到装备数与其相同"][links[0]];
			},
		},
		backups: [
			{
				filterTarget(card, player, target) {
					if (player.isHealthy()) {
						return false;
					}
					return target.hp > player.hp;
				},
				async content(event, trigger, player) {
					const { target } = event;
					const recoverEvent = player.recover(target.hp - player.hp);
					if (!player.storage.zunwei) {
						player.storage.zunwei = [];
					}
					player.storage.zunwei.add(0);
					await recoverEvent;
				},
				ai: {
					order: 10,
					result: {
						player(player, target) {
							return Math.min(target.hp, player.maxHp) - player.hp;
						},
					},
				},
			},
			{
				filterTarget(card, player, target) {
					return target.countCards("h") > player.countCards("h");
				},
				async content(event, trigger, player) {
					const { target } = event;
					const drawEvent = player.draw(Math.min(5, target.countCards("h") - player.countCards("h")));
					if (!player.storage.zunwei) {
						player.storage.zunwei = [];
					}
					player.storage.zunwei.add(1);
					await drawEvent;
				},
				ai: {
					order: 10,
					result: {
						player(player, target) {
							return Math.min(5, target.countCards("h") - player.countCards("h"));
						},
					},
				},
			},
			{
				filterTarget(card, player, target) {
					return target.countCards("e") > player.countCards("e");
				},
				async content(event, trigger, player) {
					const { target } = event;
					if (!player.storage.zunwei) {
						player.storage.zunwei = [];
					}
					player.storage.zunwei.add(2);
					for (let num = 1; num <= 5; num++) {
						if (num > 1 && (!target.isIn() || player.countCards("e") >= target.countCards("e"))) {
							break;
						}
						const type = `equip${num}`;
						if (!player.hasEmptySlot(type)) {
							continue;
						}
						const card = get.cardPile2(card => get.subtype(card, false) === type && player.canUse(card, player));
						if (card) {
							await player.chooseUseTarget({
								card,
								forced: true,
								nopopup: true,
							});
						}
					}
				},
				ai: {
					order: 10,
					result: {
						player(player, target) {
							return target.countCards("e") - player.countCards("e");
						},
					},
				},
			},
		],
		ai: {
			order: 10,
			result: {
				player: 1,
			},
		},
	},
};

export const translate = {
	guozhao: "郭照",
	pianchong: "偏宠",
	pianchong_info: "摸牌阶段开始时，你可放弃摸牌。若如此做，你从牌堆中获得一张红色牌和一张黑色牌。然后你选择一种颜色。你的下回合开始前，当你失去该颜色的一张牌后，你从牌堆中获得另一种颜色的一张牌。",
	zunwei: "尊位",
	zunwei_backup: "尊位",
	zunwei_info: "出牌阶段限一次，你可选择本局游戏内未选择过的一项：①若你已受伤，则你可以选择一名体力值大于你的其他角色，你将体力值回复至X（X为你的体力上限与其体力值中的较小值）②选择一名手牌数大于你的其他角色，你将手牌数摸至与其相同（至多摸五张）③选择一名装备区内牌数大于你的其他角色。你令X=1。若你装备区内的('equip'+X)栏为空，则你使用牌堆中的一张副类别为('equip'+X)，且能对自己使用的装备牌。你令X+1。若X不大于5，且你装备区内的牌数仍小于目标角色，则你重复此流程。",
	"#pianchong1": "得陛下怜爱，恩宠不衰。",
	"#pianchong2": "谬蒙圣恩，光授殊宠。",
	"#zunwei1": "处尊居显，位极椒房。",
	"#zunwei2": "自在东宫，及即尊位。",
	"#guozhao:die": "我的出身，不配为后？",
};

export const characterTitle = {
	guozhao: "碧海青天",
};

export const characterIntro = {
	guozhao: "郭照，电视剧《军师联盟》中的女主角之一，由唐艺昕饰演。原型为文德皇后郭氏（字女王），魏国皇后，张春华的义妹，深爱曹丕，替甄宓抚育曹叡，因甄宓之死被曹叡记恨，曹丕死后，成为皇太后，被曹叡逼上死路。自尽身亡。",
};

export const rank = "b";

export const rarity = "rare";
