import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_muniu: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["mbshezi", "mbyixing"],
	},
};

export const skill = {
	//高达木牛流马
	mbshezi: {
		audio: 2,
		trigger: {
			player: ["phaseZhunbeiBegin"],
		},
		forced: true,
		filter(event, player) {
			return game.hasPlayer(current => current.countCards("hej"));
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget(
					get.prompt2(event.name),
					(card, player, target) => {
						return target.countCards("hej");
					},
					true
				)
				.set("ai", target => {
					const player = get.player();
					return -get.attitude(player, target);
				})
				.forResult();
			if (result?.bool && result?.targets?.length) {
				const target = result.targets[0];
				player.line(target);
				const control = await player
					.chooseControl("手牌区", "装备区", "判定区", true)
					.set("ai", function () {
						const target = get.event().target;
						if (target.countCards("h") > target.countCards("e")) {
							return 0;
						}
						return 1;
					})
					.set("target", target)
					.set("prompt", `请选择${get.translation(target)}的一个区域`)
					.forResult();
				const choice = {
					手牌区: "h",
					装备区: "e",
					判定区: "j",
				}[control.control];
				if (target.countCards(choice, card => get.type(card) == "equip")) {
					await player.gain(target.getGainableCards(player, choice), target, "giveAuto");
				} else {
					//刘巴！刘巴！刘巴！
					target.chat("沒有！没有！没有！");
				}
			}
		},
	},
	mbyixing: {
		group: "mbyixing_update",
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		locked: false,
		manualConfirm: true,
		async content(event, trigger, player) {
			const cards = player.getExpansions(event.name);
			if (cards?.length) {
				await player.loseToDiscardpile(cards);
				await player.draw(cards.length);
			}
			if (!player.countCards("he", card => get.type(card) == "equip")) {
				return;
			}
			const result = await player
				.chooseCard("he", "你可将任意张装备牌置于武将牌上，称为“器”", [1, Infinity], card => get.type(card) == "equip")
				.set("ai", card => {
					return 6 - get.value(card);
				})
				.forResult();
			if (result.bool) {
				const next = player.addToExpansion(result.cards, player, "give");
				next.gaintag.add(event.name);
				await next;
			}
		},
		marktext: "器",
		intro: {
			name: "易型（器）",
			content: "expansion",
			markcount: "expansion",
		},
		onremove(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
				player.removeAdditionalSkill(skill);
			}
		},
		mod: {
			globalFrom(from, to, distance) {
				return distance + from.getExpansions("mbyixing").reduce((sum, card) => sum + (lib.card[get.name(card)]?.distance?.globalFrom || 0), 0);
			},
			globalTo(from, to, distance) {
				return distance + to.getExpansions("mbyixing").reduce((sum, card) => sum + (lib.card[get.name(card)]?.distance?.globalTo || 0), 0);
			},
			attackRange(from, distance) {
				return distance - from.getExpansions("mbyixing").reduce((sum, card) => sum + (lib.card[get.name(card)]?.distance?.attackFrom || 0), 0);
			},
			attackTo(from, to, distance) {
				return distance + to.getExpansions("mbyixing").reduce((sum, card) => sum + (lib.card[get.name(card)]?.distance?.attackTo || 0), 0);
			},
		},
		ai: {
			result: {
				player(player) {
					if (player.hp < 3) {
						return 5;
					}
					return 1;
				},
			},
		},
		subSkill: {
			update: {
				trigger: {
					player: ["loseAfter"],
					global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
				},
				charlotte: true,
				popup: false,
				forced: true,
				filter(event, player) {
					const skill = "mbyixing";
					if (event?.gaintag?.includes(skill)) {
						return event.name == "loseAsync" ? event.type == "addToExpansion" : event.name == "addToExpansion";
					}
					const evt = event?.getl(player);
					return evt?.xs?.length && evt?.xs?.some(card => evt?.gaintag_map[card.cardid]?.includes(skill));
				},
				async content(event, trigger, player) {
					const cards = player.getExpansions("mbyixing");
					player.addAdditionalSkill("mbyixing", get.skillsFromEquips(cards));
				},
			},
		},
	},
};

export const translate = {
	mb_muniu: "手杀木牛流马",
	mb_muniu_prefix: "手杀",
	mbshezi: "摄梓",
	mbshezi_info: "锁定技，准备阶段，你选择一名角色并选择其一个区域，若其此区域里有装备牌，你获得其此区域里的所有牌。",
	mbyixing: "易型",
	mbyixing_info: "出牌阶段限一次，你可将所有“器”置入弃牌堆并摸等量的牌，然后你可将任意张装备牌置于你的武将牌上，称为“器”。你拥有“器”的所有效果。",
	"#mbshezi1": "成为我的一部分吧! ",
	"#mbshezi2": "一切都围着我运行! ",
	"#mbyixing1": "吾即万用之理! ",
	"#mbyixing2": "万势皆顺，万法皆通! ",
	"#mb_muniu:die": "机能有损，不能为丞相，北伐效力了…… ",
};

export const characterTitle = {
	//我说得有基米精神
	mb_muniu: "自行奇甲",
};

export const characterIntro = {
	mb_muniu: "木牛流马，“诸葛矩阵”首款概念机甲，北伐特供限量款。搭载反重力机核与自适应负重协议，攀岩涉水不在话下。司马懿技术组拆机八百次，无一成功，直接沦为三国军工圈年度笑柄。主打蜀械黑箱，黄牛噩梦；孔明造物，物理超度。",
};

export const rank = "b";

export const rarity = "rare";
