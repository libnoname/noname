import { lib, game, ui, get, ai, _status } from "noname";

const dynamicTranslates = {
	abyusa_jueqing(player) {
		if (player.storage.abyusa_jueqing_rewrite) {
			return "锁定技，你即将造成的伤害均视为失去体力。";
		}
		return `当你对其他角色造成伤害时，你可以令此伤害值+X。若如此做，你失去X点体力，并于此伤害结算完成后修改${get.poptip("abyusa_jueqing")}（X为伤害值）。`;
	},
	tomoya_shangxian(player) {
		if (player.storage.tomoya_shangxian) {
			return "锁定技，你计算与其他角色的距离时始终从顺时针方向计算。出牌阶段开始时，你可摸一张牌，并改变此方向。";
		}
		return "锁定技，你计算与其他角色的距离时始终从逆时针方向计算。出牌阶段开始时，你可摸一张牌，并改变此方向。";
	},
	yui_lieyin(player) {
		if (player.storage._ichiban_no_takaramono) {
			return "锁定技，出牌阶段开始时，你可选择一项：①本阶段内的红色牌均视为【杀】；②本阶段内的【杀】均视为【决斗】。";
		}
		return "锁定技，出牌阶段开始时，你选择一项：①本阶段内的红色牌均视为【杀】；②本阶段内的【杀】均视为【决斗】。";
	},
	yuzuru_kunfen(player) {
		if (player.storage._yuzuru_sss) {
			return "锁定技，结束阶段，你摸两张牌。然后你可以将两张牌交给一名其他角色。";
		}
		return "锁定技，结束阶段，你失去1点体力并摸两张牌。然后你可以将两张牌交给一名其他角色。";
	},
	yuzuru_quji(player) {
		if (player.storage._yuzuru_sss) {
			return "出牌阶段限一次，你可以弃置X张牌并选择至多等量已受伤的其他角色，这些角色各回复1点体力。（X为你已损失的体力值）。";
		}
		return "出牌阶段限一次，你可以弃置X张牌并选择至多等量已受伤的其他角色，这些角色各回复1点体力。若你以此法弃置了黑色牌，则你失去1点体力。（X为你已损失的体力值）。";
	},
	kamome_jieban(player) {
		if (player.storage.kamome_jieban) {
			return '转换技，每回合限一次，当你受到或造成伤害后，阴：你可将两张牌交给一名其他角色，然后其交给你一张牌。<span class="bluetext">阳：你可将一张牌交给一名其他角色，然后其交给你两张牌。</span>';
		}
		return '转换技，每回合限一次，当你受到或造成伤害后，<span class="bluetext">阴：你可将两张牌交给一名其他角色，然后其交给你一张牌。</span>阳：你可将一张牌交给一名其他角色，然后其交给你两张牌。';
	},
	shiroha_guying(player) {
		var str = "当你受到伤害/对其他角色造成伤害时，你";
		if (!player.storage.shiroha_jiezhao) {
			str = "锁定技，每回合限一次，" + str;
		}
		if (player.storage.shiroha_jiezhao) {
			str += "可";
		}
		str += "进行判定。若结果为红色/黑色，此伤害-1/+1。";
		return str;
	},
};
export default dynamicTranslates;
