import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhugemengxue: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["dcjichun", "dchanying"],
		names: "诸葛|null",
		clans: ["琅琊诸葛氏"],
	},
};

export const skill = {
	//诸葛梦雪
	dcjichun: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return player.countCards("he", card => lib.skill.dcjichun.filterCard(card, player));
		},
		filterCard(card, player) {
			if (!get.cardNameLength(card) || ui.selected.cards.length) {
				return false;
			}
			if (
				game.hasPlayer(target => {
					return target.countCards("h") < player.countCards("h");
				}) &&
				!player.getStorage("dcjichun_used").includes("draw")
			) {
				return true;
			}
			if (
				lib.filter.cardDiscardable(card, player) &&
				game.hasPlayer(target => {
					return target.countCards("h") > player.countCards("h") && target.countDiscardableCards(player, "hej");
				}) &&
				!player.getStorage("dcjichun_used").includes("discard")
			) {
				return true;
			}
			return false;
		},
		selectCard: [1, 2],
		filterTarget(cardx, player, target) {
			if (!ui.selected.cards.length) {
				return false;
			}
			const card = ui.selected.cards[0];
			if (target.countCards("h") < player.countCards("h")) {
				return !player.getStorage("dcjichun_used").includes("draw");
			}
			if (lib.filter.cardDiscardable(card, player) && target.countCards("h") > player.countCards("h") && target.countDiscardableCards(player, "hej")) {
				return !player.getStorage("dcjichun_used").includes("discard");
			}
			return false;
		},
		usable: 2,
		position: "he",
		check(card) {
			return get.cardNameLength(card);
		},
		complexCard: true,
		complexSelect: true,
		lose: false,
		discard: false,
		delay: false,
		targetprompt() {
			const target = ui.selected.targets[0];
			const player = get.event().player;
			return target.countCards("h") < player.countCards("h") ? "给牌摸牌" : "双双弃牌";
		},
		async content(event, trigger, player) {
			const card = event.cards[0];
			const target = event.target;
			const num = get.cardNameLength(card);
			await player.showCards([card], `${get.translation(player)}发动了【寄春】`);
			player.addTempSkill("dcjichun_used", "phaseUseAfter");
			if (target.countCards("h") < player.countCards("h")) {
				player.markAuto("dcjichun_used", "draw");
				await player.give(card, target);
				await player.draw(num);
			} else {
				player.markAuto("dcjichun_used", "discard");
				await player.discard(card);
				await player.discardPlayerCard(target, "hej", [1, num]);
			}
		},
		ai: {
			order: 7,
			result: {
				target(player, target) {
					return target.countCards("h") < player.countCards("h") ? get.effect(target, { name: "draw" }, player, target) : get.effect(target, { name: "guohe" }, player, target);
				},
			},
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
		},
	},
	dchanying: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		frequent: true,
		async content(event, trigger, player) {
			const card = get.cardPile(card => get.type(card) === "equip" && !get.cardtag(card, "gifts"));
			if (!card) {
				player.chat("无牌可得？！");
				game.log("但是牌堆已经没有装备牌了！");
				return;
			}
			await player.showCards([card], `${get.translation(player)}发动了【寒英】`);
			if (game.hasPlayer(target => target.countCards("h") === player.countCards("h") && target.hasUseTarget(card))) {
				const { bool, targets } = await player
					.chooseTarget(
						`请选择使用${get.translation(card)}的目标角色`,
						(card, player, target) => {
							return target.countCards("h") === player.countCards("h") && target.hasUseTarget(get.event().card);
						},
						true
					)
					.set("ai", target => get.effect(target, get.event().card, target, get.event().player))
					.set("card", card)
					.forResult();
				if (bool) {
					const target = targets[0];
					player.line(target);
					target.chooseUseTarget(card, true, "nopopup");
				}
			} else {
				player.chat("无人可装？！");
				game.log("但是场上没有角色可以使用", card, "！");
			}
		},
	},
};

export const translate = {
	zhugemengxue: "诸葛梦雪",
	dcjichun: "寄春",
	dcjichun_info: "出牌阶段各限一次，你可以展示一张牌并选择一项：①将此牌交给一名手牌数小于你的角色，然后摸X张牌。②弃置此牌并弃置一名手牌数大于你的角色区域里至多X张牌。（X为此牌牌名字数）",
	dchanying: "寒英",
	dchanying_info: "准备阶段，你可以亮出牌堆里的一张非赠物装备牌，然后令一名手牌数等于你的角色使用此牌。",
	"#dcjichun1": "寒冬已至，花开不远矣。",
	"#dcjichun2": "梅凌霜雪，其香不逊晚来者。",
	"#dchanying1": "寒梅不争春，空任群芳妒。",
	"#dchanying2": "三九寒天，尤有寒英凌霜。",
	"#zhugemengxue:die": "雪落青丝上，与君共白头……",
};

export const characterTitle = {
	zhugemengxue: "仙苑停云",
};

export const characterIntro = {
	zhugemengxue: "诸葛氏（“梦雪”为网络小说虚构），诸葛亮的大姐。",
};

export const rank = "a";

export const rarity = "epic";
