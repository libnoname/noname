import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	lizhaojiaobo: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["mbzuoyou", "mbshishou"],
		names: "李|昭-焦|伯",
	},
};

export const skill = {
	//李昭焦伯
	mbzuoyou: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		zhuanhuanji: true,
		filterTarget: true,
		prompt() {
			return get.info("mbzuoyou").intro.content(get.player().storage["mbzuoyou"]);
		},
		async content(event, trigger, player) {
			const storage = player.storage.mbzuoyou,
				target = event.target;
			if (event.name === "mbzuoyou") {
				player.changeZhuanhuanji("mbzuoyou");
			}
			if (!storage) {
				await target.draw(3);
				await target.chooseToDiscard(2, true, "h");
			} else {
				await target.changeHujia(1, null, true);
			}
		},
		mark: true,
		marktext: "☯",
		intro: {
			content(storage) {
				const goon = get.mode() !== "versus" || _status.mode !== "two";
				if (!storage) {
					return "转换技。出牌阶段限一次，你可以令一名角色摸三张牌，然后其弃置两张手牌。";
				}
				return "转换技。出牌阶段限一次，你可以令一名角色获得1点护甲。";
			},
		},
		ai: {
			order(item, player) {
				if (
					player.storage.mbzuoyou &&
					game.hasPlayer(current => {
						return current !== player && get.effect(current, "mbzuoyou", player, player) > 0;
					})
				) {
					return get.order({ name: "zengbin" }) + 0.1;
				}
				return 2;
			},
			result: {
				target(player, target) {
					let eff = 0;
					if (player.storage.mbzuoyou) {
						eff = target.hujia < 5 ? 1 : 0;
					} else {
						eff = 1;
					}
					if (target === player && player.hasSkill("mbshishou")) {
						eff /= 10;
					}
					return eff;
				},
			},
		},
	},
	mbshishou: {
		audio: 2,
		trigger: { player: "useSkillAfter" },
		filter(event, player) {
			return event.skill === "mbzuoyou" && !event.targets.includes(player);
		},
		forced: true,
		async content(event, trigger, player) {
			await lib.skill.mbzuoyou.content(
				{
					target: player,
				},
				{},
				player
			);
		},
		ai: {
			combo: "mbzuoyou",
		},
	},
};

export const translate = {
	lizhaojiaobo: "李昭焦伯",
	mbzuoyou: "佐佑",
	mbzuoyou_info: "转换技，出牌阶段限一次，阳：你可以令一名角色摸三张牌，然后其弃置两张手牌；阴：你可以令一名角色获得1点护甲。",
	mbshishou: "侍守",
	mbshishou_info: `锁定技，当你发动${get.poptip("mbzuoyou")}后，若目标角色不为你，你执行${get.poptip("mbzuoyou")}中目标角色未执行的一项。`,
	"#mbzuoyou1": "陛下亲讨乱贼，臣等安不随护！",
	"#mbzuoyou2": "纵有亡身之险，亦忠陛下一人。",
	"#mbshishou1": "此乃天子御驾，尔等谁敢近前！",
	"#mbshishou2": "吾等侍卫在侧，必保陛下无虞！",
	"#lizhaojiaobo:die": "陛下！尔等乱臣，安敢弑君，呃啊……",
};

export const dynamicTranslate = {
	mbzuoyou(player) {
		const bool = player.storage.mbzuoyou;
		let yang = "你可以令一名角色摸三张牌，然后其弃置两张牌",
			yin = "你可以令一名角色获得1点护甲";
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "转换技，出牌阶段限一次，",
			end = "。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
};

export const characterTitle = {
	lizhaojiaobo: "竭诚尽节",
};

export const characterIntro = {
	lizhaojiaobo: "李昭（？—约公元260年），三国时期曹魏官吏，官拜冗从仆射，为魏帝曹髦的亲信。<br>焦伯，三国时期人物，魏帝曹髦护卫，官拜黄门从官。<br>曹髦见自己权力威势日渐削弱，感到不胜忿恨，于公元260年（甘露五年）五月初六夜里，令李昭和焦伯等在陵云台布署甲士，出讨司马昭，但最终失败，曹髦为成济所弑，李昭和焦伯等应该也战死。在《三国演义》里，焦伯挺枪出战成济，亦被成济所杀。",
};

export const rank = "bp";

export const rarity = "rare";
