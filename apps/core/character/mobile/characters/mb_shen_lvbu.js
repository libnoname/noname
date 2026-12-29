import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_shen_lvbu: {
		sex: "male",
		group: "shen",
		hp: 5,
		skills: ["baonu", "mbwumou", "mbwuqian", "ol_shenfen"],
		groupInGuozhan: "qun",
		dieAudios: ["shen_lvbu"],
	},
};

export const skill = {
	//神吕布
	mbwumou: {
		audio: "wumou",
		getfilter: card => card.name !== "sha" || get.number(card) === "unsure" || !card?.cards?.length || card?.cards?.length > 1 || lib.card[card.cards[0].name].type !== "trick",
		mod: {
			cardname(card) {
				const event = get.event();
				if (!["chooseToUse", "chooseToRespond"].includes(event.name)) return;
				if (lib.card[card.name].type === "trick" && !_status._mbwumou_check) return "sha";
			},
			selectTarget(card, player, range) {
				const event = get.event();
				if (!["chooseToUse", "chooseToRespond"].includes(event.name)) return;
				if (get.info("mbwumou").getfilter(card)) return;
				let cardx = card.cards[0];
				let select = lib.card[cardx.name]?.selectTarget;
				let res = [1, 1];
				if (typeof select === "number") {
					res = [select, select];
				} else if (get.itemtype(select) === "select") {
					res = select;
				} else if (typeof select === "function") {
					let num = select(cardx, player);
					res = typeof num === "number" ? [num, num] : num;
				}
				if (res) {
					[range[0], range[1]] = res;
				}
				game.checkMod(cardx, player, range, "selectTarget", player);
			},
			cardEnabled(card, player, event) {
				event = event || get.event();
				if (!["chooseToUse", "chooseToRespond"].includes(event?.name)) return;
				if (get.info("mbwumou").getfilter(card) || _status._mbwumou_check) return;
				_status._mbwumou_check = true;
				const sha = get.autoViewAs({ name: "sha", cards: card.cards }, card.cards);
				const bool = game.hasPlayer(target => lib.filter.filterTarget(card.cards[0], player, target) && lib.filter.targetEnabledx(sha, player, target));
				delete _status._mbwumou_check;
				return bool;
			},
			playerEnabled(card, player, target) {
				const event = get.event();
				if (!["chooseToUse", "chooseToRespond"].includes(event.name)) return;
				if (get.info("mbwumou").getfilter(card) || _status._mbwumou_check) return;
				_status._mbwumou_check = true;
				const sha = get.autoViewAs({ name: "sha", cards: card.cards }, card.cards);
				const bool = lib.filter.filterTarget(card.cards[0], player, target) && lib.filter.targetEnabledx(sha, player, target);
				delete _status._mbwumou_check;
				return bool;
			},
			targetInRange(card, player, target) {
				const event = get.event();
				if (!["chooseToUse", "chooseToRespond"].includes(event.name)) return;
				if (get.info("mbwumou").getfilter(card) || _status._mbwumou_check) return;
				_status._mbwumou_check = true;
				const bool = lib.filter.filterTarget(card.cards[0], player, target);
				delete _status._mbwumou_check;
				return bool;
			},
		},
		trigger: { player: "useCard1" },
		filter(event, player) {
			return !get.info("mbwumou").getfilter(event.card);
		},
		forced: true,
		async content(event, trigger, player) {},
		ai: { halfneg: true },
	},
	mbwuqian: {
		audio: "ol_wuqian",
		enable: "phaseUse",
		filter(event, player) {
			return player.countMark("baonu") >= 2 && game.hasPlayer(target => lib.skill.mbwuqian.filterTarget(null, player, target));
		},
		filterTarget(card, player, target) {
			return target !== player && !target.getStorage("mbwuqian_targeted").includes(player);
		},
		async content(event, trigger, player) {
			const { target } = event;
			player.removeMark("baonu", 2);
			target.addSkill("mbwuqian_targeted");
			target.markAuto("mbwuqian_targeted", [player]);
			player.addSkill("mbwuqian_wushuang");
			await player.addAdditionalSkills("mbwuqian_wushuang", "wushuang");
		},
		ai: {
			order(item, player) {
				return get.order({ name: "sha" }, player) + 0.1;
			},
			result: { target: -1 },
			combo: "baonu",
		},
		locked: false,
		mod: {
			cardUsable(card, player, num) {
				if (card.name === "sha") return num + game.countPlayer(target => target.getStorage("mbwuqian_targeted").includes(player));
			},
		},
		derivation: "wushuang",
		group: "mbwuqian_phaseEnd",
		subSkill: {
			targeted: {
				charlotte: true,
				onremove: true,
				init(player, skill) {
					player.addTip(skill, `${get.translation(skill)} 防具失效`);
				},
				intro: {
					nocount: true,
					onunmark(storage, player, skill) {
						player.removeTip(skill);
						player.removeSkill(skill);
					},
					content: "防具牌失效",
				},
				ai: { unequip2: true },
			},
			wushuang: {
				charlotte: true,
				trigger: { player: ["useCardAfter", "die"] },
				filter(event, player) {
					if (event.name === "die") return true;
					return get.is.damageCard(event.card) && !player.hasHistory("sourceDamage", evt => evt.card === event.card);
				},
				silent: true,
				forceDie: true,
				async content(event, trigger, player) {
					for (const target of game.filterPlayer()) target.unmarkAuto("mbwuqian_targeted", [player]);
					player.removeSkill(event.name);
				},
			},
			phaseEnd: {
				audio: "ol_wuqian",
				trigger: { player: "phaseEnd" },
				filter(event, player) {
					return !player.hasCard(card => get.is.damageCard(card), "h");
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					let card = get.cardPile(card => get.is.damageCard(card));
					if (card) await player.gain(card, "draw");
				},
			},
		},
	},
};

export const translate = {
	mb_shen_lvbu: "手杀神吕布",
	mb_shen_lvbu_prefix: "手杀神",
	mbwumou: "无谋",
	mbwumou_info: "锁定技，你的普通锦囊牌只能当普通【杀】使用或打出，此【杀】的目标改为原锦囊牌的目标。",
	mbwuqian: "无前",
	mbwuqian_info: `①出牌阶段，你可以弃置2枚“暴怒”并选择一名其他角色，直到你下次使用伤害牌但未造成伤害，其防具牌失效且你获得${get.poptip("wushuang")}。②你使用【杀】的次数上限+X（X为你〖无前①〗选择的角色数）。③结束阶段，若你的手牌中没有伤害牌，你随机获得一张伤害牌。`,
	"#wushuang_mb_shen_lvbu1": "盖世无双，何人能挡？",
	"#wushuang_mb_shen_lvbu2": "承受天神的怒火吧！",
};

export const characterTitle = {
	mb_shen_lvbu: "修罗之道",
};

export const rank = "am";

export const rarity = "epic";
