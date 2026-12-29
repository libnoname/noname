import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	budugen: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["olkouchao"],
		names: "null|null",
	},
};

export const skill = {
	//步度根
	//古希腊掌管扣工资的神（bushi
	olkouchao: {
		audio: 2,
		init(player, skill) {
			if (!player.storage[skill]) {
				player.storage[skill] = ["sha", "huogong", "guohe"];
			}
		},
		hiddenCard(player, name) {
			const storage = player.getStorage("olkouchao");
			for (let i = 0; i < storage.length; i++) {
				if (!player.getStorage("olkouchao_used").includes(i) && name == storage[i]) {
					return true;
				}
			}
			return false;
		},
		enable: "chooseToUse",
		filter(event, player) {
			if (!player.countCards("hes")) {
				return false;
			}
			const storage = player.getStorage("olkouchao");
			for (let i = 0; i < storage.length; i++) {
				if (player.getStorage("olkouchao_used").includes(i)) {
					continue;
				}
				if (event.filterCard(get.autoViewAs({ name: storage[i] }, "unsure"), player, event)) {
					return true;
				}
			}
			return false;
		},
		chooseButton: {
			dialog(event, player) {
				const storage = player.getStorage("olkouchao");
				let list = [];
				for (let i = 0; i < storage.length; i++) {
					const name = storage[i];
					list.push([get.translation(get.type(name)), "", name, undefined, i]);
				}
				return ui.create.dialog("寇钞", [list, "vcard"]);
			},
			filter(button, player) {
				const evt = get.event().getParent();
				return evt.filterCard(get.autoViewAs({ name: button.link[2] }, "unsure"), player, evt) && !player.getStorage("olkouchao_used").includes(button.link[4]);
			},
			check(button) {
				const evt = get.event().getParent();
				const player = get.event().player;
				if (evt.type != "phase") {
					return 1;
				}
				if (button.link[2] == "jiu") {
					if (player.getUseValue({ name: "jiu" }) <= 0) {
						return 0;
					}
					if (player.countCards("h", "sha")) {
						return player.getUseValue({ name: "jiu" });
					}
					return 0;
				}
				return player.getUseValue({ name: button.link[2] }) / 4;
			},
			backup(links, player) {
				return {
					filterCard: true,
					position: "hes",
					viewAs: {
						name: links[0][2],
						storage: { olkouchao: links[0][4] + 1 },
					},
					async precontent(event, trigger, player) {
						if (!player.storage.olkouchao_used) {
							player.when({ global: "roundStart" }).step(async () => delete player.storage.olkouchao_used);
						}
						player.markAuto("olkouchao_used", [lib.skill.olkouchao_backup.viewAs.storage.olkouchao - 1]);
						player.addTempSkill("olkouchao_effect");
					},
				};
			},
			prompt(links, player) {
				const name = links[0][2],
					index = links[0][4] + 1;
				return '###寇钞###<div class="text center">将一张牌当作【' + get.translation(name) + "】使用，然后修改【寇钞】的第" + get.cnNumber(index, true) + "项</div>";
			},
		},
		ai: {
			order(_, player) {
				if (!player || get.event().type != "phase") {
					return 1;
				}
				let names = player.getStorage("olkouchao").slice();
				for (let i = 0; i < names.length; i++) {
					if (player.getStorage("olkouchao_used").includes(i)) {
						names.splice(i--, 1);
					}
				}
				names = names.map(name => {
					return { name: name };
				});
				names.sort((a, b) => {
					return player.getUseValue(b, true, true) - player.getUseValue(a, true, true);
				});
				let max = get.order(names[0], player);
				if (max > 0) {
					max += 0.3;
				}
				return max;
			},
			respondShan: true,
			respondSha: true,
			skillTagFilter(player, tag, arg) {
				if (arg == "respond") {
					return false;
				}
				if (!player.countCards("hes")) {
					return false;
				}
				return player.getStorage("olkouchao").includes(tag == "respondSha" ? "sha" : "shan");
			},
			result: {
				player(player) {
					const dying = get.event().dying;
					return dying ? get.attitude(player, dying) : 1;
				},
			},
		},
		subSkill: {
			backup: {},
			effect: {
				charlotte: true,
				trigger: { player: "useCardAfter" },
				filter(event, player) {
					return (event.card.storage || {}).olkouchao;
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const cards = game
						.getAllGlobalHistory("everything", evt => {
							if (!evt.cards || !evt.cards.someInD("d")) {
								return false;
							}
							if (evt.name == "lose") {
								return evt.position == ui.discardPile;
							}
							if (evt.name != "cardsDiscard") {
								return false;
							}
							const evtx = evt.getParent();
							if (evtx.name != "orderingDiscard") {
								return false;
							}
							const evt2 = evtx.relatedEvent || evtx.getParent();
							return evt2 && evt2.name != "useCard";
						})
						.map(evt => evt.cards.filterInD("d"))
						.flat()
						.reverse();
					const card = cards.find(card => ["basic", "trick"].includes(get.type(card)));
					if (card) {
						const index = (trigger.card.storage || {}).olkouchao;
						player.storage.olkouchao[index - 1] = card.name;
						game.log(player, "修改", "#g【寇钞】", "的", "#y第" + get.cnNumber(index, true) + "项", "为", "#g【" + get.translation(card.name) + "】");
						if (player.storage.olkouchao.every(name => get.type(name) == "basic")) {
							player.storage.olkouchao = ["shunshou", "shunshou", "shunshou"];
							game.log(player, "修改", "#g【寇钞】", "的", "#y所有项", "为", "#g【顺手牵羊】");
						}
					}
				},
			},
		},
	},
};

export const translate = {
	budugen: "步度根",
	olkouchao: "寇钞",
	olkouchao_info: `每轮每项限一次，你可以将一张牌当作【杀】/【火攻】/【过河拆桥】使用。此牌结算完毕后，将此项改为本局游戏最后一张不因使用进入弃牌堆的基本牌或普通锦囊牌的牌名，然后若${get.poptip("olkouchao")}的所有项均为基本牌，则你修改${get.poptip("olkouchao")}的所有项为【顺手牵羊】。`,
};

export const dynamicTranslate = {
	olkouchao(player) {
		const nameList = player.storage.olkouchao || ["sha", "huogong", "guohe"];
		const str = nameList.map(i => "【" + get.translation(i) + "】").join("/");
		return "每轮每项限一次，你可以将一张牌当作" + str + `使用。此牌结算完毕后，将此项改为本局游戏最后一张不因使用进入弃牌堆的基本牌或普通锦囊牌的牌名，然后若${get.poptip("olkouchao")}的所有项均为基本牌，则你修改${get.poptip("olkouchao")}的所有项为【顺手牵羊】。`;
	},
};

export const characterTitle = {
	budugen: "秋城雁阵",
};

export const characterIntro = {
	budugen: "步度根（？-约233年），檀石槐之孙，魁头之弟。中国三国时期鲜卑首领之一。步度根在其兄魁头死后，嗣为鲜卑一部之首领，据有云中、雁门、北地、代郡、太原等地之全部或一部分。建安（196年-220年）中，曾与轲比能等通过护乌桓校尉阎柔向曹操贡献。后遣使向魏文帝曹丕献马，被封为王。因兄扶罗韩被轲比能所杀，与之结怨，互相攻劫，其部众益少，力量益弱。被迫率众万余落退保太原、雁门，并联络扶罗韩子泄归泥附己，共拒轲比能。黄初五年（224年），亲诣魏廷贡献，受赏赐，与魏保持和好关系。魏明帝青龙元年（233年），受轲比能诱使，叛魏，扰掠并州，在魏将秦朗追击下，走漠北，后为轲比能所杀。",
};

export const rank = "c";

export const rarity = "rare";
