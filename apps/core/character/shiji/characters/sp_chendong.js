import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_chendong: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["spyilie", "spfenming"],
		names: "陈|武-董|袭",
	},
};

export const skill = {
	//陈武董袭
	spyilie: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		async cost(event, trigger, player) {
			const result = await player
				.chooseControl({
					controls: ["选项一", "选项二", "背水！", "cancel2"],
					choiceList: ["本阶段内使用【杀】的次数上限+1", "本回合内使用【杀】被【闪】抵消时摸一张牌", "背水！失去1点体力并依次执行上述所有选项"],
					ai() {
						if (player.countCards("hs", card => get.name(card) === "sha" && player.hasValueTarget(card)) > player.getCardUsable({ name: "sha" })) {
							return 0;
						}
						return 1;
					},
				})
				.forResult();
			event.result = {
				bool: result.control !== "cancel2",
				cost_data: {
					index: result.index,
					control: result.control,
				},
			};
		},
		async content(event, trigger, player) {
			const { index, control } = event.cost_data;
			game.log(player, "选择了", "#g【毅烈】", "的", `#y${control}`);
			if (index % 2 === 0) {
				player.addTempSkill("spyilie_add", "phaseUseEnd");
			}
			if (index > 0) {
				player.addTempSkill("spyilie_miss");
			}
			if (index === 2) {
				await player.loseHp();
			}
		},
		subSkill: {
			add: {
				charlotte: true,
				mod: {
					cardUsable(card, player, num) {
						if (card.name === "sha") {
							return num + 1;
						}
					},
				},
			},
			miss: {
				charlotte: true,
				audio: "spyilie",
				trigger: { player: "shaMiss" },
				forced: true,
				async content(event, trigger, player) {
					await player.draw();
				},
			},
		},
	},
	spfenming: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter: (event, player) => game.hasPlayer(current => lib.skill.spfenming.filterTarget(null, player, current)),
		filterTarget(card, player, target) {
			if (target.hp > player.hp) {
				return false;
			}
			return !target.isLinked() || target.hasCard(card => lib.filter.canBeGained(card, player, target), target === player ? "e" : "he");
		},
		async content(event, trigger, player) {
			const target = event.target;
			if (!target.isLinked()) {
				await target.link();
				return;
			}
			await player.gainPlayerCard(target, target === player ? "e" : "he", true);
		},
		ai: {
			order: 10,
			result: {
				player: 1,
				target(player, target) {
					if (!target.isLinked()) {
						return get.sgnAttitude(player, target) * get.effect(target, { name: "tiesuo" }, player, player);
					}
					return get.sgnAttitude(player, target) * get.effect(target, { name: "shunshou_copy2" }, player, player);
				},
			},
		},
	},
};

export const translate = {
	sp_chendong: "手杀陈武董袭",
	sp_chendong_prefix: "手杀",
	spyilie: "毅烈",
	spyilie_info: `出牌阶段开始时，你可选择：①本阶段内使用【杀】的次数上限+1。②本回合内使用【杀】被【闪】抵消时，摸一张牌。③${get.poptip("rule_beishui")}：失去1点体力。`,
	spfenming: "奋命",
	spfenming_info: "出牌阶段限一次，你可以选择一名体力值不大于你的角色。若其：未横置，其横置；已横置，你获得其一张牌。",
	"#spyilie1": "哈哈哈哈！来吧！",
	"#spyilie2": "哼！都来受死！",
	"#spfenming1": "合肥一役，吾等必拼死效力！",
	"#spfenming2": "主公勿忧，待吾等上前一战！",
	"#sp_chendong:die": "陛下速退！",
};

export const characterTitle = {
	sp_chendong: "殒身不恤",
};

export const rank = "bm";

export const rarity = "junk";
