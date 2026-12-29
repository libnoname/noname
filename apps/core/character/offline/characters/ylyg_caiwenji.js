import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ylyg_caiwenji: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["ylyg_duanchang", "ylyg_beige"],
	},
};

export const skill = {
	//雁翎蔡文姬 by WeiqiaoCode
	ylyg_duanchang: {
		locked: true,
		trigger: { player: "die" },
		forced: true,
		forceDie: true,
		skillAnimation: true,
		animationColor: "gray",
		filter(event) {
			return event.source?.isIn();
		},
		logTarget: "source",
		async content(event, trigger, player) {
			const source = trigger.source;
			const result = await player
				.chooseControl("失去所有技能", "弃置所有牌")
				.set("prompt", `断肠：令${get.translation(source)}执行一项`)
				.set("forceDie", true)
				.set("ai", () => (source.countCards("hej") > 3 ? "弃置所有牌" : "失去所有技能"))
				.forResult();
			if (result.control === "弃置所有牌") {
				const cards = source.getCards("hej");
				if (cards.length) {
					await source.discard(cards);
				}
			} else {
				source.clearSkills();
			}
		},
		ai: {
			maixie_defend: true,
			threaten(player, target) {
				return target.hp === 1 ? 0.2 : 1.5;
			},
		},
	},
	ylyg_beige: {
		trigger: { global: "damageEnd" },
		filter(event, player) {
			return event.card?.name === "sha" && event.source?.isIn() && event.player?.isIn() && player.countCards("he") > 0;
		},
		async cost(event, trigger, player) {
			const result = await player
				.chooseToDiscard({
					position: "he",
					prompt: get.prompt2(event.skill, trigger.player),
					ai(card) {
						const victim = trigger.card?.storage?.ylyg_quzhong ? trigger.source : trigger.player;
						return get.attitude(player, victim) > 0 ? 8 - get.value(card) : 0;
					},
				})
				.forResult();
			event.result = result;
		},
		async content(event, trigger, player) {
			const swapped = trigger.card?.storage?.ylyg_quzhong === true;
			const victim = swapped ? trigger.source : trigger.player;
			const source = swapped ? trigger.player : trigger.source;
			const result = await victim.judge().forResult();
			switch (result.suit) {
				case "heart":
					await victim.recover(trigger.num);
					break;
				case "diamond":
					await victim.draw(3);
					break;
				case "club":
					await source.chooseToDiscard({ position: "he", selectCard: 2, forced: true });
					break;
				case "spade":
					await source.turnOver();
					break;
			}
			player.markAuto(event.name, [result.suit]);
			const suits = player.getStorage(event.name);
			if (["heart", "diamond", "club", "spade"].every(suit => suits.includes(suit))) {
				await player.addSkills("ylyg_quzhong");
			}
		},
		mark: true,
		marktext: "歌",
		intro: {
			markcount(storage) {
				const suits = [
					["heart", "♥", "♡"],
					["diamond", "♦", "♢"],
					["club", "♣", "♧"],
					["spade", "♠", "♤"],
				];
				return suits.map(([suit, recorded, missing]) => (storage?.includes(suit) ? recorded : missing)).join("");
			},
			content(storage) {
				const names = {
					heart: '<span class="firetext">♥ 红桃</span>',
					diamond: '<span class="firetext">♦ 方片</span>',
					club: "♣ 梅花",
					spade: "♠ 黑桃",
				};
				const suits = ["heart", "diamond", "club", "spade"];
				return suits.map(suit => `${storage?.includes(suit) ? "已记录" : "未记录"}：${names[suit]}`).join("<br>");
			},
		},
		derivation: "ylyg_quzhong",
		ai: { expose: 0.3 },
	},
	ylyg_quzhong: {
		trigger: { global: "phaseJieshuBegin" },
		direct: true,
		getDiscardedCards(player) {
			return player
				.getHistory("lose", evt => evt.type === "discard")
				.flatMap(evt => (evt.cards2 || []).filterInD("d"))
				.toUniqued();
		},
		filter(event, player) {
			const cards = lib.skill.ylyg_quzhong.getDiscardedCards(player);
			return cards.some(card => {
				const sha = get.autoViewAs({ name: "sha", isCard: true, storage: { ylyg_quzhong: true } }, [card]);
				return player.hasUseTarget(sha);
			});
		},
		async content(event, trigger, player) {
			const cards = lib.skill.ylyg_quzhong.getDiscardedCards(player);
			const result = await player
				.chooseButton({
					createDialog: ["曲终：你可以将本回合弃置的一张牌当【杀】使用", cards],
					filterButton(button) {
						const card = button.link;
						const sha = get.autoViewAs({ name: "sha", isCard: true, storage: { ylyg_quzhong: true } }, [card]);
						return get.player().hasUseTarget(sha);
					},
					ai(button) {
						return 6 - get.value(button.link);
					},
				})
				.forResult();
			if (!result.bool || !result.links?.length) {
				return;
			}
			const card = result.links[0];
			const sha = get.autoViewAs({ name: "sha", isCard: true, storage: { ylyg_quzhong: true } }, [card]);
			await player.chooseUseTarget({
				prompt: "曲终：请选择【杀】的目标",
				card: sha,
				cards: [card],
				forced: true,
			});
		},
	},
};

export const translate = {
	ylyg_caiwenji: "雁翎蔡琰",
	ylyg_caiwenji_prefix: "雁翎",
	ylyg_duanchang: "断肠",
	ylyg_duanchang_info: "锁定技，当你死亡时，你选择一项令杀死你的角色执行：1.失去所有技能；2.弃置所有牌。",
	ylyg_beige: "悲歌",
	ylyg_beige_info: `当一名角色受到【杀】造成的伤害后，你可以弃置一张牌，然后令其判定并记录花色（当记录了所有花色后，你获得${get.poptip("ylyg_quzhong")}）。若结果为：♥，其回复X点体力（X为此伤害值）；♦，其摸三张牌；♣，伤害来源弃置两张牌；♠，伤害来源翻面。`,
	ylyg_quzhong: "曲终",
	ylyg_quzhong_info: `每名角色的结束阶段，你可以将你本回合弃置的一张牌当【杀】使用；当你在此【杀】结算中发动${get.poptip("ylyg_beige")}时，交换描述中的‘其’与‘伤害来源’。`,
};

export const characterTitle = {
	ylyg_caiwenji: "胡笳余音",
};

export const rank = "b";

export const rarity = "rare";
