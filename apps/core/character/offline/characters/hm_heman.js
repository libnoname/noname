import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	hm_heman: {
		sex: "male",
		group: "qun",
		hp: 5,
		maxHp: 6,
		skills: ["hm_juedian", "hm_nitian"],
	},
};

export const skill = {
	//何曼
	hm_juedian: {
		trigger: { source: "damageSource" },
		filter(event, player) {
			const { player: target } = event;
			const juedou = get.autoViewAs({ name: "juedou", isCard: true });
			if (!target.isIn() || !player.canUse(juedou, target, false)) {
				return false;
			}
			return event.getParent().type === "card" && event.getParent(2)?.targets?.length === 1 && player.getHistory("sourceDamage", evt => evt.getParent(2)?.targets?.length === 1).indexOf(event) === 0;
		},
		locked: true,
		async cost(event, trigger, player) {
			const { player: target } = trigger;
			const { control } = await player
				.chooseControl("baonue_hp", "baonue_maxHp", "背水！")
				.set("prompt", `决巅：选择一项并视为对${get.translation(target)}使用一张【决斗】`)
				.set("ai", () => {
					const { player, target } = get.event();
					const bool1 = player.getHp() > 2;
					const bool2 = player.isDamaged() && player.maxHp > 3;
					const eff = get.effect(target, { name: "juedou", isCard: true }, player, player);
					if (eff > 0 && ((bool1 && bool2 && target.mayHaveSha(player, "respond", null, "count") <= player.mayHaveSha(player, "respond", null, "count")) || player.hasSkill("hm_nitian_buff"))) {
						return "背水！";
					}
					if (bool2) {
						return "baonue_maxHp";
					}
					return "baonue_hp";
				})
				.set("target", target)
				.forResult();
			event.result = {
				bool: true,
				cost_data: control,
				targets: [target],
			};
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
				cost_data: control,
			} = event;
			const juedou = get.autoViewAs({ name: "juedou", isCard: true });
			if (["baonue_hp", "背水！"].includes(control)) {
				await player.loseHp();
			}
			if (["baonue_maxHp", "背水！"].includes(control)) {
				await player.loseMaxHp(true);
			}
			if (player.canUse(juedou, target, false)) {
				const next = player.useCard(juedou, target, false);
				next.baseDamage = control === "背水！" ? 2 : 1;
				await next;
			}
		},
	},
	hm_nitian: {
		enable: "phaseUse",
		limited: true,
		skillAnimation: true,
		animationColor: "fire",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			player.addTempSkill(`${event.name}_buff`);
		},
		/*ai: {
			order(item, player) {
				if (
					game.hasPlayer(current => {
						if (get.attitude(player, current) > 0) {
							return false;
						}
						if (current.getHp() > 3) {
							return false;
						}
						return player.hasCard(card => get.tag(card, "damage") && get.type(card) !== "delay" && player.canUse(card, current) && get.effect(current, card, player, player) > 0, "hs");
					})
				) {
					return 10;
				}
				return 0.1;
			},
			result: {
				player(player, target) {
					return player.hasCard(card => get.tag(card, "damage") && get.type(card) !== "delay" && player.hasValueTarget(card), "hs") ? 1 : 0;
				},
			},
		},*/
		subSkill: {
			buff: {
				trigger: { player: ["useCard", "phaseJieshuBegin"] },
				filter(event, player) {
					if (event.name === "useCard") {
						return true;
					}
					return !player.getStat("kill");
				},
				silent: true,
				charlotte: true,
				async content(event, trigger, player) {
					if (trigger.name === "useCard") {
						trigger.customArgs.default.directHit2 = true;
					} else {
						await player.die();
					}
				},
			},
		},
	},
};

export const translate = {
	hm_heman: "何曼",
	hm_juedian: "决巅",
	hm_juedian_info: `锁定技，当你每回合首次使用目标唯一的牌造成伤害后，你选择一项并视为对受伤角色使用一张【决斗】：①失去1点体力。②减1点体力上限。③${get.poptip("rule_beishui")}：你令此牌的伤害值基数+1。`,
	hm_nitian: "逆天",
	hm_nitian_info: "限定技，出牌阶段，你可以获得以下效果直到回合结束：1.你使用的牌不能被抵消；2.结束阶段，若你本回合未杀死角色，你死亡。",
};

export const characterTitle = {
	hm_heman: "截天夜叉",
};

export const characterIntro = {
	hm_heman: "何曼，东汉末年颍川、汝南一带的黄巾军将领，与刘辟、黄邵、何仪等人各拥有数万军队，先响应袁术，后来依靠孙坚，但最终被曹操击败。在小说《三国演义》中，何曼自称“截天夜叉”，被曹洪用拖刀计所杀。",
};

export const rank = "c";

export const rarity = "junk";
