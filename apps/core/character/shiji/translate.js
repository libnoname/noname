import { lib, game, ui, get, ai, _status } from "noname";

const translates = {
	sp_dongzhao_prefix: "手杀",
	binglinchengxiax: "兵临城下",
	binglinchengxiax_info: "出牌阶段，对一名其他角色使用。你亮出牌堆顶的四张牌，依次对其使用其中所有的【杀】，然后将剩余的牌置于牌堆顶。",
	tiaojiyanmei: "调剂盐梅",
	tiaojiyanmei_info: "出牌阶段，对两名手牌数不均相同的其他角色使用。若目标角色于此牌使用准备工作结束时的手牌数大于此时所有目标的平均手牌数，其弃置一张牌。若小于则其摸一张牌。此牌使用结束后，若所有目标角色的手牌数均相等，则你可令一名角色获得所有因执行此牌效果而弃置的牌。",
	xunyi2: "殉义",
	xunyi3: "殉义",
	get wuling_wuqinxi_info() {
		return lib.poptip.getInfo("wl_wuqinxi");
	},
	wuqinxi_hu: "虎",
	wuqinxi_hu_bg: "虎",
	wuqinxi_hu_info: "当你使用指定唯一目标的牌对目标角色造成伤害时，此伤害+1。",
	wuqinxi_lu: "鹿",
	wuqinxi_lu_bg: "鹿",
	wuqinxi_lu_info: "①当你获得此效果时，你回复1点体力并弃置判定区的所有牌。②你不能成为延时锦囊牌的目标。",
	wuqinxi_xiong: "熊",
	wuqinxi_xiong_bg: "熊",
	wuqinxi_xiong_info: "每回合限一次，当你受到伤害时，此伤害-1。",
	wuqinxi_yuan: "猿",
	wuqinxi_yuan_bg: "猿",
	wuqinxi_yuan_info: "当你获得此效果时，你选择一名其他角色，获得其装备区里的一张牌。",
	wuqinxi_he: "鹤",
	wuqinxi_he_bg: "鹤",
	wuqinxi_he_info: "当你获得此效果时，你摸三张牌。",
	zuoxing2: "佐幸",
	qizhengxiangsheng: "奇正相生",
	qizhengxiangsheng_info: "出牌阶段，对一名其他角色使用。你将目标角色标记为“奇兵”或“正兵”（对其他角色不可见）。然后目标角色可以打出一张【杀】或【闪】。若其是“奇兵”且未打出【杀】，则你对其造成1点伤害；若其是“正兵”且未打出【闪】，则你获得其一张牌。",
};

export default translates;
