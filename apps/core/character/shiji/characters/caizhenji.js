import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	caizhenji: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["sheyi", "tianyin"],
		names: "蔡|null",
	},
};

export const skill = {
	sheyi: {
		audio: 2,
		trigger: { global: "damageBegin4" },
		filter(event, player) {
			return player !== event.player && event.player.hp < player.hp && player.countCards("he") >= Math.max(1, player.hp);
		},
		round: 1,
		async cost(event, trigger, player) {
			const num = Math.max(1, player.hp);
			const { player: target } = trigger;
			event.result = await player
				.chooseCard("he", get.prompt(event.skill, target), `交给其至少${get.cnNumber(num)}张牌，防止即将受到的伤害（${trigger.num}点）`, [num, player.countCards("he")], "allowChooseAll")
				.set(
					"goon",
					(() => {
						if (get.attitude(player, target) < 0) {
							return false;
						}
						if (trigger.num < target.hp && get.damageEffect(target, trigger.source, player, trigger.nature) >= 0) {
							return false;
						}
						if (trigger.num < 2 && target.hp > trigger.num) {
							return 6 / Math.sqrt(num);
						}
						if (target === get.zhu(player)) {
							return 9;
						}
						return 8 / Math.sqrt(num);
					})()
				)
				.set("ai", card => {
					const { player, goon } = get.event();
					if (ui.selected.cards.length >= Math.max(1, player.hp)) {
						return 0;
					}
					if (typeof goon === "number") {
						return goon - get.value(card);
					}
					return 0;
				})
				.forResult();
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const { player: target } = trigger;
			await player.give(event.cards, target);
			trigger.cancel();
		},
	},
	tianyin: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		forced: true,
		filter(event, player) {
			let list = [];
			player.getHistory("useCard", evt => {
				list.add(get.type2(evt.card, false));
			});
			for (const card of ui.cardPile.childNodes) {
				if (!list.includes(get.type2(card, false))) {
					return true;
				}
			}
			return false;
		},
		async content(event, trigger, player) {
			const list = [];
			const cards = [];
			player.getHistory("useCard", evt => {
				list.add(get.type2(evt.card, false));
			});
			for (const card of ui.cardPile.childNodes) {
				let type = get.type2(card, false);
				if (!list.includes(type)) {
					list.push(type);
					cards.push(card);
				}
			}
			player.gain(cards, "gain2");
		},
	},
};

export const translate = {
	caizhenji: "蔡贞姬",
	sheyi: "舍裔",
	sheyi_info: "每轮限一次。当有体力值小于你的其他角色受到伤害时，你可以交给其至少X张牌并防止此伤害（X为你的体力值）。",
	tianyin: "天音",
	tianyin_info: "锁定技，结束阶段开始时，你从牌堆中获得每种本回合未使用过的类型的牌各一张。",
	"#sheyi1": "二子不可兼顾，妾身唯保其一。",
	"#sheyi2": "吾子虽弃亦可，前遗万勿有失。",
	"#tianyin1": "抚琴体清心远，方成自然之趣。",
	"#tianyin2": "心怀雅正，天音自得。",
	"#caizhenji:die": "世誉吾为贤妻，吾愧终不为良母……",
};

export const characterTitle = {
	caizhenji: "舍心顾复",
};

export const characterIntro = {
	caizhenji: "蔡贞姬，生卒年不详，汉末大儒蔡邕之女。其父蔡邕精于天文数理，妙解音律，是曹操的挚友和老师。生在书香门第的家庭的蔡贞姬，自小耳濡目染，精通书法与音律。后来，其父为避宦竖迫害，便随父亲来泰山依付羊衜一族，在羊衜的元配孔氏死后，便在父亲的做主下与之成亲。夫妻二人婚后生有两子一女：羊承、羊徽瑜、羊祜。在与羊衜成亲之前，羊衜和孔氏生有一子羊发。后来羊发、羊承同时生病，蔡贞姬知道不能两全，就专心照顾羊发，最后羊发痊愈，羊承病死。",
};

export const rank = "b";

export const rarity = "rare";
