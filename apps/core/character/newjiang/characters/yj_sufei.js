import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yj_sufei: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["shuojian"],
	},
};

export const skill = {
	//苏飞
	shuojian: {
		audio: 2,
		enable: "phaseUse",
		usable: 3,
		filterTarget: lib.filter.notMe,
		filterCard: true,
		position: "he",
		discard: false,
		lose: false,
		delay: false,
		check(card, player) {
			return 6 - get.value(card);
		},
		async content(event, trigger, player) {
			const cards = event.cards;
			const target = event.target;
			await player.give(cards, target);
			const num = 3 - get.skillCount("shuojian") + 1;
			if (num === 0) {
				return;
			}
			const playerName = get.translation(player);
			const numText = get.cnNumber(num);
			for (let num2 = num; num2 > 0; num2--) {
				const forced = num !== num2;
				const prompt = `###${playerName}对你发动了【数谏】###视为使用${numText}张【过河拆桥】${forced ? "" : `且${playerName}此技能本回合失效，或点击“取消”令其摸${numText}张牌`}`;
				const result = target.hasUseTarget({ name: "guohe" })
					? await target
							.chooseUseTarget({
								prompt,
								card: get.autoViewAs({ name: "guohe", isCard: true }),
								forced,
								ai(...args) {
									let evt = _status.event;
									if (evt.name === "chooseTarget") {
										const parent = evt.getParent();
										if (parent == null) {
											return 0;
										}
										evt = parent;
									}
									if (!evt.goon) {
										return 0;
									}
									return get.effect_use(...args);
								},
							})
							.set("goon", target.getUseValue({ name: "guohe" }) > (get.sgnAttitude(target, player) * player.getUseValue({ name: "wuzhong" })) / (2 - num * 0.4))
							.forResult()
					: { bool: false };
				if (result.bool) {
					continue;
				}
				await player.draw(num);
				if (num > 1) {
					await player.chooseToDiscard({
						selectCard: num - 1,
						position: "he",
						forced: true,
					});
				}
				return;
			}
			player.tempBanSkill("shuojian");
		},
		ai: {
			expose: 0.15,
			order: 8,
			result: { target: 1 },
		},
	},
};

export const translate = {
	yj_sufei: "苏飞",
	shuojian: "数荐",
	shuojian_info: "出牌阶段限三次。你可以交给一名其他角色一张牌，其选择一项：1.令你摸X张牌并弃置X-1张牌；2.视为使用X张【过河拆桥】，然后此技能本回合失效（X为此技能本阶段剩余发动次数+1）。",
	"#shuojian1": "我数荐卿而祖不用，其之失也。",
	"#shuojian2": "兴霸乃当世豪杰，何患无爵。",
	"#yj_sufei:die": "兴霸何在？吾命休矣……",
};

export const characterTitle = {
	yj_sufei: "义荐恩还",
};

export const rank = "bp";

export const rarity = "rare";
