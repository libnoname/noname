import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	eu_yujin: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["eu_jieyue"],
	},
};

export const skill = {
	//欧陆风云
	//于禁张辽乐进
	eu_jieyue: {
		audio: "rejieyue",
		trigger: {
			player: "phaseJieshuBegin",
		},
		filter(event, player) {
			return player.getStorage("eu_jieyue_used").length < 2;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill))
				.set("ai", target => {
					const player = get.player();
					const used = player.getStorage("eu_jieyue_used");
					const att = get.attitude(player, target);
					if (used.includes("draw")) {
						return 10 - att;
					}
					if (target.hp === 1 && get.effect(target, { name: "losehp" }, player, player) <= 0) {
						return att;
					}
					return 10 + att;
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			const used = player.getStorage("eu_jieyue_used");
			await target.draw();
			const result = used.length
				? {
						bool: true,
						links: ["draw", "phase"].removeArray(used),
					}
				: await target
						.chooseButton([
							"节钺：选择一项",
							[
								[
									["draw", `令${get.translation(player)}摸三张牌`],
									["phase", `失去1点体力，令${get.translation(player)}执行一个额外回合`],
								],
								"textbutton",
							],
						])
						.set("ai", button => {
							const bool1 = button.link === "draw";
							const bool2 = get.event().eff;
							const player = get.player();
							if (bool2 && player.hp > 1) {
								return bool1 ? 1 : 2;
							}
							return bool1 ? 2 : 1;
						})
						.set("eff", get.attitude(target, player) > 0)
						.forResult();
			if (result.bool) {
				const link = result.links[0];
				player.addTempSkill("eu_jieyue_used", "roundStart");
				player.markAuto("eu_jieyue_used", link);
				if (link === "draw") {
					await player.draw(3);
				} else {
					await target.loseHp();
					player.insertPhase(event.name);
				}
			}
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
		},
	},
};

export const translate = {
	eu_yujin: "欧陆于禁",
	eu_yujin_prefix: "欧陆",
	eu_jieyue: "节钺",
	eu_jieyue_info: "每轮各限一次，结束阶段，你可以令一名角色摸一张牌，然后其选择一项：1.令你摸三张牌；2.失去1点体力，令你执行一个额外回合。",
};

export const characterTitle = {
	//罗马力士等着打复活赛吧
	eu_yujin: "驰援襄樊",
};

export const rank = "ap";

export const rarity = "legend";
