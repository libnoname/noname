import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	simazhou: {
		sex: "male",
		group: "jin",
		hp: 4,
		skills: ["recaiwang", "naxiang"],
		names: "司马|伷",
	},
};

export const skill = {
	recaiwang: {
		audio: "caiwang",
		inherit: "caiwang",
		group: ["recaiwang_hand", "recaiwang_equip", "recaiwang_judge"],
	},
	recaiwang_hand: {
		audio: "caiwang",
		enable: ["chooseToUse", "chooseToRespond"],
		sourceSkill: "recaiwang",
		viewAsFilter(player) {
			var js = player.getCards("h");
			return js.length == 1 && game.checkMod(js[0], player, "unchanged", "cardEnabled2", player);
		},
		selectCard: -1,
		filterCard: true,
		position: "h",
		prompt: "将全部手牌当做【闪】使用",
		viewAs: { name: "shan" },
		check: card => 10 - get.value(card),
		ai: {
			order: 1,
			respondShan: true,
			skillTagFilter(player) {
				return player.countCards("h") == 1;
			},
		},
	},
	recaiwang_equip: {
		audio: "caiwang",
		enable: ["chooseToUse", "chooseToRespond"],
		sourceSkill: "recaiwang",
		viewAsFilter(player) {
			var js = player.getCards("e");
			return js.length == 1 && game.checkMod(js[0], player, "unchanged", "cardEnabled2", player);
		},
		selectCard: -1,
		filterCard: true,
		check: card => 9 - get.value(card),
		position: "e",
		prompt: "将装备区的牌当做【无懈可击】使用",
		viewAs: { name: "wuxie" },
		ai: {
			order: 1,
		},
	},
	recaiwang_judge: {
		audio: "caiwang",
		enable: ["chooseToUse", "chooseToRespond"],
		sourceSkill: "recaiwang",
		viewAsFilter(player) {
			var js = player.getCards("j");
			return js.length == 1 && game.checkMod(js[0], player, "unchanged", "cardEnabled2", player);
		},
		selectCard: -1,
		filterCard: true,
		position: "j",
		prompt: "将判定区的牌当做【杀】使用",
		viewAs: { name: "sha" },
		check: card => 1,
		locked: false,
		ai: {
			order: 10,
			respondSha: true,
			skillTagFilter(player) {
				return player.countCards("j") == 1;
			},
			effect: {
				target_use(card, player, target, current) {
					if (card && (card.name == "shandian" || card.name == "fulei") && player == target && !target.countCards("j") && target.isPhaseUsing() && target.hasValueTarget({ name: "sha" }, null, true)) {
						return [1, 2];
					}
				},
			},
		},
		mod: {
			aiOrder(player, card, num) {
				if (card.name == "shandian" || card.name == "fulei") {
					return num + 3;
				}
			},
		},
	},
	//司马伷和黄祖
	caiwang: {
		audio: 2,
		trigger: { global: ["useCard", "respond"] },
		preHidden: true,
		filter(event, player) {
			if (!Array.isArray(event.respondTo) || event.respondTo[0] === event.player || ![event.respondTo[0], event.player].includes(player)) {
				return false;
			}
			const color = get.color(event.card);
			if (color === "none" || get.color(event.respondTo[1]) !== color) {
				return false;
			}
			const target = lib.skill.caiwang.logTarget(event, player);
			return target[player.getStorage("naxiang2").includes(target) ? "countGainableCards" : "countDiscardableCards"](player, "he") > 0;
		},
		logTarget(event, player) {
			return player === event.respondTo[0] ? event.player : event.respondTo[0];
		},
		prompt2(event, player) {
			const target = lib.skill.caiwang.logTarget(event, player);
			return `${player.getStorage("naxiang2").includes(target) ? "获得" : "弃置"}该角色的一张牌`;
		},
		check(event, player) {
			return get.attitude(player, lib.skill.caiwang.logTarget(event, player)) <= 0;
		},
		popup: false,
		async content(event, trigger, player) {
			if (player !== game.me && !player.isOnline()) {
				await game.delayx();
			}
			const target = lib.skill.caiwang.logTarget(trigger, player);
			player.logSkill(event.name, target);
			await player[player.getStorage("naxiang2").includes(target) ? "gainPlayerCard" : "discardPlayerCard"](target, "he", true);
		},
	},
	naxiang: {
		audio: 2,
		trigger: {
			player: "damageEnd",
			source: "damageSource",
		},
		forced: true,
		preHidden: true,
		filter(event, player) {
			const target = lib.skill.naxiang.logTarget(event, player);
			return target && target !== player && target.isAlive();
		},
		logTarget(event, player) {
			if (event == null) {
				return;
			}
			return player === event.player ? event.source : event.player;
		},
		async content(_event, trigger, player) {
			player.addTempSkill("naxiang2", { player: "phaseBegin" });
			if (!player.storage.naxiang2) {
				player.storage.naxiang2 = [];
			}
			player.storage.naxiang2.add(lib.skill.naxiang.logTarget(trigger, player));
			player.markSkill("naxiang2");
		},
		ai: {
			combo: "caiwang",
		},
	},
	naxiang2: {
		onremove: true,
		intro: {
			content: "已接受$的投降；对这些角色发动【才望】时将“弃置”改为“获得”",
		},
	},
};

export const translate = {
	simazhou: "司马伷",
	caiwang: "才望",
	caiwang_info: "当你使用或打出牌响应其他角色使用的牌，或其他角色使用或打出牌响应你使用的牌后，若这两张牌颜色相同，则你可以弃置对方的一张牌。",
	naxiang: "纳降",
	naxiang2: "纳降",
	naxiang_info: "锁定技，当你受到其他角色造成的伤害后，或你对其他角色造成伤害后，你对其发动〖才望①〗时的“弃置”改为“获得”直到你的下回合开始。",
	recaiwang: "才望",
	recaiwang_info: "①当你使用或打出牌响应其他角色使用的牌，或其他角色使用或打出牌响应你使用的牌后，若这两张牌颜色相同，则你可以弃置对方的一张牌。②若你的手牌数为1，则你可以将该手牌当做【闪】使用或打出。③若你的装备区牌数为1，则你可以将该装备当做【无懈可击】使用或打出。④若你的判定区牌数为1，则你可以将该延时锦囊牌当做【杀】使用或打出。",
	recaiwang_hand: "才望",
	recaiwang_equip: "才望",
	recaiwang_judge: "才望",
	"#caiwang1": "才气不俗，声望四海。",
	"#caiwang2": "绥怀之策，监守邺城。",
	"#naxiang1": "奉命伐吴，得胜纳降。",
	"#naxiang2": "进军逼江，震慑吴贼。",
	"#simazhou:die": "恩赐重物，病身难消受……",
};

export const characterTitle = {
	simazhou: "琅琊武王",
};

export const characterIntro = {
	simazhou: "司马伷（227年～283年6月12日），字子将，河内郡温县（今河南省温县）人。西晋宗室、将领，晋宣帝司马懿第三子，伏太妃所生。晋景帝司马师、文帝司马昭的同父异母弟，晋武帝司马炎的叔父。司马伷少有才气，在曹魏历任宁朔将军、散骑常侍、征虏将军等职，先后受封南安亭侯、东武乡侯，五等爵制建立后，改封南皮伯。西晋建立后，获封东莞郡王，入朝任尚书右仆射、抚军将军，出外拜镇东大将军。后改封琅邪王，加开府仪同三司。西晋伐吴时，率军出涂中，孙皓向他投降并奉上玉玺。战后因功拜大将军，增邑三千户。太康四年（283年），司马伷去世，享年五十七岁。谥号为武，世称“琅邪武王”。著有《周官宁朔新书》八卷，今已亡佚。",
};

export const rank = "b";

export const rarity = "rare";
