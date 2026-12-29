import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	duyu: {
		sex: "male",
		group: "jin",
		hp: 4,
		skills: ["sanchen", "zhaotao"],
	},
};

export const skill = {
	sanchen: {
		audio: 2,
		usable(skill, player) {
			return 1 + player.countMark("sanchen_add");
		},
		enable: "phaseUse",
		filter(event, player) {
			const stat = player.getStat("sanchen");
			return game.hasPlayer(current => !stat?.includes(current));
		},
		filterTarget(card, player, target) {
			const stat = player.getStat("sanchen");
			return !stat?.includes(target);
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const stat = player.getStat();
			const grantBonus = async () => {
				await target.draw();
				player.addTempSkill(`${event.name}_add`, "phaseUseAfter");
				player.addMark(`${event.name}_add`, 1, false);
				if (get.mode() === "guozhan") {
					player.addTempSkills("pozhu");
				}
			};
			stat.sanchen ??= [];
			stat.sanchen.push(target);
			if (get.mode() !== "guozhan") {
				player.addMark("sanchen", 1, false);
			}
			await target.draw(3);
			if (!target.countCards("he")) {
				await grantBonus();
				return;
			}
			const result = await target
				.chooseToDiscard({
					selectCard: 3,
					position: "he",
					forced: true,
					ai(card) {
						const list = ui.selected.cards.map(card => get.type2(card));
						if (!list.includes(get.type2(card))) {
							return 7 - get.value(card);
						}
						return -get.value(card);
					},
				})
				.forResult();
			if (!result.bool || !result.cards?.length) {
				await grantBonus();
				return;
			}
			const list = [];
			for (const card of result.cards) {
				list.add(get.type2(card));
			}
			if (list.length === result.cards.length) {
				await grantBonus();
			}
		},
		ai: {
			order: 9,
			threaten: 1.7,
			result: {
				target(player, target) {
					if (target.hasSkillTag("nogain")) {
						return 0.1;
					}
					return Math.sqrt(target.countCards("he"));
				},
			},
		},
		intro: {
			content: "已发动过#次技能",
		},
		marktext: "陈",
		subSkill: {
			add: {
				charlotte: true,
				onremove: true,
			},
		},
	},
	zhaotao: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		juexingji: true,
		forbid: ["guozhan"],
		skillAnimation: true,
		animationColor: "thunder",
		filter(event, player) {
			return player.countMark("sanchen") > 2;
		},
		async content(event, _trigger, player) {
			player.awakenSkill(event.name);
			await player.loseMaxHp();
			await player.addSkills("pozhu");
		},
		derivation: "pozhu",
		ai: {
			combo: "sanchen",
		},
	},
	pozhu: {
		audio: 2,
		enable: "phaseUse",
		viewAs: { name: "chuqibuyi" },
		viewAsFilter(player) {
			return player.hasCards("hs");
		},
		filterCard: true,
		position: "hs",
		check(card) {
			return 7 - get.value(card);
		},
		group: "pozhu2",
	},
	pozhu2: {
		trigger: { player: "useCardAfter" },
		charlotte: true,
		silent: true,
		sourceSkill: "pozhu",
		filter(event, player) {
			return event.skill === "pozhu" && (get.mode() === "guozhan" || !player.hasHistory("sourceDamage", evt => evt.card === event.card));
		},
		async content(_event, _trigger, player) {
			player.tempBanSkill("pozhu");
		},
	},
};

export const translate = {
	duyu: "晋杜预",
	duyu_prefix: "晋",
	sanchen: "三陈",
	sanchen_info: `出牌阶段限一次。你可选择一名本回合内未选择过的角色。其摸三张牌，然后弃置三张牌。若其未以此法弃置牌或以此法弃置的牌的类别均不相同，则其摸一张牌且此技能于此阶段内使用次数上限+1。`,
	sanchen_info_guozhan: `出牌阶段，你可选择一名本回合内未选择过的角色。其摸三张牌，然后弃置三张牌。若其未以此法弃置牌或以此法弃置的牌的类别均不相同，则其摸一张牌且你获得技能${get.poptip("pozhu")}直到回合结束。否则你本阶段内不能再发动此技能。`,
	zhaotao: "昭讨",
	zhaotao_info: `觉醒技，准备阶段，若你本局游戏内发动${get.poptip("sanchen")}的次数大于2，则你减1点体力上限并获得${get.poptip("pozhu")}。`,
	pozhu: "破竹",
	pozhu_info: `出牌阶段，你可以将一张手牌当做${get.poptip("chuqibuyi")}使用。若你未因此牌造成过伤害，则你不能再发动此技能直到回合结束。`,
	pozhu_info_guozhan: `出牌阶段限一次，你可以将一张手牌当做${get.poptip("chuqibuyi")}使用。`,
	"#sanchen1": "陈书弼国，当一而再、再而三。",
	"#sanchen2": "勘除弼事，三陈而就。",
	"#zhaotao1": "奉诏伐吴，定鼎东南！",
	"#zhaotao2": "三陈方得诏，一股下孙吴！",
	"#duyu:die": "金瓯尚缺，死难瞑目……",
	"#pozhu1": "攻其不备，摧枯拉朽！",
	"#pozhu2": "势如破竹，铁锁横江亦难挡！",
};

export const characterTitle = {
	duyu: "文成武德",
};

export const characterIntro = {
	duyu: "杜预（222年－285年），字元凯，京兆郡杜陵县（今陕西西安）人，中国魏晋时期军事家、经学家、律学家，曹魏散骑常侍杜恕之子。杜预初仕曹魏，任尚书郎，后成为权臣司马昭的幕僚，封丰乐亭侯。西晋建立后，历任河南尹、安西军司、秦州刺史、度支尚书等职。咸宁四年（278年）接替羊祜出任镇南大将军，镇守荆州。他积极备战，支持晋武帝司马炎对孙吴作战，并在咸宁五年（279年）成为晋灭吴之战的统帅之一。战后因功进封当阳县侯，仍镇荆州。太康五年（285年），杜预被征入朝，拜司隶校尉，途中于邓县逝世，终年六十三岁。获赠征南大将军、开府仪同三司，谥号为成。杜预耽思经籍，博学多通，多有建树，时誉为“杜武库”。著有《春秋左氏传集解》及《春秋释例》等。为明朝之前唯一一个同时进入文庙和武庙之人。",
};

export const rank = "bp";

export const rarity = "rare";
