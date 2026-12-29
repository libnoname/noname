import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wangyuanji: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["xinfu_qianchong", "xinfu_shangjian"],
		groupBorder: "jin",
	},
};

export const skill = {
	xinfu_qianchong: {
		audio: 1,
		init(player, skill) {
			const es = player.getCards("e");
			if (es.length) {
				if (es.every(card => get.color(card) == "red")) {
					player.addAdditionalSkill(skill, "mingzhe");
				} else if (es.every(card => get.color(card) == "black")) {
					player.addAdditionalSkill(skill, "weimu");
				} else {
					player.removeAdditionalSkill(skill);
				}
			} else {
				player.removeAdditionalSkill(skill);
			}
		},
		onremove(player, skill) {
			player.removeAdditionalSkill(skill);
		},
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			if (["basic", "trick", "equip"].every(type => player.getStorage("xinfu_qianchong_effect").includes(type))) {
				return false;
			}
			const es = player.getCards("e");
			if (!es.length) {
				return true;
			}
			const col = get.color(es[0]);
			for (let i = 0; i < es.length; i++) {
				if (get.color(es[i]) != col) {
					return true;
				}
			}
			return false;
		},
		locked: true,
		async cost(event, trigger, player) {
			const list = ["basic", "trick", "equip", "cancel2"];
			list.removeArray(player.getStorage("xinfu_qianchong_effect"));
			const result = await player
				.chooseControl(list)
				.set("ai", () => {
					const player = get.player();
					const choices = get.event().controls.slice().remove("cancel2");
					return choices.includes("basic") ? "basic" : choices.includes("trick") ? "trick" : choices.randomGet();
				})
				.set("prompt", get.prompt(event.skill))
				.set("prompt2", "你可以选择一种类别的牌，然后你本回合内使用该类别的牌时没有次数和距离限制。")
				.forResult();
			event.result = {
				bool: result?.control != "cancel2",
				cost_data: result?.control,
			};
		},
		async content(event, trigger, player) {
			const { cost_data: type } = event;
			player.addTempSkill(event.name + "_effect");
			player.markAuto(event.name + "_effect", [type]);
			const str = get.translation(type) + "牌";
			game.log(player, "声明了", "#y" + str);
			player.popup(str, "thunder");
		},
		derivation: ["weimu", "mingzhe"],
		group: "xinfu_qianchong_change",
		subSkill: {
			effect: {
				charlotte: true,
				onremove: true,
				intro: { content: "本回合内使用$牌没有次数和距离限制" },
				mod: {
					cardUsable(card, player) {
						const type = get.type2(card);
						if (player.getStorage("xinfu_qianchong_effect").includes(type)) {
							return Infinity;
						}
					},
					targetInRange(card, player) {
						const type = get.type2(card);
						if (player.getStorage("xinfu_qianchong_effect").includes(type)) {
							return true;
						}
					},
				},
			},
			change: {
				trigger: {
					player: "loseAfter",
					global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
				},
				filter(event, player) {
					if (event.name == "equip" && event.player == player) {
						return true;
					}
					return event.getl?.(player)?.es?.length;
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const skill = "xinfu_qianchong";
					get.info(skill).init(player, skill);
				},
			},
		},
	},
	qc_weimu: { audio: true },
	qc_mingzhe: { audio: true },
	xinfu_shangjian: {
		audio: 2,
		getNum(player) {
			let num = 0;
			player.getHistory("lose", evt => {
				const evt2 = evt.relatedEvent || evt.getParent();
				if (evt2.name == "useCard" && evt2.player == player && get.type(evt2.card, null, false) == "equip") {
					return;
				}
				if (evt.cards2?.length) {
					num += evt.cards2.length;
				}
			});
			return num;
		},
		trigger: { global: "phaseJieshuBegin" },
		filter(event, player) {
			const num = get.info("xinfu_shangjian").getNum(player);
			return num > 0 && num <= player.hp;
		},
		forced: true,
		async content(event, trigger, player) {
			const num = get.info(event.name).getNum(player);
			if (num > 0) {
				await player.draw(num);
			}
		},
	},
	rw_bagua_skill: {
		inherit: "bagua_skill",
		audio: true,
		async content(event, trigger, player) {
			const result = await player
				.judge("rewrite_bagua", function (card) {
					return get.suit(card) != "spade" ? 1.5 : -0.5;
				})
				.set("judge2", function (result) {
					return result.bool;
				})
				.forResult();
			if (result.judge > 0) {
				trigger.untrigger();
				trigger.set("responded", true);
				trigger.result = { bool: true, card: { name: "shan" } };
			}
		},
	},
	rw_baiyin_skill: {
		inherit: "baiyin_skill",
		audio: true,
		subSkill: {
			lose: {
				audio: "rw_baiyin_skill",
				forced: true,
				charlotte: true,
				equipSkill: true,
				trigger: {
					player: "loseAfter",
					global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
				},
				filter: (event, player) => {
					return !player.hasSkillTag("unequip2");
				},
				getIndex(event, player) {
					const evt = event.getl(player);
					const lostCards = [];
					evt.es.forEach(card => {
						const VEquip = evt.vcard_map.get(card);
						if (VEquip.name === "rewrite_baiyin") {
							lostCards.add(VEquip);
						}
					});
					return lostCards.length;
				},
				async content(event, trigger, player) {
					await player.recover();
					await player.draw(2);
				},
			},
		},
	},
	rw_lanyinjia: {
		inherit: "lanyinjia",
		audio: "lanyinjia",
	},
	rw_minguangkai_cancel: {
		inherit: "minguangkai_cancel",
	},
	rw_minguangkai_link: {
		inherit: "minguangkai_link",
		trigger: {
			player: "linkBefore",
		},
		forced: true,
		filter(event, player) {
			return !player.isLinked();
		},
	},
	rw_renwang_skill: {
		inherit: "renwang_skill",
		audio: true,
		filter(event, player) {
			if (player.hasSkillTag("unequip2")) {
				return false;
			}
			if (
				event.player.hasSkillTag("unequip", false, {
					name: event.card ? event.card.name : null,
					target: player,
					card: event.card,
				})
			) {
				return false;
			}
			return event.card.name == "sha" && (get.suit(event.card) == "heart" || get.color(event.card) == "black");
		},
		ai: {
			effect: {
				target(card, player, target) {
					if (typeof card !== "object" || target.hasSkillTag("unequip2")) {
						return;
					}
					if (
						player.hasSkillTag("unequip", false, {
							name: card ? card.name : null,
							target: player,
							card: card,
						}) ||
						player.hasSkillTag("unequip_ai", false, {
							name: card ? card.name : null,
							target: player,
							card: card,
						})
					) {
						return;
					}
					if (card.name == "sha" && ["spade", "club", "heart"].includes(get.suit(card))) {
						return "zeroplayertarget";
					}
				},
			},
		},
	},
	rw_tengjia1: {
		inherit: "tengjia1",
		audio: true,
	},
	rw_tengjia2: {
		inherit: "tengjia2",
		audio: true,
	},
	rw_tengjia3: {
		audio: "rw_tengjia1",
		inherit: "rw_minguangkai_link",
	},
	rw_tengjia4: {
		inherit: "tengjia3",
		audio: "rw_tengjia1",
	},
};

export const translate = {
	xinfu_qianchong: "谦冲",
	xinfu_qianchong_info: `锁定技，若你的装备区内有牌且：均为红色，则你视为拥有技能${get.poptip("mingzhe")}。均为黑色，则你视为拥有技能${get.poptip("weimu")}。若均不满足，则出牌阶段开始时，你可以选择一种类别的牌，然后你本回合内使用该类别的牌时没有次数和距离限制。`,
	xinfu_shangjian: "尚俭",
	xinfu_shangjian_info: "锁定技，一名角色的结束阶段开始时，若你于此回合内不因使用装备牌而失去了X张或更少的牌，则你摸等量的牌（X为你的体力值）。",
	rw_bagua_skill: "先天八卦阵",
	rw_bagua_skill_info: "当你需要使用或打出一张【闪】时，你可以进行判定，若判定结果不为黑桃，视为你使用或打出了一张【闪】。",
	rw_baiyin_skill: "照月狮子盔",
	rw_baiyin_skill_info: "锁定技，当你受到大于1的伤害时，你将伤害值改为1；当你失去装备区里的【照月狮子盔】时，你回复1点体力并摸两张牌。",
	rw_lanyinjia: "精银甲",
	rw_lanyinjia_info: "你可以将一张手牌当做【闪】使用或打出。锁定技，【精银甲】不会无效。",
	rw_minguangkai_cancel: "耀光铠",
	rw_minguangkai_cancel_info: "锁定技，当你成为【火烧连营】、【火攻】或火【杀】的目标时，或即将被横置时，取消之。",
	rw_minguangkai_link: "耀光铠",
	rw_minguangkai_link_info: "锁定技，当你成为【火烧连营】、【火攻】或火【杀】的目标时，或即将被横置时，取消之。",
	rw_renwang_skill: "仁王金刚盾",
	rw_renwang_skill_info: "黑色【杀】和红桃【杀】对你无效。",
	rw_tengjia1: "桐油百韧甲",
	rw_tengjia1_info: "锁定技，【南蛮入侵】、【万箭齐发】和普【杀】对你无效。当你受到火焰伤害时，此伤害+1。当你即将被横置时，取消之。",
	rw_tengjia2: "桐油百韧甲",
	rw_tengjia2_info: "锁定技，【南蛮入侵】、【万箭齐发】和普【杀】对你无效。当你受到火焰伤害时，此伤害+1。当你即将被横置时，取消之。",
	rw_tengjia3: "桐油百韧甲",
	rw_tengjia3_info: "锁定技，【南蛮入侵】、【万箭齐发】和普【杀】对你无效。当你受到火焰伤害时，此伤害+1。当你即将被横置时，取消之。",
	rw_tengjia4: "桐油百韧甲",
	"#xinfu_qianchong1": "细行筹划，只盼能助夫君一臂之力。",
	"#qc_weimu": "宫闱之内，何必擅涉外事！",
	"#qc_mingzhe": "谦瑾行事，方能多吉少恙。",
	"#xinfu_shangjian1": "如今乱世，当秉俭行之节。",
	"#xinfu_shangjian2": "百姓尚处寒饥之困，吾等不可奢费财力。",
	"#wangyuanji:die": "世事沉浮，非是一人可逆啊……",
};

export const rank = "b";

export const rarity = "rare";
