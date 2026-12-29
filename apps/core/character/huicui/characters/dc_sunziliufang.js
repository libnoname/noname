import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_sunziliufang: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["dcqinshen", "dcweidang"],
		names: "孙|资-刘|放",
	},
};

export const skill = {
	//孙资刘放
	dcqinshen: {
		audio: 2,
		trigger: { player: "phaseDiscardEnd" },
		frequent: true,
		prompt2() {
			return "摸" + get.cnNumber(lib.skill.dcqinshen.getNum()) + "张牌";
		},
		getNum() {
			const list = lib.suit.slice();
			const suit = get.discarded().map(c => get.suit(c, false));
			list.removeArray(suit);
			return list.length;
		},
		filter(event, player) {
			return lib.skill.dcqinshen.getNum() > 0;
		},
		async content(event, trigger, player) {
			await player.draw(lib.skill.dcqinshen.getNum());
		},
	},
	dcweidang: {
		audio: 2,
		trigger: { global: "phaseJieshuBegin" },
		/**
		 * @deprecated
		 */
		getLength: card => get.cardNameLength(card),
		filter(event, player) {
			const num = lib.skill.dcqinshen.getNum();
			return event.player != player && (_status.connectMode ? player.countCards("he") : player.hasCard(card => get.cardNameLength(card) == num, "he"));
		},
		async cost(event, trigger, player) {
			const num = lib.skill.dcqinshen.getNum();
			event.result = await player
				.chooseCard(get.prompt(event.skill), "将一张字数为" + num + "的牌置于牌堆底，然后获得一张字数为" + num + "的牌。若你能使用此牌，你使用之。", "he", (card, player, target) => {
					return get.cardNameLength(card) == _status.event.num;
				})
				.set("num", num)
				.set("ai", card => {
					return 5 - get.value(card);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const { cards } = event;
			const num = lib.skill.dcqinshen.getNum();
			game.broadcastAll(function (player) {
				const cardx = ui.create.card();
				cardx.classList.add("infohidden");
				cardx.classList.add("infoflip");
				player.$throw(cardx, 1000, "nobroadcast");
			}, player);
			await player.lose(cards, ui.cardPile);
			await game.delayx();
			const card = get.cardPile(cardx => get.cardNameLength(cardx) == num);
			if (card) {
				await player.gain(card, "gain2");
				if (player.hasUseTarget(card)) {
					await player.chooseUseTarget(card, true);
				}
			}
		},
	},
};

export const translate = {
	dc_sunziliufang: "新杀孙资刘放",
	dc_sunziliufang_prefix: "新杀",
	dcqinshen: "勤慎",
	dcqinshen_info: "弃牌阶段结束时，你可以摸X张牌（X为本回合未进入过弃牌堆的花色数）。",
	dcweidang: "伪谠",
	dcweidang_info: "其他角色的结束阶段，你可以将一张字数为X的牌置于牌堆底，然后获得牌堆里一张字数为X的牌（X为本回合未进入过弃牌堆的花色数）。若你能使用此牌，你使用之。",
	"#dcqinshen1": "怀藏拙之心，赚不名之利。",
	"#dcqinshen2": "勤可补拙，慎可避祸。",
	"#dcweidang1": "臣等忠耿之言，绝无藏私之意。",
	"#dcweidang2": "假谠言之术，行利己之实。",
	"#dc_sunziliufang:die": "臣一心为国朝，冤枉呀。",
};

export const characterTitle = {
	dc_sunziliufang: "谄陷负讥",
};

export const rank = "b";

export const rarity = "rare";
