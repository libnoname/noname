import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yanrou: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["choutao", "xiangshu"],
	},
};

export const skill = {
	//闫柔
	choutao: {
		audio: 2,
		trigger: {
			player: "useCard",
			target: "useCardToTargeted",
		},
		filter(event, player) {
			if (event.card.name !== "sha" || !event.player.isIn()) {
				return false;
			}
			if (player === event.player) {
				return player.hasCard(card => lib.filter.cardDiscardable(card, player, "choutao"), "he");
			}
			return event.player.hasCard(card => lib.filter.canBeDiscarded(card, player, event.player), "he");
		},
		check(event, player) {
			if (player === event.player) {
				if (!player.hasCard(card => get.value(card) <= 5, "he")) {
					return false;
				}
				for (const target of event.targets) {
					const effect = get.damageEffect(target, player, player);
					if (effect < 0) {
						return false;
					}
					if (target.hasShan() && effect > 0) {
						return true;
					}
				}
				let hasSha = false;
				return (
					player.getCardUsable({ name: "sha" }) <= 0 &&
					player.hasCard(card => {
						if (!hasSha && get.name(card) === "sha" && player.getUseValue(card) > 0) {
							hasSha = true;
							return false;
						}
						return hasSha && get.value(card) <= 5;
					}, "hs")
				);
			}
			const discardEffect = get.effect(event.player, { name: "guohe_copy2" }, player, player);
			const damageEffect = get.damageEffect(player, event.player, player);
			if (!player.hasShan()) {
				return discardEffect > 0;
			}
			if (damageEffect > 0) {
				return discardEffect > 0;
			}
			return player.hp > 2 && damageEffect < discardEffect;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			if (player !== game.me && !player.isOnline() && !player.isUnderControl()) {
				await game.delayx();
			}
			if (player === trigger.player) {
				await player.chooseToDiscard({
					position: "he",
					forced: true,
					ai: card => {
						const player = _status.event.player;
						let value = player.getUseValue(card);
						if (get.name(card) === "sha" && player.getUseValue(card) > 0) {
							value += 5;
						}
						return 20 - value;
					},
				});
			} else {
				await player.discardPlayerCard({
					target: trigger.player,
					forced: true,
					position: "he",
				});
			}
			trigger.directHit.addArray(game.players);
			if (player === trigger.player && trigger.addCount !== false) {
				trigger.addCount = false;
				const stat = player.getStat().card;
				const name = trigger.card.name;
				if (typeof stat[name] === "number") {
					stat[name]--;
				}
			}
		},
	},
	xiangshu: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		limited: true,
		skillAnimation: true,
		animationColor: "gray",
		filter(event, player) {
			return (player.getStat("damage") ?? 0) > 0 && game.hasPlayer(current => current.isDamaged());
		},
		async cost(event, trigger, player) {
			const num = Math.min(5, player.getStat("damage") ?? 0);
			const result = await player
				.chooseTarget({
					prompt: "是否发动限定技【襄戍】？",
					prompt2: `令一名角色回复${num}点体力并摸${get.cnNumber(num)}张牌`,
					filterTarget: (card, player, target) => target.isDamaged(),
					ai: target => {
						const att = get.attitude(player, target);
						if (att > 0 && num >= Math.min(player.hp, 2)) {
							return att * Math.sqrt(target.getDamagedHp());
						}
						return 0;
					},
				})
				.forResult();
			event.result = {
				bool: result.bool,
				targets: result.targets,
				cost_data: num,
			};
		},
		async content(event, trigger, player) {
			const num = event.cost_data;
			const target = event.targets[0];
			player.awakenSkill(event.name);
			await target.recover(num);
			await target.draw(num);
			if (player !== target) {
				player.addExpose(0.2);
			}
		},
	},
};

export const translate = {
	yanrou: "阎柔",
	choutao: "仇讨",
	choutao_info: "当你使用【杀】时，或成为【杀】的目标后，你可以弃置此【杀】使用者的一张牌，令此【杀】不可被响应。若你是此【杀】的使用者，则你令此【杀】不计入次数限制。",
	xiangshu: "襄戍",
	xiangshu_info: "限定技，结束阶段开始时，若你本回合内造成过伤害，则你可以选择一名已受伤的角色。该角色回复X点体力并摸X张牌（X为你本回合内造成的伤害值总和且至多为5）。",
	"#choutao1": "大恨深仇，此剑讨之！",
	"#choutao2": "是非恩怨，此役决之！",
	"#xiangshu1": "得道多襄，为公是瞻！",
	"#xiangshu2": "愿为中原，永戍北疆！",
	"#yanrou:die": "寒风折戍矛，铁衣裹枯骨……",
};

export const characterTitle = {
	yanrou: "冠玉啸北",
};

export const characterIntro = {
	yanrou: "阎柔（生卒年不详），燕国广阳（今北京市附近）人。三国时期曹魏名将。年少时曾被乌丸、鲜卑俘虏，后来却得到他们的信任。刘虞死后，阎柔被鲜于辅等推举为乌丸司马，联系鲜卑为刘虞报仇，和公孙瓒对抗。在官渡之战时归曹操，拜护乌丸校尉，对曹操讨伐乌丸有功，赐爵关内侯。曹操待其如子，曹丕也视其如亲兄弟，阎柔坐镇北方，统帅幽州兵马，抗击胡人的入侵。曹丕即位后，阎柔被拜为度辽将军。",
};

export const rank = "b";

export const rarity = "rare";
