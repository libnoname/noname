import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ns_liuzhang: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["nsanruo", "nsxunshan", "nskaicheng"],
	},
};

export const skill = {
	nsanruo: {
		unique: true,
		locked: true,
		init(player) {
			if (!player.node.handcards1.cardMod) {
				player.node.handcards1.cardMod = {};
			}
			if (!player.node.handcards2.cardMod) {
				player.node.handcards2.cardMod = {};
			}
			var cardMod = function (card) {
				if (get.info(card).multitarget) {
					return;
				}
				if (card.name == "sha" || get.type(card) == "trick") {
					return ["暗弱", "杀或普通锦囊牌对你不可见"];
				}
			};
			player.node.handcards1.cardMod.nsanruo = cardMod;
			player.node.handcards2.cardMod.nsanruo = cardMod;
			player.node.handcards1.classList.add("nsanruo");
			player.node.handcards2.classList.add("nsanruo");
			if (!ui.css.nsanruo) {
				ui.css.nsanruo = lib.init.sheet('.handcards.nsanruo>.card[data-card-type="trick"]:not(*[data-card-multitarget="1"])>*,' + '.handcards.nsanruo>.card[data-card-name="sha"]>*{visibility:hidden !important}');
			}
		},
		onremove(player) {
			player.node.handcards1.classList.remove("nsanruo");
			player.node.handcards2.classList.remove("nsanruo");
			delete player.node.handcards1.cardMod.nsanruo;
			delete player.node.handcards2.cardMod.nsanruo;
		},
		ai: {
			neg: true,
		},
	},
	nsxunshan: {
		mod: {
			selectTarget(card, player, range) {
				if (!player.hasSkill("nsanruo")) {
					return;
				}
				if (_status.auto) {
					return;
				}
				if (get.position(card) != "h" || get.owner(card) != player) {
					return;
				}
				if (get.info(card).multitarget) {
					return;
				}
				if (card.name == "sha" || get.type(card) == "trick") {
					range[1] = game.countPlayer();
				}
			},
		},
		ai: {
			combo: "nsanruo",
		},
	},
	nskaicheng: {
		enable: "phaseUse",
		usable: 1,
		zhuSkill: true,
		filter(event, player) {
			if (!player.hasZhuSkill("nskaicheng")) {
				return false;
			}
			if (
				!player.hasCard(function (card) {
					if (get.info(card).multitarget) {
						return false;
					}
					return card.name == "sha" || get.type(card) == "trick";
				})
			) {
				return false;
			}
			return game.hasPlayer(function (current) {
				return current != player && current.group == "qun";
			});
		},
		filterCard(card) {
			if (get.info(card).multitarget) {
				return false;
			}
			return card.name == "sha" || get.type(card) == "trick";
		},
		filterTarget(card, player, target) {
			return player != target && target.group == "qun";
		},
		lose: false,
		async content(event, trigger, player) {
			const { target, cards } = event;
			let result;

			// step 0
			result = await target
				.chooseBool("是否将" + get.translation(cards) + "告知" + get.translation(player))
				.set("ai", () => get.attitude(target, player) > 0)
				.forResult();

			// step 1
			if (!player.hasUseTarget(cards[0])) {
				if (result.bool) {
					result = await player
						.chooseControl("确定")
						.set("prompt", "你展示的手牌为" + get.translation(cards))
						.forResult();
				} else {
					event.hidden = true;
					result = await player
						.chooseControl("确定")
						.set("prompt", get.translation(target) + "拒绝告知你卡牌信息")
						.forResult();
				}
			} else {
				if (result.bool) {
					result = await player.chooseBool("是否使用展示的牌？", "你展示的手牌为" + get.translation(cards) + "。如果你使用此牌，则在结算后摸一张牌；如果你不使用此牌，则结束出牌阶段").forResult();
				} else {
					event.hidden = true;
					result = await player.chooseBool("是否使用展示的牌？", get.translation(target) + "拒绝告知你卡牌信息。如果你使用此牌，则在结算后摸一张牌；如果你不使用此牌，则结束出牌阶段").forResult();
				}
			}

			// step 2
			if (result.bool) {
				await player.chooseUseTarget(true, cards[0], event.hidden ? "选择此牌的目标" : null);
			} else {
				const evt = _status.event.getParent("phaseUse");
				if (evt) {
					evt.skipped = true;
				}
				return;
			}

			// step 3
			await player.draw();
		},
		ai: {
			combo: "nsanruo",
		},
	},
};

export const translate = {
	ns_liuzhang: "刘璋",
	nsanruo: "暗弱",
	nsanruo_info: "锁定技，你手牌中的【杀】和普通锦囊牌(借刀杀人等带有指向目标的锦囊除外)均对你不可见。但你可以正常使用之。",
	nsxunshan: "循善",
	nsxunshan_info: "锁定技，你使用【暗弱】牌可以为其指定任意名合法目标（托管无效）。",
	nskaicheng: "开城",
	nskaicheng_info: "主公技，你的回合内，你可以将一张【暗弱】牌交给一名群势力其他角色观看，其可以选择是否告诉你此牌的名字。然后你选择一项：使用这张牌并摸一张牌；或结束此回合。",
};

export const characterTitle = {
	ns_liuzhang: "#r矮子剑薄荷糖",
};

export const rank = "bp";

export const rarity = "rare";
