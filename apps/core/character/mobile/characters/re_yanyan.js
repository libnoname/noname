import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_yanyan: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["rejuzhan"],
		doubleGroup: ["shu", "qun"],
	},
};

export const skill = {
	//界严颜
	rejuzhan: {
		audio: 4,
		addtip(player, skill) {
			player.addTip(skill, `${get.translation(skill)} ${player.storage[skill] ? `阴${player.countMark("rejuzhan_yin")}` : `阳${player.countMark("rejuzhan_yang")}`}`);
		},
		logAudio: index => (typeof index == "number" ? "rejuzhan" + index + ".mp3" : 2),
		init(player, skill) {
			get.info(skill).addtip(player, skill);
			player.addSkill(skill + "_mark");
		},
		onremove(player, skill) {
			player.removeTip(skill);
			player.removeSkill(skill + "_mark");
		},
		zhuanhuanji(player, skill) {
			player.storage[skill] = !player.storage[skill];
			get.info(skill).addtip(player, skill);
		},
		mark: true,
		marktext: "☯",
		intro: {
			markcount(storage, player, skill) {
				return player.countMark(skill + "_yang") + "/" + player.countMark(skill + "_yin");
			},
			content(storage, player) {
				return "转换技，" + (!storage ? "当你或者此状态下第三次有角色成为【杀】的目标后，你可以与此【杀】的使用者各摸一张牌，然后其本回合不能对你使用牌" : "当你或者此状态下第三次有角色使用【杀】指定目标后，你可以获得此【杀】的目标角色一张牌，然后你本回合不能对其使用牌") + "。乘势：你使用【杀】的次数上限+1，且此【杀】结算完毕后，你获得之。";
			},
		},
		trigger: { global: ["useCardToTargeted", "useCardToPlayered"] },
		filter(event, player, name) {
			if (event.card.name !== "sha") {
				return false;
			}
			if (name == "useCardToPlayered") {
				return player.storage.rejuzhan && (event.player == player || player.countMark("rejuzhan_yin") == 3) && event.target.hasGainableCards(player, "he") && event.target.isIn();
			}
			return !player.storage.rejuzhan && (event.target == player || player.countMark("rejuzhan_yang") == 3) && event.player.isIn();
		},
		logTarget: (event, player, name) => (name == "useCardToTargeted" ? event.player : event.target),
		prompt2(event, player, name) {
			if (name == "useCardToPlayered") {
				let str = `获得${get.translation(event.target)}一张牌，然后本回合不能对其使用牌`;
				if (event.player == player && player.countMark("rejuzhan_yin") == 3) {
					str += `，你使用【杀】的次数上限+1`;
					if (event.cards.filterInD("od")) {
						str += `并获得${get.translation(event.cards.filterInD("od"))}`;
					}
				}
				str += "。";
				return str;
			} else {
				let str = `与${get.translation(event.player)}各摸一张牌，然后其本回合不能对你使用牌`;
				if (event.target == player && player.countMark("rejuzhan_yang") == 3) {
					str += `，你使用【杀】的次数上限+1`;
					if (event.cards.filterInD("od")) {
						str += `并获得${get.translation(event.cards.filterInD("od"))}`;
					}
				}
				str += "。";
				return str;
			}
		},
		check(event, player, name) {
			const target = name == "useCardToPlayered" ? event.target : event.player;
			if (name == "useCardToPlayered") {
				return get.effect(target, { name: "shunshou_copy2" }, player, player) > 0;
			}
			return true;
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			const suffix = !player.storage[event.name] ? "yang" : "yin";
			player.changeZhuanhuanji(event.name);
			let isChengshi = false;
			if (event.triggername == "useCardToTargeted") {
				await game.asyncDraw([player, target]);
				target.addTempSkill(event.name + "_debuff");
				target.markAuto(event.name + "_debuff", player);
				if (trigger.target == player && player.countMark(`${event.name}_${suffix}`) == 3) {
					isChengshi = true;
				}
			} else {
				await player.gainPlayerCard({ target, position: "he", forced: true });
				player.addTempSkill(event.name + "_debuff");
				player.markAuto(event.name + "_debuff", target);
				if (trigger.player == player && player.countMark(`${event.name}_${suffix}`) == 3) {
					isChengshi = true;
				}
			}
			player.clearMark(`${event.name}_${suffix}`, false);
			if (isChengshi) {
				player.logSkill(event.name, null, null, null, [get.rand(3, 4)]);
				player.popup("乘势！");
				player.addSkill(event.name + "_sha");
				player.addMark(event.name + "_sha", 1, false);
				player
					.when({ global: "useCardAfter" })
					.filter(evt => evt.card == trigger.card)
					.then(async (event, trigger, player) => {
						const cards = trigger.cards?.filterInD("od");
						if (cards?.length) {
							await player.gain({ cards, animate: "gain2" });
						}
					});
			}
		},
		group: "rejuzhan_init",
		subSkill: {
			init: {
				audio: "rejuzhan",
				trigger: {
					player: "enterGame",
					global: "phaseBefore",
				},
				filter(event, player) {
					return (event.name != "phase" || game.phaseNumber == 0) && player.group == "shu" && !player.storage.rejuzhan;
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					player.changeZhuanhuanji("rejuzhan");
				},
			},
			sha: {
				charlotte: true,
				marktext: "战",
				onremove: true,
				intro: { content: "使用【杀】的次数上限+#" },
				mod: {
					cardUsable(card, player, num) {
						if (get.name(card) == "sha") {
							return num + player.countMark("rejuzhan_sha");
						}
					},
				},
			},
			debuff: {
				charlotte: true,
				marktext: "拒",
				onremove: true,
				intro: { content: "本回合你不能对$使用牌" },
				mod: {
					playerEnabled(card, player, target) {
						if (player.getStorage("rejuzhan_debuff").includes(target)) {
							return false;
						}
					},
				},
			},
			mark: {
				charlotte: true,
				trigger: { global: ["useCardToTargeted", "useCardToPlayered"] },
				filter(event, player, name) {
					if (event.card.name !== "sha") {
						return false;
					}
					if (name == "useCardToPlayered") {
						return player.storage.rejuzhan;
					}
					return !player.storage.rejuzhan;
				},
				silent: true,
				firstDo: true,
				async content(event, trigger, player) {
					if (event.triggername == "useCardToPlayered") {
						player.addMark("rejuzhan_yin", 1, false);
					} else {
						player.addMark("rejuzhan_yang", 1, false);
					}
					get.info("rejuzhan").addtip(player, "rejuzhan");
				},
			},
		},
	},
};

export const translate = {
	re_yanyan: "手杀界严颜",
	re_yanyan_prefix: "手杀界",
	rejuzhan: "拒战",
	rejuzhan_info: `转换技，游戏开始时，若你的势力为蜀，此技能的初始状态改为阴；阳：当你或者此状态下第三次有角色成为【杀】的目标后，你可以与此【杀】的使用者各摸一张牌，然后其本回合不能对你使用牌；阴：当你或者此状态下第三次有角色使用【杀】指定目标后，你可以获得此【杀】的目标角色一张牌，然后你本回合不能对其使用牌。${get.poptip("rule_chengshi")}：你使用【杀】的次数上限+1，且此【杀】结算完毕后，你获得之。`,
	"#rejuzhan1": "纵公放虎为祸，老夫亦独守关前。",
	"#rejuzhan2": "川中壮士，岂是汝等可欺？",
	"#rejuzhan3": "若老夫壮年之时，必生擒此黑厮！",
	"#rejuzhan4": "哈哈哈哈，尽逞口舌之快，于战又有何益？",
	"#re_yanyan:die": "颜念将军仁义，愿为大汉献身。",
};

export const dynamicTranslate = {
	rejuzhan(player, skill) {
		const bool = player.storage[skill];
		let yang = "当你或者此状态下第三次有角色成为【杀】的目标后，你可以与此【杀】的使用者各摸一张牌，然后其本回合不能对你使用牌",
			yin = "当你或者此状态下第三次有角色使用【杀】指定目标后，你可以获得此【杀】的目标角色一张牌，然后你本回合不能对其使用牌";
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "转换技，游戏开始时，若你的势力为蜀，此技能的初始状态改为阴；",
			end = `。${get.poptip("rule_chengshi")}：你使用【杀】的次数上限+1，且此【杀】结算完毕后，你获得之。`;
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
};

export const characterTitle = {
	re_yanyan: "皎日震邦",
};

export const rank = "b";

export const rarity = "rare";
