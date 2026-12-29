import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhouyu: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["yingzi", "fanjian"],
	},
};

export const skill = {
	yingzi: {
		audio: 2,
		audioname: ["sp_lvmeng"],
		trigger: { player: "phaseDrawBegin2" },
		frequent: true,
		filter(event, player) {
			return !event.numFixed;
		},
		async content(event, trigger, player) {
			trigger.num++;
		},
		ai: {
			threaten: 1.3,
		},
	},
	fanjian: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.hasCards("h");
		},
		filterTarget(card, player, target) {
			return player !== target;
		},
		async content(event, trigger, player) {
			const target = event.target;
			const { control } = await target
				.chooseControl({
					controls: ["heart2", "diamond2", "club2", "spade2"],
					ai() {
						switch (Math.floor(Math.random() * 6)) {
							case 0:
								return "heart2";
							case 1:
							case 4:
							case 5:
								return "diamond2";
							case 2:
								return "club2";
							case 3:
								return "spade2";
						}
					},
				})
				.forResult();
			game.log(target, `选择了${get.translation(control)}`);
			event.choice = control;
			target.chat(`我选${get.translation(event.choice)}`);
			const { bool, cards } = await target
				.gainPlayerCard({
					target: player,
					position: "h",
					forced: true,
				})
				.forResult();
			if (bool && cards?.length && get.suit(cards[0], player) + "2" !== event.choice) {
				await target.damage({ nocard: true });
			}
		},
		ai: {
			order: 1,
			result: {
				target(player, target) {
					const eff = get.damageEffect(target, player);
					if (eff >= 0) {
						return 1 + eff;
					}
					let value = 0,
						i;
					const cards = player.getCards("h");
					for (i = 0; i < cards.length; i++) {
						value += get.value(cards[i]);
					}
					value /= player.countCards("h");
					if (target.hp == 1) {
						return Math.min(0, value - 7);
					}
					return Math.min(0, value - 5);
				},
			},
		},
	},
};

export const translate = {
	zhouyu: "周瑜",
	yingzi: "英姿",
	fanjian: "反间",
	yingzi_info: "摸牌阶段，你可以多摸一张牌。",
	fanjian_info: "出牌阶段限一次。你可以令一名角色选择一种花色，然后其获得你的一张手牌。若其以此法选择的花色与其得到的牌花色不同，则你对其造成1点伤害。",
	"#yingzi1": "哈哈哈哈！",
	"#yingzi2": "汝等看好了！",
	"#fanjian1": "痛苦吧，在仇与恨的地狱中！",
	"#fanjian2": "挣扎吧，在血和暗的深渊里！",
	"#zhouyu:die": "既生瑜，何生……",
};

export const characterTitle = {
	zhouyu: "大都督",
};

export const characterIntro = {
	zhouyu: "字公瑾，庐江舒县人，任东吴三军大都督，雄姿英发，人称“美周郎”。赤壁之战前，巧用反间计杀了精通水战的叛将蔡瑁、张允。",
};

export const rank = "c";

export const rarity = "junk";
