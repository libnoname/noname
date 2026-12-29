import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_lucia: {
		sex: "female",
		group: "key",
		hp: 2,
		maxHp: 3,
		skills: ["lucia_duqu", "lucia_zhenren"],
		names: "此花|露西娅",
	},
};

export const skill = {
	//此花露西娅
	lucia_duqu: {
		trigger: {
			player: ["damage", "loseHpBefore", "useCardBefore"],
			source: "damage",
		},
		forced: true,
		charlotte: true,
		filter(event, player, onrewrite) {
			if (onrewrite == "loseHpBefore") {
				return event.type == "du";
			}
			return event.source != undefined && event.source != event.player;
		},
		async content(event, trigger, player) {
			const onrewrite = event.triggername;
			if (onrewrite == "loseHpBefore") {
				trigger.cancel();
				await player.recover(trigger.num);
			} else {
				const another = trigger[trigger.source == player ? "player" : "source"];
				player.line(another, { color: [220, 90, 139] });
				another.gain(game.createCard2("du"), "gain2");
			}
		},
		ai: {
			usedu: true,
		},
	},
	lucia_zhenren: {
		trigger: { global: "phaseJieshuBegin" },
		forced: true,
		charlotte: true,
		filter(event, player) {
			return player.countCards("e") > 0;
		},
		async content(event, trigger, player) {
			const es = player.getCards("e");
			let count = es.length;
			await player.discard(es);

			while (count > 0) {
				count--;
				if (!game.hasPlayer(current => current.countDiscardableCards(player, "ej") > 0)) {
					break;
				}

				const result = await player
					.chooseTarget("请选择一名角色，弃置其装备区或判定区内的一张牌。", true, (card, player, target) => target.countDiscardableCards(player, "ej") > 0)
					.set("ai", target => {
						const att = get.attitude(_status.event.player, target);
						if (target.countCards("j") && att > 0) {
							return att * 1.5;
						}
						return -att;
					})
					.forResult();

				if (result.bool && result.targets && result.targets.length) {
					const target = result.targets[0];
					player.line(target, { color: [220, 90, 139] });
					await player.discardPlayerCard(target, "ej", true);
				}
			}
		},
	},
};

export const translate = {
	key_lucia: "此花露西娅",
	lucia_duqu: "毒躯",
	lucia_duqu_info: "异能技，①当你对其他角色造成伤害或受到其他角色的伤害时，你令对方获得一张花色点数随机的【毒】。<br>②当你因【毒】失去体力时，你改为回复等量的体力。",
	lucia_duqu_append: `<span style="font-family:yuanli">异能技：带有Charlotte标签，带有该标签的技能不受【技能失效】效果以及【技能失去】效果的影响</span>`,
	lucia_zhenren: "振刃",
	lucia_zhenren_info: "异能技，每个结束阶段，若你的装备区内有牌，则你弃置之。然后，你依次弃置场上的X张牌。（X为你以此法弃置的牌数）",
	lucia_zhenren_append: `<span style="font-family:yuanli">异能技：带有Charlotte标签，带有该标签的技能不受【技能失效】效果以及【技能失去】效果的影响</span>`,
};

export const rank = "s";

export const rarity = "epic";
