import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_lingcao: {
		sex: "male",
		group: "wu",
		hp: 4,
		maxHp: 5,
		skills: ["dcdufeng"],
	},
};

export const skill = {
	//凌操
	dcdufeng: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		forced: true,
		async content(event, trigger, player) {
			const result = await player
				.chooseButton(
					[
						`${get.translation(event.name)}：请选择你要执行的选项`,
						`<div class="text center">${lib.translate[`${event.name}_info`]}</div>`,
						[
							[
								"失去体力",
								...Array.from({ length: 5 })
									.map((_, i) => {
										const sub = `equip${(i + 1).toString()}`;
										return [sub, get.translation(sub)];
									})
									.filter(sub => player.hasEnabledSlot(sub[0])),
							],
							"tdnodes",
						],
					],
					[1, 2],
					true
				)
				.set("filterButton", button => {
					if (!ui.selected.buttons.length) {
						return true;
					}
					return (button.link === "失去体力") !== (ui.selected.buttons[0].link === "失去体力");
				})
				.set("ai", button => {
					const player = get.player();
					const choice = button.link;
					const list = Array.from({ length: 5 })
						.map((_, i) => `equip${(i + 1).toString()}`)
						.filter(sub => player.hasEnabledSlot(sub));
					if (player.getHp() <= 2 && list.length > 1) {
						list.remove("失去体力");
					}
					const listx = list.filter(subtype => subtype !== "失去体力" && !player.getEquips(subtype).length);
					return choice === (listx.length ? listx : list).randomGet() ? 10 : 0;
				})
				.forResult();
			if (!result?.links?.length) {
				return;
			}
			if (result.links.includes("失去体力")) {
				await player.loseHp();
			}
			if (result.links.some(sub => sub !== "失去体力")) {
				await player.disableEquip(result.links.filter(sub => sub !== "失去体力")[0]);
			}
			if (!player.isIn()) {
				return;
			}
			const num = Math.min(player.countDisabled() + player.getDamagedHp(), player.maxHp);
			if (num) {
				await player.draw(num);
				if (num > 1) {
					player.addTempSkill("dcdufeng_effect");
					player.addMark("dcdufeng_effect", num - 1, false);
				}
			}
		},
		subSkill: {
			effect: {
				charlotte: true,
				onremove: true,
				intro: { content: "本回合攻击范围与使用【杀】的次数上限均+#" },
				mod: {
					attackRange(player, num) {
						return num + player.countMark("dcdufeng_effect");
					},
					cardUsable(card, player, num) {
						if (card.name === "sha") {
							return num + player.countMark("dcdufeng_effect");
						}
					},
				},
			},
		},
	},
};

export const translate = {
	dc_lingcao: "新杀凌操",
	dc_lingcao_prefix: "新杀",
	dcdufeng: "独锋",
	dcdufeng_info: "锁定技，出牌阶段开始时，你须执行至少一项：①失去1点体力；②废除一个装备栏。然后你摸X张牌，且你的攻击范围与使用【杀】的次数上限均+X-1直到回合结束（X为你已废除的装备栏数与损失的体力值之和，至多为你的体力上限）。",
	"#dcdufeng1": "不畏死者，都随我来！",
	"#dcdufeng2": "大功当前，小损又何妨！",
	"#dc_lingcao:die": "甘宁小儿，为何暗箭伤人！",
};

export const characterTitle = {
	dc_lingcao: "激浪奋孤胆",
};

export const rank = "c";

export const rarity = "junk";
