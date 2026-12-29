import { lib, game, ui, get, ai, _status } from "noname";

const translates = {
	dagongche: "大攻车",
	dagongche_info: "出牌阶段开始时，你可以视为使用一张【杀】，且当此【杀】因执行效果而对目标角色造成伤害后，你弃置其一张牌。若此【大攻车】未被强化，则其他角色无法弃置你装备区内的【大攻车】。当此牌离开你的装备区后，销毁之。",
	zhangqiying: "张琪瑛",
	shuiyanqijuny: "水淹七军",
	shuiyanqijuny_info: "出牌阶段，对至多两名角色使用。目标角色受到1点雷属性伤害，然后若其：是此牌的使用者选择的第一个目标，其弃置一张牌；不是第一个目标，其摸一张牌。",
	get dclaoyan() {
		return Math.random() > 0.05 ? "劳燕" : "牢燕";
	},
};

export default translates;
