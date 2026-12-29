import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zerong: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["dccansi", "dcfozong"],
	},
};

export const skill = {
	//笮融
	dccansi: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		async content(event, trigger, player) {
			await player.recover();
			if (!game.hasPlayer(current => current !== player)) {
				return;
			}
			const result = await player
				.chooseTarget({
					prompt: "残肆：选择一名其他角色",
					forced: true,
					filterTarget: lib.filter.notMe,
					ai: target => {
						const cardNames = ["recover", "sha", "juedou", "huogong"];
						return cardNames.reduce((effect, name) => effect + get.effect(target, { name }, player, player), 0);
					},
				})
				.forResult();
			if (!result.bool) {
				return;
			}

			const target = result.targets[0];
			player.line(target, "fire");
			await target.recover();
			player.addTempSkill("dccansi_draw");
			player.storage.dccansi_draw = target;
			for (const name of ["sha", "juedou", "huogong"]) {
				const card = { name, isCard: true };
				if (target.isIn() && player.canUse(card, target, false)) {
					await player.useCard({
						card,
						targets: [target],
						addCount: false,
					});
				}
			}
			player.removeSkill("dccansi_draw");
		},
		subSkill: {
			draw: {
				audio: "dccansi",
				trigger: { global: "damageEnd" },
				forced: true,
				charlotte: true,
				onremove: true,
				filter(event, player) {
					return event.getParent(3).name === "dccansi" && player.storage.dccansi_draw === event.player;
				},
				async content(event, trigger, player) {
					for (let count = 0; count < trigger.num; count++) {
						await player.draw(2);
					}
				},
			},
		},
		ai: {
			threaten: 5,
			expose: 0.3,
		},
	},
	dcfozong: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return player.countCards("h") > 7;
		},
		direct: true,
		locked: true,
		intro: {
			markcount: "expansion",
			content: "expansion",
		},
		async content(event, trigger, player) {
			const num = player.countCards("h") - 7;
			const result = await player
				.chooseCard({
					prompt: `佛宗：将${get.cnNumber(num)}张手牌置于武将上`,
					forced: true,
					selectCard: num,
				})
				.forResult();
			if (result.bool) {
				player.logSkill("dcfozong");
				await player.addToExpansion({
					cards: result.cards,
					source: player,
					animate: "give",
					gaintag: ["dcfozong"],
				});
			}
			if (player.getExpansions("dcfozong").length < 7) {
				return;
			}

			const targets = game.filterPlayer(target => target !== player).sortBySeat(player);
			await game.delayx();
			for (const target of targets) {
				player.line(target);
				const cards = player.getExpansions("dcfozong");
				let choiceResult = { bool: false };
				if (cards.length) {
					const refuse = get.attitude(target, player) < 1 && get.effect(player, { name: "losehp" }, player, target) > 0;
					choiceResult = await target
						.chooseButton({
							createDialog: [`###佛宗###<div class="text center">获得一张牌并令${get.translation(player)}回复1点体力，或点击“取消”令其失去1点体力</div>`, cards],
							ai: button => get.value(button.link) - (refuse ? 7.5 : 0),
						})
						.forResult();
				}
				if (!choiceResult.bool) {
					await player.loseHp();
					if (player.isDead() || !player.isIn()) {
						break;
					}
					continue;
				}
				const card = choiceResult.links[0];
				await target.gain({
					cards: [card],
					source: player,
					animate: "give",
				});
				await player.recover({ source: target });
			}
		},
		ai: { halfneg: true },
	},
};

export const translate = {
	zerong: "笮融",
	dccansi: "残肆",
	dccansi_info: "锁定技，准备阶段，你回复1点体力，然后选择一名其他角色，其回复1点体力，你视为对其依次使用以下能使用的牌：【杀】（无距离限制）、【决斗】、【火攻】。当其以此法受到1点伤害后，你摸两张牌。",
	dcfozong: "佛宗",
	dcfozong_info: "锁定技，出牌阶段开始时，若你的手牌数大于7，你将X张手牌置于武将牌上（X为你的手牌数-7）。然后若你的武将牌上有至少七张牌，其他角色依次选择一项：1.获得其中的一张牌并令你回复1点体力；2.令你失去1点体力。",
	"#dccansi1": "君不入地狱，谁入地狱？",
	"#dccansi2": "众生皆苦，唯渡众生于极乐。",
	"#dcfozong1": "此身无长物，愿奉骨肉为浮屠。",
	"#dcfozong2": "驱大白牛车，颂无上功德。",
	"#zerong:die": "此劫，不可避……",
};

export const characterTitle = {
	zerong: "刺血济饥",
};

export const characterIntro = {
	zerong: "笮融（？—195年），丹杨（治今安徽宣城）人，东汉末年豪强，生性残暴却笃信佛教，为佛教在中国的发展做出了很大贡献。东汉末年投奔徐州刺史陶谦，督管下邳、彭城、广陵三郡运粮。将其中大量物资占为己有累积财力，遂在徐州一带大规模崇佛，修建豪华佛寺，铸造金铜大佛，衣以锦彩，并举行浴佛节，招揽信徒万余人。其崇佛活动奠定了中国大型佛事活动的基础。后又投奔赵昱、薛礼、朱皓并将他们杀害，扬州牧刘繇因此兴兵讨伐笮融。笮融兵败后逃入深山，由于当地山民同样对他恨之入骨，便联手搜捕、杀死笮融，并将他的首级献给刘繇。",
};

export const rank = "a";

export const rarity = "legend";
