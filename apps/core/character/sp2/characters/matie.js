import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	matie: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twodcspzhuiji", "dcquxian"],
	},
};

export const skill = {
	dcquxian: {
		audio: 2,
		trigger: { player: ["phaseBegin", "phaseEnd"] },
		async content(event, trigger, player) {
			const card = get.cardPile2("sha");
			if (card) {
				await player.gain(card, "gain2");
			}
			const next = player.chooseTarget(true, "驱险：选择一名其他角色，攻击范围内包含其的角色可以对其使用【杀】", lib.filter.notMe).set("ai", target => {
				const player = get.player();
				return -get.attitude(player, target);
			});
			next.set(
				"targetprompt2",
				next.targetprompt2.concat([
					target => {
						if (!target.isIn() || !target.classList.contains("selectable")) {
							return;
						}
						return `驱险${game.countPlayer(current => target.inRangeOf(current))}`;
					},
				])
			);
			const result = await next.forResult();
			if (result?.targets?.length) {
				const target = result.targets[0];
				player.line(target);
				const targets = game.filterPlayer(current => current.inRange(target)).sortBySeat();
				if (!targets.length) {
					return;
				}
				let num = 0;
				const sha = [],
					nosha = [];
				while (targets.length) {
					const current = targets.shift();
					const { bool } = await current
						.chooseToUse(
							function (card, player, event) {
								if (get.name(card) != "sha") {
									return false;
								}
								return lib.filter.filterCard.apply(this, arguments);
							},
							"驱险：是否对" + get.translation(target) + "使用一张杀？"
						)
						.set("targetRequired", true)
						.set("complexSelect", true)
						.set("complexTarget", true)
						.set("filterTarget", function (card, player, target) {
							if (target != _status.event.sourcex && !ui.selected.targets.includes(_status.event.sourcex)) {
								return false;
							}
							return lib.filter.targetEnabled.apply(this, arguments);
						})
						.set("sourcex", target)
						.set("addCount", false)
						.forResult();
					if (bool) {
						sha.push(current);
						num++;
					} else {
						nosha.push(current);
					}
				}
				if (num > 0) {
					await player.draw({ num });
				}
				if (!target.hasHistory("damage", evt => evt.getParent().type == "card" && evt.getParent(4) == event) && sha.length && nosha.length) {
					player.line(nosha, "green");
					await game.doAsyncInOrder(nosha, async (targetx, i) => targetx.loseHp(sha.length));
				}
			}
		},
	},
};

export const translate = {
	matie: "马铁",
	dcquxian: "驱险",
	dcquxian_info: "回合开始与结束时，你可以从牌堆获得一张【杀】并选择一名其他角色，攻击范围内包含其的角色可以依次对其使用一张【杀】，每有一名角色使用【杀】你便在所有【杀】结算后摸一张牌。若其未以此法受到伤害，这些角色中未使用【杀】的角色失去X点体力（X为这些角色中使用【杀】的角色数）。",
	"#dcquxian1": "策马赴国难，醉卧青山头。",
	"#dcquxian2": "曹贼坐据之处，建功立业之途。",
	"#matie:die": "铁视死如归，无憾！",
	"#zhuiji_matie1": "伏波之裔，岂惧险地。",
	"#zhuiji_matie2": "纵龙潭虎穴在前，吾亦不惧半分。",
};

export const characterTitle = {
	matie: "继志伏波",
};

export const characterIntro = {
	matie: "马铁（？－212年），扶风茂陵（今陕西兴平）人。马腾之子，马超之弟。马腾遭韩遂进攻，乃携马铁等入京受职。马铁被封为骑都尉。后在邺城居住。因其兄马超反曹而被曹操夷灭。",
};

export const rank = "c";

export const rarity = "junk";
