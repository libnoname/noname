import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_yuanhuan: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["olderu", "ollinjie"],
	},
};

export const skill = {
	//OL袁涣
	olderu: {
		audio: 2,
		enable: "phaseUse",
		filterTarget(card, player, target) {
			return player !== target;
		},
		usable: 1,
		async content(event, trigger, player) {
			const { target } = event;
			const cardname = get.inpileVCardList(info => info[0] == "basic" && !info[3]);
			const answer = target.getCards("h", c => get.type(c) == "basic");
			const dialog = [`${get.translation(event.name)}：请猜测${get.translation(get.translation(target))}手牌中的基本牌牌名`, [cardname, "vcard"]];
			const { links } = await player
				.chooseButton(dialog, [0, Infinity], true)
				.set("ai", () => -0.5 + Math.random())
				.forResult();
			let list = cardname.map(c => answer.some(i => get.name(i) === c[2]) === links?.map(j => j[2]).includes(c[2]));
			if (list.includes(true)) {
				await player.recover();
			}
			if (list.includes(false)) {
				const card = answer.filter(c => lib.filter.canBeGained(c, player, target)).randomGet();
				if (card) {
					await player.gain(card, "give");
				}
			}
			if (list.every(c => c === true)) {
				await player.drawTo(player.getHp());
			}
		},
		ai: {
			order: 7,
			result: {
				player(player, target) {
					return 2 - Math.sign(get.attitude(player, target));
				},
			},
		},
	},
	ollinjie: {
		audio: 2,
		trigger: { player: "damageEnd" },
		filter(event, player) {
			const { source } = event;
			return source?.countDiscardableCards(source, "h") > 0;
		},
		forced: true,
		logTarget: "source",
		async content(event, trigger, player) {
			const { source } = trigger;
			const { cards } = await source.chooseToDiscard(true).forResult();
			if (cards?.length && cards[0].name == "sha") {
				await player.draw();
			}
		},
	},
};

export const translate = {
	ol_yuanhuan: "OL袁涣",
	ol_yuanhuan_prefix: "OL",
	olderu: "德辱",
	olderu_info: "出牌阶段限一次，你可以猜测一名其他角色手牌中的基本牌牌名，若你:有猜对，你回复1点体力;有猜错，随机获得其一张基本牌:全部猜对，你将手牌摸至体力值。",
	ollinjie: "临节",
	ollinjie_info: "锁定技，你受到伤害后，来源弃置一张手牌，若为【杀】，你摸一张牌。",
	"#olderu1": "涣去他处，复骂将军，可乎?",
	"#olderu2": "我闻唯德可以辱人，不闻以骂。",
	"#ollinjie1": "人不怯于勇，亦不患于凶。",
	"#ollinjie2": "生义不可得兼，舍生而取义者也。",
	"#ol_yuanhuan:die": "乱世无礼，亦无义。",
};

export const characterTitle = {
	ol_yuanhuan: "无愆垣下",
};

export const rank = "bm";

export const rarity = "junk";
