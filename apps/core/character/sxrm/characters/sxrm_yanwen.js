import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sxrm_yanwen: {
		sex: "male",
		group: "qun",
		hp: 5,
		skills: ["sxrmhaibian", "sxrmqiewang"],
		names: "颜|良-文|丑",
	},
};

export const skill = {
	//颜良文丑
	sxrmhaibian: {
		audio: 2,
		trigger: {
			global: "phaseBegin",
		},
		filter(event, player) {
			const historys = player.actionHistory;
			if (historys.length <= 1) {
				return false;
			}
			const { useCard, lose } = historys[historys.length - 2];
			return useCard.some(evt =>
				lose.some(evtx => {
					const evtxx = evtx.relatedEvent || evtx.getParent();
					return evtx.hs.length > 0 && evtxx == evt;
				})
			);
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			const historys = _status.globalHistory;
			if (historys.length <= 1) {
				return;
			}
			const { useCard } = historys[historys.length - 2];
			let black, red;
			for (let i = useCard.length - 1; i >= 0; i--) {
				const evt = useCard[i],
					color = get.color(evt.card);
				if (color === "black" && !black) {
					black = evt.player;
				}
				if (color === "red" && !red) {
					red = evt.player;
				}
				if (black && red) {
					break;
				}
			}
			for (const current of [black, red]) {
				if (current?.isIn()) {
					const card = new lib.element.VCard({ name: "juedou", isCard: true });
					if (current.hasUseTarget(card)) {
						await current.chooseUseTarget(card, "是否使用【决斗】？");
					}
				}
			}
		},
	},
	sxrmqiewang: {
		audio: 2,
		trigger: {
			global: "damageEnd",
		},
		filter(event, player) {
			return event.player?.isIn() && get.distance(player, event.player) <= 1;
		},
		forced: true,
		async content(event, trigger, player) {
			await player.draw();
			player
				.when({
					global: ["phaseAfter", "phaseBeforeStart"],
				})
				.step(async () => {})
				.assign({
					mod: {
						cardname(card, player) {
							if (get.position(card) == "h") {
								return "wuxie";
							}
						},
					},
				});
		},
	},
};

export const translate = {
	sxrm_yanwen: "慢颜良文丑",
	sxrm_yanwen_prefix: "慢",
	sxrmhaibian: "骇变",
	sxrmhaibian_info: "一名角色的回合开始时，若你上回合使用过手牌，则上回合最后一张黑色牌和红色牌的使用者可以依次视为使用一张【决斗】。",
	sxrmqiewang: "怯亡",
	sxrmqiewang_info: "锁定技，你距离1以内的角色受到伤害后，你摸一张牌，令你的手牌本回合均视为【无懈可击】。",
};

export const characterTitle = {
	sxrm_yanwen: "土鸡瓦犬",
};

export const rank = "bm";

export const rarity = "rare";
