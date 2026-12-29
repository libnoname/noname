import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_jikang: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["new_qingxian", "dcjuexiang"],
		dieAudios: ["jikang"],
	},
};

export const skill = {
	//十周年嵇康
	dcjuexiang: {
		derivation: "dccanyun",
		audio: "juexiang",
		trigger: { player: "die" },
		forced: true,
		locked: false,
		forceDie: true,
		skillAnimation: true,
		animationColor: "water",
		async content(event, trigger, player) {
			if (trigger.source && trigger.source.isIn()) {
				await trigger.source.discard({ cards: trigger.source.getCards("e") });
				await trigger.source.loseHp();
			}
			const result = await player
				.chooseTarget({
					prompt: "绝响：是否令一名其他角色获得技能〖残韵〗？",
					filterTarget: lib.filter.notMe,
					ai: target => get.attitude(_status.event.player, target),
				})
				.set("forceDie", true)
				.forResult();
			if (!result.bool) {
				return;
			}
			const target = result.targets[0];
			player.line(target, "thunder");
			await target.addSkills("dccanyun");
		},
	},
	dccanyun: {
		enable: "phaseUse",
		filter(event, player) {
			return game.hasPlayer(target => lib.skill.dccanyun.filterTarget(null, player, target));
		},
		filterTarget(card, player, target) {
			const list = [player];
			player.getAllHistory("useSkill", evt => {
				if (evt.skill === "dccanyun") {
					list.addArray(evt.targets);
				}
			});
			return !list.includes(target) && !ui.selected.targets.length;
		},
		selectTarget: [1, 2],
		targetprompt(target) {
			const pe = _status.event.player.countCards("e", card => !ui.selected.cards.includes(card));
			const te = target.countCards("e");
			if (pe > te) {
				return "回复体力";
			}
			if (pe === te) {
				return "摸一张牌";
			}
			return "失去体力";
		},
		filterCard: true,
		position: "he",
		check(cardx) {
			const player = _status.event.player;
			const number = game.countPlayer(target => {
				if (player === target) {
					return false;
				}
				const pe = player.countCards("e", card => card !== cardx && !ui.selected.cards.includes(card));
				const te = target.countCards("e");
				if (pe > te && target.isDamaged() && get.attitude(player, target) > 2) {
					return true;
				}
				if (pe < te && get.attitude(player, target) < 0) {
					return true;
				}
				return false;
			});
			if (ui.selected.cards.length < number) {
				return 6 - get.value(cardx);
			}
			return 0;
		},
		usable: 1,
		async content(event, trigger, player) {
			const { target } = event;
			const pe = player.countCards("e");
			const te = target.countCards("e");
			if (pe > te) {
				await target.recover();
				return;
			}
			if (pe === te) {
				await target.draw();
				return;
			}
			await target.loseHp();
		},
		async contentAfter(event, trigger, player) {
			if (player.hp === 1) {
				await player.draw();
			}
		},
		ai: {
			order: 10,
			result: {
				target(player, target) {
					const pe = player.countCards("e");
					const te = target.countCards("e");
					if (pe > te && target.isDamaged()) {
						return 2;
					}
					if (pe === te) {
						return 1;
					}
					if (pe < te) {
						return -2.5;
					}
					return 0;
				},
			},
		},
	},
};

export const translate = {
	dc_jikang: "新杀嵇康",
	dc_jikang_prefix: "新杀",
	dcjuexiang: "绝响",
	dcjuexiang_info: `当你死亡时，杀死你的角色弃置其装备区内的所有牌并失去1点体力，然后你可以令一名其他角色获得${get.poptip("dccanyun")}。`,
	dccanyun: "残韵",
	dccanyun_info: "每名角色限一次。出牌阶段，你可以弃置一张牌并选择一名其他角色，然后若其装备区里的牌数：小于你，其回复1点体力；大于你，其失去1点体力；等于你，其摸一张牌。若你的体力值为1，你摸一张牌。",
};

export const characterTitle = {
	dc_jikang: "登高远望",
};

export const rank = "b";

export const rarity = "rare";
