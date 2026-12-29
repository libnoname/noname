import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	hansui: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["olniluan", "olxiaoxi"],
	},
};

export const skill = {
	//韩遂
	olniluan: {
		audio: "niluan",
		trigger: { global: "phaseJieshuBegin" },
		filter(event, player) {
			return event.player.getHp() > player.getHp() && event.player.getHistory("useCard", card => card.card.name == "sha").length && player.countCards("hes", card => get.color(card, player) == "black" && player.canUse(get.autoViewAs({ name: "sha" }, [card]), event.player, false));
		},
		direct: true,
		clearTime: true,
		async content(event, trigger, player) {
			const next = player.chooseToUse();
			next.set("openskilldialog", `逆乱：是否将一张黑色牌当作【杀】对${get.translation(trigger.player)}使用？`);
			next.set("norestore", true);
			next.set("_backupevent", `${event.name}_backup`);
			next.set("custom", {
				add: {},
				replace: { window() {} },
			});
			next.backup(`${event.name}_backup`);
			next.set("targetRequired", true);
			next.set("complexTarget", true);
			next.set("complexSelect", true);
			next.set("filterTarget", function (card, player, target) {
				if (target !== _status.event.sourcex && !ui.selected.targets.includes(_status.event.sourcex)) {
					return false;
				}
				return lib.filter.targetEnabled.apply(this, arguments);
			});
			next.set("sourcex", trigger.player);
			next.set("addCount", false);
			next.logSkill = "olniluan";
		},
		subSkill: {
			backup: {
				viewAs: { name: "sha" },
				filterCard: { color: "black" },
				position: "hes",
				selectCard: 1,
				check(card) {
					return 5 - get.value(card);
				},
				log: false,
			},
		},
	},
	olxiaoxi: {
		audio: "xiaoxi",
		audioname: ["machao", "hansui", "pangde"],
		trigger: { global: "phaseBegin" },
		filter(event, player) {
			if (!player.hasUseTarget({ name: "sha" }, false)) {
				return false;
			}
			return !game.hasPlayer(current => {
				var history = current.actionHistory;
				for (var num = history.length - 1; num >= 0; num--) {
					if (history[num].isRound) {
						break;
					}
					if (history[num].isSkipped) {
						continue;
					}
					return true;
				}
				return false;
			});
		},
		direct: true,
		async content(event, trigger, player) {
			player.chooseUseTarget({ card: { name: "sha" }, prompt: get.prompt("olxiaoxi"), prompt2: "视为使用一张无距离限制的【杀】", addCount: false, nodistance: true }).logSkill = "olxiaoxi";
		},
	},
	//曹爽，韩遂，何进
	xiaoxi: {
		audio: 2,
		audioname: ["machao", "hansui", "pangde"],
		trigger: {
			player: "enterGame",
			global: "phaseBefore",
		},
		filter(event, player) {
			return event.name != "phase" || game.phaseNumber == 0;
		},
		direct: true,
		async content(event, trigger, player) {
			player.chooseUseTarget({ card: { name: "sha", isCard: true }, prompt: get.prompt("xiaoxi"), prompt2: "视为使用一张【杀】" }).logSkill = "xiaoxi";
		},
	},
	spmouzhu: {
		enable: "phaseUse",
		audio: "mouzhu",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(current => lib.skill.spmouzhu.filterTarget(null, player, current));
		},
		filterTarget(card, player, target) {
			if (!target.countCards("h")) {
				return false;
			}
			return player != target && (target.hp == player.hp || get.distance(player, target) == 1);
		},
		selectTarget: [1, Infinity],
		async content(event, trigger, player) {
			const target = event.target;
			if (!player.isIn() || !target.countGainableCards(player, "h")) {
				return;
			}
			await target.chooseToGive(player, "h", true);
			if (!player.isIn() || player.countCards("h") <= target.countCards("h")) {
				return;
			}
			let list = ["sha", "juedou"].filter(name => target.canUse(get.autoViewAs({ name }, []), player, false)),
				result;
			if (!list.length) {
				return;
			} else if (list.length == 1) {
				result = { control: list[0] };
			} else {
				result = await target
					.chooseControl(list)
					.set("prompt", "对" + get.translation(player) + "使用一张【杀】或【决斗】。")
					.set("ai", function (event, player) {
						const target = event.player;
						return get.effect(player, { name: "sha" }, target, target) >= get.effect(player, { name: "juedou" }, target, target) ? "sha" : "juedou";
					})
					.forResult();
			}
			if (result?.control) {
				await target.useCard({ name: result.control, isCard: true }, player, "noai");
			}
		},
		ai: {
			order: 7,
			result: {
				target: -1.2,
				player(player, target) {
					if (ui.selected.targets.length) {
						return 0;
					}
					if (target.countCards("h") - player.countCards("h") > 1) {
						return 1;
					}
					if (get.damageEffect(target, player, player, player) > 0) {
						return 1;
					}
					if (player.hp > 3 || (player.countCards("h", "sha") && player.countCards("h", "shan"))) {
						return 0;
					}
					if (player.hp > 2) {
						return -1.1;
					}
					return -2;
				},
			},
		},
	},
	spyanhuo: {
		audio: "yanhuo",
		trigger: { player: "die" },
		forceDie: true,
		skillAnimation: true,
		animationColor: "soil",
		async content(event, trigger, player) {
			player.line(game.players, "green");
			game.addGlobalSkill("spyanhuo_damage");
			game.broadcastAll(() => {
				if (!_status.yanhuo) {
					_status.yanhuo = 0;
				}
				_status.yanhuo++;
			});
		},
		subSkill: {
			damage: {
				trigger: { player: "useCard" },
				forced: true,
				filter(event, player) {
					return event.card.name == "sha";
				},
				async content(event, trigger, player) {
					trigger.baseDamage += _status.yanhuo || 0;
				},
			},
		},
	},
	spniluan: {
		enable: "phaseUse",
		audio: "niluan",
		viewAs: { name: "sha" },
		check(card) {
			return 5.1 - get.value(card);
		},
		filterCard: { color: "black" },
		position: "hes",
		viewAsFilter(player) {
			return player.countCards("hes", lib.skill.spniluan.filterCard) > 0;
		},
		group: "spniluan_clear",
		subSkill: {
			clear: {
				trigger: { player: "useCardAfter" },
				forced: true,
				silent: true,
				charlotte: true,
				filter(event, player) {
					return event.skill == "spniluan" && event.addCount !== false && player.getHistory("sourceDamage", card => card.card == event.card).length == 0;
				},
				async content(event, trigger, player) {
					trigger.addCount = false;
					if (player.stat[player.stat.length - 1].card.sha > 0) {
						player.stat[player.stat.length - 1].card.sha--;
					}
				},
			},
		},
	},
	spweiwu: {
		audio: 2,
		locked: false,
		enable: "phaseUse",
		usable: 1,
		viewAs: {
			name: "shunshou",
			storage: { spweiwu: true },
		},
		filterCard: { color: "red" },
		position: "hes",
		check(card) {
			return 7 - get.value(card);
		},
		mod: {
			targetInRange(card) {
				if (card.storage && card.storage.spweiwu) {
					return true;
				}
			},
		},
	},
	niluan: {
		audio: 2,
		trigger: { global: "phaseJieshuBegin" },
		filter(event, player) {
			return event.player != player && (event.player.hp > player.hp || event.player.getHistory("useCard", card => card.card.name == "sha").length > 0);
		},
		direct: true,
		clearTime: true,
		async content(event, trigger, player) {
			const next = player.chooseToUse();
			next.logSkill = "niluan";
			next.set("openskilldialog", get.prompt2("niluan"));
			next.set("norestore", true);
			next.set("_backupevent", `${event.name}_backup`);
			next.set("custom", {
				add: {},
				replace: { window() {} },
			});
			next.backup(`${event.name}_backup`);
		},
		subSkill: {
			backup: {
				viewAs: { name: "sha" },
				filterCard: { color: "black" },
				position: "hes",
				selectCard: 1,
				check(card) {
					return 5 - get.value(card);
				},
			},
		},
	},
};

export const translate = {
	hansui: "韩遂",
	niluan: "逆乱",
	niluan_info: "其他角色的结束阶段开始时，若其本回合内使用过【杀】或其体力值大于你，则你可以将一张黑色牌当做【杀】使用。",
	spniluan: "逆乱",
	spniluan_info: "出牌阶段，你可以将一张黑色牌当做【杀】使用。此【杀】使用结算完成后，若你未因此【杀】造成过伤害，则你令此【杀】不计入使用次数。",
	spweiwu: "违忤",
	spweiwu_info: "出牌阶段限一次，你可以将一张红色牌当无距离限制的【顺手牵羊】使用。",
	spmouzhu: "谋诛",
	spmouzhu_backup: "谋诛",
	spmouzhu_info: "出牌阶段限一次，你可以选择任意名“距离为1”或“体力值等于你”的其他角色，这些角色依次进行以下结算：交给你一张手牌，然后若其手牌数小于你，则其视为对你使用一张【杀】或【决斗】。",
	spyanhuo: "延祸",
	spyanhuo_info: "当你死亡时，你可增加如下全局技能：当有角色使用【杀】时，此【杀】的伤害值基数+1。",
	xiaoxi: "骁袭",
	xiaoxi_info: "当你登场时，你可以视为使用一张【杀】。",
	olniluan: "逆乱",
	olniluan_info: "体力值大于你的其他角色的结束阶段，若其本回合内使用过【杀】，则你可以将一张黑色牌当作【杀】对其使用（无距离限制）。",
	olxiaoxi: "骁袭",
	olxiaoxi_info: "每轮的首个回合开始时，你可以视为使用一张无距离限制的【杀】。",
	"#niluan1": "如果不能功成名就，那就干脆为祸一方！",
	"#niluan2": "哈哈哈哈哈，天下之事皆无常！",
	"#hansui:die": "马侄儿为何……啊！",
	"#xiaoxi_hansui1": "两军交战，勇者为胜！",
	"#xiaoxi_hansui2": "打你个措手不及！",
};

export const characterTitle = {
	hansui: "雄踞北疆",
};

export const characterIntro = {
	hansui: "韩遂（？－215年），字文约。凉州金城郡人。东汉末年军阀、将领，汉末群雄之一。原名韩约，后改名遂。韩遂最初闻名于西州，被羌胡叛军劫持并推举为首领，以诛宦官为名举兵造反，聚众十万，先后败皇甫嵩、张温、董卓、孙坚等名将，使得天下骚动。后受朝廷招安，拥兵割据一方长达三十余年。韩遂曾与马腾结为异姓兄弟，后二人关系破裂。袁绍、曹操相争之际，马腾、韩遂被钟繇说服，依附于曹操。马腾入京后，留其子马超统领部队。马超推举韩遂为都督起兵反叛曹操，为曹操所败，韩遂逃奔凉州，后又为夏侯渊所败，病死（一说被杀），享年七十余岁。",
};

export const rank = "c";

export const rarity = "rare";
