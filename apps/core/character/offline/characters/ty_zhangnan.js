import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ty_zhangnan: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["tyfenwu"],
		img: "image/character/tw_zhangnan.jpg",
	},
};

export const skill = {
	//张南
	tyfenwu: {
		audio: "twfenwu",
		trigger: { player: "phaseZhunbeiBegin" },
		frequent: true,
		async content(event, trigger, player) {
			const result = (await player.draw().forResult()).cards;
			if (get.itemtype(result) !== "cards") {
				return;
			}
			await player.showCards(`${get.translation(player)}发动了【奋武】`, result);
			if (result?.length !== 1) {
				return;
			}
			const list = [];
			const card = result[0];
			for (const name of lib.inpile) {
				if (get.type(name) === "basic" && get.cardNameLength(name) === get.cardNameLength(card)) {
					list.push(["基本", "", name]);
					if (name === "sha") {
						for (const nature of lib.inpile_nature) {
							list.push(["基本", "", name, nature]);
						}
					}
				}
			}
			list.push(["锦囊", "", "juedou"]);
			const result2 = await player
				.chooseButton([`是否将${get.translation(result)}当作其中一张使用？`, [list, "vcard"]])
				.set("filterButton", button => {
					const card = get.autoViewAs({ name: button.link[2], nature: button.link[3] }, get.event().resultCard);
					return get.player().hasUseTarget(card);
				})
				.set("resultCard", [card])
				.set("ai", button => {
					const card = get.autoViewAs({ name: button.link[2], nature: button.link[3] }, get.event().resultCard);
					return get.player().getUseValue(card);
				})
				.forResult();
			if (result2.bool && result2?.links?.length && player.getCards("h").includes(card)) {
				const cardx = { name: result2.links[0][2], nature: result2.links[0][3] };
				game.broadcastAll(card => {
					lib.skill.tyfenwu_backup.viewAs = card;
					lib.skill.tyfenwu_backup.prompt = `是否将此牌当作${get.translation(card)}使用？`;
				}, cardx);
				const next = player.chooseToUse();
				next.set("cards", result);
				next.set("openskilldialog", `是否将此牌当作${get.translation(cardx)}使用？`);
				next.set("norestore", true);
				next.set("_backupevent", "tyfenwu_backup");
				next.set("custom", {
					add: {},
					replace: { window() {} },
				});
				next.backup("tyfenwu_backup");
				await next;
			}
		},
		subSkill: {
			backup: {
				filterCard(card) {
					return get.itemtype(card) === "card" && get.event().cards.includes(card);
				},
				position: "h",
				selectCard: 1,
				check: card => 7 - get.value(card),
				popname: true,
				log: false,
			},
		},
	},
};

export const translate = {
	ty_zhangnan: "桃张南",
	ty_zhangnan_prefix: "桃",
	tyfenwu: "奋武",
	tyfenwu_info: "准备阶段，你可以摸一张牌并展示之，然后你可以将此牌当牌名字数与之相同的基本牌或【决斗】使用。",
};

export const characterTitle = {
	ty_zhangnan: "澄辉的义烈",
};

export const rank = "bp";

export const rarity = "rare";
