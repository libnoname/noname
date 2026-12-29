import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yj_wanglang: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["fuyu", "zhanshi"],
	},
};

export const skill = {
	//☆王朗
	fuyu: {
		audio: 4,
		logAudio: index => (typeof index === "number" ? "fuyu" + index + ".mp3" : 2),
		trigger: {
			player: "useCardToPlayer",
			target: "useCardToTarget",
		},
		usable: 2,
		filter(event, player, name) {
			if (event.targets?.length !== 1 || !event.isFirstTarget) {
				return false;
			}
			if (!["basic", "trick"].includes(get.type(event.card))) {
				return false;
			}
			const target = name === "useCardToTarget" ? event.player : event.targets[0];
			if (!player.canCompare(target) || target == player) {
				return false;
			}
			const storage = player.getStorage("fuyu_used", {});
			return !storage[name];
		},
		logTarget(event, player, name) {
			return name === "useCardToTarget" ? event?.player : event?.targets[0];
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			const result = await player.chooseToCompare(target).forResult();
			const cardUserWon = !result.tie && result.winner === trigger.player;
			if (cardUserWon) {
				game.log(trigger.card, "额外结算一次");
				trigger.getParent().effectCount++;
			} else {
				game.log(trigger.card, "被无效了");
				trigger.getParent().all_excluded = true;
			}
			const playerResult = result.bool;
			const lastResult = player.storage[event.name + "_last"];
			if (playerResult === lastResult) {
				player.logSkill(event.name, null, null, null, [get.rand(3, 4)]);
				await player.draw(2);
			}
			player.setStorage(event.name + "_last", playerResult);
			const storage = player.getStorage(event.name + "_used", {});
			storage[event.triggername] = true;
			player.setStorage(event.name + "_used", storage);
			player.addTempSkill(event.name + "_used");
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
		},
	},
	zhanshi: {
		audio: 4,
		logAudio: index => (typeof index === "number" ? "zhanshi" + index + ".mp3" : 2),
		trigger: { global: "compareCardShowBefore" },
		filter(event, player) {
			return player.hasDiscardableCards(player, "he");
		},
		async cost(event, trigger, player) {
			const participants = [trigger.player, ...(trigger.targets?.length ? trigger.targets : [trigger.target])];
			event.result = await player
				.chooseCardTarget({
					prompt: get.prompt2(event.skill),
					filterTarget(card, player, target) {
						return get.event().targets.includes(target);
					},
					selectTarget() {
						return ui.selected.cards.length;
					},
					filterCard: lib.filter.cardDiscardable,
					position: "he",
					selectCard: [1, participants.length],
				})
				.set("targets", participants)
				.forResult();
		},
		async content(event, trigger, player) {
			const { cards, targets } = event;
			await player.discard({ cards });
			player.addTempSkill(event.name + "_draw");
			player.markAuto(event.name + "_draw", [[trigger, targets]]);
		},
		subSkill: {
			draw: {
				charlotte: true,
				forced: true,
				popup: false,
				onremove: true,
				trigger: { global: ["chooseToCompareAfter", "compareMultipleAfter"] },
				filter(event, player) {
					if (event.preserve || event.compareMultiple) {
						return false;
					}
					const bool = event.name == "compareMultiple";
					return player.getStorage("zhanshi_draw").find(arr => (!bool ? event == arr[0] : event.getParent() == arr[0]));
				},
				async content(event, trigger, player) {
					const bool = trigger.name == "compareMultiple";
					const list = player.getStorage("zhanshi_draw").find(arr => (!bool ? trigger == arr[0] : trigger.getParent() == arr[0]));
					const targets = list[1];
					const winner = trigger.winner || trigger.result?.winner;
					const winCount = targets.filter(t => t === winner).length;
					if (winCount > 0) {
						player.logSkill("zhanshi", null, null, null, [get.rand(3, 4)]);
						await player.draw(winCount * 3);
					}
				},
			},
		},
	},
};

export const translate = {
	yj_wanglang: "☆王朗",
	yj_wanglang_prefix: "☆",
	fuyu: "负隅",
	fuyu_info: "每回合每项各限一次，当你成为其他角色使用基本牌或普通锦囊牌的唯一目标时，或你使用基本牌或普通锦囊牌指定其他角色为唯一目标时，你可与其拼点：若此牌的使用者赢，此牌额外结算一次；若此牌的使用者没赢，此牌无效。若你的拼点结果与上一次发动此技能时相同，你摸两张牌。",
	zhanshi: "瞻势",
	zhanshi_info: "当有角色进行拼点时，你可选择此次拼点中的任意名角色并弃置等量张牌，此次拼点结算后，你选择的角色中每有一名角色赢，你摸三张牌。",
	"#fuyu1": "吾为汉吏，当保城安民，岂可避之",
	"#fuyu2": "吾上能驰戈、下可走马，何言力不能拒？",
	"#fuyu3": "吾等有地势之力，量孙策攻之不得。",
	"#fuyu4": "此乃朝廷疆土，吾必以死守之。",
	"#zhanshi1": "今观其兵寡，吾等未必无胜战之机。",
	"#zhanshi2": "吾等只需城门不失，便有回转之力。",
	"#zhanshi3": "如今优势尚存，吾等还需死守。",
	"#zhanshi4": "待孙策粮草有缺，其军必退。",
	"#yj_wanglang:die": "朗不能死节，愧对汉室英烈！",
};

export const characterTitle = {
	yj_wanglang: "负固不服",
};

export const rank = "b";

export const rarity = "rare";
