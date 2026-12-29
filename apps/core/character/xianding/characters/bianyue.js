import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	bianyue: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["dcbizu", "dcwuxie"],
	},
};

export const skill = {
	//卞玥
	dcbizu: {
		audio: 2,
		enable: "phaseUse",
		filterTarget(card, player, target) {
			return target.countCards("h") === player.countCards("h");
		},
		filterCard: () => false,
		selectCard: [-1, -2],
		prompt: () => {
			const player = get.player();
			const targets = game.filterPlayer(current => current.countCards("h") === player.countCards("h"));
			return `令${get.translation(targets)}${targets.length > 1 ? "各" : ""}摸一张牌`;
		},
		selectTarget: -1,
		multitarget: true,
		multiline: true,
		async content(event, trigger, player) {
			await game.asyncDraw(event.targets.sortBySeat());
			if (game.getGlobalHistory("everything", evt => evt.name === "dcbizu" && evt.player === player && evt !== event).some(evtx => evtx.targets.length === event.targets.length && evtx.targets.every(i => event.targets.includes(i)))) {
				player.tempBanSkill("dcbizu");
				await player.recover();
			}
		},
		ai: {
			order: 4,
			result: {
				player(player, target) {
					return game.filterPlayer(current => current.countCards("h") === player.countCards("h")).reduce((e, p) => e + get.effect(p, { name: "draw" }, player, player), 0);
				},
			},
		},
	},
	dcwuxie: {
		audio: 2,
		trigger: { player: "phaseEnd" },
		filter(event, player) {
			return player.hasCards("h") && game.hasPlayer(current => current !== player && current.hasCards("h"));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
					return target !== player && target.hasCards("h");
				})
				.set("ai", target => {
					const player = get.player();
					return -get.attitude(player, target) * (target.countCards("h") - player.countCards("h"));
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await player.swapHandcards(target);
			const cards1 = player.getCards("h", card => get.is.damageCard(card));
			if (cards1.length) {
				player.$throw(cards1.length, 1000);
				await player.lose(cards1, ui.cardPile);
			}
		},
	},
};

export const translate = {
	bianyue: "卞玥",
	dcbizu: "庇族",
	dcbizu_info: `出牌阶段，你可以令所有手牌数与你相同的角色摸一张牌。然后若这些角色与本回合此前某次发动${get.poptip("dcbizu")}的目标角色均相同，本回合${get.poptip("dcbizu")}失效且你回复1点体力。`,
	dcwuxie: "无胁",
	dcwuxie_info: "回合结束时，若你有手牌，你可以选择一名其他角色，与其交换手牌，然后你将手牌中全部伤害牌置于牌堆底。",
	"#dcbizu1": "花既繁于枝，当为众乔灌荫。",
	"#dcbizu2": "手执金麾伞，可为我族遮风挡雨。",
	"#dcwuxie1": "一介弱质女流，安能登辇拔剑？",
	"#dcwuxie2": "主上既亡，我当为生者计。",
	"#bianyue:die": "空怀悲怆之心，未有杀贼之力。",
};

export const characterTitle = {
	bianyue: "暮辉映族",
};

export const characterIntro = {
	bianyue: "魏高贵乡公皇后卞氏，琅琊开阳（山东临沂县）人，曹魏高贵乡公曹髦的皇后，魏武帝曹操武宣卞皇后弟弟卞秉的曾孙女。卞皇后祖父为卞兰，卞兰之弟卞琳的女儿又为魏元帝曹奂皇后，故元帝卞皇后是高贵乡公卞皇后的堂姑。《三国志·魏书·三少帝纪第四》：“（正元二年）三月，立皇后卞氏，大赦。夏四月甲寅，封后父卞隆为列侯。”——这是《三国志》对她唯一的记载。",
};

export const rank = "bm";

export const rarity = "junk";
