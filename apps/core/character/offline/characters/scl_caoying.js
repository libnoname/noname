import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	scl_caoying: {
		sex: "female",
		group: "wei",
		hp: 4,
		skills: ["scls_lingren"],
		tempname: ["caoying"],
		dieAudios: ["caoying"],
	},
};

export const skill = {
	scls_lingren: {
		audio: "xinfu_lingren",
		inherit: "xinfu_lingren",
		filter(event, player) {
			if (!player.isPhaseUsing()) {
				return false;
			}
			if (event.getParent().triggeredTargets3.length > 1) {
				return false;
			}
			if (event.card.name === "sha") {
				return true;
			}
			return get.tag(event.card, "damage") && get.type(event.card) === "trick";
		},
		derivation: ["jianxiong", "xingshang"],
		async content(event, trigger, player) {
			const target = event.targets[0];
			const result = await player
				.chooseButton(["凌人：猜测其有哪些类别的手牌", [["basic", "trick", "equip"].map(i => `caoying_${i}`), "vcard"]], [0, 3], true)
				.set("ai", button => {
					const type = button.link[2].slice(8);
					return get.event().choice.includes(type);
				})
				.set(
					"choice",
					(() => {
						const choice = [];
						const known = target.getKnownCards(player);
						const cards = target.countCards("h", card => !known.includes(card));
						for (const card of known) {
							choice.add(get.type2(card, target));
						}
						if (!cards || choice.length > 2) {
							return choice;
						}
						if (!choice.includes("basic") && cards > 2 * Math.random()) {
							choice.push("basic");
						}
						if (!choice.includes("trick") && cards > 3 * Math.random()) {
							choice.push("trick");
						}
						if (!choice.includes("equip") && cards > 6 * Math.random()) {
							choice.push("equip");
						}
						return choice;
					})()
				)
				.forResult();
			if (!result?.bool) {
				return;
			}
			const choices = result.links.map(i => i[2].slice(8));
			await target.showHandcards();
			let num = 0;
			["basic", "trick", "equip"].forEach(type => {
				if (choices.includes(type) === target.hasCard(card => get.type2(card, target) === type, "h")) {
					num++;
				}
			});
			player.popup(`猜对${get.cnNumber(num)}项`);
			game.log(player, `猜对了${get.cnNumber(num)}项`);
			if (num > 0) {
				await player.draw(2);
			}
			if (num > 1) {
				const map = trigger.customArgs;
				const id = target.playerid;
				map[id] ??= {};
				if (typeof map[id].extraDamage !== "number") {
					map[id].extraDamage = 0;
				}
				map[id].extraDamage++;
			}
			if (num > 2) {
				await player.addTempSkills(get.info(event.name).derivation, { player: "phaseBegin" });
			}
		},
	},
};

export const translate = {
	scl_caoying: "SCL曹婴",
	scl_caoying_prefix: "SCL",
	scls_lingren: "凌人",
	scls_lingren_info: `出牌阶段限一次，当你使用【杀】或伤害类普通锦囊牌指定目标后，你可以猜测其中一个目标的手牌中是否包含基本牌、锦囊牌、装备牌，然后其展示所有手牌。若你猜对至少：一种，你摸两张牌；两种，此牌对其造成的伤害+1；三种，你获得${get.poptip("jianxiong")}和${get.poptip("xingshang")}直到你的下个回合开始。`,
	scls_lingren_jianxiong: "奸雄",
	scls_lingren_jianxiong_info: "当你受到伤害后，你可以获得造成伤害的牌。",
	scls_lingren_xingshang: "行殇",
	scls_lingren_xingshang_info: "其他角色死亡时，你可以获得其所有牌。",
};

export const characterTitle = {
	scl_caoying: "魏武遗风",
};

export const rank = "b";

export const rarity = "epic";
