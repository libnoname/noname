import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	cuiyan: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["yawang", "xunzhi"],
	},
};

export const skill = {
	xunzhi: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		locked: false,
		init(player) {
			player.storage.xunzhi = 0;
		},
		filter(event, player) {
			var previous = player.getPrevious();
			var next = player.getNext();
			if (previous && next) {
				return player.hp != previous.hp && player.hp != next.hp;
			}
			return false;
		},
		check(event, player) {
			return player.hp >= 3 && player.countCards("h") > player.hp + 1 + player.storage.xunzhi;
		},
		async content(event, trigger, player) {
			player.loseHp();
			player.storage.xunzhi += 2;
		},
		mark: true,
		intro: {
			content(storage, player) {
				return "手牌上限+" + player.storage.xunzhi;
			},
		},
		mod: {
			maxHandcard(player, num) {
				if (typeof player.storage.xunzhi == "number") {
					return num + player.storage.xunzhi;
				}
			},
		},
	},
	yawang: {
		audio: 2,
		trigger: { player: "phaseDrawBegin1" },
		forced: true,
		filter(event, player) {
			return !event.numFixed;
		},
		check(event, player) {
			var num = game.countPlayer(function (target) {
				return target.hp == player.hp;
			});
			if (!player.hasSkill("xunzhi2")) {
				var nh = player.countCards("h");
				if (nh > 5) {
					return false;
				}
				if (num == 3 && nh > 3) {
					return false;
				}
			}
			return num >= 3;
		},
		async content(event, trigger, player) {
			trigger.changeToZero();
			const num = game.countPlayer(target => {
				return target.hp === player.hp;
			});
			if (num) {
				player.draw(num);
			}
			player.storage.yawang = num;
			player.addTempSkill("yawang2");
		},
		ai: {
			halfneg: true,
		},
	},
	yawang2: {
		mod: {
			cardEnabled(card, player) {
				if (_status.currentPhase != player) {
					return;
				}
				if (player.countUsed() >= player.storage.yawang) {
					return false;
				}
			},
			cardSavable(card, player) {
				if (_status.currentPhase != player) {
					return;
				}
				if (player.countUsed() >= player.storage.yawang) {
					return false;
				}
			},
		},
	},
	luoyan_tianxiang: {
		inherit: "tianxiang",
		filter(event, player) {
			if (!player.storage.xingwu || !player.storage.xingwu.length) {
				return false;
			}
			if (player.hasSkill("tianxiang")) {
				return false;
			}
			return lib.skill.tianxiang.filter(event, player);
		},
	},
	luoyan_liuli: {
		inherit: "liuli",
		filter(event, player) {
			if (!player.storage.xingwu || !player.storage.xingwu.length) {
				return false;
			}
			if (player.hasSkill("liuli")) {
				return false;
			}
			return lib.skill.liuli.filter(event, player);
		},
	},
	luoyan: {
		locked: true,
		group: ["luoyan_tianxiang", "luoyan_liuli"],
		derivation: ["tianxiang", "liuli"],
		ai: {
			combo: "xingwu",
		},
	},
};

export const translate = {
	cuiyan: "崔琰",
	luoyan: "落雁",
	luoyan_info: `锁定技，若你的武将牌上有“星舞”牌，则你视为拥有${get.poptip("tianxiang")}和${get.poptip("liuli")}。`,
	yawang: "雅望",
	xunzhi: "殉志",
	xunzhi_info: "准备阶段开始时，若你的上家和下家与你的体力值均不相等，你可以失去1点体力。若如此做，你本局内手牌上限+2。",
	yawang_info: "锁定技，摸牌阶段开始时，你改为摸X张牌，然后你于本回合的出牌阶段内至多使用X张牌（X为与你体力值相等的角色数）。",
	"#yawang1": "琰，定不负诸位雅望！",
	"#yawang2": "君子，当以正气立于乱世。",
	"#xunzhi1": "春秋大义，自在我心！",
	"#xunzhi2": "成大义者，这点牺牲算不得什么！",
	"#cuiyan:die": "尔等，皆是欺世盗名之辈！",
};

export const characterTitle = {
	cuiyan: "伯夷之风",
};

export const characterIntro = {
	cuiyan: "字季珪，清河东武城（今河北省清河县）人。东汉末年名士，司空崔林的从兄，曹操帐下谋士。崔琰相貌俊美，很有威望，曹操对他也很敬畏。建安二十一年（216年），崔琰在给杨训的书信中写道“时乎时乎，会当有变时”，曹操认为此句有不逊之意，因而将崔琰下狱，不久崔琰即被曹操赐死。",
};

export const rank = "bm";

export const rarity = "rare";
