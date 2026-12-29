import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xin_zhangyi: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["xinwurong", "shizhi"],
	},
};

export const skill = {
	//张嶷
	xinwurong: {
		audio: 3,
		enable: "phaseUse",
		usable: 1,
		filterTarget: lib.filter.notMe,
		logAudio: index => (typeof index === "number" ? "xinwurong" + index + ".mp3" : 1),
		async content(event, trigger, player) {
			const target = event.target;
			const result = await player
				.chooseToDuiben(target)
				.set("title", "谋弈")
				.set("namelist", ["反抗", "归顺", "镇压", "安抚"])
				.set("translationList", [`对方选择镇压：${get.translation(player)}对你造成1点伤害，然后其摸一张牌<br>对方选择安抚：${get.translation(player)}受到1点伤害，然后其摸一张牌`, `对方选择镇压：${get.translation(player)}获得你一张牌，然后其交给你两张牌<br>对方选择安抚：你须交给${get.translation(player)}两张牌（若你牌数不足两张，则改为其令你跳过你下个摸牌阶段）`, `对方选择反抗：你对${get.translation(target)}造成1点伤害，然后你摸一张牌<br>对方选择归顺：你获得${get.translation(target)}一张牌，然后你交给其两张牌`, `对方选择反抗：你受到1点伤害，然后你摸一张牌<br>对方选择归顺：${get.translation(target)}须交给你两张牌（若其牌数不足两张，则改为令其跳过其下个摸牌阶段）`])
				.set("ai", button => 1 + Math.random())
				.forResult();
			if (result.bool) {
				player.logSkill("xinwurong", target, null, null, [result.player == "db_def1" ? 3 : 2]);
				if (result.player == "db_def1") {
					await target.damage();
					await player.draw();
					return;
				}
				var cards = target.getCards("he");
				if (cards.length < 2) {
					target.skip("phaseDraw");
					target.addTempSkill("xinwurong_skip", { player: "phaseDrawSkipped" });
					return;
				}
				if (cards.length == 2) {
					await player.gain(cards, target, "giveAuto");
					return;
				}
				const result2 = await target.chooseCard("怃戎：交给" + get.translation(player) + "两张牌", 2, true, "he").forResult();
				if (result2.bool) {
					await player.gain(result2.cards, target, "giveAuto");
				}
				return;
			}
			if (result.player == "db_def1") {
				await player.gainPlayerCard(target, "he", true);
				var cards = player.getCards("he");
				if (!cards.length) {
					return;
				}
				if (cards.length <= 2) {
					await target.gain(cards, player, "giveAuto");
					return;
				}
				const result3 = await player.chooseCard("怃戎：交给" + get.translation(target) + "两张牌", 2, true, "he").forResult();
				if (result3.bool) {
					await target.gain(result3.cards, player, "giveAuto");
				}
				return;
			}
			await player.damage();
			await player.draw();
		},
		ai: {
			order: 7,
			result: {
				player: 1,
				target: -1,
			},
		},
		subSkill: {
			skip: {
				charlotte: true,
				mark: true,
				intro: { content: "跳过下个摸牌阶段" },
			},
		},
	},
};

export const translate = {
	xin_zhangyi: "手杀界张嶷",
	xin_zhangyi_prefix: "手杀界",
	xinwurong: "怃戎",
	xinwurong_info: "出牌阶段限一次，你可以与一名其他角色进行谋弈：<br><li>若你选择“镇压”且其选择“反抗”，你对其造成1点伤害，然后你摸一张牌。<br><li>若你选择“安抚”且其选择“归顺”，其须交给你两张牌（若其牌数不足两张，则改为令其跳过其下个摸牌阶段）。<br><li>若你选择“镇压”且其选择“归顺”，你获得其一张牌，然后你交给其两张牌。<br><li>若你选择“安抚”且其选择“反抗”，你受到1点伤害，然后你摸一张牌。",
	"#xinwurong1": "平乱羌！抚蛮夷！开旧道！复驿亭！",
	"#xinwurong2": "识断明果，以肃越嵩千里蛮疆。",
	"#xinwurong3": "蛮不从化，化不及蛮，此嶷之过矣。",
	"#xin_zhangyi:die": "北伐未捷，臣必杀身以报陛下！",
};

export const characterTitle = {
	xin_zhangyi: "通壮逾古",
};

export const rank = "c";

export const rarity = "junk";
