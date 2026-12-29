import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ca_wangyun: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["calianji", "camoucheng"],
		clans: ["太原王氏"],
		img: "image/character/wangyun.jpg",
	},
};

export const skill = {
	//长安王允
	calianji: {
		audio: "wylianji",
		enable: "phaseUse",
		usable: 1,
		filterTarget: lib.filter.notMe,
		async content(event, trigger, player) {
			const target = event.target;
			await target.draw();
			const list = get.inpileVCardList(info => {
				const card = new lib.element.VCard({ name: info[2], nature: info[3], isCard: true });
				if (!get.tag(card, "damage") || !["basic", "trick"].includes(get.type(card, false))) {
					return false;
				}
				return target.hasUseTarget(card);
			});
			if (!list.length) {
				return;
			}
			const result = await player
				.chooseButton([`连计：选择要令${get.translation(target)}使用的牌`, [list, "vcard"]], true)
				.set("ai", button => {
					const card = new lib.element.VCard({ name: button.link[2], nature: button.link[3], isCard: true });
					const { player, target } = get.event();
					return target.getUseValue(card) * get.attitude(player, target);
				})
				.set("target", target)
				.forResult();
			if (result.bool) {
				const card = new lib.element.VCard({ name: result.links[0][2], nature: result.links[0][3], isCard: true });
				if (target.hasUseTarget(card)) {
					await target.chooseUseTarget(card, true);
				}
			}
		},
		ai: {
			order: 6,
			result: {
				target: 1,
			},
		},
	},
	camoucheng: {
		audio: "moucheng",
		trigger: {
			global: "damageSource",
		},
		filter(event, player) {
			let num = 0;
			const historys = _status.globalHistory;
			refrain: for (const history of historys) {
				const evts = history.everything;
				for (const evt of evts) {
					if (evt.name === "damage" && evt.card && evt.getParent(4)?.name === "calianji") {
						num += evt.num || 0;
					}
					if (num >= 3) {
						break refrain;
					}
				}
			}
			return num >= 3;
		},
		forced: true,
		juexingji: true,
		skillAnimation: true,
		animationColor: "gray",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.gainMaxHp();
			await player.removeSkills("calianji");
			await player.recover();
			await player.addSkills("cajingong");
		},
		derivation: "cajingong",
	},
	cajingong: {
		audio: "jingong",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.countCards("hes", card => card.name === "sha" || get.type(card) === "equip");
		},
		chooseButton: {
			dialog(event, player) {
				const list = get
					.inpile("trick")
					.concat(["wy_meirenji", "wy_xiaolicangdao"])
					.map(i => ["锦囊", "", i]);
				return ui.create.dialog("矜功", [list, "vcard"]);
			},
			filter(button, player) {
				return lib.filter.filterCard({ name: button.link[2] }, player, _status.event.getParent());
			},
			check(button) {
				return _status.event.player.getUseValue({ name: button.link[2] });
			},
			backup(links, player) {
				return {
					audio: "cajingong",
					popname: true,
					position: "hes",
					viewAs: { name: links[0][2] },
					check(card) {
						return 6 - get.value(card);
					},
					filterCard(card) {
						return card.name === "sha" || get.type(card) === "equip";
					},
					async precontent(event, trigger, player) {
						player.addTempSkill("cajingong_benghuai");
					},
				};
			},
			prompt(links, player) {
				return `将一张【杀】或装备牌当做${get.translation(links[0][2])}使用`;
			},
		},
		onremove(player) {
			player.removeSkill("cajingong_benghuai");
		},
		ai: {
			order: 2,
			result: {
				player: 1,
			},
		},
		subSkill: {
			benghuai: {
				trigger: {
					player: "phaseEnd",
				},
				charlotte: true,
				forced: true,
				locked: false,
				filter(event, player) {
					return !player.getHistory("sourceDamage").length;
				},
				async content(event, trigger, player) {
					await player.loseHp();
				},
			},
		},
	},
};

export const translate = {
	ca_wangyun: "长安王允",
	ca_wangyun_prefix: "长安",
	calianji: "连计",
	calianji_info: "出牌阶段限一次，你可令一名其他角色摸一张牌，然后令其视为使用一张你指定的伤害牌。",
	camoucheng: "谋逞",
	camoucheng_info: `觉醒技，一名角色造成伤害后，若本局游戏已通过${get.poptip("calianji")}造成了3点伤害，你增加1点体力上限并失去${get.poptip("calianji")}，然后回复1点体力并获得${get.poptip("cajingong")}。`,
	cajingong: "矜功",
	cajingong_info: "出牌阶段限一次，你可以将一张【杀】或装备牌当作锦囊牌使用；若如此做，回合结束时若你本回合未造成伤害，你失去1点体力。",
};

export const characterTitle = {
	ca_wangyun: "忠魂不泯",
};

export const rank = "b";

export const rarity = "rare";
