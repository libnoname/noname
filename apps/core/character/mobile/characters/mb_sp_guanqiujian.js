import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_sp_guanqiujian: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["mbcuizhen", "mbkuili"],
		names: "毌丘|俭",
	},
};

export const skill = {
	//SP母兵脸
	mbcuizhen: {
		audio: 2,
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		filter(event, player) {
			return (
				(event.name != "phase" || game.phaseNumber == 0) &&
				game.hasPlayer(current => {
					return current !== player && current.hasEnabledSlot(1);
				})
			);
		},
		async cost(event, trigger, player) {
			const num = 3;
			event.result = await player
				.chooseTarget(get.prompt(event.skill), "废除至多" + get.cnNumber(num) + "名其他角色的武器栏", [1, num], (card, player, target) => {
					return target !== player && target.hasEnabledSlot(1);
				})
				.set("ai", target => {
					const player = get.event().player;
					return (1 - get.attitude(player, target)) * Math.sqrt(get.distance(player, target));
				})
				.forResult();
		},
		group: ["mbcuizhen_inphase", "mbcuizhen_draw"],
		async content(event, trigger, player) {
			const targets = event.targets.slice().sortBySeat();
			for (const target of targets) {
				if (target.identityShown) {
					if (get.mode() != "identity" || player.identity != "nei") {
						player.addExpose(0.3);
					}
				}
				await target.disableEquip(1);
			}
			await game.delay();
		},
		subSkill: {
			inphase: {
				audio: "mbcuizhen",
				trigger: { player: "useCardToPlayered" },
				filter(event, player) {
					if (!player.isPhaseUsing()) {
						return false;
					}
					if (!get.is.damageCard(event.card)) {
						return false;
					}
					const target = event.target;
					return target !== player && target.countCards("h") >= target.getHp() && target.hasEnabledSlot(1);
				},
				prompt2: "废除其的武器栏",
				logTarget: "target",
				check(event, player) {
					return get.attitude(player, event.target) <= 0;
				},
				async content(event, trigger, player) {
					await trigger.target.disableEquip(1);
					await game.delayx();
				},
			},
			draw: {
				audio: "mbcuizhen",
				trigger: { player: "phaseDrawBegin2" },
				forced: true,
				locked: false,
				filter(event, player) {
					return !event.numFixed;
				},
				async content(event, trigger, player) {
					trigger.num += Math.min(
						3,
						game.countPlayer(current => {
							return current.countDisabledSlot(1);
						}) + 1
					);
				},
			},
		},
	},
	mbkuili: {
		audio: 2,
		trigger: {
			player: "damageEnd",
		},
		filter(event, player) {
			return event.source && event.source.isIn() && event.source.hasDisabledSlot(1);
		},
		forced: true,
		async content(event, trigger, player) {
			const source = trigger.source;
			player.line(source, "green");
			await source.enableEquip(1, player);
		},
		ai: {
			neg: true,
			effect: {
				target(card, player, target) {
					if (player && player.isIn() && get.tag(card, "damage") && player.hasDisabledSlot(1)) {
						return [1, 0, 1, 1.5];
					}
				},
			},
		},
	},
};

export const translate = {
	mb_sp_guanqiujian: "玄毌丘俭",
	mb_sp_guanqiujian_prefix: "玄",
	mbcuizhen: "摧阵",
	mbcuizhen_info: "①游戏开始时，你可以废除至多三名其他角色的武器栏。②当你于出牌阶段使用伤害类牌指定其他角色为目标后，若目标角色的手牌数不小于体力值，你可以废除其武器栏。③摸牌阶段，你令额定摸牌数+X（X为所有角色被废除的武器栏数之和+1，至多为3）。",
	mbkuili: "溃离",
	mbkuili_info: "锁定技，当你受到伤害后，若来源有被废除的武器栏，你令其恢复武器栏。",
	"#mbcuizhen1": "欲活命者，还不弃兵卸甲！",
	"#mbcuizhen2": "全军大进，誓讨司马乱贼！",
	"#mbkuili1": "此犹有转胜之机，吾等切不可自乱。",
	"#mbkuili2": "不患败战于人，但恐军心已溃啊。",
	"#mb_sp_guanqiujian:die": "汝不讨篡权逆臣，何杀吾讨贼义军……",
};

export const characterTitle = {
	mb_sp_guanqiujian: "才识拔干",
};

export const rank = "bp";

export const rarity = "rare";
