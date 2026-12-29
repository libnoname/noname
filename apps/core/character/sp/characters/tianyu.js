import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tianyu: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["saodi", "zhuitao"],
	},
};

export const skill = {
	//田之间
	saodi: {
		audio: 2,
		trigger: { player: "useCardToPlayer" },
		filter(event, player) {
			const { target } = event;
			if (event.targets.length != 1 || target == player || [player, target].some(i => i.hasSkill("undist")) || !target.isIn()) {
				return false;
			}
			if (event.card.name != "sha" && get.type(event.card) != "trick") {
				return false;
			}
			const [left, right, left2, right2] = get.info("saodi").getTargets(player, target);
			return (target == left2 && left.some(i => lib.filter.targetEnabled2(event.card, player, i))) || (target == right2 && right.some(i => lib.filter.targetEnabled2(event.card, player, i)));
		},
		getTargets(source, target) {
			let left = [],
				right = [],
				left2 = source,
				right2 = source;
			while (left2 != target && right2 != target) {
				left2 = left2.getPrevious();
				right2 = right2.getNext();
				if (left2 != target) {
					left.push(left2);
				}
				if (right2 != target) {
					right.push(right2);
				}
			}
			return [left, right, left2, right2];
		},
		aiJudge(card, player, target, bool) {
			let left3 = false,
				right3 = false;
			let eff_left = 0,
				eff_right = 0;
			const [left, right, left2, right2] = get.info("saodi").getTargets(player, target);
			if (target == left2) {
				for (const i of left) {
					if (lib.filter.targetEnabled2(card, player, i)) {
						left3 = true;
						eff_left += get.effect(i, card, player, player);
					}
				}
			}
			if (target == right2) {
				for (const i of right) {
					if (lib.filter.targetEnabled2(card, player, i)) {
						right3 = true;
						eff_right += get.effect(i, card, player, player);
					}
				}
			}
			if (left3 && right3) {
				if (!bool) {
					return Math.max(eff_left, eff_right);
				}
				if (eff_left > Math.max(0, eff_right)) {
					return "↖顺时针";
				}
				if (eff_right > Math.max(0, eff_left)) {
					return "逆时针↗";
				}
				return "cancel2";
			} else if (left3) {
				if (bool) {
					return eff_left > 0 ? "↖顺时针" : "cancel2";
				}
				return eff_left;
			} else if (right3) {
				if (bool) {
					return eff_right > 0 ? "逆时针↗" : "cancel2";
				}
				return eff_right;
			} else {
				return bool ? "cancel2" : 0;
			}
		},
		async cost(event, trigger, player) {
			const choices = [];
			const { skill } = event,
				{ target, card } = trigger;
			const [left, right, left2, right2] = get.info(skill).getTargets(player, target);
			if (target == left2 && left.some(i => lib.filter.targetEnabled2(card, player, i))) {
				choices.push("↖顺时针");
			}
			if (target == right2 && right.some(i => lib.filter.targetEnabled2(card, player, i))) {
				choices.push("逆时针↗");
			}
			choices.push("cancel2");
			const { control } = await player
				.chooseControl(choices)
				.set("prompt", get.prompt(skill))
				.set("prompt2", `令自己和${get.translation(target)}某个方向之间的所有角色均成为${get.translation(card)}的目标`)
				.set("choices", choices)
				.set("ai", () => {
					const evt = get.event().getTrigger();
					return lib.skill.saodi.aiJudge(evt.card, evt.player, evt.target, true);
				})
				.forResult();
			if (control === "cancel2") {
				return;
			}
			const targets = [];
			game.log(player, "选择了", "#g" + control);
			if (control == "↖顺时针") {
				var current = player.getPrevious();
				while (current != target) {
					if (lib.filter.targetEnabled2(card, player, current)) {
						targets.push(current);
					}
					current = current.getPrevious();
				}
			} else {
				var current = player.getNext();
				while (current != target) {
					if (lib.filter.targetEnabled2(card, player, current)) {
						targets.push(current);
					}
					current = current.getNext();
				}
			}
			event.result = {
				bool: true,
				targets: targets,
			};
		},
		async content(event, trigger, player) {
			if (!event.isMine() && !event.isOnline()) {
				await game.delayx();
			}
			trigger.targets.addArray(event.targets);
		},
		ai: {
			effect: {
				player_use(card, player, target) {
					if (!target || player._saodi_judging || ui.selected.targets.length || player == target || target.hasSkill("undist")) {
						return;
					}
					if (typeof card != "object" || (card.name != "sha" && get.type(card) != "trick")) {
						return false;
					}
					player._saodi_judging = true;
					var effect = lib.skill.saodi.aiJudge(card, player, target);
					delete player._saodi_judging;
					if (effect > 0) {
						return [1, effect / Math.max(0.01, get.attitude(player, player))];
					}
				},
			},
		},
	},
	zhuitao: {
		audio: 2,
		mod: {
			globalFrom(player, target, distance) {
				if (player.getStorage("zhuitao").includes(target)) {
					return distance - 1;
				}
			},
		},
		locked: false,
		trigger: {
			player: "phaseZhunbeiBegin",
			source: "damageSource",
		},
		filter(event, player) {
			const storage = player.getStorage("zhuitao");
			if (event.name == "damage") {
				return storage.includes(event.player);
			}
			return game.hasPlayer(current => current != player && !storage.includes(current));
		},
		async cost(event, trigger, player) {
			if (trigger.name == "damage") {
				event.result = {
					bool: true,
					targets: [trigger.player],
				};
			} else {
				event.result = await player
					.chooseTarget(get.prompt(event.skill), "令自己至一名其他角色的距离-1", (card, player, target) => {
						return target != player && !player.getStorage("zhuitao").includes(target);
					})
					.set("ai", target => {
						const player = get.player();
						const att = get.attitude(player, target);
						if (att < 0 && get.distance(player, target) == 2) {
							return 100;
						}
						return get.distance(player, target) * (1 - get.sgn(att) / 3);
					})
					.forResult();
			}
		},
		async content(event, trigger, player) {
			if (trigger.name == "damage") {
				player.unmarkAuto(event.name, [trigger.player]);
			} else {
				player.markAuto(event.name, event.targets[0]);
				await game.delayx();
			}
		},
		onremove: true,
		intro: {
			content: "至$的距离-1",
			onunmark: true,
		},
	},
};

export const translate = {
	tianyu: "田豫",
	saodi: "扫狄",
	saodi_info: "当你使用【杀】或普通锦囊牌指定唯一其他角色为目标时，你可从逆时针方向和顺时针方向中选择一个你与其之间角色最少的方向。你令该方向下你与其之间的所有能成为此牌额外目标的角色均成为此牌的目标。",
	zhuitao: "追讨",
	zhuitao_info: `①准备阶段，你可记录一名未被此技能记录过的其他角色直到你对其造成伤害后。②你至所有〖追讨①〗记录过的角色的距离-1。`,
	"#saodi1": "狄获悬野，秋风扫之！",
	"#saodi2": "戎狄作乱，岂能坐视！",
	"#zhuitao1": "敌将休走，汝命休矣！",
	"#zhuitao2": "长缨在手，敌寇何逃！",
	"#tianyu:die": "命数之沙，已尽矣……",
};

export const characterTitle = {
	tianyu: "长乐亭侯",
};

export const characterIntro = {
	tianyu: "田豫（171年～252年），字国让，渔阳雍奴（今天津市武清区）人。三国时期曹魏将领。初从刘备，因母亲年老回乡，后跟随公孙瓒，公孙瓒败亡，劝说鲜于辅加入曹操。曹操攻略河北时，田豫正式得到曹操任用，历任颖阴、郎陵令、弋阳太守等。后来田豫常年镇守曹魏北疆，从征代郡乌桓、斩骨进、破轲比能，多有功勋；也曾参与对孙吴的作战，在成山斩杀周贺，于新城击败孙权。官至太中大夫，封长乐亭侯。有一子田彭祖。",
};

export const characterFilter = {
	tianyu(mode) {
		return mode != "chess" && mode != "tafang" && mode != "stone";
	},
};

export const rank = "bm";

export const rarity = "junk";
