import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ps_machao: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["mashu", "tieji", "psweihou"],
	},
};

export const skill = {
	//官盗S马超
	psweihou: {
		trigger: { player: "judgeBegin" },
		filter(event, player) {
			return !event.directresult;
		},
		async content(event, trigger, player) {
			const cards = get.cards(2, true);
			const videoId = lib.status.videoId++;
			game.broadcastAll(
				(player, id, cards) => {
					const title = player === game.me && !_status.auto ? "威侯：选择一张作为本次判定结果" : `${get.translation(player)}发动了【威侯】`;
					const dialog = ui.create.dialog(title, cards);
					dialog.videoId = id;
				},
				player,
				videoId,
				cards
			);
			game.addVideo("showCards", player, ["威侯", get.cardsInfo(cards)]);
			if (!event.isMine() && !event.isOnline()) {
				await game.delayx();
			}
			const result = await player
				.chooseButton({
					createDialog: ["威侯：选择一张作为本次判定结果", cards],
					forced: true,
					ai(button) {
						return _status.event.getTrigger().judge(button.link);
					},
				})
				.set("dialog", videoId)
				.forResult();
			game.broadcastAll("closeDialog", videoId);
			if (result.bool) {
				trigger.directresult = result.links[0];
				await game.cardsDiscard(cards.removeArray(result.links).filter(card => get.position(card) === "c"));
			}
			game.updateRoundNumber();
		},
	},
};

export const translate = {
	ps_machao: "★马超",
	ps_machao_prefix: "★",
	psweihou: "威侯",
	psweihou_info: "当你判定前，你可以亮出牌堆顶的两张牌，选择其中一张作为你的本次判定结果，然后将另一张置入弃牌堆。",
};

export const characterTitle = {
	ps_machao: "一马当先",
};

export const rank = "c";

export const rarity = "junk";
