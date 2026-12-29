import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_sunyi: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["stdzaoli"],
	},
};

export const skill = {
	//孙翊
	stdzaoli: {
		audio: "zaoli",
		locked: true,
		trigger: {
			player: "phaseZhunbeiBegin",
		},
		filter(event, player) {
			return player.countCards("he");
		},
		async cost(event, trigger, player) {
			let list = [];
			if (player.countCards("h")) {
				list.push("手牌");
			}
			if (player.countCards("e")) {
				list.push("装备区");
			}
			let choice = list[0];
			if (list.length > 1) {
				const { control } = await player
					.chooseControl(list)
					.set("prompt", "躁厉：选择弃置的区域")
					.set("ai", () => ["手牌", "装备区"].randomGet())
					.forResult();
				if (control) {
					choice = control;
				}
			}
			event.result = {
				bool: true,
				cost_data: choice == "手牌" ? "h" : "e",
			};
		},
		async content(event, trigger, player) {
			const pos = event.cost_data;
			let num = player.countCards(pos);
			await player.chooseToDiscard(pos, num, true);
			num += player.getDamagedHp();
			await player.draw(num);
			await player.loseHp();
		},
	},
};

export const translate = {
	std_sunyi: "标孙翊",
	std_sunyi_prefix: "标",
	stdzaoli: "躁厉",
	stdzaoli_info: "锁定技，准备阶段，你弃置手牌或装备区里的所有牌，然后摸X牌并失去1点体力（X为你以此法弃置牌数与你的已损失体力值之和）。",
};

export const characterTitle = {
	std_sunyi: "傲睥冰原",
};

export const rank = "bp";

export const rarity = "epic";
