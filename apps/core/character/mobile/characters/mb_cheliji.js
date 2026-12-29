import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_cheliji: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["mbqucheng", "mbqiangyong"],
		names: "null|null",
	},
};

export const skill = {
	//手杀小车
	mbqucheng: {
		audio: 2,
		forced: true,
		mod: {
			targetInRange(card) {
				if (card.name == "sha") {
					return true;
				}
			},
			playerEnabled(card, player, target) {
				const targets = [player.next, player.previous];
				if (!card?.storage?.mbqucheng_next && !card?.storage?.mbqucheng_previous && !targets.includes(target) && card.name == "sha") {
					return false;
				}
			},
		},
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			const targets = event.targets;
			if (!targets || targets.length != 1) {
				return false;
			}
			const target = targets[0],
				card = event.card;
			if (card.name != "sha" || player.hasHistory("sourceDamage", evt => evt.card == card)) {
				return false;
			}
			if (!card.storage?.mbqucheng_next && !card.storage?.mbqucheng_previous) {
				return [target.next, target.previous].some(t => t != player);
			}
			let targetx, cardx;
			if (card.storage?.mbqucheng_next) {
				targetx = target.next;
				cardx = get.autoViewAs({ name: "sha", isCard: true, storage: { mbqucheng_next: true } });
			}
			if (card.storage?.mbqucheng_previous) {
				targetx = target.previous;
				cardx = get.autoViewAs({ name: "sha", isCard: true, storage: { mbqucheng_previous: true } });
			}
			return player != targetx && player.canUse(cardx, targetx, false);
		},
		async content(event, trigger, player) {
			const card = trigger.card,
				target = trigger.targets[0];
			let targetx, cardx;
			if (!card.storage?.mbqucheng_next && !card.storage?.mbqucheng_previous) {
				let result;
				if (player != target.next && player != target.previous) {
					result = await player
						.chooseControl({
							controls: ["下家", "上家"],
							prompt: "请选择驱乘的方向",
							ai() {
								return get.event().controls.slice(0).randomGet();
							},
						})
						.forResult();
				}
				if (player == target.next || (typeof result?.control == "string" && result.control == "上家")) {
					targetx = target.previous;
					cardx = get.autoViewAs({ name: "sha", isCard: true, storage: { mbqucheng_previous: true } });
				} else {
					targetx = target.next;
					cardx = get.autoViewAs({ name: "sha", isCard: true, storage: { mbqucheng_next: true } });
				}
			} else {
				if (card.storage.mbqucheng_next) {
					targetx = target.next;
					cardx = get.autoViewAs({ name: "sha", isCard: true, storage: { mbqucheng_next: true } });
				} else {
					targetx = target.previous;
					cardx = get.autoViewAs({ name: "sha", isCard: true, storage: { mbqucheng_previous: true } });
				}
			}
			if (player.canUse(cardx, targetx, false)) {
				await player.useCard(cardx, targetx);
			}
			if (trigger.addCount != false) {
				trigger.addCount = false;
				const stat = player.getStat("card"),
					name = trigger.card.name;
				if (typeof stat[name] == "number" && stat[name] > 0) {
					stat[name]--;
				}
			}
		},
	},
	mbqiangyong: {
		audio: 4,
		logAudio: index => (typeof index == "number" ? "mbqiangyong" + index + ".mp3" : 2),
		forced: true,
		trigger: { source: "damageBegin2" },
		filter(event, player) {
			return event.card?.name == "sha";
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const num = player.countHistory("useCard", evt => evt.card.name == "sha");
			if (trigger.player.countDiscardableCards(player, "he")) {
				await player.discardPlayerCard({
					target: trigger.player,
					selectButton: num,
					forced: true,
					position: "he",
					allowChooseAll: true,
				});
			}
			if (!trigger.player.countCards("h")) {
				player.logSkill(event.name, trigger.player, null, null, [get.rand(3, 4)]);
				trigger.num++;
			}
		},
	},
};

export const translate = {
	mb_cheliji: "手杀彻里吉",
	mb_cheliji_prefix: "手杀",
	mbqucheng: "驱乘",
	mbqucheng_info: "锁定技，你使用【杀】无距离限制，且不因此技能使用的【杀】只能指定上家/下家为目标；当你使用指定唯一目标的【杀】结算后，若此【杀】目标角色的上家/下家不是你且未造成伤害，此【杀】不计入次数，然后你视为对其的上家/下家使用一张普通【杀】。",
	mbqiangyong: "羌勇",
	mbqiangyong_info: "锁定技，你使用【杀】造成伤害时，弃置受伤角色的X张牌（X为本回合你使用【杀】的次数），然后若其没有手牌，此【杀】伤害+1。",
	"#mbqucheng1": "今日驱车应敌，让蜀军见识我铁车的厉害。",
	"#mbqucheng2": "便用此车，击败汝等小儿。",
	"#mbqiangyong1": "诸葛小儿，可速献关纳降。",
	"#mbqiangyong2": "未想西凉旧部，今为蜀犬耳。",
	"#mbqiangyong3": "今日势破西平关，以震羌胡之威！",
	"#mbqiangyong4": "铁车军所向无敌，何惧蜀中孺子？",
	"#mb_cheliji:die": "诸葛妖人，害我雄师。",
};

export const characterTitle = {
	mb_cheliji: "北境寒锋",
};

export const rank = "b";

export const rarity = "rare";
