import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	drag_guanyinping: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["dragxueji", "draghuxiao", "tywuji"],
		dieAudios: ["guanyinping"],
	},
};

export const skill = {
	//龙关银屏
	dragxueji: {
		audio: "xueji",
		enable: "phaseUse",
		usable: 1,
		filterTarget: true,
		selectTarget() {
			const player = _status.event.player;
			return [1, Math.max(1, player.getDamagedHp())];
		},
		multiline: true,
		line: "fire",
		async content(event, trigger, player) {
			await event.target.damage("fire", "nocard");
		},
		ai: {
			damage: true,
			fireAttack: true,
			threaten: 1.5,
			order: 7,
			result: {
				target(player, target) {
					return get.damageEffect(target, player, target, "fire");
				},
			},
		},
	},
	draghuxiao: {
		audio: "huxiao",
		trigger: { source: "damageSource" },
		forced: true,
		filter(event, player) {
			if (!event.player.isIn()) {
				return false;
			}
			return event.hasNature("fire") && !player.hasHistory("sourceDamage", evt => evt.hasNature("fire") && evt !== event, event);
		},
		logTarget: "player",
		async content(event, trigger, player) {
			await player.draw();
			player.addTempSkill("draghuxiao_effect");
			player.markAuto("draghuxiao_effect", trigger.player);
		},
		subSkill: {
			effect: {
				onremove: true,
				mark: true,
				intro: {
					content: "players",
				},
				mod: {
					cardUsableTarget(card, player, target) {
						if (player.getStorage("draghuxiao_effect").includes(target)) {
							return true;
						}
					},
				},
			},
		},
	},
	//关银屏
	tywuji: {
		skillAnimation: true,
		animationColor: "orange",
		audio: "wuji",
		trigger: { player: "phaseJieshuBegin" },
		forced: true,
		juexingji: true,
		filter(event, player) {
			return player.getStat("damage") >= 3;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.gainMaxHp();
			await player.recover();
			await player.removeSkills(["huxiao", "draghuxiao"]);
			const result = await player
				.chooseControl("获得青龙刀", "摸两张牌")
				.set("prompt", "武继：选择一项")
				.set("ai", () => 1)
				.forResult();
			if (result.index === 0) {
				const card = game.createCard("qinglong", "spade", 5);
				if (card) {
					await player.gain(card, "gain2", "log");
				}
			} else {
				await player.draw(2);
			}
		},
	},
};

export const translate = {
	drag_guanyinping: "龙关银屏",
	drag_guanyinping_prefix: "龙",
	dragxueji: "血祭",
	dragxueji_info: "出牌阶段限一次，你可以对至多X名角色各造成1点火焰伤害（X为你已损失的体力值且至少为1）。",
	draghuxiao: "虎啸",
	draghuxiao_info: "锁定技，你每回合首次造成火焰伤害后，摸一张牌并令你本回合对受伤角色使用牌无次数限制。",
	tywuji: "武继",
	tywuji_info: "觉醒技，结束阶段，若你本回合造成了3点或更多伤害，你加1点体力上限并回复1点体力，失去【虎啸】，然后选择一项：1.从游戏外搜寻并获得【青龙偃月刀】；2.摸两张牌。",
};

export const characterTitle = {
	drag_guanyinping: "兔年春节",
};

export const rank = "bp";

export const rarity = "epic";
