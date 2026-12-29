import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	hanxuan: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["mbweizhan", "mbyilv"],
	},
};

export const skill = {
	//韩玄
	mbweizhan: {
		audio: 2,
		trigger: {
			global: "phaseUseBegin",
		},
		filter(event, player) {
			return event.player != player && get.distance(player, event.player) <= 1;
		},
		logTarget: "player",
		check(event, player) {
			return get.attitude(player, event.player) > 0 || event.player.countCards("h") > 6;
		},
		async content(event, trigger, player) {
			await player.draw();
			const target = trigger.player;
			const num = player.countGainableCards(target, "he");
			if (num <= 0) {
				return;
			}
			const result = await player
				.chooseToGive(target, "he", [1, Math.min(3, num)], true)
				.set("ai", card => {
					if (ui.selected.cards.length) {
						return 0;
					}
					return 6 - get.value(card);
				})
				.set("complexCard", true)
				.forResult();
			if (!result?.bool || !result.cards?.length) {
				return;
			}
			const numx = result.cards.length;
			player
				.when({
					global: "phaseEnd",
				})
				.filter(evt => evt == trigger.getParent("phase", true, true))
				.step(async (event, trigger, player) => {
					let damage = 0;
					target.getHistory("sourceDamage", evt => {
						damage += evt.num;
					});
					if (damage >= numx) {
						await player.draw(2);
					} else {
						const num = Math.min(2, target.countGainableCards(player, "he"));
						if (num > 0) {
							await player.gainPlayerCard(target, "he", num, true);
						}
					}
				});
		},
	},
	mbyilv: {
		audio: 4,
		usable: 1,
		trigger: {
			target: "useCardToPlayered",
		},
		logTarget: "player",
		logAudio: () => 1,
		filter(event, player) {
			return player != event.player && event.card.name == "sha" && event.player.isIn();
		},
		check(event, player) {
			return get.effect(player, event.card, event.player, player) <= 0;
		},
		async content(event, trigger, player) {
			const target = trigger.player;
			const result = await player
				.chooseToDuiben(target)
				.set("title", "谋弈")
				.set("namelist", ["克敌先机", "洞若观火", "金蝉脱壳", "弃履狂奔"]) //应对策略不明
				.set("translationList", [`以防止${get.translation(player)}令此杀伤害-1`, `以防止${get.translation(player)}令你随机弃置一张手牌`, `若成功，你令${get.translation(target)}随机弃置一张手牌`, `若成功，你令此杀伤害-1`])
				.set("ai", button => {
					return 1 + Math.random();
				})
				.forResult();
			if (result.bool) {
				if (result.player == "db_def1") {
					const cards = target.getDiscardableCards(player, "he");
					if (cards.length) {
						const discards = cards.randomGets(1);
						await target.modedDiscard(discards);
						if (get.type(discards[0]) == "basic") {
							await player.gain(discards, "gain2");
						}
					}
				} else {
					const skill = "mbyilv_effect";
					target.addTempSkill(skill);
					target.markAuto(skill, trigger.card);
				}
			}
		},
		subSkill: {
			effect: {
				charlotte: true,
				onremove: true,
				trigger: {
					source: "damageBegin1",
				},
				filter(event, player) {
					return event.card && player.getStorage("mbyilv_effect").includes(event.card);
				},
				direct: true,
				firstDo: true,
				async content(event, trigger, player) {
					game.log(trigger.card, "造成的伤害-1");
					trigger.num--;
				},
			},
			true1: {
				audio: "mbyilv2.mp3",
			},
			true2: {
				audio: "mbyilv3.mp3",
			},
			false: {
				audio: "mbyilv4.mp3",
			},
		},
	},
};

export const translate = {
	hanxuan: "韩玄",
	mbweizhan: "诿战",
	mbweizhan_info: "其他角色出牌阶段开始时，若你计算与其距离为1，你可以摸一张牌并交给其至多三张牌，本回合结束时若其本回合造成伤害值：不小于X，你摸两张牌；小于X，你获得其区域里两张牌（X为你交给其的牌数）。",
	mbyilv: "遗履",
	mbyilv_info: "每回合限一次，一名角色使用【杀】指定你为目标后，你可与其谋奕。若你赢且你选择的选项为：“金蝉脱壳”，随机弃置其一张手牌，若为基本牌你获得之；“弃履狂奔”，此【杀】伤害-1。",
};

export const characterIntro = {
	hanxuan: "韩玄（生卒年不详），东汉末年长沙太守。刘备在赤壁之战后，推荐刘琦担任荆州刺史，又南征荆州四郡。武陵太守金旋、长沙太守韩玄、桂阳太守赵范、零陵太守刘度都望风而降。",
};

export const rank = "d";

export const rarity = "junk";
