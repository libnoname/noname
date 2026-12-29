import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ns_mengyou: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["nsmanzhi"],
	},
};

export const skill = {
	nsmanzhi: {
		audio: "dcmanzhi",
		trigger: { player: ["phaseZhunbeiBegin", "phaseJieshuBegin"] },
		direct: true,
		filter(event, player) {
			var nums = [];
			game.countPlayer(current => {
				nums.add(current.hp);
				nums.add(current.maxHp);
				nums.add(current.countCards("h"));
				nums.add(current.countCards("e"));
				nums.add(current.countCards("j"));
			});
			for (var a of nums) {
				for (var b of nums) {
					if (0.5 * a * a + 2.5 * b - game.roundNumber == game.countPlayer()) {
						return true;
					}
				}
			}
			return false;
		},
		async content(event, trigger, player) {
			const nums = [];
			game.countPlayer(current => {
				nums.add(current.hp);
				nums.add(current.maxHp);
				nums.add(current.countCards("h"));
				nums.add(current.countCards("e"));
				nums.add(current.countCards("j"));
			});
			nums.sort((a, b) => a - b);

			const roundNumber = game.roundNumber;
			const playerCount = game.countPlayer();

			let a = null;
			let b = null;
			let goon = false;

			for (const valueA of nums) {
				for (const valueB of nums) {
					if (0.5 * valueA * valueA + 2.5 * valueB - roundNumber == playerCount) {
						a = valueA;
						b = valueB;
						goon = true;
						break;
					}
				}
				if (goon) {
					break;
				}
			}

			const result = await player
				.chooseButton(2, [
					"蛮智：请选择让下列等式成立的A与B的值",
					'<div class="text center">目标等式</div>',
					`0.5 × A<sup>2</sup> + 2.5 × B - ${roundNumber} = ${playerCount}`,
					'<div class="text center">A的可选值</div>',
					[
						nums.map(i => {
							return [`A|${i}`, i == a ? `<span class="yellowtext">${i}</span>` : i];
						}),
						"tdnodes",
					],
					'<div class="text center">B的可选值</div>',
					[
						nums.map(i => {
							return [`B|${i}`, i == b ? `<span class="yellowtext">${i}</span>` : i];
						}),
						"tdnodes",
					],
				])
				.set("filterButton", button => {
					if (!ui.selected.buttons.length) {
						return true;
					}
					return button.link[0] != ui.selected.buttons[0].link[0];
				})
				.set("filterOk", () => {
					if (ui.selected.buttons.length != 2) {
						return false;
					}
					let selectedA;
					let selectedB;
					for (const selected of ui.selected.buttons) {
						if (selected.link[0] == "A") {
							selectedA = parseInt(selected.link.slice(2));
						} else {
							selectedB = parseInt(selected.link.slice(2));
						}
					}
					return 0.5 * selectedA * selectedA + 2.5 * selectedB - roundNumber == playerCount;
				})
				.set("choice", [a, b])
				.set("ai", button => {
					const choice = _status.event.choice;
					if (button.link == `A|${choice[0]}` || button.link == `B|${choice[1]}`) {
						return 1;
					}
					return 0;
				})
				.forResult();

			if (result.bool) {
				let selectedA;
				let selectedB;
				for (const link of result.links) {
					if (link[0] == "A") {
						selectedA = parseInt(link.slice(2));
					} else {
						selectedB = parseInt(link.slice(2));
					}
				}
				const equals = `0.5×${selectedA}<sup>2</sup>+2.5×${selectedB}-${roundNumber}=${playerCount}`;
				player.logSkill("nsmanzhi");
				player.chat(equals);
				game.log(player, "的计算结果为", equals);
				await player.draw(playerCount);
			}
		},
	},
};

export const translate = {
	ns_mengyou: "数学孟优",
	ns_mengyou_prefix: "数学",
	ns_mengyou_ab: "孟优",
	nsmanzhi: "蛮智",
	nsmanzhi_info: "准备阶段或结束阶段开始时，你可以将场上出现的数字代入等式中的A和B。若此等式成立，你摸Y张牌。（等式为Y=0.5A<sup>2</sup>+2.5B-X，其中X为游戏轮数，Y为存活人数）",
};

export const characterTitle = {
	ns_mengyou: "#g残昼厄夜",
};

export const rank = "bp";

export const rarity = "epic";
