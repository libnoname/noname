import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xiahoujie: {
		sex: "male",
		group: "wei",
		hp: 5,
		skills: ["liedan", "zhuangdan"],
		names: "夏侯|杰",
	},
};

export const skill = {
	//夏侯杰
	liedan: {
		audio: 2,
		trigger: { global: "phaseZhunbeiBegin" },
		forced: true,
		filter(event, player) {
			return player != event.player || player.countMark("liedan") > 4;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			if (player == trigger.player) {
				player.die();
				return;
			}
			var num = 0;
			if (player.hp > trigger.player.hp) {
				num++;
			}
			if (player.countCards("h") > trigger.player.countCards("h")) {
				num++;
			}
			if (player.countCards("e") > trigger.player.countCards("e")) {
				num++;
			}
			if (num) {
				player.draw(num);
				if (num == 3 && player.maxHp < 8) {
					player.gainMaxHp();
				}
			} else {
				player.addMark("liedan", 1);
				player.loseHp();
			}
		},
		intro: { content: "mark" },
		ai: {
			halfneg: true,
		},
	},
	zhuangdan: {
		audio: 2,
		trigger: { global: "phaseEnd" },
		forced: true,
		filter(event, player) {
			return player != event.player && player.isMaxHandcard(true);
		},
		async content(event, trigger, player) {
			player.addTempSkill("zhuangdan_mark", { player: "phaseEnd" });
			player.tempBanSkill("liedan", { player: "phaseEnd" });
		},
		ai: { combo: "liedan" },
		subSkill: {
			mark: {
				charlotte: true,
				mark: true,
				marktext: "胆",
				intro: { content: "我超勇的" },
			},
		},
	},
};

export const translate = {
	xiahoujie: "夏侯杰",
	liedan: "裂胆",
	liedan_info: "锁定技，其他角色的准备阶段开始时，若X大于0，则你摸X张牌。若X等于3，则你加1点体力上限（至多加到8）。若X为0，则你失去1点体力并获得一枚“裂”（X为你的手牌数，体力值，装备区牌数中大于其的数量）。准备阶段，若“裂”数大于4，则你死亡。",
	zhuangdan: "壮胆",
	zhuangdan_mark: "壮胆",
	zhuangdan_info: `锁定技，其他角色的回合结束时，若你的手牌数为全场唯一最多，则你令${get.poptip("liedan")}失效直到你下回合结束。`,
	"#liedan1": "声若洪钟，震胆发聩！",
	"#liedan2": "阴雷滚滚，肝胆俱颤！",
	"#zhuangdan1": "假丞相虎威，壮豪将龙胆。",
	"#zhuangdan2": "我家丞相在此，哪个有胆敢动我？",
	"#xiahoujie:die": "你吼那么大声干嘛……",
};

export const characterTitle = {
	xiahoujie: "当阳虎胆",
};

export const characterIntro = {
	xiahoujie: "夏侯杰（？—208年），是罗贯中的小说《三国演义》中曹操的部将，征战时常常带在身边。在第42回长坂坡之战中，张飞大吼，从马儿受惊跌下马来而死。",
};

export const rank = "am";

export const rarity = "epic";
