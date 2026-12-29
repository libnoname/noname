import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_xiahouhui: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["dcdujun", "dcjikun"],
		names: "夏侯|徽",
	},
};

export const skill = {
	//夏侯徽
	dcdujun: {
		audio: 2,
		trigger: {
			global: ["damageSource", "damageEnd"],
		},
		filter(event, player, name) {
			const key = name === "damageSource" ? "sourceDamage" : "damage";
			const targets = [player, player.storage?.dcdujun];
			const target = name === "damageSource" ? event.source : event.player;
			if (target && targets.includes(target)) {
				return target.getHistory(key, evt => evt.num > 0).indexOf(event) === 0;
			}
		},
		prompt2: "摸两张牌，然后可以将这些牌交给一名角色",
		check: () => true,
		//frequent:true,
		async content(event, trigger, player) {
			let { cards } = await player.draw(2).forResult();
			cards = cards.filter(card => get.owner(card) === player);
			if (get.itemtype(cards) !== "cards" || !cards.length) {
				return;
			}
			const result = await player
				.chooseTarget(`笃君：可以将${get.translation(cards)}交给一名角色`)
				.set("ai", target => {
					const att = get.sgnAttitude(get.player(), target);
					const cards = get.event().cardsx;
					return att * cards.reduce((sum, card) => sum + get.value(card, target), 0);
				})
				.set("cardsx", cards)
				.forResult();
			if (result?.targets?.length) {
				const target = result.targets[0];
				if (player === target) {
					return;
				}
				player.line(target);
				await player.give(cards, target);
			}
		},
		intro: {
			content: "player",
		},
		group: ["dcdujun_init"],
		subSkill: {
			effect: {
				audio: "dcdujun",
				charlotte: true,
				onremove: true,
				intro: {
					markcount: () => 0,
					content: "players",
				},
				trigger: {
					global: "useCard1",
				},
				forced: true,
				filter(event, player) {
					return player.getStorage("dcdujun_effect").includes(event.player);
				},
				async content(event, trigger, player) {
					game.log(player, "不能响应", trigger.card);
					trigger.directHit.add(player);
				},
			},
			init: {
				audio: "dcdujun",
				trigger: {
					player: "enterGame",
					global: "phaseBefore",
				},
				filter(event, player) {
					return (event.name !== "phase" || game.phaseNumber === 0) && game.hasPlayer(target => target !== player);
				},
				async cost(event, trigger, player) {
					event.result = await player
						.chooseTarget(`笃君：请选择一名其他角色作为你的“夫君”`, true, lib.filter.notMe)
						.set("ai", target => get.attitude(get.player(), target))
						.forResult();
				},
				async content(event, trigger, player) {
					const target = event.targets[0];
					const skill = "dcdujun_effect";
					player.setStorage("dcdujun", target);
					player.addSkill(skill);
					player.markAuto(skill, target);
				},
			},
		},
	},
	dcjikun: {
		audio: 2,
		trigger: {
			player: "loseAfter",
			global: ["addToExpansionAfter", "gainAfter", "addJudgeAfter", "loseAsyncAfter", "equipAfter"],
		},
		filter(event, player) {
			return event.dcjikun_count > 0;
		},
		getIndex(event, player) {
			return event.dcjikun_count;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), lib.filter.notMe)
				.set("ai", target => {
					const selected = ui.selected?.targets;
					if (!selected?.length) {
						return get.attitude(get.player(), target);
					}
					return get.effect(target, { name: "shunshou_copy2" }, selected[0], get.player());
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const gainer = event.targets[0];
			const targets = game.filterPlayer(target => target.isMaxHandcard()).sortBySeat();
			gainer.line(targets);
			for (const gainee of targets) {
				const card = gainee.getGainableCards(gainer, "he").randomGet();
				await gainer.gain(card, gainee, "giveAuto", "bySelf");
			}
		},
		init(player, skill) {
			player.addSkill(`${skill}_mark`);
		},
		onremove(player, skill) {
			player.removeSkill(`${skill}_mark`);
		},
		subSkill: {
			mark: {
				charlotte: true,
				onremove: true,
				silent: true,
				trigger: {
					player: "loseEnd",
					global: ["addToExpansionEnd", "gainEnd", "addJudgeEnd", "loseAsyncEnd", "equipEnd"],
				},
				async content(event, trigger, player) {
					const evt = trigger.getl(player);
					if (!evt?.cards2?.length) {
						return;
					}
					const prev = player.countMark(event.name);
					player.addMark(event.name, evt.cards.length, false);
					const now = player.countMark(event.name);
					const num = Math.floor(now / 5) - Math.floor(prev / 5);
					trigger.set("dcjikun_count", num);
				},
				intro: {
					markcount: storage => storage % 5,
					content: (storage, player) => `<li>已失去${storage}张牌<br><li>当前充能：${storage % 5}/5`,
				},
			},
		},
	},
};

export const translate = {
	dc_xiahouhui: "新杀夏侯徽",
	dc_xiahouhui_prefix: "新杀",
	dcdujun: "笃君",
	dcdujun_info: "游戏开始时，你选择一名其他角色，你不能响应其使用的牌。你与其每回合首次造成或受到伤害后，你可摸两张牌，然后可以将这些牌交给一名角色。",
	dcjikun: "济困",
	dcjikun_info: "每当你累计失去五张牌后，你可令一名其他角色随机获得手牌数最多的角色各一张牌。",
	"#dcdujun1": "吾心如明月，只照君一人。",
	"#dcdujun2": "情既起，无所终。",
	"#dcjikun1": "夫妻结发，焉有辕辙异向之理？",
	"#dcjikun2": "五媛同室，必宜其家。",
	"#dc_xiahouhui:die": "子元，为何这药，这般苦？",
};

export const characterTitle = {
	dc_xiahouhui: "雅有识度",
};

export const rank = "b";

export const rarity = "rare";
