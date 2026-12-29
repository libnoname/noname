import { lib, game, ui, get, ai, _status } from "noname";

const translates = {
	twjieyuan2: "竭缘·改",
	twjieyuan2_info: "当你对体力值大于等于你的其他角色造成伤害时，你可以重铸一张牌，令此伤害+1。当你受到体力值大于等于你的其他角色造成的伤害时，你可以重铸一张牌，令此伤害-1。",
	gz_tw_tianyu: "田豫",
	tw_bn_1: "1点",
	tw_bn_2: "2点",
	tw_bn_3: "3点",
	tw_bn_1_bg: "一",
	tw_bn_2_bg: "二",
	tw_bn_3_bg: "三",
	twfunanx: "复难·改",
	twjiexunx: "诫训·改",
	twfunanx_info: "当其他角色使用或打出牌响应你使用的牌时，你可获得其使用或打出的牌。",
	twjiexunx_info: `结束阶段，你可选择一个花色并令一名其他角色摸等同于场上此花色牌数张牌，然后其弃置X张牌（X为此前此技能的发动次数）。`,
	twkujianx: "谏",
	twylyanshix: "延势·改",
	twylyanshix_info: `限定技，你可以将一张【杀】当作【决斗】、${get.poptip("binglinchengxiax")}或任意${get.poptip("rule_zhinang")}使用或打出。${get.poptip("rule_lizhan")}：重置${get.poptip("twylyanshi")}。`,
	twbeidingx: "北定·入幻",
	twbeidingx_info: `你使用${get.poptip("twbeiding")}记录的牌无距离限制且不计入次数；当你使用${get.poptip("twbeiding")}记录的牌结算结束后，你摸一张牌，然后从${get.poptip("twbeiding")}记录中移除此牌名。`,
	twjielvx: "竭虑·入幻",
	twjielvx_info: "锁定技，当你减少1点体力上限后，你回复1点体力。",
};

export default translates;
