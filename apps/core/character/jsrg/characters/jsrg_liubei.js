import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_liubei: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["jsrgjishan", "jsrgzhenqiao"],
	},
};

export const skill = {
	//刘备
	jsrgjishan: {
		audio: 4,
		trigger: {
			source: "damageSource",
			global: "damageBegin4",
		},
		filter(event, player, name) {
			if (player.getStorage("jsrgjishan_used").includes(name)) {
				return false;
			}
			if (name == "damageBegin4") {
				return player.hp > 0;
			}
			return game.hasPlayer(current => current.isMinHp() && player.getStorage("jsrgjishan").includes(current) && current.isDamaged());
		},
		async cost(event, trigger, player) {
			const { triggername, skill } = event,
				{ player: target } = trigger;
			if (triggername == "damageBegin4") {
				const result = await player.chooseBool(get.prompt(skill, target), "失去1点体力并防止此伤害，然后你与其各摸一张牌").set("choice", get.info(skill).check(trigger, player)).forResult();
				event.result = {
					bool: result?.bool,
					targets: [target],
				};
			} else {
				event.result = await player
					.chooseTarget(get.prompt(skill), "令一名体力值最小且你对其发动过〖积善①〗的角色回复1点体力", (card, player, target) => {
						return target.isMinHp() && player.getStorage("jsrgjishan").includes(target) && target.isDamaged();
					})
					.set("ai", target => {
						const player = get.player();
						return get.recoverEffect(target, player, player);
					})
					.forResult();
			}
		},
		async content(event, trigger, player) {
			const {
				triggername,
				name,
				targets: [target],
			} = event;
			player.addTempSkill(name + "_used");
			player.markAuto(name + "_used", [triggername]);
			if (triggername == "damageBegin4") {
				player.markAuto(name, [target]);
				trigger.cancel();
				await player.loseHp();
				await game.asyncDraw([player, target].sortBySeat(_status.currentPhase));
			} else {
				await target.recover();
			}
		},
		onremove: true,
		check(event, player) {
			return get.damageEffect(event.player, event.source, _status.event.player, event.nature) * event.num < get.effect(player, { name: "losehp" }, player, _status.event.player) + get.effect(player, { name: "draw" }, player, _status.event.player) + get.effect(event.player, { name: "draw" }, player, _status.event.player) / 2;
		},
		logAudio(event, player, name) {
			if (name == "damageBegin4") {
				return ["jsrgjishan1.mp3", "jsrgjishan2.mp3"];
			}
			return ["jsrgjishan3.mp3", "jsrgjishan4.mp3"];
		},
		intro: { content: "已帮助$抵挡过伤害" },
		ai: { expose: 0.2 },
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
		},
	},
	jsrgzhenqiao: {
		audio: 2,
		trigger: { player: "useCardToTargeted" },
		forced: true,
		filter(event, player) {
			return event.isFirstTarget && event.card.name == "sha" && player.hasEmptySlot(1);
		},
		async content(event, trigger, player) {
			trigger.getParent().effectCount++;
		},
		mod: {
			attackRange(player, num) {
				return num + 1;
			},
			aiOrder: (player, card, num) => {
				if (num > 0 && get.itemtype(card) === "card" && get.subtype(card) === "equip1" && !player.getEquip(1)) {
					if (
						card.name !== "zhuge" ||
						player.getCardUsable("sha") ||
						!player.needsToDiscard() ||
						player.countCards("hs", i => {
							return get.name(i) === "sha" && lib.filter.cardEnabled(i, player);
						}) < 2
					) {
						return 0;
					}
				}
			},
			aiValue: (player, card, num) => {
				if (num > 0 && get.itemtype(card) === "card" && card.name !== "zhuge" && get.subtype(card) === "equip1" && !player.getEquip(1)) {
					return 0.01 * num;
				}
			},
			aiUseful() {
				return lib.skill.jsrgzhenqiao.mod.aiValue.apply(this, arguments);
			},
		},
	},
};

export const translate = {
	jsrg_liubei: "起刘备",
	jsrg_liubei_prefix: "起",
	jsrgjishan: "积善",
	jsrgjishan_info: "每回合每项各限一次。①当一名角色受到伤害时，你可以失去1点体力并防止此伤害，然后你与其各摸一张牌。②当你造成伤害后，你可以令一名体力值最小且你对其发动过〖积善①〗的角色回复1点体力。",
	jsrgzhenqiao: "振鞘",
	jsrgzhenqiao_info: "锁定技。①你的攻击范围+1。②当你使用【杀】指定目标后，若你的武器栏为空且未废除，你令此【杀】的效果额外结算一次。",
	"#jsrgjishan1": "刀兵罪在我，而百姓何辜耶？",
	"#jsrgjishan2": "备宁愿一死，只求百姓得安。",
	"#jsrgjishan3": "民若得安，则天下安矣！",
	"#jsrgjishan4": "勿以恶小而为之，勿以善小而不为。",
	"#jsrgzhenqiao1": "剑出鞘鸣，引得龙吟海内！",
	"#jsrgzhenqiao2": "鲲鹏之志，志在天下苍生！",
	"#jsrg_liubei:die": "楼桑羽葆，黄粱一梦……",
};

export const characterTitle = {
	jsrg_liubei: "负戎荷戈",
};

export const rank = "d";

export const rarity = "junk";
