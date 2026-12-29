import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_kebineng: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["olpingduan"],
		names: "科比|罐头",
	},
};

export const skill = {
	//OL轲比能
	olpingduan: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget: true,
		async content(event, trigger, player) {
			const target = event.targets[0],
				str = player != target ? `###${get.translation(player)}对你发动了【平端】###` : `###平端###`;
			const { bool: use } = await target
				.chooseToUse(function (card, player, event) {
					return get.type(card) == "basic" && lib.filter.cardEnabled.apply(this, arguments);
				}, str + `你可以使用一张基本牌，然后摸一张牌`)
				.set("addCount", false)
				.forResult();
			if (!use) {
				return;
			}
			await target.draw();
			if (!target.countCards("he", card => get.type2(card) == "trick" && player.canRecast(card, player))) {
				return;
			}
			const { cards } = await target
				.chooseCard(
					"he",
					(card, player) => {
						return get.type2(card) == "trick" && player.canRecast(card, player);
					},
					str + `你可以重铸一张锦囊牌，然后摸一张牌`
				)
				.set("ai", card => 11 - get.value(card))
				.forResult();
			if (!cards || !cards.length) {
				return;
			}
			await target.recast(cards);
			await target.draw();
			if (!target.countGainableCards(player, "e")) {
				return;
			}
			const result = await target
				.chooseToGive(str + `你可以交给${get.translation(player)}你装备区的一张牌，然后摸一张牌`, player, "e")
				.set("ai", card => {
					if (get.attitude(get.player(), get.event().target) > 0) {
						return get.value(card);
					}
					return 0;
				})
				.set("target", player)
				.forResult();
			if (!result.bool) {
				return;
			}
			await target.draw();
		},
		ai: {
			order: 6,
			result: {
				target(player, target) {
					return target.countCards("he") + 0.5;
				},
			},
		},
	},
};

export const translate = {
	ol_kebineng: "OL轲比能",
	ol_kebineng_prefix: "OL",
	olpingduan: "平端",
	olpingduan_info: "出牌阶段限一次，你可以令一名角色依次执行：1.使用一张基本牌；2.重铸一张锦囊牌；3.交给你其装备区内一张牌。其每以此法执行一项便摸一张牌。",
	"#olpingduan1": "草原儿郎，张弓善射，勇不可当。",
	"#olpingduan2": "策马逐雄鹰，孤当与尔等共分天下。",
	"#ol_kebineng:die": "未驱青马饮于黄河，死难瞑目。",
};

export const characterTitle = {
	ol_kebineng: "瀚海鲸波",
};

export const rank = "b";

export const rarity = "rare";
