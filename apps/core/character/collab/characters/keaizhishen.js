import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	keaizhishen: {
		sex: "female",
		group: "shen",
		hp: 3,
		skills: ["dcmaimeng"],
		names: "null|null",
	},
};

export const skill = {
	//可爱之神
	dcmaimeng: {
		trigger: { player: "changeHpAfter" },
		filter(event, player) {
			return event.changedHp != 0;
		},
		async cost(event, trigger, player) {
			let num = player.getHistory("useSkill", evt => evt.skill == event.skill).length + 1;
			let result = await player
				.chooseButton([
					"选择一项",
					[
						[
							["draw", `摸${num}张牌并防止本回合你下次受到的伤害`],
							["give", `令一名其他角色交给你${num}张牌且其本回合使用的下一张牌无效`],
						],
						"textbutton",
					],
				])
				.set("ai", button => {
					let event = get.event();
					let player = get.player();
					let give = game.hasPlayer(curr => curr.countCards("he") >= event.num && get.attitude(player, curr) < 0);
					if (button.link == "give" && give) {
						return 2;
					}
					return 1;
				})
				.forResult();
			event.result = {
				bool: result.bool,
				cost_data: result.links,
			};
		},
		async content(event, trigger, player) {
			let num = player.getHistory("useSkill", evt => evt.skill == event.name).length;
			if (event.cost_data[0] == "draw") {
				await player.draw(num);
				player.addTempSkill("dcmaimeng_effect");
			} else {
				let result = await player.chooseTarget(`卖萌：令一名其他角色交给你${num}张牌`).set("filterTarget", lib.filter.notMe).forResult();
				let target = result.targets?.[0];
				if (target) {
					player.line(target);
					await target.chooseToGive(player, num, true, "he");
					await target.addTempSkill("dcmaimeng_deEffect");
				}
			}
		},
		subSkill: {
			effect: {
				trigger: { player: "damageBegin4" },
				marktext: "萌",
				intro: { content: "防止本回合下一次受到的伤害" },
				onremove: true,
				charlotte: true,
				forced: true,
				mark: true,
				async content(event, trigger, player) {
					player.removeSkill(event.name);
					trigger.cancel();
				},
			},
			deEffect: {
				trigger: { player: "useCard" },
				forced: true,
				mark: true,
				marktext: "萌",
				intro: { content: "本回合使用的下一张牌无效" },
				charlotte: true,
				onremove: true,
				async content(event, trigger, player) {
					player.removeSkill(event.name);
					game.log(trigger.card, "被无效了");
					trigger.all_excluded = true;
				},
			},
		},
	},
};

export const translate = {
	keaizhishen: "可爱之神",
	dcmaimeng: "卖萌",
	dcmaimeng_info: "你的体力值变化后，你可选择一项执行：1.摸X张牌并防止你本回合下次受到的伤害；2.令一名其他角色交给你X张牌且其本回合使用的下一张牌无效（X为本回合此技能发动次数）。",
};

export const characterTitle = {
	keaizhishen: "泡芙",
};

export const rank = "bm";

export const rarity = "rare";
