import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ty_fengxí: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["tyqingkou"],
		img: "image/character/tw_fengxí.jpg",
	},
};

export const skill = {
	//冯习
	tyqingkou: {
		audio: "twqingkou",
		trigger: {
			player: "phaseJieshuBegin",
		},
		frequent: true,
		async content(event, trigger, player) {
			const result = (await player.draw("bottom").forResult()).cards;
			await player.showCards(`${get.translation(player)}发动了【轻寇】`, result);
			if (result?.length !== 1) {
				return;
			}
			const list = [];
			const card = result[0];
			for (const name of lib.inpile) {
				if (get.type(name) === "trick" && get.cardNameLength(name) === player.hp) {
					list.push(["锦囊", "", name]);
				}
			}
			list.push(["基本", "", "sha"]);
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
			if (result2.bool && player.getCards("h").includes(card)) {
				const cardx = { name: result2.links[0][2], nature: result2.links[0][3] };
				game.broadcastAll(card => {
					lib.skill.tyqingkou_backup.viewAs = card;
					lib.skill.tyqingkou_backup.prompt = `是否将此牌当作${get.translation(card)}使用？`;
				}, cardx);
				const next = player.chooseToUse();
				next.set("cards", result);
				next.set("openskilldialog", `是否将此牌当作${get.translation(cardx)}使用？`);
				next.set("norestore", true);
				next.set("_backupevent", "tyqingkou_backup");
				next.set("custom", {
					add: {},
					replace: { window() {} },
				});
				next.backup("tyqingkou_backup");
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
			},
		},
	},
};

export const translate = {
	ty_fengxí: "桃冯习",
	ty_fengxí_prefix: "桃",
	tyqingkou: "轻寇",
	tyqingkou_info: "结束阶段，你可以从牌堆底摸一张牌并展示之，然后你可以将此牌当牌名字数与你的体力值相同的普通锦囊牌或【杀】使用。",
};

export const characterTitle = {
	ty_fengxí: "赤胆的忠魂",
};

export const rank = "bm";

export const rarity = "rare";
