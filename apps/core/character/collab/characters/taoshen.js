import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	taoshen: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["dcnutao"],
		names: "伍|子胥",
	},
};

export const skill = {
	//涛神
	dcnutao: {
		audio: 4,
		trigger: { player: "useCardToPlayer" },
		forced: true,
		group: "dcnutao_add",
		filter(event, player) {
			if (get.type2(event.card) != "trick") {
				return false;
			}
			return event.isFirstTarget && event.targets.some(i => i != player);
		},
		async content(event, trigger, player) {
			const target = trigger.targets.filter(i => i != player).randomGet();
			player.line(target, "thunder");
			await target.damage("thunder");
		},
		ai: {
			effect: {
				player_use(card, player, target) {
					if (player !== target && get.type2(card) === "trick") {
						let tars = [target];
						if (ui.selected.targets.length) {
							tars.addArray(ui.selected.targets.filter(i => i !== player && i !== target));
						}
						if (tars.length < 2) {
							return [1, 0, 1, -2];
						}
						return [1, 0, 1, -2 / tars.length];
					}
				},
			},
		},
		subSkill: {
			add: {
				audio: "dcnutao",
				trigger: { source: "damageSource" },
				filter(event, player) {
					return event.nature == "thunder" && player.isPhaseUsing();
				},
				forced: true,
				async content(event, trigger, player) {
					player.addTempSkill("dcnutao_sha", "phaseUseAfter");
					player.addMark("dcnutao_sha", 1, false);
				},
			},
			sha: {
				charlotte: true,
				onremove: true,
				marktext: "涛",
				intro: {
					content: "此阶段使用【杀】的次数上限+#",
				},
				mod: {
					cardUsable(card, player, num) {
						if (card.name == "sha") {
							return num + player.countMark("dcnutao_sha");
						}
					},
				},
			},
		},
	},
};

export const translate = {
	taoshen: "涛神",
	dcnutao: "怒涛",
	dcnutao_info: "锁定技。①当你使用锦囊牌指定第一个目标时，若目标角色包含其他角色，你随机对其中一名其他目标角色造成1点雷电伤害。②当你于出牌阶段造成雷电伤害后，你于此阶段使用【杀】的次数上限+1。",
	"#dcnutao1": "伍胥怒涛，奔流不灭！",
	"#dcnutao2": "波澜逆转，攻守皆可！",
	"#dcnutao3": "智勇深沉，一世之雄！",
	"#dcnutao4": "波涛怒天，神力无边！",
	"#taoshen:die": "马革裹尸，身沉江心……",
};

export const characterTitle = {
	taoshen: "怒涛惊天",
};

export const characterIntro = {
	taoshen: "涛神，是司掌钱塘江的神，传说其原型为春秋战国时期的吴国大臣伍子胥。伍子胥从楚国投奔吴国，为吴国立下了汗马功劳；但吴王夫差听信太宰伯嚭的谗言，逐渐疏远了伍子胥，最后还赐死了他。伍子胥含冤身亡，十分悲愤，做出了吴国灭亡的预言后自杀。暴怒的夫差下令用皮革包裹住伍子胥的尸身，在五月五日这天丢进钱塘江。百姓可怜伍子胥忠于吴王却遭受惨死，因此将五月五日这一天定为节日，以此纪念伍子胥，这也是端午节的来历之一。",
};

export const rank = "am";

export const rarity = "legend";
