import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	gexuan: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["gxlianhua", "zhafu"],
	},
};

export const skill = {
	//管辂和葛玄
	gxlianhua: {
		derivation: ["reyingzi", "reguanxing", "xinzhiyan", "gongxin"],
		audio: 2,
		init(player, skill) {
			if (!player.storage[skill]) {
				player.storage[skill] = {
					red: 0,
					black: 0,
				};
			}
		},
		marktext: "丹",
		intro: {
			name: "丹血",
			markcount(storage) {
				return storage.red + storage.black;
			},
			content(storage) {
				return `共有${storage.red + storage.black}个标记`;
			},
		},
		trigger: { global: "damageEnd" },
		forced: true,
		locked: false,
		filter(event, player) {
			return event.player !== player && event.player.isIn() && _status.currentPhase !== player;
		},
		async content(event, trigger, player) {
			player.storage.gxlianhua[player.getFriends().includes(trigger.player) ? "red" : "black"]++;
			player.markSkill("gxlianhua");
		},
		group: "gxlianhua_harmonia",
		subSkill: {
			harmonia: {
				forced: true,
				audio: "gxlianhua",
				trigger: { player: "phaseZhunbeiBegin" },
				//filter:function(event,player){
				//	return player.storage.gxlianhua&&player.storage.gxlianhua.red+player.storage.gxlianhua.black>0;
				//},
				async content(event, trigger, player) {
					let cards = [];
					const cards2 = [];
					let skill = "";
					const red = player.storage.gxlianhua.red;
					const black = player.storage.gxlianhua.black;
					player.storage.gxlianhua = { red: 0, black: 0 };
					player.unmarkSkill("gxlianhua");
					if (red + black < 4) {
						cards = ["tao"];
						skill = "reyingzi";
					} else if (red > black) {
						cards = ["wuzhong"];
						skill = "reguanxing";
					} else if (red < black) {
						cards = ["shunshou"];
						skill = "xinzhiyan";
					} else {
						cards = ["sha", "juedou"];
						skill = "gongxin";
					}
					for (let i = 0; i < cards.length; i++) {
						const card = get.cardPile(shiona => {
							return shiona.name === cards[i];
						});
						if (card) {
							cards2.push(card);
						}
					}
					player.addTempSkills(skill);
					if (cards2.length) {
						player.gain(cards2, "gain2", "log");
					}
				},
			},
		},
	},
	zhafu: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return game.hasPlayer(current => current !== player);
		},
		limited: true,
		skillAnimation: true,
		animationColor: "wood",
		filterTarget: lib.filter.notMe,
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			player.addSkill(`${event.name}_effect`);
			event.target.addMark(`${event.name}_effect`, 1);
		},
		ai: {
			order: 1,
			result: {
				player(player, target) {
					return Math.max(
						0,
						1 +
							target.countCards("h") -
							game.countPlayer(current => {
								if (get.attitude(target, current) > 0) {
									return 0.3;
								}
								if (target.hasJudge("lebu")) {
									return 0.6;
								}
								if (target.inRange(current)) {
									return 1.5;
								}
								return 1;
							})
					);
				},
				target(player, target) {
					return -Math.max(
						0,
						1 +
							target.countCards("h") -
							game.countPlayer(current => {
								if (get.attitude(target, current) > 0) {
									return 0.3;
								}
								if (target.hasJudge("lebu")) {
									return 0.6;
								}
								if (target.inRange(current)) {
									return 1.5;
								}
								return 1;
							})
					);
				},
			},
		},
		subSkill: {
			effect: {
				charlotte: true,
				audio: "zhafu",
				trigger: { global: "phaseDiscardBegin" },
				filter(event, player) {
					return event.player !== player && event.player.hasMark("zhafu_effect");
				},
				forced: true,
				logTarget: "player",
				async content(event, trigger, player) {
					const target = trigger.player;
					target.removeMark(event.name, 1);
					if (target.countCards("h") <= 1) {
						return;
					}
					const result = await target
						.chooseCard("h", true, `选择保留一张手牌，将其余的手牌交给${get.translation(player)}`)
						.set("ai", get.value)
						.forResult();
					if (result?.bool) {
						const cards = target.getCards("h");
						cards.remove(result.cards[0]);
						if (cards.length) {
							await target.give(cards, player);
						}
					}
				},
				intro: {
					content: "mark",
					onunmark: true,
				},
			},
		},
	},
	reyingzi_gexuan: { audio: 1 },
	guanxing_gexuan: { audio: 1 },
	zhiyan_gexuan: { audio: 1 },
	gongxin_gexuan: { audio: 1 },
};

export const translate = {
	gexuan: "葛玄",
	gxlianhua: "炼化",
	gxlianhua_info: `你的回合外，每当有其他角色受到伤害后，你获得一个“丹血”标记（该角色与你阵营一致时为红色，不一致为黑色，此颜色对所有玩家均不可见）直到你的准备阶段开始。准备阶段，根据你获得的“丹血”标记的数量和颜色，你从牌堆/弃牌堆中获得相应的牌以及相应技能直到回合结束。3枚或以下：${get.poptip("reyingzi")}和【桃】；超过3枚且红色“丹血”较多：${get.poptip("reguanxing")}和【无中生有】；超过3枚且黑色“丹血”较多：${get.poptip("xinzhiyan")}和【顺手牵羊】；超过3枚且红色和黑色一样多：【杀】、【决斗】和${get.poptip("gongxin")}。`,
	zhafu: "札符",
	zhafu_info: "限定技，出牌阶段，你可以选择一名其他角色，令其获得1枚“札”。有“札”的角色弃牌阶段开始时，其移去1枚“札”，然后若其手牌数大于1，其选择保留一张手牌，然后将其余的手牌交给你。",
	"#gxlianhua1": "草木精炼，万物化丹。",
	"#gxlianhua2": "白日青山，飞升化仙。",
	"#zhafu1": "垂恩广救，慈悲在怀。",
	"#zhafu2": "行符敕鬼，神变善易。",
	"#gexuan:die": "善变化，拙用身……",
	"#reyingzi_gexuan1": "仙人之姿，凡目岂见！",
	"#guanxing_gexuan1": "仙人之栖，群星浩瀚！",
	"#zhiyan_gexuan1": "仙人之语，凡耳震聩！",
	"#gongxin_gexuan1": "仙人之目，因果即现！",
};

export const characterTitle = {
	gexuan: "太极仙翁",
};

export const characterIntro = {
	gexuan: "葛玄（164年-244年），汉族，吴丹阳郡句容县都乡吉阳里人（今句容市），祖籍山东琅琊，三国著名高道，道教灵宝派祖师。字孝先，号仙翁，被尊称为“葛天师”。道教尊为葛仙翁，又称太极仙翁，与张道陵、许逊、萨守坚共为四大天师。为汉下邳僮侯葛艾后裔，祖葛矩，安平太守，黄门郎；从祖葛弥，豫章第五郡太守。父葛焉，字德儒，州主簿，山阴令，散骑常侍，大尚书。随左慈学道，得《太清丹经》、《黄帝九鼎神丹经》、《金液丹经》等道经。曾采药海山，吴嘉禾二年（233年），在閤皂山修道建庵，筑坛立炉，修炼九转金丹。喜好遨游山川，去过括苍山、南岳山、罗浮山。编撰《灵宝经诰》，精研上清、灵宝等道家真经，并嘱弟子世世箓传。",
};

export const rank = "bp";

export const rarity = "rare";
