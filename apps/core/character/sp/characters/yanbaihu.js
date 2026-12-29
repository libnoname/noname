import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yanbaihu: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["zhidao", "jili"],
	},
};

export const skill = {
	jili: {
		audio: 2,
		trigger: {
			global: "useCardToTarget",
		},
		forced: true,
		check(event, player) {
			return get.effect(player, event.card, event.player, player) > 0;
		},
		filter(event, player) {
			if (get.color(event.card) != "red") {
				return false;
			}
			if (!event.targets) {
				return false;
			}
			if (event.player == player) {
				return false;
			}
			if (event.targets.includes(player)) {
				return false;
			}
			if (get.info(event.card).multitarget) {
				return false;
			}
			var type = get.type(event.card);
			if (type != "basic" && type != "trick") {
				return false;
			}
			if (lib.filter.targetEnabled2(event.card, event.player, player)) {
				for (var i = 0; i < event.targets.length; i++) {
					if (get.distance(event.targets[i], player) <= 1) {
						return true;
					}
				}
			}
			return false;
		},
		autodelay: true,
		async content(event, trigger, player) {
			trigger.getParent().targets.add(player);
			trigger.player.line(player, "green");
		},
	},
	zhidao: {
		audio: 2,
		mod: {
			aiOrder(player, card, num) {
				if (num > 0 && !player.hasSkill("zhidao2") && !get.tag(card, "damage") && (!lib.filter.targetEnabled(card, player, player) || get.effect(player, card, player) <= 0)) {
					return num + 10;
				}
			},
		},
		trigger: { source: "damageSource" },
		filter(event, player) {
			if (event._notrigger.includes(event.player)) {
				return false;
			}
			return player.isPhaseUsing() && event.player.isIn() && event.player.countCards("hej") > 0 && event.player != player && !player.hasSkill("zhidao2");
		},
		forced: true,
		async content(event, trigger, player) {
			let num = 0;
			if (trigger.player.hasCards("h")) {
				num++;
			}
			if (trigger.player.hasCards("e")) {
				num++;
			}
			if (trigger.player.hasCards("j")) {
				num++;
			}
			if (num) {
				player.gainPlayerCard({
					target: trigger.player,
					selectButton: num,
					position: "hej",
					forced: true,
					filterButton: button => {
						for (const selected of ui.selected.buttons) {
							if (get.position(button.link) === get.position(selected.link)) {
								return false;
							}
						}
						return true;
					},
				});
			}
			player.addTempSkill("zhidao2");
		},
	},
	zhidao2: {
		mod: {
			playerEnabled(card, player, target) {
				if (player != target) {
					return false;
				}
			},
		},
	},
};

export const translate = {
	yanbaihu: "严虎",
	zhidao: "雉盗",
	zhidao_info: "锁定技，当你于出牌阶段内第一次对区域里有牌的其他角色造成伤害后，你获得其手牌、装备区和判定区里的各一张牌，然后直到回合结束，其他角色不能被选择为你使用牌的目标。",
	jili: "寄篱",
	jili_info: "锁定技，当一名其他角色成为红色基本牌或红色普通锦囊牌的目标时，若其与你的距离为1且你既不是此牌的使用者也不是目标，你也成为此牌的目标。",
	"#zhidao1": "乱世之中，能者为王！",
	"#zhidao2": "谁有地盘，谁是老大！",
	"#jili1": "寄人篱下的日子，不好过呀！",
	"#jili2": "这份恩德，白虎记下了！",
	"#yanbaihu:die": "严舆吾弟，为兄来陪你了……",
};

export const characterTitle = {
	yanbaihu: "豺牙落涧",
};

export const characterIntro = {
	yanbaihu: "吴郡乌程县人，原名“严虎”，别号“白虎”，东汉末年盘据吴郡一带山贼出身的地方豪帅。献帝初拥兵万人自固。孙策受袁术使渡江，攻破白虎等。白虎奔余杭，投靠许昭。建安二年，再度被孙策击败，至此不知亡佚何处。",
};

export const rank = "c";

export const rarity = "junk";
