import { lib, game, ui, get, ai, _status } from "noname";

const translates = {
	chixueren: "赤血刃",
	chixueren_info: "锁定技，每回合首次你的【杀】对攻击范围内最远角色造成伤害时，此伤害+1。此牌首次替换其他武器牌后，获得该武器牌的技能。",
	lusu_phaseZhunbei: "准备阶段",
	lusu_phaseZhunbei_info: "准备阶段",
	lusu_phaseJudge: "判定阶段",
	lusu_phaseJudge_info: "判定阶段",
	lusu_phaseDraw: "摸牌阶段",
	lusu_phaseDraw_info: "摸牌阶段",
	lusu_phaseUse: "出牌阶段",
	lusu_phaseUse_info: "出牌阶段",
	lusu_phaseDiscard: "弃牌阶段",
	lusu_phaseDiscard_info: "弃牌阶段",
	lusu_phaseJieshu: "结束阶段",
	lusu_phaseJieshu_info: "结束阶段",
	sizhaojian: "思召剑",
	sizhaojian_info: "当你使用有点数的【杀】指定目标后，你令目标角色只能使用无点数或点数大于等于此【杀】的【闪】响应此牌。",
	sizhaojian_append: '<span class="text" style="font-family: yuanli">【思召剑】于闪闪节（3月2日-3月15日）外离开装备区后，销毁此牌</span>',
};

export default translates;
