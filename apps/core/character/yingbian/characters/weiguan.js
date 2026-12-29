import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	weiguan: {
		sex: "male",
		group: "jin",
		hp: 3,
		skills: ["zhongyun", "shenpin"],
	},
};

export const skill = {
	//卫瓘
	zhongyun: {
		audio: 2,
		trigger: { player: ["damageEnd", "recoverEnd"] },
		forced: true,
		filter(event, player) {
			return player.hp === player.countCards("h") && (player.isDamaged() || game.hasPlayer(current => player.inRange(current)));
		},
		usable: 1,
		preHidden: ["zhongyun2"],
		async content(event, trigger, player) {
			const filterTarget = (card, player, target) => player.inRange(target);
			if (!game.hasPlayer(current => filterTarget("L∞pers", player, current))) {
				await player.recover();
				return;
			}
			const bool = player.isHealthy();
			const result = await player
				.chooseTarget({
					prompt: `忠允：对攻击范围内的一名角色造成1点伤害${bool ? "" : "，或点取消回复1点体力"}`,
					filterTarget,
					forced: bool,
					ai(target) {
						const player = get.player();
						return get.damageEffect(target, player, player);
					},
				})
				.forResult();
			if (!result.bool || !result.targets?.length) {
				await player.recover();
				return;
			}
			const target = result.targets[0];
			player.line(target, "green");
			await target.damage();
		},
		group: "zhongyun2",
	},
	zhongyun2: {
		audio: "zhongyun",
		trigger: {
			player: ["loseAfter"],
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		forced: true,
		sourceSkill: "zhongyun",
		filter(event, player) {
			const cards1 = event.getl(player).hs;
			let cards2 = [];
			if (event.getg) {
				cards2 = event.getg(player);
			}
			return (cards1.length > 0 || cards2.length > 0) && player.countCards("h") === player.hp;
		},
		usable: 1,
		async content(event, trigger, player) {
			if (trigger.delay === false) {
				await game.delayx();
			}
			const filterTarget = (card, player, target) => target !== player && target.hasDiscardableCards(player, "he");
			if (!game.hasPlayer(current => filterTarget("L∞pers", player, current))) {
				await player.draw();
				return;
			}
			const result = await player
				.chooseTarget({
					prompt: "忠允：弃置一名其他角色的一张牌，或点取消摸一张牌",
					filterTarget,
					ai(target) {
						const player = get.player();
						const att = get.attitude(player, target);
						if (att >= 0) {
							return 0;
						}
						if (target.hasCards("he", card => get.value(card) > 5)) {
							return -att;
						}
						return 0;
					},
				})
				.forResult();
			if (!result.bool || !result.targets?.length) {
				await player.draw();
				return;
			}
			const target = result.targets[0];
			player.line(target, "green");
			await player.discardPlayerCard(target, true, "he");
		},
	},
	shenpin: {
		audio: 2,
		trigger: { global: "judge" },
		filter(event, player) {
			var color = get.color(event.player.judging[0], event.player);
			return (
				player.countCards("hes", function (card) {
					if (_status.connectMode && get.position(card) != "e") {
						return true;
					}
					return get.color(card) != color;
				}) > 0
			);
		},
		popup: false,
		preHidden: true,
		async cost(event, trigger, player) {
			const color = get.color(trigger.player.judging[0], trigger.player);
			event.result = await player
				.chooseCard(`${get.translation(trigger.player)}的${trigger.judgestr || ""}判定为${get.translation(trigger.player.judging[0])}，${get.prompt(event.skill)}`, "hes", card => {
					const { player, color } = get.event();
					if (get.color(card) == color) {
						return false;
					}
					const mod2 = game.checkMod(card, player, "unchanged", "cardEnabled2", player);
					if (mod2 != "unchanged") {
						return mod2;
					}
					const mod = game.checkMod(card, player, "unchanged", "cardRespondable", player);
					if (mod != "unchanged") {
						return mod;
					}
					return true;
				})
				.set("ai", card => {
					const trigger = get.event().getTrigger();
					const { player, judging } = get.event();
					const result = trigger.judge(card) - trigger.judge(judging);
					const attitude = get.attitude(player, trigger.player);
					if (attitude == 0 || result == 0) {
						return 0;
					}
					if (attitude > 0) {
						return result;
					} else {
						return -result;
					}
				})
				.set("judging", trigger.player.judging[0])
				.set("color", color)
				.setHiddenSkill(event.skill)
				.forResult();
		},
		async content(event, trigger, player) {
			const next = player.respond(event.cards, event.name, "highlight", "noOrdering");
			await next;
			const { cards } = next;
			if (cards?.length) {
				if (trigger.player.judging[0].clone) {
					trigger.player.judging[0].clone.classList.remove("thrownhighlight");
					game.broadcast(function (card) {
						if (card.clone) {
							card.clone.classList.remove("thrownhighlight");
						}
					}, trigger.player.judging[0]);
					game.addVideo("deletenode", player, get.cardsInfo([trigger.player.judging[0].clone]));
				}
				await game.cardsDiscard(trigger.player.judging[0]);
				trigger.player.judging[0] = cards[0];
				trigger.orderingCards.addArray(cards);
				game.log(trigger.player, "的判定牌改为", cards);
				await game.delay(2);
			}
		},
		ai: {
			rejudge: true,
			tag: { rejudge: 1 },
		},
	},
};

export const translate = {
	weiguan: "卫瓘",
	zhongyun: "忠允",
	zhongyun2: "忠允",
	zhongyun_info: "锁定技。每名角色的回合限一次，你受伤/回复体力后，若你的体力值与手牌数相等，你回复1点体力或对你攻击范围内的一名角色造成1点伤害；每名角色的回合限一次，你获得手牌或失去手牌后，若你的体力值与手牌数相等，你摸一张牌或弃置一名其他角色一张牌。",
	shenpin: "神品",
	shenpin_info: "当一名角色的判定牌生效前，你可以打出一张与判定牌颜色不同的牌代替之。",
	"#zhongyun1": "秉公行事，无所亲疏。",
	"#zhongyun2": "明晰法理，通晓人情。",
	"#shenpin1": "考其遗法，肃若神明。",
	"#shenpin2": "气韵生动，出于天成。",
	"#weiguan:die": "辞荣善终，不可求……",
};

export const characterTitle = {
	weiguan: "兰陵郡公",
};

export const characterIntro = {
	weiguan: "卫瓘（220年－291年），字伯玉。河东郡安邑县（今山西省夏县）人。三国曹魏后期至西晋初年重臣、书法家，曹魏尚书卫觊之子。卫瓘出身官宦世家，年轻时仕官于曹魏，历任尚书郎、散骑常侍、侍中、廷尉等职。后以镇西军司、监军身份参与伐蜀战争。蜀汉亡后，与钟会一道逮捕邓艾；钟会谋反时，又成功平息叛乱，命田续杀邓艾父子。回师后转任督徐州诸军事、镇东将军，封菑阳侯。西晋建立后，历任青州、幽州刺史、征东大将军等职，成功化解北方边境威胁，因功进爵菑阳公。后入朝为尚书令、侍中，又升任司空，领太子少傅。后逊位，拜太保。晋惠帝即位后，与贾皇后对立，终在政变中满门遇害，享年七十二岁。卫瓘善隶书及章草。不仅兼工各体，还能学古人之长，是颇有创意的书法家。唐朝张怀瓘《书断》中评其章草为“神品”。",
};

export const rank = "c";

export const rarity = "rare";
