import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_jiangwan: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["spzhenting", "spjincui"],
	},
};

export const skill = {
	//蒋琬
	spzhenting: {
		audio: 4,
		logAudio(_1, _2, _3, _4, costResult) {
			if (costResult?.cost_data === "all") {
				return ["spzhenting3.mp3", "spzhenting4.mp3"];
			}
			return 2;
		},
		trigger: { global: "useCardToTarget" },
		usable: 1,
		filter(event, player) {
			if (event.card.name !== "sha" && get.type(event.card, null, false) !== "delay") {
				return false;
			}
			return event.player !== player && (event.target === player || player.inRange(event.target));
		},
		async cost(event, trigger, player) {
			let list = [
				["discard", `弃置${get.translation(trigger.player)}一张手牌`],
				["draw", "摸一张牌"],
				["all", "背水！代替其成为此牌目标"],
			];
			if (player.hasSkill("spjincui_delete")) {
				list = list.slice(0, 2);
			}
			const result = await player
				.chooseButton([get.prompt(event.skill, trigger.target), [list, "textbutton"]])
				.set("filterButton", button => {
					const user = get.event().getTrigger().player;
					const player = get.player();
					return button.link !== "discard" || user.countDiscardableCards(player, "h");
				})
				.set("ai", button => {
					const trigger = get.event().getTrigger();
					const player = get.player();
					const { target, player: user, card } = trigger;
					let eff1 = get.effect(user, { name: "guohe_copy2" }, player, player);
					let eff2 = get.effect(player, { name: "draw" }, player, player);
					if (button.link === "discard") {
						return eff1;
					}
					if (button.link === "draw") {
						return eff2;
					}
					const getV = current => get.effect(current, card, user, player);
					let eff = getV(player) - getV(target) + eff2;
					if (user.countDiscardableCards(player, "h")) {
						eff += eff1;
					}
					return eff;
				})
				.forResult();
			if (result?.bool && result.links?.length) {
				event.result = {
					bool: true,
					cost_data: result.links[0],
				};
			}
		},
		logTarget: "target",
		async content(event, trigger, player) {
			const { cost_data: link } = event;
			const { target, player: user } = trigger;
			if (link !== "draw" && user.countDiscardableCards(player, "h")) {
				player.line(user, "fire");
				await player.discardPlayerCard(user, "h", true);
			}
			if (link !== "discard") {
				await player.draw();
			}
			if (link !== "all") {
				return;
			}
			const evt = trigger.getParent();
			if (evt.targets?.includes(player)) {
				return;
			}
			evt.triggeredTargets2.remove(target);
			evt.targets.remove(target);
			evt.triggeredTargets2.add(player);
			evt.targets.add(player);
			game.log(trigger.card, "的目标被改为了", player);
			trigger.untrigger();
		},
		ai: {
			threaten: 1.4,
		},
	},
	spjincui: {
		audio: 4,
		enable: "phaseUse",
		usable: 1,
		seatRelated: "changeSeat",
		limited: true,
		skillAnimation: true,
		animationColor: "orange",
		filterTarget: lib.filter.notMe,
		prompt() {
			const player = get.player();
			const num = player.hp - player.getAllHistory("useSkill", evt => evt.skill === "spzhenting").length;
			let str = "与一名其他角色交换座次";
			if (num > 0) {
				str = `${str}并失去${num}点体力`;
			}
			return str;
		},
		async content(event, trigger, player) {
			const { name, target } = event;
			player.awakenSkill(name);
			game.broadcastAll(
				(target1, target2) => {
					game.swapSeat(target1, target2);
				},
				player,
				target
			);
			const num = player.hp - player.getAllHistory("useSkill", evt => evt.skill === "spzhenting").length;
			if (num > 0) {
				await player.loseHp(num);
			}
			if (
				game.hasGlobalHistory("changeHp", evt => {
					if (evt.player !== player || !evt.num) {
						return false;
					}
					return evt.getParent().name === "loseHp" && evt.getParent(2) === event;
				})
			) {
				return;
			}
			await player.gainMaxHp();
			player.addSkill("spjincui_delete");
		},
		ai: {
			order: 5,
			result: {
				player(player, target) {
					if (player.hasUnknown()) {
						return 0;
					}
					let num = 0;
					let current = player.next;
					while (true) {
						num -= get.sgnAttitude(player, current);
						if (current === target) {
							break;
						}
						current = current.next;
					}
					while (true) {
						if (current === player) {
							break;
						}
						num += get.sgnAttitude(player, current) * 1.1;
						current = current.next;
					}
					const count = Math.max(0, player.hp - player.getAllHistory("useSkill", evt => evt.skill === "spzhenting").length);
					return num + 1 - count;
				},
			},
		},
		subSkill: {
			delete: {
				charlotte: true,
			},
		},
	},
};

export const translate = {
	sp_jiangwan: "手杀蒋琬",
	sp_jiangwan_prefix: "手杀",
	spzhenting: "镇庭",
	spzhenting_info: `每回合限一次。当你或你攻击范围内的角色成为【杀】或延时锦囊的目标时，若你不是此牌的使用者，你可选择一项：①弃置使用者的一张手牌；②摸一张牌；③${get.poptip("rule_beishui")}：代替其成为此牌目标。`,
	spjincui: "尽瘁",
	spjincui_info: `限定技，出牌阶段，你可以和一名其他角色交换位置，然后失去X点体力（X为你的体力值-你发动过${get.poptip("spzhenting")}的次数）；若你未以此法失去体力，你增加1点体力上限并失去${get.poptip("spzhenting")}的背水选项。`,
	"#spzhenting1": "政为安民之本，不以修饰为先。",
	"#spzhenting2": "镇外息内，邦家合一，方堪社稷之器。",
	"#spzhenting3": "而今大局为重，诸君且共筹谋！",
	"#spzhenting4": "吾但在一日，汉室绝无倾危！",
	"#spjincui1": "伐魏虽俯仰惟艰，臣甘愿效死于前！",
	"#spjincui2": "臣敢竭股肱之力，誓死为陛下前驱！",
	"#spjincui3": "汉室兴衰，只系吾等之身！",
	"#spjincui4": "此法若行，大汉生机可续！",
	"#sp_jiangwan:die": "臣即将一死，辅国之事文伟可继……",
};

export const dynamicTranslate = {
	spzhenting(player, skill) {
		if (player.hasSkill("spjincui_delete")) {
			return "每回合限一次。当你或你攻击范围内的角色成为【杀】或延时锦囊的目标时，若你不是此牌的使用者，你可选择一项：①弃置使用者的一张手牌；②摸一张牌。";
		}
		return lib.translate[`${skill}_info`];
	},
};

export const characterTitle = {
	sp_jiangwan: "方整威重",
};

export const rank = "b";

export const rarity = "rare";
