import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_dongzhuo: {
		sex: "male",
		group: "qun",
		hp: 5,
		skills: ["hengzheng"],
	},
};

export const skill = {
	hengzheng: {
		audio: 2,
		trigger: { player: "phaseDrawBegin1" },
		preHidden: true,
		filter(event, player) {
			return !event.numFixed && (player.hp == 1 || player.countCards("h") == 0);
		},
		check(event, player) {
			var num = game.countPlayer(function (current) {
				if (current.countCards("he") && current != player && get.attitude(player, current) <= 0) {
					return true;
				}
				if (current.countCards("j") && current != player && get.attitude(player, current) > 0) {
					return true;
				}
			});
			return num >= 2;
		},
		async content(event, trigger, player) {
			const targets = game.filterPlayer();
			targets.remove(player);
			targets.sort(lib.sort.seat);
			event.targets = targets;
			event.num = 0;
			trigger.changeToZero();
			player.line(targets, "green");
			while (event.num < event.targets.length) {
				if (event.targets[event.num].countCards("hej")) {
					await player.gainPlayerCard(event.targets[event.num], "hej", true);
				}
				event.num++;
			}
		},
		ai: {
			noh: true,
			skillTagFilter(player, tag) {
				if (tag == "noh") {
					if (player.countCards("h") != 1) {
						return false;
					}
				}
			},
			threaten(player, target) {
				if (target.hp == 1) {
					return 2.5;
				}
				return 1;
			},
		},
	},
};

export const translate = {
	sp_dongzhuo: "SP董卓",
	sp_dongzhuo_prefix: "SP",
	hengzheng: "横征",
	hengzheng_info: "摸牌阶段开始时，若你的体力值为1或你没有手牌，则你可以放弃摸牌，改为获得每名其他角色区域内的一张牌。",
	"#hengzheng1": "老夫进京平乱，岂能空手而归？",
	"#hengzheng2": "谁的？都是我的！",
	"#sp_dongzhuo:die": "为何人人皆与我为敌？",
};

export const characterTitle = {
	sp_dongzhuo: "魔王",
};

export const rank = "bm";

export const rarity = "rare";
