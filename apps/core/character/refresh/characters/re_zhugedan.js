import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_zhugedan: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["regongao", "rejuyi"],
		names: "诸葛|诞",
		clans: ["琅琊诸葛氏"],
	},
};

export const skill = {
	//界诸葛诞
	regongao: {
		audio: 2,
		trigger: { global: "dying" },
		filter(event, player) {
			if (player == event.player) {
				return false;
			}
			return !player.getAllHistory("useSkill", evt => evt.skill == "regongao" && evt.targets[0] == event.player).length;
		},
		forced: true,
		logTarget: "player",
		async content(event, trigger, player) {
			await player.gainMaxHp();
			await player.recover();
		},
	},
	rejuyi: {
		audio: 2,
		derivation: ["benghuai", "reweizhong"],
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return player.maxHp > game.countPlayer() && player.isDamaged();
		},
		forced: true,
		juexingji: true,
		skillAnimation: true,
		animationColor: "thunder",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.drawTo(player.maxHp);
			await player.addSkills(["benghuai", "reweizhong"]);
		},
	},
	reweizhong: {
		audio: 1,
		inherit: "weizhong",
		async content(event, trigger, player) {
			await player.draw({
				num: 2,
			});
		},
	},
	benghuai_re_zhugedan: { audio: 1 },
};

export const translate = {
	re_zhugedan: "界诸葛诞",
	re_zhugedan_prefix: "界",
	regongao: "功獒",
	regongao_info: "锁定技，一名其他角色首次进入濒死状态时，你增加1点体力上限，然后回复1点体力。",
	rejuyi: "举义",
	rejuyi_info: `觉醒技，准备阶段，若你已受伤，且你的体力上限大于场上的存活角色数，你将手牌数摸至体力上限，然后获得技能${get.poptip("benghuai")}和${get.poptip("reweizhong")}。`,
	reweizhong: "威重",
	reweizhong_info: "锁定技，当你的体力上限增加或减少时，你摸两张牌。",
	"#regongao1": "百战余生者，唯我大魏虎贲！",
	"#regongao2": "大魏凭武立国，当以骨血为饲！",
	"#rejuyi1": "举义旗，兴王师，伐不臣！",
	"#rejuyi2": "逆贼篡国，天下义士当共讨之！",
	"#reweizhong1": "食君之禄，当忠君之事。",
	"#benghuai_re_zhugedan1": "粮尽，援绝，天不佑我。",
	"#re_zhugedan:die": "大魏危矣，社稷危矣。",
};

export const characterTitle = {
	re_zhugedan: "薤露蒿里",
};

export const rank = "bp";

export const rarity = "rare";
