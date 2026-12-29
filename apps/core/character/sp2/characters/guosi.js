import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	guosi: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["xinfu_tanbei", "xinfu_sidao"],
	},
};

export const skill = {
	xinfu_tanbei: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return player !== target;
		},
		async content(event, trigger, player) {
			const { target } = event;
			let result = { index: 1 };
			if (target.hasCards("hej")) {
				result = await target
					.chooseControl({
						choiceList: [`令${get.translation(player)}随机获得你区域内的一张牌，然后其本回合内不能再对你使用牌。`, `令${get.translation(player)}本回合内对你使用牌没有次数与距离限制。`],
						ai: () => [0, 1].randomGet(),
					})
					.forResult();
			}
			player.addTempSkill("tanbei_effect3");
			if (result.index !== 0) {
				target.addTempSkill("tanbei_effect1");
				return;
			}
			const card = target.getCards("hej").randomGet();
			await player.gain({ cards: [card], source: target, animate: "giveAuto", bySelf: true });
			target.addTempSkill("tanbei_effect2");
		},
		ai: {
			order() {
				return [2, 4, 6, 8, 10].randomGet();
			},
			result: {
				target(player, target) {
					return -2 - target.countCards("h");
				},
			},
			threaten: 1.1,
		},
	},
	tanbei_effect3: {
		charlotte: true,
		mod: {
			targetInRange(card, player, target) {
				if (target.hasSkill("tanbei_effect1")) {
					return true;
				}
			},
			cardUsableTarget(card, player, target) {
				if (target.hasSkill("tanbei_effect1")) {
					return true;
				}
			},
			playerEnabled(card, player, target) {
				if (target.hasSkill("tanbei_effect2")) {
					return false;
				}
			},
		},
	},
	xinfu_sidao: {
		audio: 2,
		trigger: {
			player: "useCardAfter",
		},
		filter(event, player) {
			if (player.hasSkill("xinfu_sidaoy") || !player.hasCards("hs")) {
				return false;
			}
			if (!event.targets || !event.targets.length || !event.isPhaseUsing(player)) {
				return false;
			}
			const history = player.getHistory("useCard");
			const index = history.indexOf(event) - 1;
			if (index < 0) {
				return false;
			}
			const evt = history[index];
			if (!evt || !evt.targets || !evt.targets.length || !evt.isPhaseUsing(player)) {
				return false;
			}
			for (const target of event.targets) {
				if (evt.targets.includes(target) && lib.filter.filterTarget({ name: "shunshou" }, player, target)) {
					return true;
				}
			}
			return false;
		},
		direct: true,
		async content(event, trigger, player) {
			const targets = player.getLastUsed(1).targets;
			const next = player.chooseToUse();
			next.set(
				"targets",
				game.filterPlayer(current => targets.includes(current) && trigger.targets.includes(current))
			);
			next.set("openskilldialog", get.prompt2("xinfu_sidao"));
			next.set("norestore", true);
			next.set("_backupevent", "xinfu_sidaox");
			next.set("custom", {
				add: {},
				replace: { window() {} },
			});
			next.backup("xinfu_sidaox");
			await next;
		},
	},
	xinfu_sidaox: {
		audio: "xinfu_sidao",
		sourceSkill: "xinfu_sidao",
		filterCard(card) {
			return get.itemtype(card) === "card";
		},
		position: "hs",
		viewAs: {
			name: "shunshou",
		},
		filterTarget(card, player, target) {
			return _status.event.targets && _status.event.targets.includes(target) && lib.filter.filterTarget.apply(this, arguments);
		},
		prompt: "将一张手牌当顺手牵羊使用",
		check(card) {
			return 7 - get.value(card);
		},
		onuse(links, player) {
			player.addTempSkill("xinfu_sidaoy");
		},
	},
	xinfu_sidaoy: {},
	tanbei_effect1: {
		charlotte: true,
	},
	tanbei_effect2: {
		charlotte: true,
	},
};

export const translate = {
	guosi: "郭汜",
	xinfu_tanbei: "贪狈",
	xinfu_tanbei_info: "出牌阶段限一次，你可以令一名其他角色选择一项：1.令你随机获得其区域内的一张牌，本回合内你不能对其使用牌。2.令你此回合内对其使用牌没有次数与距离限制。",
	xinfu_sidao: "伺盗",
	xinfu_sidaox: "伺盗",
	xinfu_sidao_info: "出牌阶段限一次，当你对一名其他角色连续使用两张牌后，你可以将一张手牌当做【顺手牵羊】对其使用。",
	tanbei_effect1: "贪狈",
	tanbei_effect1_info: "",
	tanbei_effect2: "贪狈",
	tanbei_effect2_info: "",
	"#xinfu_tanbei1": "此机，我怎么会错失。",
	"#xinfu_tanbei2": "你的东西，现在是我的了！",
	"#xinfu_sidao1": "连发伺动，顺手可得。",
	"#xinfu_sidao2": "伺机而动，此地可窃。",
	"#guosi:die": "伍习，你……",
};

export const characterTitle = {
	guosi: "党豺为虐",
};

export const characterIntro = {
	guosi: "郭汜（？－197年），又名郭多，凉州张掖（今甘肃张掖西北）人，东汉末年将领、军阀，献帝时权臣。原为董卓部下。董卓被杀后，凉州众将归无所依，于是采用贾诩之谋，联兵将攻向长安，击败吕布，杀死王允等人，占领长安，把持朝廷大权。几年后，郭汜被部将伍习杀死。",
};

export const rank = "bm";

export const rarity = "rare";
