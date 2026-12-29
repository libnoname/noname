import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jd_sb_xuhuang: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["jdsbduanliang", "sbshipo"],
		dieAudios: ["sb_xuhuang"],
	},
};

export const skill = {
	//九鼎-徐晃
	jdsbduanliang: {
		audio: "sbduanliang",
		inherit: "sbduanliang",
		async content(event, trigger, player) {
			const target = event.targets[0];
			const result = await player
				.chooseToDuiben(target)
				.set("title", "谋弈")
				.set("namelist", ["固守城池", "突出重围", "围城断粮", "擂鼓进军"])
				.set("translationList", [`以防止${get.translation(player)}通过此技能对你使用【决斗】`, `以防止${get.translation(player)}通过此技能对你使用【兵粮寸断】`, `若成功，你摸一张牌，然后可以将一张黑色非锦囊牌当做【兵粮寸断】对${get.translation(target)}使用`, `若成功，视为对${get.translation(target)}使用【决斗】`])
				.set("ai", button => {
					const source = _status.event.getParent().player;
					const target = _status.event.getParent().target;
					if (get.effect(target, { name: "juedou" }, source, source) >= 10 && button.link[2] === "db_def2" && Math.random() < 0.5) {
						return 10;
					}
					return 1 + Math.random();
				})
				.forResult();
			if (result.bool) {
				if (result.player === "db_def1") {
					await player.draw();
					if (target.hasJudge("bingliang") && target.countGainableCards(player, "he")) {
						await player.gainPlayerCard(target, "he", true);
					} else {
						const next = player.chooseToUse();
						next.set("openskilldialog", `断粮：是否将一张黑色非锦囊牌当作【兵粮寸断】对${get.translation(target)}使用？`);
						next.set("norestore", true);
						next.set("_backupevent", "jdsbduanliang_backup");
						next.set("custom", {
							add: {},
							replace: { window() {} },
						});
						next.backup("jdsbduanliang_backup");
						next.set("targetRequired", true);
						next.set("complexSelect", true);
						next.set("filterTarget", function (card, player, target) {
							if (target !== _status.event.sourcex) {
								return false;
							}
							return lib.filter.targetEnabled.apply(this, arguments);
						});
						next.set("sourcex", target);
						await next;
					}
				} else {
					const card = { name: "juedou", isCard: true };
					if (player.canUse(card, target)) {
						await player.useCard(card, target);
					}
				}
			}
		},
		subSkill: {
			backup: {
				viewAs: {
					name: "bingliang",
				},
				filterCard(card, player) {
					return get.itemtype(card) === "card" && get.color(card, player) === "black" && get.type2(card) !== "trick";
				},
				position: "hes",
				selectCard: 1,
				check(card) {
					return 6 - get.value(card);
				},
			},
		},
	},
};

export const translate = {
	jd_sb_xuhuang: "九鼎徐晃",
	jd_sb_xuhuang_prefix: "九鼎",
	jdsbduanliang: "断粮",
	jdsbduanliang_info: "出牌阶段限一次。你可以与一名其他角色进行谋弈。若你赢，且你选择的选项为：“围城断粮”，你摸一张牌，然后若其判定区没有【兵粮寸断】，你可以将一张黑色非锦囊牌当【兵粮寸断】对其使用，否则你获得其一张牌；“擂鼓进军”，你视为对其使用一张【决斗】。",
};

export const characterTitle = {
	jd_sb_xuhuang: "无往不胜",
};

export const rank = "bp";

export const rarity = "rare";
