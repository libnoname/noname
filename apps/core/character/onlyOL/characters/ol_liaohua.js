import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_liaohua: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["oldangxian", "olfuli"],
	},
};

export const skill = {
	//OL界廖化
	oldangxian: {
		audio: 2,
		audioname2: { guansuo: "dangxian_guansuo" },
		trigger: { player: "phaseBegin" },
		forced: true,
		async content(event, trigger, player) {
			player.addSkill(`${event.name}_effect`);
			trigger.phaseList.splice(trigger.num, 0, `phaseUse|${event.name}`);
		},
		subSkill: {
			effect: {
				mod: {
					targetInRange(card) {
						if ((card.cards ?? []).length === 1) {
							const card2 = card.cards[0];
							if (get.itemtype(card2) === "card" && card2.hasGaintag("oldangxian")) {
								return true;
							}
						}
					},
				},
				charlotte: true,
				audio: "oldangxian",
				audioname2: { guansuo: "dangxian_guansuo" },
				trigger: { player: ["phaseUseBegin", "phaseUseEnd"] },
				filter(event, player, name) {
					if (event._extraPhaseReason !== "oldangxian") {
						return false;
					}
					return name.endsWith("Begin") || (event.oldangxian_draw && !player.hasHistory("sourceDamage", evt => evt.getParent(event.name) === event));
				},
				async cost(event, trigger, player) {
					if (event.triggername.endsWith("Begin")) {
						event.result = await player
							.chooseBool("当先：是否从牌堆或弃牌堆获得一张无距离限制的【杀】？")
							.set("prompt2", '<div class="text center">若如此做，此阶段结束时，若你未于此阶段造成过伤害，则你对自己造成1点伤害</div>')
							.set(
								"choice",
								get.cardPile(card => card.name === "sha" && player.hasUseTarget(card, false))
							)
							.forResult();
					} else {
						event.result = { bool: true };
					}
				},
				async content(event, trigger, player) {
					if (event.triggername.endsWith("Begin")) {
						trigger.set("oldangxian_draw", true);
						const card = get.cardPile({ name: "sha" });
						if (card) {
							await player.gain(card, "draw").gaintag.add("oldangxian");
						}
					} else {
						await player.damage();
					}
				},
			},
		},
	},
	olfuli: {
		limited: true,
		audio: 2,
		enable: "chooseToUse",
		filter(event, player) {
			return event.type === "dying" && player == event.dying;
		},
		skillAnimation: true,
		animationColor: "soil",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const sum = game.countGroup();
			await player.recoverTo(sum);
			await player.drawTo(sum);
			const maxDamage = player.getAllHistory("sourceDamage").reduce((num, evt) => num + evt.num, 0);
			if (maxDamage < sum) {
				await player.turnOver();
			}
		},
		ai: {
			save: true,
			skillTagFilter(player, arg, target) {
				return player == target && player.storage.olfuli != true;
			},
			result: {
				player: 10,
			},
			threaten(player, target) {
				if (!target.storage.olfuli) {
					return 0.9;
				}
			},
		},
	},
};

export const translate = {
	ol_liaohua: "OL界廖化",
	ol_liaohua_prefix: "OL界",
	oldangxian: "当先",
	oldangxian_info: "回合开始时，你执行一个额外的出牌阶段。此阶段开始时，你可以从牌堆或弃牌堆获得一张无距离限制的【杀】，若如此做，此阶段结束时，若你未于此阶段造成过伤害，则你对自己造成1点伤害。",
	olfuli: "伏枥",
	olfuli_info: "限定技，当你处于濒死状态时，你可将体力回复至X点，将手牌摸至X张。若你本局游戏造成的伤害数小于X，则你将武将牌翻面（X为存活势力数）。",
	"#oldangxian1": "老将临战，亦可一马当先。",
	"#oldangxian2": "我乃昭烈旧将，岂能居小辈之后！",
	"#olfuli1": "廉颇尚能古稀挂帅，我如何不能？",
	"#olfuli2": "吾虽老，然能食饭三斗、开弓五石！",
	"#ol_liaohua:die": "国破家亡，老卒死有余辜。",
};

export const characterTitle = {
	ol_liaohua: "果敢刚直",
};

export const rank = "bp";

export const rarity = "epic";
