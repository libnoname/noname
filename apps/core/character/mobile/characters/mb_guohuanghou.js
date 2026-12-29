import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_guohuanghou: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["mbjiaozhao", "mbdanxin"],
		names: "郭|null",
	},
};

export const skill = {
	//界郭皇后
	mbjiaozhao: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return game.hasPlayer(current => lib.skill.mbjiaozhao.filterTarget(null, player, current));
		},
		filterTarget(card, player, target) {
			return !player.getStorage("mbjiaozhao_used").includes(target) && get.distance(player, target) <= 1 && target.hasCards("h");
		},
		async content(event, trigger, player) {
			const { target } = event;
			player.addTempSkill(event.name + "_used", "phaseAnyAfter");
			player.markAuto(event.name + "_used", [target]);
			if (!target.hasCards("h")) return;
			let result = await player
				.choosePlayerCard({
					prompt: `矫诏：展示${get.translation(target)}一张手牌`,
					forced: true,
					position: "h",
					target,
				})
				.forResult();
			if (result?.bool && result.links?.length) {
				const card = result.links[0];
				await player.showCards(card, `${get.translation(player)}发动了〖${get.translation(event.name)}〗`);
				const list = get.inpileVCardList(info => ["basic", "trick"].includes(info[0]));
				if (!list.length) return;
				result = await player
					.chooseButton({
						createDialog: [`矫诏：请为${get.translation(target)}声明一个基本牌或普通锦囊牌名`, [list, "vcard"]],
						forced: true,
						ai: button => {
							const { player, target } = get.event();
							if (get.attitude(player, target) < 0) {
								//矫诏【无中生有】
								return button.link[2] == "wuzhong";
							}
							return target.getUseValue({ name: button.link[2], nature: button.link[3] }) && button.link[2] != "wuzhong";
						},
						target,
					})
					.forResult();
				if (result?.bool && result.links?.length) {
					//先清除旧牌的标记
					if (target.hasSkill("mbjiaozhao_use")) {
						target.removeSkill("mbjiaozhao_use");
					}
					target.addSkill(event.name + "_use");
					const vcard = get.autoViewAs({ name: result.links[0][2], nature: result.links[0][3], cards: [card] }, [card]);
					target.setStorage(event.name + "_use", [card, vcard], true);
					target.addGaintag([card], event.name + "_use");
				}
			}
		},
		subSkill: {
			used: { charlotte: true, onremove: true },
			use: {
				charlotte: true,
				onremove(player, skill) {
					player.removeGaintag(skill);
					delete player.storage[skill];
				},
				enable: "chooseToUse",
				hiddenCard(player, name) {
					const storage = player.storage.mbjiaozhao_use;
					return storage?.length && player.getCards("h").includes(storage[0]) && name == storage[1].name;
				},
				filter(event, player) {
					const storage = player.storage.mbjiaozhao_use;
					return storage?.length && player.getCards("h").includes(storage[0]) && event.filterCard(get.autoViewAs({ name: storage[1].name, nature: storage[1].nature, storage: { mbjiaozhao_use: true }, cards: [storage[0]] }, [storage[0]]), player, event);
				},
				viewAs(cards, player) {
					const storage = player.storage.mbjiaozhao_use;
					if (cards.length && storage?.length) {
						return {
							name: storage[1].name,
							nature: storage[1].nature,
							storage: { mbjiaozhao_use: true },
						};
					}
					return null;
				},
				prompt(event, player) {
					const storage = player.storage.mbjiaozhao_use;
					return `将“矫诏”牌当做${get.translation(storage[1].nature) || ""}${get.translation(storage[1].name)}使用`;
				},
				filterCard(card, player) {
					const storage = player.storage.mbjiaozhao_use;
					return card == storage[0];
				},
				onChooseToUse(event) {
					if (!game.online && !event.mbjiaozhao_use) {
						const targets = [];
						game.getRoundHistory("useCard", evt => {
							if (evt.targets?.length && evt.skill == "mbjiaozhao_use") {
								targets.addArray(evt.targets);
							}
						});
						event.set("mbjiaozhao_use", targets);
					}
				},
				async precontent(event, trigger, player) {
					player.removeSkill("mbjiaozhao_use");
				},
				mod: {
					playerEnabled(card, player, target) {
						if (!card.storage?.mbjiaozhao_use) return;
						if (player == target) return false;
						const targets = get.event().mbjiaozhao_use;
						if (targets?.includes(target)) {
							return false;
						}
					},
				},
				ai: {
					order: 8,
					result: { player: 1 },
				},
			},
		},
		ai: {
			order: 9,
			result: { player: 1 },
		},
	},
	mbdanxin: {
		audio: 2,
		trigger: {
			player: "damageEnd",
			global: "useCardAfter",
		},
		locked: false,
		forced: true,
		filter(event, player) {
			return event.name == "damage" || event.skill == "mbjiaozhao_use";
		},
		async content(event, trigger, player) {
			await player.draw();
			const targets = game.filterPlayer(current => current.hasCards("h", card => card.hasGaintag("mbjiaozhao_use")));
			if (!targets.length) return;
			const result = await player
				.chooseTarget({
					prompt: "殚心：你可令一名有矫诏牌的角色将其“矫诏”牌当做【无中生有】使用",
					filterTarget(card, player, target) {
						return get.event().targets?.includes(target);
					},
					targets,
					ai: target => get.effect(target, { name: "wuzhong" }, get.player(), get.player()),
				})
				.forResult();
			if (result?.bool && result.targets?.length) {
				const target = result.targets[0];
				player.line(target, "green");
				const cards = target.getCards("h", card => card.hasGaintag("mbjiaozhao_use"));
				if (!cards.length) return;
				const card = get.autoViewAs({ name: "wuzhong", cards }, cards);
				if (target.hasUseTarget(card)) {
					await target.chooseUseTarget({ card, forced: true, cards });
					target.removeSkill("mbjiaozhao_use");
				}
			}
		},
	},
};

export const translate = {
	mb_guohuanghou: "手杀界郭皇后",
	mb_guohuanghou_prefix: "手杀界",
	mbjiaozhao: "矫诏",
	mbjiaozhao_info: "出牌阶段每名角色限一次，你可展示一名距离1以内的角色的一张手牌，并声明一个基本或普通锦囊牌名，你下次对其发动此技能前，其可将此牌当你声明的牌使用（不能对其或本轮已成为过“矫诏”牌目标的角色使用）。",
	mbdanxin: "殚心",
	mbdanxin_info: "你受到伤害后或有角色因“矫诏”使用牌后，你摸一张牌，并可令一名角色将其“矫诏”牌当做【无中生有】使用。",
	"#mbjiaozhao1": "卿若念明帝旧恩，自明此诏真意。",
	"#mbjiaozhao2": "卿等奉诏而行，可延大魏正统。",
	"#mbdanxin1": "河山万里，尽系哀家一人。",
	"#mbdanxin2": "汝等贵为国栋，岂欲弄权掌君乎？",
	"#mb_guohuanghou:die": "矫诏犹在，忠良不存……",
};

export const characterTitle = {
	//re_zhugezhan: "",
	mb_guohuanghou: "皎月孤悬",
};

export const rank = "b";

export const rarity = "rare";
