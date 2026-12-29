import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_komari: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["komari_tiankou", "komari_xueshang"],
		names: "神北|小毬",
	},
};

export const skill = {
	//神北小毬
	komari_tiankou: {
		trigger: {
			player: "useCard2",
			target: "useCardToTarget",
		},
		forced: true,
		filter(event, player, name) {
			if (name == "useCardToTarget" && player == event.player) {
				return false;
			}
			if (get.color(event.card) != "red") {
				return false;
			}
			if (get.tag(event.card, "damage")) {
				return false;
			}
			return ["basic", "trick"].includes(get.type(event.card));
		},
		async content(event, trigger, player) {
			const info = get.info(trigger.card);
			let list = [];
			if (!info.multitarget && info.allowMultiple !== false) {
				list = game.filterPlayer(current => {
					return !trigger.targets.includes(current) && lib.filter.targetEnabled2(trigger.card, trigger.player, current);
				});
			}
			if (list.length > 0) {
				const result = await player
					.chooseTarget("甜口：为" + get.translation(trigger.card) + "增加一个额外目标，或点【取消】摸一张牌。", (candy, komari, rin) => {
						return _status.event.rin_chan.includes(rin);
					})
					.set("rin_chan", list)
					.set("ai", target => {
						const evt = _status.event;
						return get.effect(target, evt.candy, evt.source, evt.player);
					})
					.set("candy", trigger.card)
					.set("source", trigger.player)
					.forResult();
				if (result.bool) {
					const rin = result.targets[0];
					trigger.targets.push(rin);
					player.line(rin, { color: [255, 224, 172] });
				} else {
					await player.draw();
				}
			} else {
				await player.draw();
			}
		},
	},
	komari_xueshang: {
		trigger: { global: "die" },
		forced: true,
		skillAnimation: true,
		chargingSkill: true,
		filter(event, player) {
			return player.hp > 0;
		},
		animationColor: "metal",
		async content(event, trigger, player) {
			player.addSkill("riki_xueshang");
			const map = {};
			const list = [];
			for (let i = 1; i <= player.hp; i++) {
				const cn = get.cnNumber(i, true);
				map[cn] = i;
				list.push(cn);
			}

			const result = await player
				.chooseControl(list, () => "一")
				.set("prompt", "血殇：请选择自己受到的伤害的点数")
				.forResult();

			const num = map[result.control] || 1;
			const targetList = game.filterPlayer(current => current != player).sortBySeat();

			await player.damage(num);
			player.line(targetList, { color: [255, 224, 172] });

			if (!player.hasSkill(event.name)) {
				return;
			}

			for (const target of targetList) {
				await target.damage(num);
			}
		},
	},
	riki_xueshang: {
		trigger: { global: "dying" },
		forced: true,
		popup: false,
		charlotte: true,
		filter(event, player) {
			return event.getParent(2).name == "komari_xueshang" && event.getParent(2).player == player;
		},
		async content(event, trigger, player) {
			await player.removeSkills("komari_xueshang");
			await player.gainMaxHp(true);
			await player.recover();
		},
	},
};

export const translate = {
	key_komari: "神北小毬",
	komari_tiankou: "甜口",
	komari_tiankou_info: "锁定技，当你使用红色的非伤害性基本牌/锦囊牌选择目标时，或成为其他角色使用的这些牌的目标时，你选择一项：1.摸一张牌；2.为此牌增加一个目标。",
	komari_xueshang: "血殇",
	komari_xueshang_info: "锁定技，蓄能技，当有角色死亡时，你对自己造成<span class=yellowtext>1</span>点伤害，然后对所有其他角色依次造成<span class=firetext>1</span>点伤害。当有角色因此法进入濒死状态时，你加1点体力上限并回复1点体力，然后失去此技能并终止此技能的所有后续结算。",
};

export const rank = "b";

export const rarity = "epic";
