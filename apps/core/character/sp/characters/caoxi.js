import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	caoxi: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["olgangshu", "oljianxuan"],
	},
};

export const skill = {
	//曹羲
	olgangshu: {
		audio: 2,
		trigger: {
			player: "useCardAfter",
		},
		filter(event, player) {
			return get.type2(event.card, false) != "basic";
		},
		getInfo: player => {
			if (!player.storage.olgangshu_buff) {
				player.storage.olgangshu_buff = [0, 0, 0];
			}
			return player.storage.olgangshu_buff;
		},
		direct: true,
		group: "olgangshu_reset",
		async content(event, trigger, player) {
			const info = lib.skill.olgangshu.getInfo(player);
			const result = await player
				.chooseControl("攻击范围(" + info[0] + ")", "摸牌数(" + info[1] + ")", "使用杀的上限(" + info[2] + ")", "cancel2")
				.set("prompt", get.prompt("olgangshu"))
				.set("prompt2", '<div class="text center">令以下一个数值+1（每项至多+5）：<br>1.攻击范围；<br>2.下个摸牌阶段的摸牌数；<br>3.使用【杀】的次数上限。</div>')
				.set("ai", () => {
					return _status.event.choice;
				})
				.set(
					"choice",
					(function () {
						var info = lib.skill.olgangshu.getInfo(player);
						if (info[1] == 0) {
							return 1;
						}
						if (
							info[2] < 5 &&
							player.hasCard(card => {
								return get.name(card) == "sha" && player.hasValueTarget(card);
							}, "hs") &&
							!player.getCardUsable("sha")
						) {
							return 2;
						}
						if (
							info[0] < 5 &&
							!game.hasPlayer(current => {
								return player.inRange(current) && get.effect(current, { name: "sha" }, player, player) > 0;
							})
						) {
							return 0;
						}
						var rand = Math.random();
						var list = [0, 1, 2].filter(i => info[i] < 5);
						if (!list.length) {
							return "cancel2";
						}
						if (rand < 0.2 && list.includes(0)) {
							return 0;
						}
						if (rand < 0.7 && list.includes(1)) {
							return 1;
						}
						if (rand < 1.0 && list.includes(2)) {
							return 2;
						}
						return list.randomGet();
					})()
				)
				.forResult();
			if (result.control != "cancel2") {
				player.logSkill("olgangshu");
				player.addSkill("olgangshu_buff");
				info[result.index] = Math.min(5, info[result.index] + 1);
				game.log(player, "的", result.control.slice(0, result.control.indexOf("(")), "#y+1");
				player.markSkill("olgangshu_buff");
				lib.skill.olgangshu.subSkill.buff.init(player);
			}
		},
		ai: {
			threaten: 3,
		},
		subSkill: {
			buff: {
				audio: "olgangshu",
				init(player) {
					let info = lib.skill.olgangshu.getInfo(player);
					player.addTip("olgangshu_buff", "刚述 " + info.slice().join(" "));
				},
				charlotte: true,
				onremove(player, skill) {
					delete player.storage[skill];
					player.removeTip(skill);
				},
				trigger: { player: "phaseDrawBegin2" },
				forced: true,
				filter(event, player) {
					var info = lib.skill.olgangshu.getInfo(player);
					if (!info[1]) {
						return false;
					}
					return !event.numFixed;
				},
				async content(event, trigger, player) {
					const info = lib.skill.olgangshu.getInfo(player);
					trigger.num += info[1];
					info[1] = 0;
					player.markSkill("olgangshu_buff");
				},
				mod: {
					attackRange(player, range) {
						var info = lib.skill.olgangshu.getInfo(player);
						if (info) {
							return range + info[0];
						}
					},
					cardUsable(card, player, num) {
						if (card.name != "sha") {
							return;
						}
						var info = lib.skill.olgangshu.getInfo(player);
						if (info) {
							return num + info[2];
						}
					},
				},
				mark: true,
				intro: {
					markcount(storage, player) {
						var info = lib.skill.olgangshu.getInfo(player);
						var str = "";
						info.forEach(num => (str += parseFloat(num)));
						return str;
					},
					content(storage, player) {
						var info = lib.skill.olgangshu.getInfo(player);
						var str = "";
						if (info[0] > 0) {
							str += "<li>攻击范围+" + info[0];
						}
						if (info[1] > 0) {
							str += "<li>下个摸牌阶段摸牌数+" + info[1];
						}
						if (info[2] > 0) {
							str += "<li>使用【杀】的次数上限+" + info[2];
						}
						return str;
					},
				},
			},
			reset: {
				audio: "olgangshu",
				trigger: {
					global: ["shaMiss", "eventNeutralized"],
				},
				filter(event, player) {
					if (event.type != "card") {
						return false;
					}
					var responder;
					if (event.name == "sha") {
						responder = event.target;
					} else {
						responder = event._neutralize_event.player;
					}
					return player == responder;
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					player.removeSkill("olgangshu_buff");
					game.log(player, "重置了", "#g【刚述】", "的数值");
				},
			},
		},
	},
	oljianxuan: {
		audio: 2,
		trigger: {
			player: "damageEnd",
		},
		direct: true,
		async content(event, trigger, player) {
			const info = lib.skill.olgangshu.getInfo(player);
			const list = [];
			list.add(player.getAttackRange());
			list.add(2 + info[1]);
			list.add(player.getCardUsable("sha", true));
			list.sort();
			const str = list.join("、").replace(/(.*)、/, "$1或");
			event.list = list;
			const result = await player
				.chooseTarget(get.prompt("oljianxuan"), "令一名角色摸一张牌，然后若其手牌数为" + str + "，其重复此流程")
				.set("ai", target => {
					var list = _status.event.list;
					var player = _status.event.player;
					var att = get.attitude(player, target);
					if (att <= 0) {
						return 0;
					}
					var num = target.countCards("h") + 1;
					var value = 1;
					while (true) {
						if (list.includes(num)) {
							value++;
							num++;
						} else {
							break;
						}
					}
					return value + att / 10;
				})
				.set("list", list)
				.forResult();
			if (result.bool) {
				const target = result.targets[0];
				event.target = target;
				player.logSkill("oljianxuan", target);
				if (player != target) {
					player.addExpose(0.15);
				}
			} else {
				event.finish();
				return;
			}
			while (true) {
				await event.target.draw();
				if (!event.list.includes(event.target.countCards("h"))) {
					break;
				}
			}
		},
		ai: {
			combo: "olgangshu",
			maixie: true,
		},
	},
};

export const translate = {
	caoxi: "曹羲",
	olgangshu: "刚述",
	olgangshu_info: `①当你使用非基本牌结算结束后，你可以令以下一项数值+1（每项至多加至5）：1.攻击范围；2.受此技能影响的下个摸牌阶段摸牌数；3.使用【杀】的次数上限。②当有牌被你抵消后，重置你〖刚述①〗增加的所有数值。`,
	oljianxuan: "谏旋",
	oljianxuan_info: "当你受到伤害后，你可以令一名角色摸一张牌，然后若其手牌数等于你〖刚述①〗中的任意一项对应的数值，其重复此流程。",
	"#olgangshu1": "羲而立之年，当为立身之事。",
	"#olgangshu2": "总六军之要，秉选举之机。",
	"#oljianxuan1": "司马氏卧虎藏龙，大兄安能小觑。",
	"#oljianxuan2": "兄长以兽为猎，殊不知己亦为猎乎？",
	"#caoxi:die": "曹氏亡矣，大魏亡矣！",
};

export const characterTitle = {
	caoxi: "魁立倾厦",
};

export const characterIntro = {
	caoxi: "曹羲（？－249年），字昭叔。曹真之子，曹爽之弟。为人有学识，明律法。司马懿曾组织朝议改革九品中正制废除九品而留中正，曹羲认为此举并无区别，最终都是决定于人的人治。曹爽掌权后，受封中领军，掌握禁兵，封安乡侯。曹爽及诸兄弟轻视司马懿，恣意妄为，经常外出狩猎，曹羲屡次劝谏，不被采纳。249年，司马懿发动高平陵政变，被夷三族。",
};

export const rank = "bp";

export const rarity = "rare";
