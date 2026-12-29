import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_caoxiu: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["twqianju", "twqingxi"],
		dieAudios: ["xin_caoxiu"],
	},
};

export const skill = {
	//曹休
	twqianju: {
		audio: "xinqingxi1.mp3",
		trigger: { source: "damageSource" },
		filter(event, player) {
			return get.distance(player, event.player) <= 1 && player.countCards("e") < 5;
		},
		forced: true,
		usable: 1,
		async content(event, trigger, player) {
			const card = get.cardPile(card => {
				return get.type(card) === "equip" && player.canEquip(card);
			});
			if (card) {
				player.$gain2(card);
				game.delayx();
				player.equip(card);
			}
		},
		mod: {
			globalFrom(from, to, distance) {
				return distance - from.countCards("e");
			},
		},
	},
	twqingxi: {
		audio: "xinqingxi2.mp3",
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			return event.card.name === "sha" && player.getHistory("useCard", evt => evt.card.name === "sha").indexOf(event.getParent()) === 0;
		},
		check(event, player) {
			return true;
		},
		logTarget: "target",
		async content(event, trigger, player) {
			const target = trigger.target;
			let index = 0;
			if (target.hasCards("e")) {
				const goon = get.attitude(target, player) > 0;
				const result = await target
					.chooseControl({
						choiceList: [`令${get.translation(player)}摸${get.cnNumber(Math.max(1, player.countCards("e")))}张牌，且此【杀】不可被响应`, `弃置装备区中的所有牌并弃置${get.translation(player)}装备区等量的牌，此【杀】造成的伤害+1`],
						ai: () => (goon || player.hp > 2 ? 0 : 1),
					})
					.forResult();
				index = result.index;
			}
			if (index === 0) {
				const drawEvent = player.draw(Math.max(1, player.countCards("e")));
				trigger.getParent().directHit.add(target);
				game.log(trigger.card, "不可被", target, "响应");
				await drawEvent;
				return;
			}
			const num = target.countCards("e");
			await target.discard({ cards: target.getCards("e") });
			await target.discardPlayerCard({
				target: player,
				position: "e",
				selectButton: num,
				forced: true,
			});
			const map = trigger.customArgs;
			const id = target.playerid;
			if (!map[id]) {
				map[id] = {};
			}
			if (!map[id].extraDamage) {
				map[id].extraDamage = 0;
			}
			map[id].extraDamage++;
			game.log(trigger.card, "对", target, "造成的伤害+1");
			await game.delayx();
		},
	},
};

export const translate = {
	tw_caoxiu: "TW曹休",
	tw_caoxiu_prefix: "TW",
	twqianju: "千驹",
	twqianju_info: "锁定技。①你计算与其他角色的距离-X（X为你装备区的牌数）。②每回合限一次。当你对距离为1以内的角色造成伤害后，若你的装备区存在空置装备栏，你从牌堆或弃牌堆中将一张你空置装备栏对应副类别的装备牌置于你的装备区。",
	twqingxi: "倾袭",
	twqingxi_info: "当你使用一张【杀】指定目标后，若此牌为你于本回合使用的第一张【杀】，你可以令目标角色选择一项：1.令你摸Y张牌，此【杀】不可被其响应（Y为你装备区的牌数且至少为1）；2.若其装备区里有牌，弃置装备区里的所有牌，然后弃置你装备区里的等量张牌，令此【杀】对其造成的伤害+1。",
};

export const characterTitle = {
	tw_caoxiu: "千驹狂袭",
};

export const rank = "am";

export const rarity = "epic";
