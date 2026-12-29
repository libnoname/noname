import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jd_ol_huaxin: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["jdcaozhao", "olxibing"],
		dieAudios: ["ol_huaxin"],
	},
};

export const skill = {
	//九鼎-华歆
	jdcaozhao: {
		audio: "caozhao",
		trigger: { global: "phaseUseBegin" },
		filter(event, player) {
			if (lib.inpile.every(i => player.getStorage("jdcaozhao").includes(i))) {
				return false;
			}
			return event.player.countCards("h") && event.player.getHp() <= player.getHp();
		},
		async cost(event, trigger, player) {
			const target = trigger.player;
			event.result = await player
				.choosePlayerCard(target, "h", get.prompt2(event.skill, target))
				.set("ai", () => {
					const player = get.player();
					const target = get.event().getTrigger().player;
					if (lib.inpile.some(i => !player.getStorage("jdcaozhao").includes(i) && target.getUseValue(i) * get.attitude(player, target) > 0)) {
						return 1 + Math.random();
					}
					return 0;
				})
				.forResult();
		},
		logTarget: "player",
		round: 1,
		async content(event, trigger, player) {
			const target = trigger.player;
			await player.showCards(event.cards, `${get.translation(player)}对${get.translation(target)}发动了【草诏】`);
			const result = await player
				.chooseButton(
					[
						"草诏：请选择一个基本牌或锦囊牌",
						[
							lib.inpile.filter(i => {
								if (!["basic", "trick"].includes(get.type(i))) {
									return false;
								}
								return !player.getStorage("jdcaozhao").includes(i);
							}),
							"vcard",
						],
					],
					true
				)
				.set("ai", button => {
					const player = get.player();
					const target = get.event().getTrigger().player;
					const sgn = get.sgn(get.attitude(player, target));
					const cards = get.event().getParent().cards;
					const card = get.autoViewAs({ name: button.link[2] }, cards);
					if (!target.hasUseTarget(card) || target.getUseValue(card) * sgn <= 0) {
						Math.random();
					}
					return 5 + target.getUseValue(card) * sgn;
				})
				.forResult();
			if (result.bool) {
				const name = result.links[0][2];
				player.markAuto("jdcaozhao", [name]);
				player.popup(name, "thunder");
				game.log(player, "声明了", `#y${get.translation(name)}`);
				const card = get.autoViewAs({ name: name }, event.cards);
				let resultx;
				if (!target.hasUseTarget(card)) {
					resultx = { bool: false };
				} else {
					resultx = await target
						.chooseUseTarget(`###草诏###<div class="text center">使用${get.translation(card)}（${get.translation(event.cards)}），或失去1点体力</div>`, card, false)
						.set("cards", event.cards)
						.forResult();
				}
				if (!resultx.bool) {
					await target.loseHp();
				}
			}
		},
	},
};

export const translate = {
	jd_ol_huaxin: "九鼎华歆",
	jd_ol_huaxin_prefix: "九鼎",
	jdcaozhao: "草诏",
	jdcaozhao_info: "每轮限一次，体力值小于等于你的角色的出牌阶段开始时，你可以展示其一张手牌，选择一个你本局游戏未以此法声明过的基本牌或普通锦囊牌，然后令其选择一项：1.将此牌当作你声明的牌使用；2.失去1点体力。",
};

export const characterTitle = {
	jd_ol_huaxin: "渊清玉洁",
};

export const rank = "bp";

export const rarity = "rare";
