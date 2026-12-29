import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	liangxing: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["lulve", "lxzhuixi"],
	},
};

export const skill = {
	//梁兴
	lulve: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			const hs = player.countCards("h");
			return (
				hs > 1 &&
				game.hasPlayer(target => {
					const ts = target.countCards("h");
					return target !== player && ts > 0 && hs > ts;
				})
			);
		},
		direct: true,
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget({
					prompt: get.prompt2("lulve"),
					filterTarget: (card, player, target) => {
						const hs = player.countCards("h");
						const ts = target.countCards("h");
						return target !== player && ts > 0 && hs > ts;
					},
					ai: target => {
						const player = _status.event.player;
						const att = get.attitude(player, target);
						if (target.isTurnedOver()) {
							return att / 10;
						}
						if (!player.hasShan() && target.canUse({ name: "sha", isCard: true }, player, false) && get.effect(player, { name: "sha", isCard: true }, target, player) < 0 && player.hp < 4) {
							return 0;
						}
						return -att * Math.sqrt(target.countCards("h"));
					},
				})
				.forResult();
			if (!result.bool) {
				return;
			}

			const target = result.targets[0];
			player.logSkill("lulve", target);
			const str = get.translation(player);
			const controlResult = await target
				.chooseControl({
					choiceList: [`将所有手牌交给${str}，然后其将武将牌翻面`, `将武将牌翻面，然后视为对${str}使用【杀】`],
					ai: () => {
						const player = _status.event.player;
						const target = _status.event.getParent().player;
						if (player.isTurnedOver()) {
							return 1;
						}
						if (!target.hasShan() && player.canUse({ name: "sha", isCard: true }, target, false) && get.effect(target, { name: "sha", isCard: true }, player, player) < 0) {
							return 0;
						}
						return Math.random() < 0.5 ? 0 : 1;
					},
				})
				.forResult();
			if (controlResult.index === 0) {
				await target.give(target.getCards("h"), player);
				await player.turnOver();
				return;
			}

			await target.turnOver();
			if (target.canUse({ name: "sha", isCard: true }, player, false)) {
				await target.useCard({
					card: { name: "sha", isCard: true },
					targets: [player],
					addCount: false,
				});
			}
		},
	},
	lxzhuixi: {
		audio: 2,
		trigger: {
			player: "damageBegin3",
			source: "damageBegin1",
		},
		forced: true,
		logTarget: "player",
		filter(event, player) {
			return event.source && event.player.isTurnedOver() !== event.source.isTurnedOver();
		},
		async content(event, trigger, player) {
			trigger.num++;
		},
		ai: {
			combo: "lulve",
			halfneg: true,
		},
	},
};

export const translate = {
	liangxing: "梁兴",
	lulve: "掳掠",
	lulve_info: "出牌阶段开始时，你可选择一名有手牌且手牌数少于你的角色。其选择一项：①将所有手牌交给你，然后你将武将牌翻面。②将武将牌翻面，然后其视为对你使用一张【杀】。",
	lxzhuixi: "追袭",
	lxzhuixi_info: "锁定技，当你造成伤害或受到伤害时，若受伤角色的翻面状态和伤害来源的翻面状态不同，则此伤害+1。",
	"#lulve1": "趁火打劫，乘危掳掠。",
	"#lulve2": "天下大乱，掳掠以自保。",
	"#lxzhuixi1": "得势追击，胜望在握！",
	"#lxzhuixi2": "诸将得令，追而袭之！",
	"#liangxing:die": "夏侯渊，你竟敢！",
};

export const characterTitle = {
	liangxing: "凶豺掠豹",
};

export const characterIntro = {
	liangxing: "梁兴（？-212年），武威郡姑臧人也，东汉末年凉州军阀之一。与张横、贾诩、段煨是同乡，曾斩杀李傕。建安十六年，同韩遂、马超联合，起兵反抗曹操。梁兴率步骑五千夜袭曹军先头部队徐晃，被击退。联军战败后，梁兴逃到蓝田，劫掠周围郡县。夏侯渊进攻蓝田联合郑浑征讨梁兴，梁兴战败，不知所终。",
};

export const rank = "bp";

export const rarity = "rare";
