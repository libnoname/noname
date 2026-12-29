import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ns_huamulan: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["nscongjun", "xiaoji", "gongji"],
		names: "null|null",
	},
};

export const skill = {
	nscongjun: {
		forbid: ["guozhan"],
		unique: true,
		forceunique: true,
		locked: true,
		init(player) {
			if (player.storage.nscongjun_show || ![player.name1, player.name2].includes("ns_huamulan")) {
				return false;
			}
			var change = function (target) {
				if (target == player) {
					var list;
					if (_status.connectMode) {
						list = get.charactersOL(function (i) {
							return lib.character[i][0] != "male";
						});
					} else {
						list = get.gainableCharacters(function (info) {
							return info[0] == "male";
						});
					}
					var name = list.randomGet();
					target.reinit("ns_huamulan", name, "nosmooth");
					target.storage.nscongjun_show = name;
					target.addSkill("nscongjun_show");
					player._inits.remove(change);
					player.hp = player.maxHp;
					player.update();
				}
			};
			if (!player._inits) {
				player._inits = [];
			}
			player._inits.push(change);
		},
		subSkill: {
			show: {
				trigger: { global: "useCard" },
				filter(event, player) {
					return player.storage.nscongjun_show && event.card.name == "wuxie" && event.getRand() < 0.1 && player.getEnemies().includes(event.player);
				},
				direct: true,
				skillAnimation: true,
				animationColor: "thunder",
				async content(event, trigger, player) {
					let result;
					// step 0
					await game.delay(0.5);
					// step 1
					player.reinit(player.storage.nscongjun_show, "ns_huamulan", "nosmooth");
					player.logSkill("nscongjun_show");
					// step 2
					player.removeSkill("nscongjun_show");
					player.line(trigger.player, "green");
					await trigger.player.damage(2);
				},
			},
		},
	},
};

export const translate = {
	ns_huamulan: "SP花木兰",
	ns_huamulan_prefix: "SP",
	nscongjun: "从军",
	nscongjun_info: "锁定技，游戏开始时，你变身为一名随机男性角色；当一名敌方角色使用【无懈可击】时，你有小概率亮出此武将并变回花木兰，然后对该角色造成2点伤害。",
};

export const characterTitle = {
	ns_huamulan: "#p哎别管我是谁",
};

export const rank = "bp";

export const rarity = "rare";
