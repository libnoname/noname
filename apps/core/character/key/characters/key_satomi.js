import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_satomi: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["satomi_luodao", "satomi_daohai"],
		names: "藏|里见",
	},
};

export const skill = {
	//藏里见
	satomi_luodao: {
		trigger: { player: "useCardToPlayered" },
		logTarget: "target",
		filter(event, player) {
			return event.card.name == "sha" && event.target.countCards("h") > 0;
		},
		async content(event, trigger, player) {
			const target = trigger.target;
			target.showHandcards(get.translation(player) + "对" + get.translation(target) + "发动了【落刀】");

			if (target.hasCard(card => get.name(card, target) == "shan", "h")) {
				await player.discardPlayerCard(target, true, "h", "visible").set("filterButton", button => get.name(button.link) == "shan");
			} else if (player.countCards("he") > 0) {
				await player.chooseToDiscard("he", true);
			}
		},
	},
	satomi_daohai: {
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return (
				player.hasHistory("lose", function (evt) {
					return evt.type == "discard" && evt.cards2.length > 0;
				}) && player.hasUseTarget({ name: "wugu" })
			);
		},
		check(event, player) {
			return player.getUseValue({ name: "wugu" }) + player.getUseValue({ name: "lebu" }) > 0;
		},
		async content(event, trigger, player) {
			const wuguResult = await player.chooseUseTarget("wugu", true).forResult();
			if (!wuguResult.bool) {
				return;
			}
			const gainedCards = [];
			player.getHistory("gain", function (evt) {
				if (evt.getParent().name == "wugu" && evt.getParent(4) == event) {
					gainedCards.addArray(evt.cards);
				}
			});
			const cards = gainedCards.filter(card => {
				return player.getCards("h").includes(card) && game.checkMod(card, player, "unchanged", "cardEnabled2", player);
			});
			if (!cards.length) {
				return;
			}
			const result = await player
				.chooseCardTarget({
					prompt: "是否将得到的牌当做【乐不思蜀】使用？",
					filterCard(card) {
						return _status.event.cards.includes(card);
					},
					cards: cards,
					filterTarget(card, player, target) {
						card = get.autoViewAs({ name: "lebu" }, ui.selected.cards);
						return player.canUse(card, target);
					},
					ai1: () => 1,
					ai2(target) {
						let player = _status.event.player,
							card = get.autoViewAs({ name: "lebu" }, ui.selected.cards);
						return get.effect(target, { name: "lebu" }, player, player);
					},
				})
				.forResult();
			if (result.bool) {
				player.useCard({ name: "lebu" }, result.cards, result.targets[0]);
			}
		},
	},
};

export const translate = {
	key_satomi: "藏里见",
	satomi_luodao: "落刀",
	satomi_luodao_info: "当你使用【杀】指定目标后，你可以展示目标角色的所有手牌。若其中：有【闪】，则你弃置其中的一张【闪】；没有【闪】，则你弃置一张牌。",
	satomi_daohai: "稻海",
	satomi_daohai_info: "结束阶段，若你本回合内弃置过牌，则你可以视为使用一张【五谷丰登】。然后你可以将你于此【五谷丰登】中得到的牌当做【乐不思蜀】使用。",
	satomi_daohai_append: '<span style="font-family: yuanli">五穀豊穣、刈り入れ時だね！</span>',
};

export const rank = "bp";

export const rarity = "legend";
