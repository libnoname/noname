import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_gaolan: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["xizhen"],
	},
};

export const skill = {
	//高览
	xizhen: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		direct: true,
		filter(event, player) {
			return game.hasPlayer(function (current) {
				return current != player && (player.canUse("sha", current, false) || player.canUse("juedou", current, false));
			});
		},
		async content(event, trigger, player) {
			const targetResult = await player
				.chooseTarget(get.prompt("xizhen"), "视为对一名角色使用【杀】或【决斗】", function (card, player, target) {
					return target != player && (player.canUse("sha", target, false) || player.canUse("juedou", target, false));
				})
				.set("ai", function (target) {
					var player = _status.event.player;
					var eff1 = 0,
						eff2 = 0;
					if (player.canUse("sha", target, false)) {
						eff1 = get.effect(target, { name: "sha" }, player, player);
					}
					if (player.canUse("juedou", target, false)) {
						eff2 = get.effect(target, { name: "juedou" }, player, player);
					}
					var effx = Math.max(eff1, eff2);
					if (effx <= 0) {
						return 0;
					}
					if (target.isHealthy()) {
						effx *= 3;
					}
					if (get.attitude(player, target) > 0) {
						effx *= 1.6;
					}
					return effx;
				})
				.forResult();
			if (!targetResult.bool) {
				return;
			}
			const target = targetResult.targets[0];
			player.logSkill("xizhen", target);
			const list = [];
			if (player.canUse("sha", target, false)) {
				list.push("sha");
			}
			if (player.canUse("juedou", target, false)) {
				list.push("juedou");
			}
			let control;
			if (list.length == 1) {
				control = list[0];
			} else {
				const controlResult = await player
					.chooseControl(list)
					.set("prompt", "视为对" + get.translation(target) + "使用…")
					.set("target", target)
					.set("ai", function () {
						var player = _status.event.player,
							target = _status.event.target;
						var eff1 = get.effect(target, { name: "sha" }, player, player),
							eff2 = get.effect(target, { name: "juedou" }, player, player);
						return eff1 > eff2 ? 0 : 1;
					})
					.forResult();
				control = controlResult.control;
			}
			await player.useCard({ name: control, isCard: true }, target, false);
			if (target.isIn()) {
				player.storage.xizhen_effect = target;
				player.addTempSkill("xizhen_effect", "phaseUseAfter");
			}
		},
		subSkill: {
			effect: {
				audio: "xizhen",
				charlotte: true,
				onremove: true,
				trigger: { global: ["useCard", "respond"] },
				logTarget(event, player) {
					return player.storage.xizhen_effect;
				},
				forced: true,
				filter(event, player) {
					return Array.isArray(event.respondTo) && event.respondTo[0] == player && player.storage.xizhen_effect && player.storage.xizhen_effect.isIn();
				},
				async content(event, trigger, player) {
					const target = player.storage.xizhen_effect;
					await target.recover();
					await player.draw(target.isHealthy() ? 2 : 1);
				},
				mark: "character",
				intro: { content: "已指定$为目标" },
			},
		},
	},
};

export const translate = {
	dc_gaolan: "高览",
	xizhen: "袭阵",
	xizhen_info: "出牌阶段开始时，你可选择一名其他角色，视为对其使用【杀】或【决斗】。然后当有角色于本阶段内使用或打出牌响应你时，该角色回复1点体力，你摸一张牌（若其满体力，改为两张）。",
	"#xizhen1": "今我为刀俎，尔等皆为鱼肉。",
	"#xizhen2": "先发可制人，后发制于人。",
	"#dc_gaolan:die": "郭公则害我！",
};

export const characterTitle = {
	dc_gaolan: "诽殇之柱",
};

export const rank = "b";

export const rarity = "rare";
