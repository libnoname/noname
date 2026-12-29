import { lib, game, ui, get, ai, _status } from "noname";

const translates = {
	kuratamashiro: "五菇丰登",
	kuratamashiro_info: "出牌阶段，对所有角色使用。随机亮出五支菌子，目标角色依次选择并获得其中一个，未因此选择菌子的角色失去1点体力。",
	mashiro: "菌子",
	mashiro_info: "小哥，我办了群，欢迎你来。",
	bachiqionggouyu: "八尺琼勾玉",
	bachiqionggouyu_info: "锁定技，出牌阶段结束时回复1点体力；摸牌阶段开始时，若你的体力为满，则摸牌数+2。",
	bazhijing: "八咫鏡",
	bazhijing_info: "锁定技，在你受到一张锦囊牌伤害后，防止同名锦囊牌对你造成的伤害，失去此装备后清除记录。",
	luoyangchan: "洛阳铲",
	luoyangchan_info: "出牌阶段限一次，你可以弃置一张黑色牌，执行一次手气卡效果(不消耗手气卡)。",
	ruyijingubang: "如意金箍棒",
	ruyijingubang_info: "出牌阶段限一次。你可以将此牌的实际攻击范围调整为1~4内的任意整数。你根据此牌的实际攻击范围拥有对应的效果：<br><li>⑴你使用【杀】无次数限制。<br><li>⑵你使用的【杀】伤害+1。<br><li>⑶你使用的【杀】不可被响应。<br><li>⑷你使用【杀】选择目标后，可以增加一个额外目标。",
	wu_zhutiexiong: "朱铁雄",
	get olsuichong_info() {
		let cost;
		try {
			cost = !_status?.connectMode && game?.changeCoin;
		} catch (error) {
			cost = undefined;
		}
		return "①游戏开始时，你发起一次“拼手气”红包；②每局游戏限三次，准备阶段，你可以" + (cost ? "消耗10金币并" : "") + "发起一次“拼手气”红包。运气最好的角色从三个生肖兽技能中选择一个令你获得（覆盖之前你以此法获得的生肖兽技能）。";
	},
	real_zhuge: "真·诸葛连弩",
	real_zhuge_info: "你使用【杀】无次数限制，若此【杀】点数小于7，不可被响应。此牌离开装备区后销毁。",
	...(() => {
		const info = "锁定技，当你每回合首次受到伤害后，若你的体力值小于等于1，则你回复1点体力，然后弃置所有敌方角色一张牌。";
		return {
			olsuizhong_info: info,
			olsuizhong_info_identity: info.replace("敌方", "其他"),
		};
	})(),
	...(() => {
		const info = "锁定技。①你使用牌无距离限制。②准备阶段，你随机弃置判定区的两张牌。③其他角色的回合结束后，若你本回合失去过至少三张牌，则你对所有敌方角色各造成1点伤害。";
		return {
			olnianyi_info: info,
			olnianyi_info_identity: info.replace("敌方", "其他"),
		};
	})(),
};

export default translates;
