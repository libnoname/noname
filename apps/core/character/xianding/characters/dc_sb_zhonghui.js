import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_sb_zhonghui: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["dcsbjinglian", "dcsbxieshu", "dcsbzongzi"],
		clans: ["颍川钟氏"],
	},
};

export const skill = {
	//谋钟会
	dcsbjinglian: {
		audio: 2,
		trigger: { global: "phaseEnd" },
		filter(event, player) {
			return player.getHistory("lose").flatMap(evt => evt.cards2).length > 1;
		},
		async content(event, trigger, player) {
			let result = await player.draw({ num: 3 }).forResult();
			if (!result?.cards?.length) {
				return;
			}
			const cards = result.cards.filter(card => (get.type(card) === "equip" || lib.skill.xunshi.isXunshi(card)) && player.getDiscardableCards(player, "he").includes(card));
			const num = Math.min(
				cards.length,
				game.countPlayer(current => current !== player)
			);
			if (cards?.length && num > 0) {
				result = await player
					.chooseTarget({
						prompt: `精练：弃置${get.translation(cards)}并对${num}名其他角色各造成1点伤害`,
						filterTarget: lib.filter.notMe,
						selectTarget: num,
						ai(target) {
							return get.damageEffect(target, get.player(), get.player());
						},
					})
					.forResult();
				if (result?.bool && result.targets?.length) {
					await player.modedDiscard({ cards });
					const targets = result.targets.sortBySeat();
					player.line(targets);
					await game.doAsyncInOrder(targets, async target => {
						await target.damage();
					});
				}
			}
		},
	},
	dcsbxieshu: {
		audio: 2,
		trigger: { player: "useCardToPlayered" },
		usable(skill, player) {
			return player.storage[skill] ? Infinity : 1;
		},
		filter(event, player) {
			return event.targets?.some(target => target !== player && target.hasGainableCards(player, "he")) && event.isFirstTarget;
		},
		async cost(event, trigger, player) {
			const targets = trigger.targets.filter(target => target !== player && target.hasGainableCards(player, "he"));
			event.result = await player
				.chooseTarget({
					prompt: get.prompt(event.skill),
					prompt2: "令此牌对其中一个目标无效并获得其一张牌",
					filterTarget(card, player, target) {
						return get.event().targets.includes(target);
					},
					ai(target) {
						const player = get.player();
						const trigger = get.event().getTrigger();
						return -get.effect(target, trigger.card, player, player) + get.effect(target, { name: "shunshou_copy2" }, player, player);
					},
				})
				.set("targets", targets)
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			trigger.getParent().excluded.push(target);
			if (target.hasGainableCards(player, "he")) {
				await player.gainPlayerCard({ target, position: "he", forced: true });
			}
		},
	},
	dcsbzongzi: {
		audio: 2,
		juexingji: true,
		forced: true,
		skillAnimation: true,
		animationColor: "wood",
		derivation: "dcsbjinhuo",
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return player.getAllHistory("damage").reduce((a, evt) => a + evt.num, 0) + player.getAllHistory("sourceDamage").reduce((a, evt) => a + evt.num, 0) >= 3;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.gainMaxHp();
			await player.recover();
			const list = ["选项一"];
			const choiceList = [`失去${get.poptip("dcsbjinglian")}并获得${get.poptip("dcsbjinhuo")}`, `令${get.poptip("dcsbxieshu")}取消次数限制`];
			if (player.hasSkill("dcsbxieshu", null, null, false) && !player.storage.dcsbxieshu) {
				list.push("选项二");
			}
			const result =
				list.length > 1
					? await player
							.chooseControl({
								controls: list,
								choiceList,
								prompt: "纵恣：请选择一项",
								ai() {
									return get.event().controls.slice().randomGet();
								},
							})
							.forResult()
					: { control: list[0] };
			if (typeof result?.control === "string") {
				if (result.control === "选项一") {
					await player.gainMaxHp();
					await player.changeSkills(["dcsbjinhuo"], ["dcsbjinglian"]);
				} else {
					player.setStorage("dcsbxieshu", true, true);
				}
			}
		},
	},
	dcsbjinhuo: {
		audio: 2,
		trigger: {
			global: ["gainEnd", "loseAsyncEnd"],
		},
		getIndex(event, player) {
			if (event.name === "loseAsync" && event.type !== "gain") {
				return [];
			}
			if (!event.getl || !event.getg) {
				return [];
			}
			const cardsx = event.getl(player)?.cards2;
			const cardsy = event.getg(player);
			return game
				.filterPlayer(current => {
					if (current === player) {
						return false;
					}
					if (cardsx?.length) {
						const cards = event.getg?.(current);
						if (cards?.length && cards.some(card => cardsx.includes(card))) {
							return true;
						}
					}
					if (cardsy?.length) {
						const evt = event.getl?.(current);
						if (evt?.cards2?.length && evt.cards2.some(card => cardsy.includes(card))) {
							return true;
						}
					}
					return false;
				})
				.sortBySeat();
		},
		filter(event, player) {
			return player.countCards("h") < player.maxHp;
		},
		async content(event, trigger, player) {
			await player.drawTo(player.maxHp);
			const target = event.indexedData;
			if (target?.isIn() && player.countCards("h") > target.countCards("h")) {
				player.line(target);
				target.addTempSkill(`${event.name}_fengyin`);
			}
		},
		subSkill: { fengyin: { charlotte: true, inherit: "fengyin" } },
	},
};

export const translate = {
	dc_sb_zhonghui: "新杀谋钟会",
	dc_sb_zhonghui_prefix: "新杀谋",
	dcsbjinglian: "精练",
	dcsbjinglian_info: "每个回合结束时，若你本回合至少失去过两张牌，则你可以摸三张牌。若摸的牌里有装备牌或多目标锦囊牌，则你可弃置之并对至多等量名其他角色各造成1点伤害。",
	dcsbxieshu: "挟术",
	dcsbxieshu_info: "每回合限一次，你使用牌指定其他角色为目标后，你可令此牌对其中一个目标无效并获得其一张牌。",
	dcsbzongzi: "纵恣",
	dcsbzongzi_info: `觉醒技，准备阶段，若你本局游戏已造成或受到共计至少3点伤害，则你加1点体力上限，回复1点体力，然后你选择一项：1.再增加1点体力上限，失去${get.poptip("dcsbjinglian")}并获得${get.poptip("dcsbjinhuo")}；2.令${get.poptip("dcsbxieshu")}取消次数限制。`,
	dcsbjinhuo: "矜祸",
	dcsbjinhuo_info: "你获得其他角色或其他角色获得你的牌时，你可将手牌摸至体力上限。然后若你的手牌数比该角色多，其本回合非锁定技失效。",
	"#dcsbjinglian1": "何为魏阙堂中客？我本司马座上卿！",
	"#dcsbjinglian2": "晋道之昌将始，会敢不殚精竭虑！",
	"#dcsbxieshu1": "朝堂如渊，某立崖畔，何敢问高深？",
	"#dcsbxieshu2": "欲使其亡，先令其狂，而后摧之。",
	"#dcsbzongzi1": "艾艾言不能顺，功功皆出我谋！",
	"#dcsbzongzi2": "天下才俊，能及吾者，岂新野牧犊尔！",
	"#dcsbjinhuo1": "独统大众，功名盖世，不可复为人下！",
	"#dcsbjinhuo2": "事成，可得天下，事不成，亦不失作刘备也。",
	"#dc_sb_zhonghui:die": "我谋无恙，实天不助我！",
};

export const dynamicTranslate = {
	dcsbxieshu(player, skill) {
		const usable = player.storage[skill] ? "" : "每回合限一次，";
		return `${usable}你使用牌指定其他角色为目标后，你可令此牌对其中一个目标无效并获得其一张牌。`;
	},
};

export const characterTitle = {
	dc_sb_zhonghui: "诡策凌云",
};

export const rank = "bp";

export const rarity = "epic";
