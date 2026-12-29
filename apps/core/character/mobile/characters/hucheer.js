import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	hucheer: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["daoji"],
	},
};

export const skill = {
	//胡车儿
	daoji: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return (
				player.countCards("he", function (card) {
					return get.type(card) != "basic";
				}) &&
				game.hasPlayer(function (target) {
					return target != player && target.countGainableCards(player, "e") > 0;
				})
			);
		},
		filterCard(card) {
			return get.type(card) != "basic";
		},
		position: "he",
		filterTarget(card, player, target) {
			return target != player && target.countGainableCards(player, "e") > 0;
		},
		check(card) {
			var player = _status.event.player;
			if (
				game.hasPlayer(function (current) {
					return current != player && get.attitude(player, current) < 0 && get.damageEffect(current, player, player) > 0 && current.getEquip(1);
				})
			) {
				return 8 - get.value(card);
			}
			return 5 - get.value(card);
		},
		async content(event, trigger, player) {
			const { target } = event;
			const result = await player
				.gainPlayerCard(target, "e", true)
				.set("ai", function (button) {
					const card = button.link;
					const player = _status.event.player;
					if (get.subtype(card) == "equip1" && get.damageEffect(_status.event.target, player, player) > 0) {
						return 6 + get.value(card);
					}
					return get.value(card);
				})
				.forResult();
			if (!result?.bool || !result.cards?.length) {
				return;
			}
			const card = result.cards[0];
			if (player.getCards("h").includes(card) && get.type(card) == "equip") {
				await player.chooseUseTarget(card, true, "nopopup");
			}
			if (get.subtype(card, false) == "equip1") {
				await target.damage();
			}
		},
		ai: {
			order: 6,
			result: {
				target(player, current) {
					if (get.damageEffect(current, player, player) > 0 && current.getEquip(1)) {
						return -1.5;
					}
					return -1;
				},
			},
		},
	},
};

export const translate = {
	hucheer: "手杀胡车儿",
	hucheer_prefix: "手杀",
	daoji: "盗戟",
	daoji_info: "出牌阶段限一次，你可以弃置一张非基本牌并选择一名装备区里有牌的其他角色，你获得其装备区中的一张牌并使用之。若你以此法得到的牌是武器牌，则你使用此牌后对其造成1点伤害。",
	"#daoji1": "八十斤双戟？于我如探囊取物！",
	"#daoji2": "以汝之矛，攻汝之盾！",
	"#hucheer:die": "未料一伸手，便被……敌酋捉……",
};

export const characterTitle = {
	hucheer: "夜盗神行",
};

export const characterIntro = {
	hucheer: "胡车儿（生卒年不详），东汉末年武将，初从张绣，为其心腹猛将，勇冠三军，与贾诩交情甚佳。宛城大战后，张绣投降曹操，曹操爱胡车儿之骁勇，手以黄金与之。后因曹操私纳张绣亡叔张济的遗孀邹氏，张绣深感其辱，欲杀曹操，与贾诩商议后决心反曹。《三国演义》中，作者考虑到典韦的勇猛，便增加了令胡车儿盗走典韦的双戟的情节。最终典韦、曹昂（曹操长子）、曹安民（曹操侄子）皆死于此次战斗。野史说胡车儿跟随曹操征战，被赵云在长坂坡上红枪挑死。",
};

export const rank = "a";

export const rarity = "legend";
