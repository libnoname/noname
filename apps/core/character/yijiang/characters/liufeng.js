import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	liufeng: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["xiansi"],
	},
};

export const skill = {
	xiansi: {
		audio: 2,
		audioname: ["re_liufeng"],
		trigger: {
			player: "phaseZhunbeiBegin",
		},
		onremove(player) {
			const cards = player.getExpansions("xiansi");
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2("xiansi"),
					filterTarget(card, player, target) {
						return target.countCards("he") > 0;
					},
					selectTarget: [1, 2],
					ai(target) {
						const player = get.player();
						return -get.attitude(player, target);
					},
				})
				.forResult();
		},
		logTarget: "targets",
		async content(event, trigger, player) {
			for (const target of event.targets) {
				const result = await player
					.choosePlayerCard({
						target,
						position: "he",
						forced: true,
					})
					.forResult();

				if (!result.bool || !result.cards?.length) {
					return;
				}

				await player.addToExpansion({
					cards: result.cards,
					source: target,
					animate: "give",
					gaintag: ["xiansi"],
				});
			}
		},
		group: "xiansix",
		global: "xiansi2",
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		ai: {
			threaten: 2,
		},
	},
	xiansix: {},
	xiansi2: {
		audio: 2,
		enable: "chooseToUse",
		audioname2: {
			re_liufeng: "rexiansi",
		},
		viewAs: {
			name: "sha",
			isCard: true,
		},
		filter(event, player) {
			return game.hasPlayer(current => current.hasSkill("xiansix") && current.getExpansions("xiansi").length > 1 && event.filterTarget({ name: "sha" }, player, current));
		},
		filterTarget(card, player, target) {
			let bool = false;
			const players = ui.selected.targets.slice(0);
			for (const current of players) {
				if (current.hasSkill("xiansix") && current.getExpansions("xiansi").length > 1) {
					bool = true;
				}
			}
			if (!bool && (!target.hasSkill("xiansix") || target.getExpansions("xiansi").length <= 1)) {
				return false;
			}
			return _status.event._backup.filterTarget.apply(this, arguments);
		},
		filterCard() {
			return false;
		},
		selectCard: -1,
		complexSelect: true,
		forceaudio: true,
		prompt: "弃置一名有【逆】的角色的两张【逆】，然后视为对包含其在内的角色使用【杀】。",
		delay: false,
		log: false,
		async precontent(event, trigger, player) {
			const targets = event.result.targets.filter(current => current.getExpansions("xiansi").length > 1 && current.hasSkill("xiansix"));
			if (!targets.length) {
				return;
			}

			let target;
			if (targets.length == 1) {
				target = targets[0];
			} else {
				const result = await player
					.chooseTarget({
						prompt: "选择弃置【陷嗣】牌的目标",
						filterTarget(card, player, target) {
							return get.event().list.includes(target);
						},
						forced: true,
						ai(target) {
							const player = get.player();
							return get.attitude(player, target);
						},
					})
					.set("list", targets)
					.forResult();
				if (!result.bool || !result.targets.length) {
					return;
				}
				target = result.targets[0];
			}

			let links;
			if (target.getExpansions("xiansi").length == 2) {
				links = target.getExpansions("xiansi").slice(0);
			} else {
				const result = await player.chooseCardButton("移去两张“逆”", 2, target.getExpansions("xiansi"), true).forResult();
				if (!result.bool) {
					return;
				}
				links = result.links;
			}

			player.logSkill("xiansi2_log", target);
			game.trySkillAudio("xiansi2", target, true);
			await target.loseToDiscardpile(links);
		},
		ai: {
			order() {
				return get.order({ name: "sha" }) + 0.05;
			},
		},
		subSkill: {
			log: {},
		},
	},
};

export const translate = {
	liufeng: "刘封",
	xiansi: "陷嗣",
	xiansix: "陷嗣",
	xiansi_bg: "逆",
	xiansi2: "陷嗣",
	xiansi_info: "准备阶段开始时，你可以将一至两名角色的各一张牌置于你的武将牌上，称为“逆”；当一名角色需要对你使用【杀】时，其可以移去两张“逆”，然后视为对你使用了一张【杀】。",
	"#xiansi1": "袭人于不意，溃敌于无形！",
	"#xiansi2": "破敌军阵，父亲定会刮目相看！",
	"#liufeng:die": "父亲，为什么……",
};

export const characterTitle = {
	liufeng: "骑虎之殇",
};

export const characterIntro = {
	liufeng: "刘备义子。性格刚猛，气力过人。随赵云、张飞等扫荡西川，颇有战功，而后又统领孟达攻取上庸，深为刘备信任。但是后来关羽北伐曹魏，多次要求刘封起兵相助，刘封不从。而后又侵凌孟达，迫其降魏。孟达与魏徐晃共袭刘封，并劝刘封投降，刘封不降，又遭部下叛变，败归成都。刘备在诸葛亮的建议下赐死刘封，刘封自裁，刘备深表痛惜。",
};

export const rank = "b";

export const rarity = "rare";
