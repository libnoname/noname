import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_yufan: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["stdzongxuan", "stdzhiyan"],
	},
};

export const skill = {
	//虞翻
	stdzongxuan: {
		audio: "zongxuan",
		trigger: {
			player: "loseAfter",
			global: "loseAsyncAfter",
		},
		filter(event, player) {
			if (event.type != "discard" || !game.hasPlayer(current => current.countDiscardableCards(player, "ej"))) {
				return false;
			}
			return event.getl?.(player)?.hs?.someInD("d");
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
					return target.countDiscardableCards(player, "ej");
				})
				.set("ai", target => {
					const player = get.player();
					return get.effect(target, { name: "guohe_copy", position: "ej" }, player, player);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			if (target.countDiscardableCards(player, "ej")) {
				await player.discardPlayerCard(target, "ej", true);
			}
		},
	},
	stdzhiyan: {
		audio: "zhiyan",
		getcards: () =>
			get
				.discarded()
				.filterInD("d")
				.filter(card => get.type(card) == "equip"),
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return get.info("stdzhiyan").getcards().length;
		},
		async cost(event, trigger, player) {
			const cards = get.info(event.skill).getcards();
			const result = await player
				.chooseButton(["直言：获得其中一张牌", cards])
				.set("ai", button => {
					return get.value(button.link);
				})
				.forResult();
			event.result = {
				bool: result?.bool,
				cost_data: result?.links,
			};
		},
		async content(event, trigger, player) {
			await player.gain(event.cost_data, "gain2");
		},
	},
};

export const translate = {
	std_yufan: "标虞翻",
	std_yufan_prefix: "标",
	stdzongxuan: "纵玄",
	stdzongxuan_info: "当你的手牌因弃置进入弃牌堆后，你可以弃置场上的一张牌。",
	stdzhiyan: "直言",
	stdzhiyan_info: "结束阶段，你可以获得本回合进入弃牌堆的一张装备牌。",
};

export const characterTitle = {
	std_yufan: "计定时局",
};

export const rank = "b";

export const rarity = "rare";
