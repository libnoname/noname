import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pe_huamulan: {
		sex: "female",
		group: "qun",
		hp: 4,
		skills: ["perongbian", "peliezhan", "petijun"],
	},
};

export const skill = {
	//花木兰
	perongbian: {
		audio: 2,
		forced: true,
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			return get.type(event.card) === "equip";
		},
		async content(event, trigger, player) {
			if (!_status.characterlist) {
				game.initCharacterList();
			}
			_status.characterlist.randomSort();
			const list = _status.characterlist.filter(character => get.character(character, 0) === "female");
			if (!list.length) {
				player.popup("没有符合条件的武将牌");
				return;
			}
			const name = list.randomGet();
			get.info(event.name).addVisitors([name], player);
			const skills = get.character(name).skills.filter(skill => !player.hasSkill(skill, null, null, false));
			if (skills.length) {
				const list2 = skills.map(skill => [
					skill,
					html`
						<div class="popup text" style="width:calc(100% - 10px);display:inline-block">
							<div class="skill">【${get.translation(skill)}】</div>
							<div>${lib.translate[`${skill}_info`]}</div>
						</div>
					`,
				]);
				const result = await player
					.chooseButton({
						forced: true,
						createDialog: ["戎弁：选择获得一个技能", [list2, "textbutton"]],
						ai(button) {
							return 1 + Math.random();
						},
					})
					.forResult();
				if (result?.bool && result.links?.length) {
					const skill = result.links[0];
					const skills = player.additionalSkills?.[event.name] ?? [];
					await player.addAdditionalSkills(event.name, skills.concat([skill]));
					lib.card[`huashen_card_${name}`].skills.push(skill);
				}
			}
		},
		onremove(player, skill) {
			if (player.getStorage(skill).length) {
				get.info(skill).removeVisitors(player.getStorage(skill), player);
			}
		},
		addVisitors(characters, player) {
			_status.characterlist.removeArray(characters);
			game.log(player, "将", `#y${get.translation(characters)}`, "加入了", "#g“戎弁”");
			game.broadcastAll(
				(player, characters) => {
					player.tempname.addArray(characters);
					player.$draw(
						characters.map(name => {
							const cardname = `huashen_card_${name}`;
							lib.card[cardname] = {
								fullimage: true,
								image: `character:${name}`,
								skills: [],
							};
							lib.translate[cardname] = get.rawName2(name);
							return game.createCard(cardname, " ", " ");
						}),
						"nobroadcast"
					);
				},
				player,
				characters
			);
			player.markAuto("perongbian", characters);
		},
		removeVisitors(characters, player) {
			if (Array.isArray(player.tempname)) {
				game.broadcastAll((player, characters) => player.tempname.removeArray(characters), player, characters);
			}
			player.unmarkAuto("perongbian", characters);
			_status.characterlist.addArray(characters);
			game.log(player, "移去了", `#y${get.translation(characters)}`);
			for (const character of characters) {
				const skills = lib.card[`huashen_card_${character}`]?.skills;
				if (skills?.length) {
					player.removeSkills(skills);
				}
			}
		},
		intro: {
			name: "戎弁",
			mark(dialog, storage, player) {
				if (!storage || !storage.length) {
					return "当前没有女将牌";
				}
				dialog.addSmall([storage, "character"]);
			},
		},
	},
	peliezhan: {
		audio: 2,
		enable: ["chooseToUse"],
		filter(event, player) {
			if (!player.getStorage("perongbian").length) {
				return false;
			}
			return (
				get.inpileVCardList(info => {
					if (!["basic", "trick"].includes(info[0])) {
						return false;
					}
					return event.filterCard(get.autoViewAs({ name: info[2], nature: info[3], storage: { peliezhan: true } }, "unsure"), player, event);
				}).length > 0
			);
		},
		chooseButton: {
			dialog(event, player) {
				const list = get.inpileVCardList(info => {
					if (!["basic", "trick"].includes(info[0])) {
						return false;
					}
					return event.filterCard(get.autoViewAs({ name: info[2], nature: info[3], storage: { peliezhan: true } }, "unsure"), player, event);
				});
				return ui.create.dialog("烈瞻", [list, "vcard"]);
			},
			check(button) {
				if (_status.event.getParent()?.type !== "phase") {
					return 1;
				}
				const player = get.player();
				if (["wugu", "zhulu_card", "yiyi", "lulitongxin", "lianjunshengyan", "diaohulishan"].includes(button.link[2])) {
					return 0;
				}
				return player.getUseValue({
					name: button.link[2],
					nature: button.link[3],
					storage: { peliezhan: true },
				});
			},
			prompt(links, player) {
				return `将一张女将牌当做${get.translation(links[0][3] || "")}${get.translation(links[0][2])}使用`;
			},
			backup(links, player) {
				return {
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
						storage: { peliezhan: true },
					},
					selectCard: -1,
					filterCard: () => false,
					popname: true,
					log: false,
					manualConfirm: true,
					async precontent(event, trigger, player) {
						event.getParent().addCount = false;
						const characters = player.getStorage("perongbian").slice(0);
						const result =
							characters.length > 1
								? await player
										.chooseButton({
											createDialog: ["烈瞻：选择一张女将牌", [characters, "character"]],
											forced: true,
											ai(button) {
												return 1 + Math.random();
											},
										})
										.forResult()
								: { bool: true, links: characters };
						if (result?.bool && result.links?.length) {
							player.logSkill("peliezhan");
							get.info("perongbian").removeVisitors(result.links, player);
							player
								.when("useCardAfter")
								.filter(evt => evt.getParent() === event.getParent())
								.step(async (event, trigger, player) => {
									await player.draw({ num: 2 });
								});
						}
					},
				};
			},
		},
		hiddenCard(player, name) {
			if (!["trick", "basic"].includes(get.type(name))) {
				return false;
			}
			return player.getStorage("perongbian").length;
		},
		locked: false,
		mod: {
			cardUsable(card) {
				if (card?.storage?.peliezhan) {
					return Infinity;
				}
			},
			targetInRange(card) {
				if (card?.storage?.peliezhan) {
					return true;
				}
			},
		},
		ai: {
			fireAttack: true,
			respondSha: true,
			respondShan: true,
			skillTagFilter(player) {
				if (!player.getStorage("perongbian").length) {
					return false;
				}
			},
			order: 7,
			result: {
				player(player) {
					if (_status.event.dying) {
						return get.attitude(player, _status.event.dying);
					}
					return 1;
				},
			},
		},
		subSkill: { backup: {} },
	},
	petijun: {
		audio: 2,
		limited: true,
		skillAnimation: true,
		animationColor: "fire",
		enable: "phaseUse",
		filter(event, player) {
			return game.hasPlayer(current => get.info("petijun").filterTarget(null, player, current));
		},
		filterTarget(card, player, target) {
			return target.hasSex("male") && target.hasGainableCards(player, "e");
		},
		async content(event, trigger, player) {
			const { target } = event;
			player.awakenSkill(event.name);
			const cards = target.getGainableCards(player, "e");
			await player.gain({
				cards,
				source: target,
				animate: "giveAuto",
				bySelf: true,
			});
			await player.recoverTo(player.maxHp);
			await target.recoverTo(target.maxHp);
			player.addSkill(`${event.name}_die`);
			player.markAuto(`${event.name}_die`, [target]);
		},
		ai: {
			order: 13,
			result: {
				player: 1,
				target(player, target) {
					if (game.hasPlayer(current => get.attitude(current, player) < 0 && current.hasGainableCards(player, "e") && current.getDamagedHp() < 2)) {
						return -target.countGainableCards(player, "e") / Math.min(1, target.getDamagedHp());
					}
					return target.countGainableCards(player, "e");
				},
			},
		},
		subSkill: {
			die: {
				forced: true,
				charlotte: true,
				onremove: true,
				audio: "petijun",
				mark: true,
				intro: { content: "杀死$外的角色后重置此技能" },
				trigger: { source: "dieEnd" },
				filter(event, player) {
					return !player.getStorage("petijun_die").includes(event.player) && player.awakenedSkills.includes("petijun");
				},
				async content(event, trigger, player) {
					player.removeSkill(event.name);
					player.restoreSkill("petijun");
					game.log(player, "重置了", "#g【替君】");
				},
			},
		},
	},
};

export const translate = {
	pe_huamulan: "花木兰",
	perongbian: "戎弁",
	perongbian_info: "锁定技，当你使用装备牌后，你随机获得一张女将牌，获得其一个技能直到你失去此牌。",
	peliezhan: "烈瞻",
	peliezhan_info: "你可以将一张女将牌当无距离和次数限制的基本牌或普通锦囊牌使用，然后摸两张牌。",
	petijun: "替君",
	petijun_info: "限定技，出牌阶段，你可以获得一名男性角色装备区里的所有牌，你与其回复所有体力；当你杀死其以外的角色后，此技能视为未发动。",
};

export const characterTitle = {
	pe_huamulan: "孝烈巾帼",
};

export const rank = "a";

export const rarity = "legend";
