import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yj_zhanghe: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["xinzhilve"],
	},
};

export const skill = {
	//将星独具
	xinzhilve: {
		enable: "phaseUse",
		audio: "zhilve",
		usable: 1,
		chooseButton: {
			dialog(event, player) {
				const list = ["移动场上的一张牌", "摸一张牌并视为使用一张【杀】"];
				const choiceList = ui.create.dialog("知略：失去1点体力并...", "forcebutton", "hidden");
				choiceList.add([
					list.map((item, i) => {
						return [i, item];
					}),
					"textbutton",
				]);
				return choiceList;
			},
			filter(button, player) {
				if (button.link == 0) {
					return player.canMoveCard();
				}
				return player.hasUseTarget({ name: "sha", isCard: true }, false);
			},
			check(button) {
				const player = get.player();
				const link = button.link;
				if (link == 0) {
					return player.canMoveCard(true);
				}
				return player.hasValueTarget({ name: "sha", isCard: true }, false);
			},
			backup(links) {
				return lib.skill["xinzhilve_" + ["move", "use"][links[0]]];
			},
			prompt(links, player) {
				return links[0] == 0 ? "点击“确定”以移动场上一张牌" : "请选择【杀】的目标";
			},
		},
		ai: {
			order(item, player) {
				return get.order({ name: "sha" }) + 0.1;
			},
			result: {
				player(player) {
					if (player.hp > 2 && (player.hasValueTarget({ name: "sha", isCard: true }, false) || player.canMoveCard(true))) {
						return 1;
					}
					return 0;
				},
			},
		},
		subSkill: {
			backup: {},
			move: {
				audio: "zhilve",
				filterCard: () => false,
				selectCard: -1,
				delay: false,
				async content(event, trigger, player) {
					await player.loseHp();
					if (player.canMoveCard()) {
						await player.moveCard(true);
					}
					player.addTempSkill("xinzhilve_mark");
					player.addMark("xinzhilve_mark", 1, false);
				},
			},
			use: {
				audio: "zhilve",
				filterCard: () => false,
				selectCard: -1,
				delay: false,
				filterTarget(card, player, target) {
					return player.canUse({ name: "sha", isCard: true }, target, false);
				},
				async content(event, trigger, player) {
					await player.loseHp();
					await player.draw();
					const next = player.useCard({ name: "sha", isCard: true }, false, event.target);
					next.forceDie = true;
					await next;
					player.addTempSkill("xinzhilve_mark");
					player.addMark("xinzhilve_mark", 1, false);
				},
				ai: {
					result: {
						target(player, target) {
							return get.effect(target, { name: "sha" }, player, target);
						},
					},
				},
			},
			mark: {
				markimage: "image/card/handcard.png",
				charlotte: true,
				onremove: true,
				intro: { content: "本回合手牌上限+#" },
				mod: {
					maxHandcard(player, num) {
						return num + player.countMark("xinzhilve_mark");
					},
				},
			},
		},
	},
};

export const translate = {
	yj_zhanghe: "☆张郃",
	yj_zhanghe_prefix: "☆",
	xinzhilve: "知略",
	xinzhilve_info: "出牌阶段限一次，你可以失去1点体力并选择一项：1.移动场上的一张牌；2.视为使用一张无距离限制且不计入次数限制的【杀】并摸一张牌。然后你本回合的手牌上限+1。",
	"#yj_zhanghe:die": "若非小人作梗，何至官渡之败……",
	"#zhilve1": "将者，上不治天，下不治地，中不治人。",
	"#zhilve2": "料敌之计，明敌之意，因况反制。",
};

export const characterTitle = {
	yj_zhanghe: "宁国中郎将",
};

export const rank = "c";

export const rarity = "junk";
