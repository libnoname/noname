import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	liqueguosi: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["xiongsuan"],
		names: "李|傕-郭|汜",
	},
};

export const skill = {
	//李傕郭汜
	xiongsuan: {
		audio: 2,
		enable: "phaseUse",
		filterTarget: true,
		filterCard: lib.filter.cardDiscardable,
		position: "h",
		usable: 1,
		async content(event, trigger, player) {
			const target = event.target;
			await target.damage();
			await player.draw(3);
			if (target != player) {
				await player.loseHp();
			}
		},
		ai: {
			order: 9,
			result: {
				player(player, target) {
					let res = 2 * get.effect(player, { name: "draw" }, player, player);
					if (
						player.hp <= 1 &&
						!player.hasCard(i => {
							let name = get.name(i, player);
							if (name != "tao" && name != "jiu") {
								return false;
							}
							return lib.filter.cardSavable(i, player, player);
						}, "hs")
					) {
						res = -res / 2;
					}
					if (player !== target) {
						res += get.effect(player, { name: "losehp" }, player, player);
					}
					return res;
				},
				target(player, target) {
					return get.damageEffect(target, player, target);
				},
			},
		},
	},
};

export const translate = {
	liqueguosi: "李傕郭汜",
	xiongsuan: "凶算",
	xiongsuan_info: "出牌阶段限一次，你可以弃置一张手牌并对一名角色造成1点伤害，然后你摸三张牌。若该角色不为你，你失去1点体力。",
	"#xiongsuan1": "朝中无一是男儿，谁敢拦我二人！",
	"#xiongsuan2": "挟持天子，执掌重兵，天下可图！",
	"#liqueguosi:die": "文和之言，诚不欺我……",
};

export const characterTitle = {
	liqueguosi: "犯祚倾祸",
};

export const characterIntro = {
	liqueguosi: "请分别查看「李傕」和「郭汜」的武将介绍。",
};

export const rank = "bp";

export const rarity = "rare";
