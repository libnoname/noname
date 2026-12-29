import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_gongsunzan: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["dcyicong", "dcqiaomeng"],
		names: "公孙|瓒",
	},
};

export const skill = {
	//新服公孙瓒
	dcyicong: {
		trigger: {
			player: ["changeHp"],
		},
		audio: 2,
		forced: true,
		filter(event, player) {
			return get.sgn(player.getDamagedHp() - 1.5) != get.sgn(player.getDamagedHp() - 1.5 + event.num);
		},
		async content(_) {},
		mod: {
			globalFrom(from, to, current) {
				return current - 1;
			},
			globalTo(from, to, current) {
				if (to.getDamagedHp() >= 2) {
					return current + 1;
				}
			},
		},
		ai: {
			threaten: 0.8,
		},
	},
	//公孙瓒
	dcqiaomeng: {
		audio: 2,
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			if (!event.isFirstTarget || get.color(event.card) != "black") {
				return false;
			}
			for (var i of event.targets) {
				if (
					i != player &&
					i.hasCard(function (card) {
						return lib.filter.canBeDiscarded(card, player, i);
					}, "he")
				) {
					return true;
				}
			}
			return false;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt("dcqiaomeng"), "选择一名不为自己的目标角色，然后弃置其一张牌。若以此法弃置的牌为：装备牌，你获得此牌；锦囊牌，你令" + get.translation(trigger.card) + "不可被响应。", function (card, player, target) {
					return (
						target != player &&
						_status.event.getTrigger().targets.includes(target) &&
						target.hasCard(function (card) {
							return lib.filter.canBeDiscarded(card, player, target);
						}, "he")
					);
				})
				.set("ai", function (target) {
					const player = _status.event.player;
					return get.effect(target, { name: "guohe_copy2" }, player, player);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			const result = await player.discardPlayerCard(target, true, "he").forResult();
			if (result?.bool && result.cards?.length) {
				//为了体现白马义从野性纯真的美 直接获取卡牌原类型 不考虑维系区域
				const card = result.cards[0],
					type = get.type2(card, false);
				if (type == "trick") {
					trigger.directHit.addArray(game.filterPlayer(current => current != player));
				}
				if (type == "equip" && get.position(card, true) == "d") {
					await player.gain(card, "gain2");
				}
			}
		},
	},
};

export const translate = {
	dcqiaomeng: "趫猛",
	dcqiaomeng_info: "当你使用黑色牌指定第一个目标后，你可以弃置目标角色中一名其他角色的一张牌。若你以此法弃置的牌为：装备牌，你获得此牌；锦囊牌，你令此牌不可被响应。",
	dc_gongsunzan: "新杀公孙瓒",
	dc_gongsunzan_prefix: "新杀",
	dcyicong: "义从",
	dcyicong_info: "锁定技。①你至其他角色的距离-1。②若你已损失的体力值不小于2，则其他角色至你的距离+1。",
	"#dcyicong1": "恩义聚骠骑，百战从公孙！",
	"#dcyicong2": "义从呼啸至，白马抖精神！",
	"#dcqiaomeng1": "猛士骁锐，可慑百蛮失蹄！",
	"#dcqiaomeng2": "锐士志猛，可凭白手夺马！",
	"#dc_gongsunzan:die": "良弓断，白马亡……",
};

export const characterTitle = {
	dc_gongsunzan: "白马将军",
};

export const rank = "bp";

export const rarity = "rare";
