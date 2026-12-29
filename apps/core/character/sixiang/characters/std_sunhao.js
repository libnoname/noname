import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_sunhao: {
		sex: "male",
		group: "wu",
		hp: 5,
		skills: ["stdcanshi", "chouhai", "guiming"],
		isZhugong: true,
	},
};

export const skill = {
	//四象封印·少阴
	//孙皓
	stdcanshi: {
		audio: "canshi",
		inherit: "canshi",
		forced: true,
		async content(event, trigger, player) {
			trigger.changeToZero();
			await player.draw(
				Math.max(
					1,
					game.countPlayer(target => {
						if (player.hasSkill("guiming") && target != player && target.group == "wu") {
							return true;
						}
						return target.isDamaged();
					})
				)
			);
			player.addTempSkill("stdcanshi_effect");
		},
		subSkill: {
			effect: {
				charlotte: true,
				trigger: { player: "useCardToPlayered" },
				filter(event, player) {
					if (event.card.name != "sha" && get.type(event.card) != "trick") {
						return false;
					}
					return event.target.isDamaged() && player.countCards("he");
				},
				forced: true,
				autodelay: true,
				async content(event, trigger, player) {
					await player.chooseToDiscard({
						forced: true,
						position: "he",
					});
				},
			},
		},
	},
};

export const translate = {
	std_sunhao: "标孙皓",
	std_sunhao_prefix: "标",
	stdcanshi: "残蚀",
	stdcanshi_info: "锁定技，摸牌阶段，你改为摸X张牌（X为场上的已受伤角色且X至少为1）。然后本回合你使用【杀】或普通锦囊牌指定目标后，若其已受伤，你弃置一张牌。",
};

export const characterTitle = {
	std_sunhao: "荒政享黛",
};

export const rank = "bp";

export const rarity = "epic";
