import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	bianxi: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["dunxi"],
	},
};

export const skill = {
	//卞喜
	dunxi: {
		audio: 2,
		trigger: { player: "useCard" },
		filter(event, player) {
			if (!get.tag(event.card, "damage")) {
				return false;
			}
			return event.targets.some(target => target !== player && target.isIn());
		},
		async cost(event, trigger, player) {
			const targets = trigger.targets.filter(current => current !== player && current.isIn());
			if (targets.length === 1) {
				const target = targets[0];
				const result = await player
					.chooseBool({
						prompt: get.prompt(event.skill, target),
						prompt2: `令${get.translation(target)}获得一枚“钝”标记`,
						ai: () => _status.event.goon,
					})
					.set("goon", get.attitude(player, target) < 0)
					.forResult();
				event.result = {
					bool: result.bool,
					targets: [target],
				};
			} else {
				event.result = await player
					.chooseTarget({
						prompt: get.prompt(event.skill),
						prompt2: "选择一名目标角色获得一枚“钝”标记",
						filterTarget: (card, player, target) => target !== player && _status.event.getTrigger().targets.includes(target),
						ai: target => {
							const att = get.attitude(_status.event.player, target);
							if (att >= 0) {
								return 0;
							}
							return -att / (1 + target.hasMark("dunxi"));
						},
					})
					.forResult();
			}
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			target.addMark("dunxi", 1);
			await game.delayx();
		},
		intro: { content: "mark", name2: "钝" },
		group: "dunxi_random",
		subSkill: {
			random: {
				audio: "dunxi",
				trigger: { global: "useCard" },
				forced: true,
				locked: false,
				filter(event, player) {
					if (!event.player.hasMark("dunxi") || event.targets.length !== 1 || event._dunxi || _status.dying.length) {
						return false;
					}
					const type = get.type2(event.card, false);
					return type === "basic" || type === "trick";
				},
				logTarget: "player",
				line: "fire",
				async content(event, trigger, player) {
					trigger._dunxi = true;
					trigger.player.removeMark("dunxi", 1);
					const target = trigger.targets[0];
					trigger.targets.remove(target);
					await game.delayx();
					const filter = get.type(trigger.card) !== "delay" ? current => lib.filter.targetEnabled2(trigger.card, trigger.player, current) : current => lib.filter.judge(trigger.card, trigger.player, current);
					const list = game.filterPlayer(filter);
					if (!list.length) {
						return;
					}
					const targetx = list.randomGet();
					trigger.targets.push(targetx);
					trigger.player.line(targetx, "fire");
					game.log(trigger.card, "的目标被改为", targetx);
					if (targetx === target) {
						await trigger.player.loseHp();
						const evt = trigger.getParent("phaseUse");
						if (evt && evt.player === trigger.player) {
							evt.skipped = true;
						}
					}
				},
			},
		},
	},
};

export const translate = {
	bianxi: "卞喜",
	dunxi: "钝袭",
	dunxi_info: "①当你使用具有伤害标签的牌时，你可以令一名不为你的目标角色获得一枚“钝”。②有“钝”的角色使用基本牌或锦囊牌时，若此牌目标数为1且此时没有角色处于濒死状态，你令其移去一枚“钝”。系统随机选择一名角色，并将此牌的目标改为该角色。若该角色和原目标相同，则其失去1点体力。若其正处于出牌阶段内，则结束此阶段。",
	"#dunxi1": "看锤！",
	"#dunxi2": "且吃我一锤！",
	"#bianxi:die": "以力破巧，难挡其锋……",
};

export const characterTitle = {
	bianxi: "伏龛蛇影",
};

export const characterIntro = {
	bianxi: "小说《三国演义》里的人物。汜水关守将，并州人氏。原是黄巾余党，后投曹操，拨来守汜水关。善使流星锤。在镇国寺设下伏兵欲谋害千里寻兄的关羽，但是寺中僧人普净暗示加以解救。最后被关羽斩杀。",
};

export const rank = "c";

export const rarity = "junk";
