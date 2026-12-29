import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wild_liru: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["olhuaquan", "olsanou"],
	},
};

export const skill = {
	//狂李儒
	olhuaquan: {
		audio: 2,
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			return event.targets.some(target => target != player) && event.isFirstTarget; //&& get.color(event.card) == "black"
		},
		forced: true,
		async content(event, trigger, player) {
			const list = [
				["", "", "olhuaquan_heavy"],
				["", "", "olhuaquan_light"],
			];
			const result = await player
				.chooseButton([`###花拳###${get.skillInfoTranslation(event.name, null, false)}`, [list, "vcard"]], true)
				.set("ai", button => {
					const card = get.event().card;
					const bool = button.link == "olhuaquan_heavy";
					if (get.tag(card, "damage") && get.type(card) != "delay") {
						return bool ? 1 + Math.random() : 0.5 + Math.random();
					}
					return bool ? 0.5 + Math.random() : 1 + Math.random();
				})
				.set("card", trigger.card)
				.forResult();
			if (!result?.links?.length) {
				return;
			}
			const choice = result.links[0][2];
			if (choice == "olhuaquan_heavy") {
				trigger.getParent().baseDamage++;
			} else {
				player
					.when("useCardAfter")
					.filter(evt => evt == trigger.getParent())
					.step(async () => {
						await player.draw();
					});
			}
			const targets = trigger.targets.filter(target => target != player);
			player.line(targets);
			const chooseButton = async target => {
				event.target = target;
				const result = await target
					.chooseButton([`###花拳###猜测${get.translation(player)}选择的效果`, [list, "vcard"]], true)
					.set("ai", button => {
						const card = get.event().card;
						const bool = button.link == "olhuaquan_heavy";
						if (get.tag(card, "damage") && get.type(card) != "delay") {
							return bool ? 1 + Math.random() : 0.5 + Math.random();
						}
						return bool ? 0.5 + Math.random() : 1 + Math.random();
					})
					.set("card", trigger.card)
					.forResult();
				if (result?.links?.[0]?.[2] != choice) {
					await event.trigger("olhuaquan_wrong");
				}
			};
			await game.doAsyncInOrder(targets, chooseButton);
		},
	},
	olsanou: {
		audio: 2,
		marktext: "👊",
		intro: {
			name: "击倒",
			name2: "击倒",
			content: "mark",
			markcount: "mark",
		},
		trigger: {
			global: ["damageEnd", "olhuaquan_wrong"],
		},
		forced: true,
		filter(event, player) {
			if (event.name == "damage") {
				return event.source == player && event.player != player && event.player.isIn();
			}
			return event.target.isIn();
		},
		logTarget(event, player) {
			if (event.name == "damage") {
				return event.player;
			}
			return event.target;
		},
		async content(event, trigger, player) {
			const [target] = event.targets;
			await player.draw();
			target.addMark(event.name);
			if (target.countMark(event.name) >= 3 && !target.hasSkill(event.name + "_debuff")) {
				target.clearMark(event.name);
				target.addSkill(event.name + "_debuff");
				game.log(target, "被击倒，简直毫无还手之力");
			}
		},
		subSkill: {
			debuff: {
				charlotte: true,
				forced: true,
				popup: false,
				trigger: {
					player: "phaseUseBefore",
					get global() {
						const list = ["lose", "cardsDiscard", "cardsGotoOrdering", "gain", "addJudge", "equip", "addToExpansion"];
						const listx = list.map(i => [`${i}End`, `${i}Begin`]).flat();
						return listx.concat(list.slice(0, 2).map(i => `${i}After`));
					},
				},
				firstDo: true,
				filter(event, player, name) {
					if (event.name == "phaseUse") {
						return true;
					}
					if (name.endsWith("End")) {
						return event.olsanou_debuff?.length;
					}
					if (name.endsWith("Begin")) {
						return event.cards.some(card => lib.skill.olsanou_debuff.filterCardx(card, event));
					}
					return event.name == "lose" ? event.position == ui.discardPile : true;
				},
				filterCardx(card, event) {
					if (event.name == "gain") {
						if ((event.getParent().name == "draw" || !get.owner(card)) && card.original == "c") {
							return true;
						}
					}
					return get.position(card) == "c";
				},
				async content(event, trigger, player) {
					if (trigger.name == "phaseUse") {
						trigger.cancel();
					} else {
						const name = event.triggername;
						let num = 0;
						if (name.endsWith("End")) {
							num += trigger[event.name]?.filter(card => trigger.cards.includes(card)).length;
							//console.log("End:"+num);
						} else if (name.endsWith("Begin")) {
							trigger.set(
								event.name,
								trigger.cards.filter(card => lib.skill[event.name].filterCardx(card, trigger))
							);
							return;
						} else {
							num += trigger.cards.length;
							//console.log("After:"+num);
						}
						player.removeMark(event.name, num, false);
						if (!player.hasMark(event.name)) {
							player.removeSkill(event.name);
						}
					}
				},
				init(player, skill) {
					player.addMark(skill, 10, false);
				},
				onremove(player, skill) {
					delete player.storage[skill];
					game.log("读秒结束，", player, "站立了过来");
				},
				marktext: "💫",
				intro: {
					name: "击倒状态",
					content: "距离脱离击倒状态还差#“秒”",
				},
			},
		},
	},
};

export const translate = {
	wild_liru: "狂李儒",
	wild_liru_prefix: "狂",
	olhuaquan: "花拳",
	olhuaquan_info: "锁定技，你使用牌指定其他角色后，为此牌秘密选择一个效果：1.重拳，造成的伤害+1；2.轻拳，使用后你摸一张牌。然后其他目标角色依次猜测你选择的效果。",
	olhuaquan_heavy: "重拳",
	olhuaquan_heavy_bg: "重拳",
	olhuaquan_heavy_info: "造成的伤害+1。",
	olhuaquan_light: "轻拳",
	olhuaquan_light_bg: "轻拳",
	olhuaquan_light_info: "使用后你摸一张牌。",
	olsanou: "三殴",
	olsanou_info: `锁定技，其他角色受到你的伤害后或猜错${get.poptip("olhuaquan")}的效果后，你摸一张牌并令其获得一个「击倒」标记。一名角色获得至少3个「击倒」标记后移除此标记并进入“击倒”状态。“击倒”状态的角色始终跳过出牌阶段。角色于“击倒”状态时，有10张牌离开牌堆或进入弃牌堆后，其脱离“击倒”状态。`,
	"#olhuaquan1": "避无可避，拳从八方来！",
	"#olhuaquan2": "轻拳打脸，重拳取命！",
	"#olsanou1": "初平元年，第一次在洛阳打自由搏击，便一举夺魁！",
	"#olsanou2": "扫腿直拳十字锁，裸绞肘击断头台！",
	"#wild_liru:die": "点到为止，你已经输了！",
};

export const characterTitle = {
	wild_liru: "敕君狂拳",
};

export const rank = "bp";

export const rarity = "legend";
