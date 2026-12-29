import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_zhouchu: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["twguoyi", "twchuhai"],
		dieAudios: ["zhouchu"],
	},
};

export const skill = {
	//周处
	twguoyi: {
		audio: "zhangming",
		trigger: { player: "useCardToTargeted" },
		filter(event, player) {
			if (event.target === player || (event.card.storage && event.card.storage.twguoyi)) {
				return false;
			}
			return (event.card.name === "sha" || get.type(event.card) === "trick") && (event.target.isMaxHp() || event.target.isMaxHandcard() || player.countCards("h") <= player.getDamagedHp() + 1);
		},
		check(event, player) {
			return get.attitude(player, event.target) <= 0;
		},
		logTarget: "target",
		group: "twguoyi_reuse",
		async content(event, trigger, player) {
			const bool1 = trigger.target.isMaxHp() || trigger.target.isMaxHandcard();
			const bool2 = player.countCards("h") <= player.getDamagedHp() + 1;
			let result;
			if (!trigger.target.hasCards("he")) {
				result = { index: 0 };
			} else {
				result = await trigger.target
					.chooseControl({
						choiceList: ["本回合不能使用或打出手牌", `弃置${get.cnNumber(player.getDamagedHp() + 1)}张牌`],
						ai(_event, player) {
							if (player.countCards("h") <= player.getHandcardLimit()) {
								return 0;
							}
							return 1;
						},
					})
					.forResult();
			}

			player.addTempSkill(`twguoyi_${result.index}`);
			if (result.index === 0) {
				trigger.target.addTempSkill("twguoyi_hand");
			} else {
				await trigger.target.chooseToDiscard({
					position: "he",
					selectCard: player.getDamagedHp() + 1,
					forced: true,
				});
			}
			if ((bool1 && bool2) || (player.hasSkill("twguoyi_0") && player.hasSkill("twguoyi_1"))) {
				if (!trigger.getParent().twguoyi_reuse) {
					trigger.getParent().twguoyi_reuse = {
						name: trigger.card.name,
						nature: trigger.card.nature,
						isCard: true,
						storage: { twguoyi: true },
					};
				}
			}
		},
		subSkill: {
			0: { charlotte: true },
			1: { charlotte: true },
			hand: {
				charlotte: true,
				mark: true,
				intro: { content: "不能使用或打出手牌" },
				mod: {
					cardEnabled2(card) {
						if (get.position(card) === "h") {
							return false;
						}
					},
				},
			},
			reuse: {
				charlotte: true,
				trigger: { player: "useCardAfter" },
				filter(event, player) {
					return event.twguoyi_reuse;
				},
				direct: true,
				async content(event, trigger, player) {
					const card = trigger.twguoyi_reuse;
					for (const target of trigger.targets) {
						if (!target.isIn() || !player.canUse(card, target, false)) {
							return;
						}
					}
					if (trigger.addedTarget && !trigger.addedTarget.isIn()) {
						return;
					}
					if (trigger.addedTargets && trigger.addedTargets.length) {
						for (const target of trigger.addedTargets) {
							if (!target.isIn()) {
								return;
							}
						}
					}
					const next = player.useCard({
						card: get.copy(card),
						targets: trigger.targets,
						addCount: false,
					});
					if (trigger.addedTarget) {
						next.addedTarget = trigger.addedTarget;
					}
					if (trigger.addedTargets && trigger.addedTargets.length) {
						next.addedTargets = trigger.addedTargets.slice(0);
					}
					await next;
				},
			},
		},
	},
	twchuhai: {
		audio: ["xianghai1.mp3", "xianghai2.mp3", "chuhai1.mp3", "chuhai2.mp3", "chuhai3.mp3"],
		trigger: { global: "phaseEnd" },
		logAudio: () => 4,
		filter(event, player) {
			const targets = [];
			player.getHistory("sourceDamage", evt => {
				if (player !== evt.player && evt._dyinged) {
					targets.add(evt.player);
				}
			});
			return targets.length >= 2;
		},
		forced: true,
		locked: false,
		dutySkill: true,
		skillAnimation: true,
		animationColor: "wood",
		group: "twchuhai_lose",
		async content(event, trigger, player) {
			game.log(player, "成功完成使命");
			player.awakenSkill("twchuhai");
			if (!player.isDisabledJudge()) {
				await player.disableJudge();
			}
			for (let current = player.next; current !== player; current = current.next) {
				if (!current.hasCards("he")) {
					continue;
				}
				const result = await current
					.chooseCard({
						prompt: `交给${get.translation(player)}一张牌`,
						position: "he",
						forced: true,
						ai: get.disvalue2,
					})
					.forResult();
				if (!result.bool || !result.cards?.length) {
					continue;
				}
				await current.give(result.cards, player);
			}
		},
		subSkill: {
			lose: {
				audio: "chuhai3.mp3",
				trigger: {
					global: ["gainAfter", "loseAsyncAfter"],
				},
				forced: true,
				dutySkill: true,
				filter(event, player) {
					const cards = event.getg(player);
					if (!cards.length) {
						return false;
					}
					return game.hasPlayer(current => {
						if (current === player) {
							return false;
						}
						const evt = event.getl(current);
						return Boolean(evt?.cards?.length);
					});
				},
				async content(event, trigger, player) {
					const cards = trigger.getg(player);
					if (!cards.length) {
						return;
					}
					const result = await player
						.chooseCard({
							position: "h",
							prompt: "除害：将其中一张得到的牌置入弃牌堆",
							forced: true,
							filterCard: card => _status.event.cards?.includes(card),
							ai: card => -get.value(card),
						})
						.set("cards", cards)
						.forResult();
					if (!result.bool) {
						return;
					}
					await player.loseToDiscardpile({ cards: result.cards });
				},
			},
		},
	},
};

export const translate = {
	tw_zhouchu: "TW周处",
	tw_zhouchu_prefix: "TW",
	twguoyi: "果毅",
	twguoyi_info: `当你不因此技能使用【杀】或普通锦囊牌指定一名其他角色为目标后，若其体力值或手牌数最大，或你的手牌数不大于X（X为你已损失的体力值+1），你可令其选择一项：1.本回合不能使用或打出手牌；2.弃置X张牌。若条件均满足，或其于本回合两个选项均已选择过，则你于此牌结算结束后依次视为对此牌的所有目标使用一张名称和属性相同的牌。`,
	twchuhai: "除害",
	twchuhai_info: "使命技。①使命：令至少两名其他角色进入濒死状态。②成功：一名角色的回合结束时，若你于本回合完成了〖除害①〗的使命，你废除判定区，然后每名其他角色依次交给你一张牌。③当你获得其他角色的牌后，你须将其中的一张牌置入弃牌堆。",
	"#zhangming1": "心怀远志，何愁声名不彰！",
	"#zhangming2": "从今始学，成为有用之才！",
};

export const characterTitle = {
	tw_zhouchu: "怒斩蛟龙",
};

export const rank = "bp";

export const rarity = "rare";
