import { get } from "noname";

const translates = {
	sixiang: "四象封印",
	get std_nanhualaoxian() {
		return Math.random() > 0.25 ? "标南华老仙" : "标南华小仙";
	},
	xuanhuafu: "宣花斧",
	xuanhuafu_info: "锁定技，你使用【杀】指定目标时，令与其距离为1的另一名其他角色成为此【杀】的额外目标。",
	baipishuangbi: "百辟双匕",
	baipishuangbi_info: "锁定技，当你使用【杀】指定一名与你性别不同的目标后，若你没有手牌，此【杀】造成的伤害+1。",
};

export default translates;
