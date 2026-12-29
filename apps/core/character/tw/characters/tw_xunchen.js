import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_xunchen: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["twweipo", "mjchenshi", "twmouzhi"],
		dieAudios: ["sp_xunchen"],
		clans: ["颍川荀氏"],
	},
};

export const skill = {
	//荀谌
	twweipo: {
		audio: "mjweipo",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(current => current.hasCards("he"));
		},
		filterTarget(card, player, target) {
			return target.hasCards("he");
		},
		async content(event, trigger, player) {
			const { target } = event;
			await target.chooseToDiscard({
				position: "he",
				forced: true,
			});
			const list = ["binglinchengxiax"];
			list.addArray(get.zhinangs());
			const result = await player
				.chooseButton({
					createDialog: ["危迫：令其获得一张智囊牌或【兵临城下】", [list, "vcard"]],
					forced: true,
					ai: button => _status.event.getParent().target.getUseValue({ name: button.link[2] }),
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			const name = result.links[0][2];
			let card = false;
			game.log(player, "选择了", `#y${get.translation(name)}`);
			if (name === "binglinchengxiax") {
				if (!_status.binglinchengxiax) {
					_status.binglinchengxiax = [
						["spade", 7],
						["club", 7],
						["club", 13],
					];
					game.broadcastAll(() => {
						lib.inpile.add("binglinchengxiax");
					});
				}
				if (_status.binglinchengxiax.length) {
					const info = _status.binglinchengxiax.randomRemove();
					card = game.createCard2("binglinchengxiax", info[0], info[1]);
				}
			}
			if (!card) {
				card = get.cardPile(name);
			}
			if (card) {
				await target.gain({
					cards: [card],
					animate: "gain2",
				});
			}
		},
		ai: {
			order: 7.1,
			result: {
				target(player, target) {
					if (target === player) {
						return player.hasCards("he") ? 10 : 0.01;
					}
					return (target.countCards("he") + 0.5) * Math.sqrt(Math.max(1, target.hp));
				},
			},
		},
	},
	twmouzhi: {
		audio: "mjmouzhi",
		intro: { content: "上次受到伤害的颜色：$" },
		trigger: { player: "damageBegin4" },
		forced: true,
		group: "twmouzhi_mark",
		filter(event, player) {
			if (!event.card || get.color(event.card) == "none") {
				return false;
			}
			var all = player.getAllHistory("damage");
			if (!all.length) {
				return false;
			}
			return all[all.length - 1].card && get.color(all[all.length - 1].card) == get.color(event.card);
		},
		async content(event, trigger, player) {
			trigger.cancel();
		},
		ai: {
			effect: {
				target: (card, player, target) => {
					if (typeof card === "object" && get.tag(card, "damage")) {
						let color = get.color(card);
						if (color === "none") {
							return;
						}
						let all = target.getAllHistory("damage");
						if (!all.length || !all[all.length - 1].card) {
							return;
						}
						if (get.color(all[all.length - 1].card) === color) {
							return "zeroplayertarget";
						}
					}
				},
			},
		},
		subSkill: {
			mark: {
				trigger: { player: "damage" },
				silent: true,
				firstDo: true,
				async content(event, trigger, player) {
					if (!trigger.card || get.color(trigger.card) === "none") {
						player.unmarkSkill("twmouzhi");
					} else {
						player.markSkill("twmouzhi");
						player.storage.twmouzhi = get.color(trigger.card);
						game.broadcastAll(
							(player, color) => {
								if (player.marks.twmouzhi) {
									player.marks.twmouzhi.firstChild.innerHTML = `<font color=${color}>谋</font>`;
								}
								player.storage.twmouzhi = color;
							},
							player,
							player.storage.twmouzhi
						);
					}
				},
			},
		},
	},
};

export const translate = {
	tw_xunchen: "TW荀谌",
	tw_xunchen_prefix: "TW",
	twweipo: "危迫",
	twweipo_info: `出牌阶段限一次。你可以令一名角色弃置一张牌，然后令其获得一张${get.poptip("binglinchengxiax")}或一张由你选择的${get.poptip("rule_zhinang")}牌。`,
	twmouzhi: "谋识",
	twmouzhi_info: "锁定技，当你受到伤害时，若伤害渠道对应的牌和你上次受到的伤害渠道对应的牌颜色相同，则你防止此伤害。",
};

export const characterTitle = {
	tw_xunchen: "巧夺冀州",
};

export const rank = "am";

export const rarity = "epic";
