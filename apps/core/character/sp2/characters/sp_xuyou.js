import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_xuyou: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["spshicai", "spfushi"],
	},
};

export const skill = {
	//吕旷吕翔和淳于琼和官渡哔哔机
	spshicai: {
		audio: 2,
		enable: "phaseUse",
		position: "he",
		filter(event, player) {
			return !player.storage.spshicai2 || !player.hasCards("h", card => card === player.storage.spshicai2);
		},
		filterCard: true,
		prompt() {
			const str = get.itemtype(_status.pileTop) === "card" ? get.translation(_status.pileTop) : "牌堆顶的一张牌";
			return `弃置一张牌，然后获得${str}`;
		},
		check(card) {
			const player = _status.event.player;
			const cardx = _status.pileTop;
			if (get.itemtype(cardx) !== "card") {
				return 0;
			}
			const val = player.getUseValue(cardx, null, true);
			if (!val) {
				return 0;
			}
			const val2 = player.getUseValue(card, null, true);
			return (val - val2) / Math.max(0.1, get.value(card));
		},
		async content(event, trigger, player) {
			const card = get.cards()[0];
			player.storage.spshicai2 = card;
			await player.gain({
				cards: [card],
				animate: "draw",
			});
			game.log(player, "获得了牌堆顶的一张牌");
		},
		group: "spshicai_mark",
		ai: {
			order: 1,
			result: { player: 1 },
		},
	},
	spshicai_mark: {
		trigger: { player: "phaseUseBegin" },
		silent: true,
		firstDo: true,
		sourceSkill: "spshicai",
		async content(event, trigger, player) {
			player.addTempSkill("spshicai2", "phaseUseEnd");
		},
	},
	spshicai2: {
		onremove: true,
		mark: true,
		intro: {
			mark(dialog, content, player) {
				if (player !== game.me) {
					return `${get.translation(player)}观看牌堆中...`;
				}
				if (get.itemtype(_status.pileTop) !== "card") {
					return "牌堆顶无牌";
				}
				dialog.add([_status.pileTop]);
			},
		},
	},
	spfushi: {
		group: ["zezhu", "chenggong"],
		derivation: ["zezhu", "chenggong"],
		locked: true,
	},
	zezhu: {
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			let enemy = 0;
			let friend = 0;
			let zhu = 0;
			for (const current of game.players) {
				if (current.isEnemyOf(player)) {
					enemy++;
				} else {
					friend++;
				}
				if (current !== player && current.isZhu) {
					zhu++;
				}
			}
			return zhu > 0 && enemy < friend;
		},
		filterTarget(card, player, target) {
			return target !== player && target.isZhu;
		},
		selectTarget: -1,
		multiline: true,
		multitarget: true,
		async content(event, trigger, player) {
			const { targets } = event;
			targets.sortBySeat();
			for (const target of targets) {
				if (target.hasGainableCards(player, "he")) {
					await player.gainPlayerCard({ target, position: "he", forced: true });
				} else {
					await player.draw();
				}
			}
			if (player.countCards("he") < targets.length) {
				return;
			}
			const result = await player
				.chooseCard({
					position: "he",
					forced: true,
					prompt: `依次选择${get.cnNumber(targets.length)}张牌，分别交给${get.translation(targets)}`,
					selectCard: targets.length,
					ai: card => {
						const target = _status.event.getParent().targets[ui.selected.cards.length];
						const current = _status.event.player;
						return get.attitude(current, target) * get.value(card, target);
					},
				})
				.forResult();
			const list = targets.map((target, index) => [target, result.cards[index]]);
			await game
				.loseAsync({
					gain_list: list,
					giver: player,
					player,
					cards: result.cards,
					animate: "giveAuto",
				})
				.setContent("gaincardMultiple");
		},
		ai: {
			order: 6,
			result: { player: 1 },
		},
	},
	chenggong: {
		audio: 2,
		trigger: { global: "useCardToPlayered" },
		filter(event, player) {
			if (!(event.isFirstTarget && event.targets && event.targets.length > 1 && event.player.isIn())) {
				return false;
			}
			let enemy = 0;
			let friend = 0;
			for (const i of game.players) {
				if (i.isEnemyOf(player)) {
					enemy++;
				} else {
					friend++;
				}
			}
			return enemy > friend;
		},
		check(event, player) {
			return get.attitude(player, event.player) > 0;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			await trigger.player.draw();
		},
	},
};

export const translate = {
	sp_xuyou: "SP许攸",
	sp_xuyou_prefix: "SP",
	spshicai: "恃才",
	spshicai2: "恃才",
	spshicai_info: `出牌阶段，牌堆顶的一张牌对你可见。你可以弃置一张牌，然后获得牌堆顶的一张牌，且不能再发动此技能直到此牌离开你的手牌区。`,
	spfushi: "附势",
	spfushi_info: `锁定技，若己方存活角色数：大于敌方，你视为拥有${get.poptip("zezhu")}；小于敌方，你视为拥有${get.poptip("chenggong")}。`,
	zezhu: "择主",
	zezhu_info: "出牌阶段限一次，你可以获得双方主帅的各一张牌（若无牌则改为你摸一张牌），然后交给双方主帅各一张牌。",
	chenggong: "逞功",
	chenggong_info: "当有角色使用牌指定目标后，若此牌对目标数大于1，则你可令使用者摸一张牌。",
	"#spshicai1": "主公不听吾之言，实乃障目不见泰山也！",
	"#spshicai2": "遣轻骑以袭许都，大事可成。",
	"#sp_xuyou:die": "我军之所以败，皆因尔等指挥不当！",
};

export const characterTitle = {
	sp_xuyou: "恃才傲物",
};

export const characterFilter = {
	sp_xuyou(mode) {
		return mode == "versus" && ["guandu", "4v4", "four"].includes(_status.mode);
	},
};

export const rank = "b";

export const rarity = "rare";
