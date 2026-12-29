import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_midori: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["midori_nonghuan", "midori_tishen"],
		names: "西园|美鸟",
	},
};

export const skill = {
	//西园美鸟
	midori_nonghuan: {
		enable: "phaseUse",
		usable(skill, player) {
			return player.hp;
		},
		charlotte: true,
		filter(event, player) {
			return game.hasPlayer(target => lib.skill.midori_nonghuan.filterTarget(null, player, target));
		},
		filterTarget(card, player, target) {
			let stat = player.getStat("midori_nonghuan");
			return target != player && (!stat || !stat.includes(target)) && target.countGainableCards(player, "hej") > 0;
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const stat = player.getStat();
			if (!stat.midori_nonghuan) {
				stat.midori_nonghuan = [];
			}
			stat.midori_nonghuan.push(target);
			await player.gainPlayerCard(target, "hej", true);
			await player.draw();
			if (player.countCards("he") > 0) {
				const result = await player.chooseCard("he", true, "交给" + get.translation(target) + "一张牌").forResult();
				await player.give(result.cards, target);
			}
			const cardHistory = game.getGlobalHistory("cardMove");
			for (let i = 0; i < cardHistory.length; i++) {
				if (cardHistory[i].getParent("midori_nonghuan") == event) {
					cardHistory.splice(i--, 1);
				}
			}
			game.countPlayer2(current => {
				const loseHistory = current.getHistory("lose");
				for (let i = 0; i < loseHistory.length; i++) {
					if (loseHistory[i].getParent("midori_nonghuan") == event) {
						loseHistory.splice(i--, 1);
					}
				}
				const gainHistory = current.getHistory("gain");
				for (let i = 0; i < gainHistory.length; i++) {
					if (gainHistory[i].getParent("midori_nonghuan") == event) {
						gainHistory.splice(i--, 1);
					}
				}
			});
		},
		ai: {
			order: 9,
			result: {
				player() {
					return lib.card.shunshou.ai.result.player.apply(this, arguments);
				},
				target() {
					return lib.card.shunshou.ai.result.target.apply(this, arguments);
				},
			},
		},
	},
	midori_tishen: {
		trigger: { player: "phaseZhunbeiBegin" },
		limited: true,
		charlotte: true,
		forceunique: true,
		skillAnimation: true,
		animationColor: "water",
		filter(event, player) {
			return player.isDamaged();
		},
		check(event, player) {
			if (![player.name1, player.name2].includes("key_midori")) {
				return false;
			}
			return player.hp <= 1 || player.getDamagedHp() > 1;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const num = player.maxHp - player.hp;
			await player.recover(num);
			await player.draw(num);
			if (_status.characterlist && _status.characterlist.includes("key_mio")) {
				player.reinitCharacter("key_midori", "key_mio", false);
			}
		},
	},
};

export const translate = {
	key_midori: "西园美鸟",
	midori_nonghuan: "弄幻",
	midori_nonghuan_info: "异能技，出牌阶段限X次（X为你的体力值），你可以获得一名本阶段内未选择过的其他角色的区域内的一张牌。你摸一张牌，然后将一张牌交给该角色。然后你清除此技能结算过程中所有卡牌移动事件的移动记录。",
	midori_nonghuan_append: `<span style="font-family:yuanli">异能技：带有Charlotte标签，带有该标签的技能不受【技能失效】效果以及【技能失去】效果的影响</span>`,
	//即技能结算完成后，所有涉及到的牌移动事件不会再被getHistory获取
	midori_tishen: "替身",
	midori_tishen_info: "异能技，限定技，准备阶段，你可以将体力值回复至体力上限并摸等同于回复量的牌，然后将武将牌替换为【西园美鱼】。",
	midori_tishen_append: `<span style="font-family:yuanli">异能技：带有Charlotte标签，带有该标签的技能不受【技能失效】效果以及【技能失去】效果的影响</span>`,
};

export const rank = "s";

export const rarity = "epic";
