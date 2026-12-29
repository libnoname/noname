import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	houcheng: {
		sex: "male",
		group: "qun",
		hp: 5,
		skills: ["dcxianniang"],
	},
};

export const skill = {
	//侯成
	dcxianniang: {
		audio: 2,
		trigger: {
			player: ["loseAfter", "damageEnd"],
			global: "loseAsyncAfter",
		},
		filter(event, player) {
			if (player.getStorage("dcxianniang_used").includes(event.name === "damage" ? "damage" : "lose")) {
				return false;
			}
			if (!game.hasPlayer(current => player.countCards("h") <= current.countCards("h") && current.hasCards(current == player ? "e" : "he"))) {
				return false;
			}
			if (event.name === "damage") {
				return true;
			}
			if (event.type !== "discard" || (event.discarder || event.getParent(2).player) === player) {
				return false;
			}
			return (event.getl?.(player)?.cards2 ?? []).length > 0;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
					return player.countCards("h") <= target.countCards("h") && target.hasCards(target == player ? "e" : "he");
				})
				.set("ai", target => {
					let att = get.attitude(get.player(), target) * -1;
					if (target.getHp() < target.countCards("h")) {
						return att * 2;
					}
					return att;
				})
				.forResult();
		},
		async content(event, trigger, player) {
			player.addTempSkill(event.name + "_used", "roundStart");
			player.markAuto(event.name + "_used", trigger.name == "damage" ? "damage" : "lose");
			const {
				targets: [target],
			} = event;
			const tag = event.name + "_tag";
			const position = target != player ? "he" : "e";
			if (!target.hasGainableCards(player, position)) {
				return;
			}
			const next = player.gainPlayerCard(target, [1, 2], position, true);
			next.gaintag.add(tag);
			const { links } = await next.forResult();
			if (!links?.length) {
				return;
			}
			player.addSkill(tag);
			const num = links.length;
			const targetsx = game.filterPlayer(current => current != player && current != target);
			if (player.countCards("h") && targetsx.length) {
				const { bool, cards, targets } = await player
					.chooseCardTarget({
						prompt: "献酿：你可将至多" + get.cnNumber(num) + "张牌交给另一名其他角色",
						filterCard: true,
						position: "he",
						selectCard: [1, num],
						filterTarget: (card, player, target) => get.event().targetsx.includes(target),
						ai1(card) {
							if (card.name == "du") {
								return 10;
							}
							const player = get.player();
							if (
								!game.hasPlayer(current => {
									return get.attitude(player, current) > 0 && !current.hasSkillTag("nogain");
								})
							) {
								return 0;
							}
							return 1 / Math.max(0.1, get.value(card));
						},
						ai2(target) {
							let player = get.player(),
								att = get.attitude(player, target);
							if (ui.selected.cards[0].name == "du") {
								return -att;
							}
							if (target.hasSkillTag("nogain")) {
								att /= 6;
							}
							return att;
						},
						targetsx: targetsx,
					})
					.forResult();
				if (bool) {
					player.line(targets[0]);
					targets[0].addSkill(tag);
					const next = targets[0].gain(cards, player, "giveAuto");
					next.gaintag.add(tag);
					await next;
				}
			}
			if (player.getRoundHistory("gain", evt => evt.getParent(2).name == event.name && evt.source != player).reduce((num, evt) => num + evt.cards.length, 0) > 2) {
				await player.loseHp();
			}
		},
		subSkill: {
			tag: {
				charlotte: true,
				mod: {
					cardname(card) {
						const evt = get.event();
						if (evt.name !== "chooseToUse") {
							return;
						}
						if (get.type(card, null, false) == "basic" && card.hasGaintag("dcxianniang_tag")) {
							return "jiu";
						}
					},
					cardnature(card) {
						const evt = get.event();
						if (evt.name !== "chooseToUse") {
							return;
						}
						if (get.type(card, null, false) == "basic" && card.hasGaintag("dcxianniang_tag")) {
							return false;
						}
					},
				},
				ai: {
					save: true,
					skillTagFilter(player, tag, arg) {
						if (
							!player.countCards("h", card => {
								return get.type(card, null, false) == "basic" && card.hasGaintag("dcxianniang_tag");
							})
						) {
							return false;
						}
					},
				},
			},
			used: {
				charlotte: true,
				onremove: true,
			},
		},
	},
};

export const translate = {
	houcheng: "侯成",
	dcxianniang: "献酿",
	dcxianniang_info: "每轮每项限一次，当你的牌被其他角色弃置或受到伤害后，你可以获得一名手牌数不小于你的角色至多两张牌，并可以交给另一名其他角色至多等量张牌；因此获得或交出的基本牌只能当【酒】使用。若你本轮因此技能获得其他角色的牌超过两张，则你失去1点体力。",
	"#dcxianniang1": "将军！嘿嘿~酒来了~",
	"#dcxianniang2": "酒里没毒，真是的，自己吓自己！",
	"#houcheng:die": "将军，你不喝酒呀？",
};

export const characterTitle = {
	houcheng: "猢威挽骊",
};

export const characterIntro = {
	houcheng: "侯成（生卒年不详），东汉末年吕布帐下将领。因献酒遭吕布责骂而心不自安，在曹操围下邳时，与宋宪、魏续缚陈宫、高顺，率众降曹操。",
};

export const rank = "bp";

export const rarity = "epic";
