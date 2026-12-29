import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	caomao: {
		sex: "male",
		group: "wei",
		hp: 3,
		maxHp: 4,
		skills: ["qianlong", "fensi", "juetao", "zhushi"],
		isZhugong: true,
	},
};

export const skill = {
	//曹髦
	qianlong: {
		audio: 2,
		trigger: { player: "damageEnd" },
		frequent: true,
		async content(event, trigger, player) {
			const cards = get.cards(3, true);
			await player.showCards(cards, `${get.translation(player)}发动了【${get.translation(event.name)}】`, true).set("clearArena", false);
			const next = player.chooseToMove(`潜龙：获得至多${get.cnNumber(Math.min(3, player.getDamagedHp()))}张牌并将其余牌置于牌堆底（右为底）`);
			next.set("list", [["置于牌堆底", cards], ["自己获得"]]);
			next.set("filterMove", (from, to, moved) => {
				if (moved[0].includes(from.link)) {
					if (typeof to === "number") {
						if (to === 1) {
							if (moved[1].length >= _status.event.player.getDamagedHp()) {
								return false;
							}
						}
						return true;
					}
				}
				return true;
			});
			next.set("processAI", list => {
				const cards = list[0][1].slice(0);
				const player = _status.event.player;
				cards.sort((a, b) => {
					return get.value(b, player) - get.value(a, player);
				});
				if (!player.storage.juetao && player.hasSkill("juetao") && player.hasSha()) {
					let gain;
					let bottom;
					const pai = cards.filter(card => card.name !== "sha");
					pai.sort((a, b) => {
						return get.value(b, player) - get.value(a, player);
					});
					gain = pai.splice(0, player.getDamagedHp());
					bottom = cards.slice(0);
					bottom.removeArray(gain);
					return [bottom, gain];
				}
				return [cards, cards.splice(0, player.getDamagedHp())];
			});
			const result = await next.forResult();
			game.broadcastAll(ui.clear);
			if (result.moved?.length) {
				const { moved } = result;
				if (moved[0].length > 0) {
					game.log(player, "将", moved[0], "置于牌堆底");
					await game.cardsGotoPile(moved[0]);
				}
				if (moved[1].length > 0) {
					await player.gain(moved[1], "gain2");
				}
			}
		},
		ai: {
			maixie: true,
			//maixie_hp: true,
			effect: {
				target(card, player, target) {
					if (get.tag(card, "damage")) {
						if (player.hasSkillTag("jueqing", false, target)) {
							return;
						}
						if (!target.hasFriend()) {
							return;
						}
						let num = 1;
						if (!player.needsToDiscard() && target.isDamaged()) {
							num = 0.7;
						} else {
							num = 0.5;
						}
						if (target.hp >= 4) {
							return [1, num * 2];
						}
						if (target.hp === 3) {
							return [1, num * 1.5];
						}
						if (target.hp === 2) {
							return [1, num * 0.5];
						}
					}
				},
			},
		},
	},
	fensi: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		async content(event, trigger, player) {
			if (
				!game.hasPlayer(current => {
					return current !== player && current.hp >= player.hp;
				})
			) {
				await player.damage();
				return;
			} else {
				const result = await player
					.chooseTarget(true, "忿肆：对一名体力值不小于你的角色造成1点伤害", (card, player, target) => {
						return target.hp >= player.hp;
					})
					.set("ai", target => {
						const player = _status.event.player;
						return get.damageEffect(target, player, player);
					})
					.forResult();
				if (result.targets?.length) {
					const {
						targets: [target],
					} = result;
					player.line(target, "green");
					await target.damage();
					if (target.isIn() && target.canUse("sha", player, false)) {
						await target.useCard({ name: "sha", isCard: true }, player, false, "noai");
					}
				}
			}
		},
	},
	juetao: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		limited: true,
		skillAnimation: true,
		animationColor: "thunder",
		filter(event, player) {
			return player.hp === 1;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), lib.filter.notMe)
				.set("ai", target => {
					const att = -get.attitude(_status.event.player, target);
					if (att <= 0) {
						return att;
					}
					if (
						target.hasSkillTag("nodamage", null, {
							source: player,
						}) ||
						target.getEquip("qimenbagua")
					) {
						return 0.01 * att;
					}
					if (target.getEquip("tengjia") || target.getEquip("renwang")) {
						return 0.3 * att;
					}
					if (target.getEquip("rewrite_tengjia") || target.getEquip("rewrite_renwang")) {
						return 0.2 * att;
					}
					if (
						target.hasSkillTag(
							"freeShan",
							false,
							{
								player: _status.event.player,
								type: "use",
							},
							true
						)
					) {
						return 0.3 * att;
					}
					if (target.getEquip(2)) {
						return att / 2;
					}
					return 1.2 * att;
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			player.awakenSkill(event.name);
			while (player.isIn() && target.isIn()) {
				const card = get.bottomCards(1, true)[0];
				await player.showCards(card, `${get.translation(player)}对${get.translation(target)}发动了【${get.translation(event.name)}】`, true);
				const result = await player
					.chooseUseTarget(card, true, false, "nodistance")
					.set("filterTarget", (card, player, target) => {
						let evt = _status.event;
						if (_status.event.name === "chooseTarget") {
							evt = evt.getParent();
						}
						if (target !== player && target !== evt.juetao_target) {
							return false;
						}
						return lib.filter.targetEnabledx(card, player, target);
					})
					.set("juetao_target", target)
					.forResult();
				if (!result.bool) {
					break;
				}
			}
		},
	},
	zhushi: {
		audio: 2,
		usable: 1,
		trigger: { global: "recoverEnd" },
		zhuSkill: true,
		filter(event, player) {
			return player !== event.player && event.player.group === "wei" && event.player === _status.currentPhase && event.player.isIn() && player.hasZhuSkill("zhushi", event.player);
		},
		async cost(event, trigger, player) {
			const str = get.translation(player);
			event.result = await trigger.player
				.chooseBool(`是否响应${str}的主公技【助势】？`, `令${str}摸一张牌`)
				.set("goon", get.attitude(trigger.player, player) > 0)
				.set("ai", () => _status.event.goon)
				.forResult();
		},
		async content(event, trigger, player) {
			trigger.player.line(player, "thunder");
			await player.draw();
		},
	},
};

export const translate = {
	caomao: "曹髦",
	qianlong: "潜龙",
	qianlong_info: "当你受到伤害后，你可以亮出牌堆顶的三张牌并获得其中的至多X张牌（X为你已损失的体力值），然后将剩余的牌置于牌堆底。",
	fensi: "忿肆",
	fensi_info: "锁定技，准备阶段，你须选择一名体力值不小于你的角色并对其造成1点伤害，然后若你选择的角色不为你自己，则其视为对你使用一张【杀】。",
	juetao: "决讨",
	juetao_info: "限定技，出牌阶段开始时，若你的体力值为1，则你可以选择一名其他角色。你亮出牌堆底的一张牌，若此牌能被你使用，则你使用此牌并重复此流程直到出现不可使用的牌或其死亡（你与其以外的角色不是此牌的合法目标）。",
	zhushi: "助势",
	zhushi_info: "主公技，每回合限一次，其他魏势力角色于回合内回复体力时，其可令你摸一张牌。",
	"#qianlong1": "鸟栖于林，龙潜于渊。",
	"#qianlong2": "游鱼惊钓，潜龙飞天。",
	"#fensi1": "此贼之心，路人皆知！",
	"#fensi2": "孤君烈忿，怒愈秋霜。",
	"#juetao1": "登车拔剑起，奋跃搏乱臣！",
	"#juetao2": "陵云决心意，登辇讨不臣！",
	"#zhushi1": "可有爱卿愿助朕讨贼？",
	"#zhushi2": "泱泱大魏，忠臣俱亡乎？",
	"#caomao:die": "宁作高贵乡公死，不作汉献帝生……",
};

export const characterTitle = {
	caomao: "霸业的终耀",
};

export const characterIntro = {
	caomao: "曹髦（241年11月15日－260年6月2日），字彦士，沛国谯县（今安徽省亳州市）人，魏文帝曹丕之孙，东海王曹霖之子，曹魏第四位皇帝（254年11月1日－260年6月2日）。正始二年（241年），生于东海王宫，自幼聪明好学，才慧早成，正始五年（244年），封为高贵乡公，嘉平六年（254年），大将军司马师废除齐王曹芳后，拥立为帝，年号正元，曹髦文才武略，崇拜少康，不满司马氏专权秉政，甘露五年（260年），亲自讨伐司马昭，为太子舍人成济所弑，年仅十九岁，以王礼葬于洛阳西北。曹髦擅长诗文，创制了九言诗，传世文章有《伤魂赋并序》《颜子论》等。爱好儒学，亲赴太学论道，著有《春秋左氏传音》（失传）。精通绘画，一说为中国第一位成为画家的皇帝，唐张彦远《历代名画记》目曹髦为中品。",
};

export const rank = "am";

export const rarity = "epic";
