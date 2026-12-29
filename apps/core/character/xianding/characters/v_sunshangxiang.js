import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	v_sunshangxiang: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["dcshuren", "dcsaran"],
	},
};

export const skill = {
	//威孙尚香
	dcshuren: {
		audio: 2,
		audioname: ["v_sunshangxiang_shadow"],
		usable: 1,
		enable: "phaseUse",
		filter(event, player) {
			return player.hasEnabledSlot();
		},
		async content(event, trigger, player) {
			const storage = player.getStorage("v_sunshangxiang_changeSkin", false);
			if (!storage) {
				player.changeSkin(event.name, "v_sunshangxiang_shadow");
				player.setStorage("v_sunshangxiang_changeSkin", !storage);
			}
			const { control } = await player
				.chooseToDisable({
					ai(event, player, list) {
						if (list.every(i => player.hasEmptySlot(i))) {
							return 0;
						}
						return list.filter(i => player.getCards("e", card => get.subtype(card) === i))[0];
					},
				})
				.forResult();
			if (!control) {
				return;
			}
			const restore = player.hasHistory("lose", evt => {
				let num = 1;
				const list = ["loseToDiscardpile", "disableEquip", "chooseToDisable"];
				while (num < 3) {
					const evtx = evt.getParent(num);
					if (evtx?.name !== list[num - 1] || evtx?.player !== player) {
						return false;
					}
					num++;
				}
				return evt.getParent(4) === event;
			});
			if (restore) {
				if (player.getStat("skill")[event.name]) {
					delete player.getStat("skill")[event.name];
				}
				await player.recover(1);
			}
			const cards = get.cards(3, true);
			await player.showCards(cards, `${get.translation(player)}发动了【淑任】`, true).set("clearArena", false);
			const { links } = await player
				.chooseCardButton(cards, true, "淑任：请选择要获得的牌")
				.set("ai", button => {
					return get.value(button.link, get.player());
				})
				.forResult();
			if (links?.length) {
				cards.removeArray(links);
				await player.gain(links, "gain2");
			}
			const result = await player
				.chooseTarget(`淑任：可令一名其他角色获得其中一张牌`, lib.filter.notMe)
				.set("ai", target => get.attitude(get.player(), target) * (114514 - target.countCards("h")))
				.forResult();
			if (result.bool && result.targets?.length) {
				const {
					targets: [target],
				} = result;
				player.line(target);
				const result2 = await target
					.chooseCardButton(`淑任：选择获得其中一张`, cards, true)
					.set("ai", button => get.buttonValue(button))
					.forResult();
				if (result2?.links?.length) {
					const { links } = result2;
					await target.gain(links, "gain2");
				}
			}
			/**
				  .chooseButtonTarget({
					createDialog: [`淑任：可令一名其他角色获得其中一张牌`, cards],
					filterButton: true,
					filterTarget: lib.filter.notMe,
					ai1(button) {
						if (game.hasPlayer(target => get.attitude(get.player(), target) > 0)) {
							return get.buttonValue(button);
						}
						return 0;
					},
					ai2(target) {
						const player = get.player(),
							card = ui.selected.buttons[0].link;
						return get.value(card, target) * get.attitude(player, target);
					},
				})
			 */
			game.broadcastAll(ui.clear);
		},
		ai: {
			order: 1,
			result: {
				player: 1,
			},
		},
	},
	dcsaran: {
		locked: false,
		audio: 2,
		audioname: ["v_sunshangxiang_shadow"],
		mod: {
			cardUsable(card, player, num) {
				if (card.name === "sha") {
					const es = player.countCards("e");
					return num + es;
				}
			},
		},
		trigger: {
			source: "damageSource",
			player: "damageEnd",
		},
		getIndex(event) {
			return event.num;
		},
		forced: true,
		async content(event, trigger, player) {
			const storage = player.getStorage("v_sunshangxiang_changeSkin", false);
			if (storage) {
				player.changeSkin(event.name, "v_sunshangxiang");
				player.setStorage("v_sunshangxiang_changeSkin", !storage);
			}
			if (player.hasDisabledSlot()) {
				const { bool } = await player
					.chooseBool("飒然：是否恢复一个废弃装备栏？")
					.set("ai", () => true)
					.forResult();
				if (bool) {
					await player.chooseToEnable({
						ai(event, player, list) {
							if (list.includes("equip1")) {
								return "equip1";
							} else if (list.includes("equip4")) {
								return "equip4";
							}
							return list[0];
						},
					});
				}
			}
			const findEquipCard = slot => {
				const find = card => get.type(card, null, false) === "equip" && (!slot || get.subtype(card) === slot);
				return get.cardPile2(find, "random") || get.discardPile(find, "random");
			};
			const emptySlots = Array.from({ length: 5 }, (_, i) => i + 1)
				.filter(i => player.hasEmptySlot(i))
				.map(i => `equip${i}`);

			let card = null;
			if (emptySlots.length > 0) {
				for (const slot of emptySlots) {
					card = findEquipCard(slot);
					if (card) {
						break;
					}
				}
			}
			if (!card) {
				card = findEquipCard();
			}
			if (!card) {
				return;
			}
			if (player.hasUseTarget(card)) {
				await player.chooseUseTarget(card, true);
			}
		},
	},
};

export const translate = {
	v_sunshangxiang: "威孙尚香",
	v_sunshangxiang_prefix: "威",
	dcshuren: "淑任",
	dcshuren_info: "出牌阶段限一次，你可废除一个装备栏，若此装备栏有牌则此技能视为未发动过并恢复1点体力，然后亮出牌堆顶三张牌，你选择其中一张牌获得并可选择一名其他角色令其获得其中一张牌。",
	dcsaran: "飒然",
	dcsaran_info: "①你于出牌阶段内使用【杀】的次数上限+X（X为你的装备区牌数）。②当你受到或造成1点伤害后，你从牌堆或弃牌堆中随机使用一张装备牌，若你有废除的装备栏，则你可先恢复一个装备栏。",
	"#dcshuren1": "嫁舟过江浦，荷花犹记女儿红。",
	"#dcshuren2": "玉锁枷春风，却惊小荷角上蜓。",
	"#dcsaran1": "愈创愈狂愈烈，越伤越战越凶！",
	"#dcsaran2": "阵前女儿怒，一步一杀一雷霆！",
	"#v_sunshangxiang:die": "荷残风住时，无物可赠君。",
	"#dcshuren_v_sunshangxiang_shadow1": "南雁忽啼王孙去，唯闻故园捣衣声。",
	"#dcshuren_v_sunshangxiang_shadow2": "褪得绫罗去，清风渡我怀。",
	"#dcsaran_v_sunshangxiang_shadow1": "赤焰烧云我裁舟，敢教江水逆弓流！",
	"#dcsaran_v_sunshangxiang_shadow2": "娥眉贯弓，大江作炉熔，千帆成冢，滴铁如红！",
	"#v_sunshangxiang_shadow:die": "终未成藏剑鞘，倒做了隔岸火。",
};

export const characterTitle = {
	v_sunshangxiang: "巽荷绽情",
};

export const rank = "s";

export const rarity = "legend";
