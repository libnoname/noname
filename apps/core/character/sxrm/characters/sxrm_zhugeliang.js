import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sxrm_zhugeliang: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["sxrmbingqu", "sxrmfanxin"],
		groupBorder: "shen",
		names: "诸葛|亮",
		clans: ["琅琊诸葛氏"],
	},
};

export const skill = {
	//嗔诸葛亮
	sxrmbingqu: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return game.countPlayer() > 1;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget: lib.filter.notMe,
					ai(target) {
						const player = get.player();
						if (player.countCards("h") > 4) {
							return 0;
						}
						const att = get.attitude(player, target);
						if (att > 0) {
							return target.countCards("h") <= 4 ? 1 : -1;
						} else {
							return target.countCards("h") > 4 ? 1 : -1;
						}
					},
				})
				.forResult();
		},
		getVcards(player) {
			const vcards = get.inpileVCardList(info => {
				if (info[0] != "trick") {
					return false;
				}
				return player.hasUseTarget({ name: info[2], nature: info[3] });
			});
			return vcards;
		},
		hasUseTarget(player, card) {
			const hs = player.getCards("h");
			const total = hs.length;

			if (total === 0) {
				return false;
			}

			const count = Math.ceil(total / 2);
			function* combinations(cards, chooseCount) {
				const choose = new Array(chooseCount);

				function* dfs(start, depth) {
					if (depth === chooseCount) {
						yield choose.slice();
						return;
					}

					const limit = cards.length - (chooseCount - depth);

					for (let i = start; i <= limit; i++) {
						choose[depth] = cards[i];
						yield* dfs(i + 1, depth + 1);
					}
				}

				yield* dfs(0, 0);
			}

			for (const cards of combinations(hs, count)) {
				if (player.hasUseTarget(get.autoViewAs(card, cards))) {
					return true;
				}
			}

			return false;
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const list = new Map();
			for (const current of [player, target]) {
				const vcards = get.info(event.name).getVcards(current);
				if (!vcards.length) {
					continue;
				}
				const targetx = current == player ? target : player;
				const result = await current
					.chooseButton({
						createDialog: [`###请声明一个锦囊牌名###<div class='text center'>${get.translation(targetx)}将选择其半数手牌当此牌使用</div>`, [vcards, "vcard"]],
						forced: true,
						ai(button) {
							const { player, target } = get.event();
							return target.getUseValue({ name: button.link[2], nature: button.link[3] }) * get.sgnAttitude(player, target);
						},
					})
					.set("target", targetx)
					.forResult();
				if (result?.bool) {
					const card = { name: result.links[0][2], nature: result.links[0][3] };
					current.popup(card.name);
					game.log(player, "声明了", card);
					list.set(targetx, card);
				}
			}
			if (!list?.size) {
				return;
			}
			for (const current of [player, target]) {
				if (!list.has(current) || !current.isIn()) {
					continue;
				}
				const card = list.get(current);
				if (!get.info(event.name).hasUseTarget(current, card)) {
					continue;
				}
				const num = Math.ceil(current.countCards("h") / 2);
				game.broadcastAll(
					(viewAs, num) => {
						lib.skill.sxrmbingqu_backup.viewAs = viewAs;
						lib.skill.sxrmbingqu_backup.selectCard = num;
					},
					card,
					num
				);
				const next = current.chooseToUse();
				next.set("_backupevent", "sxrmbingqu_backup");
				next.set("openskilldialog", `###并驱###将${get.cnNumber(num)}张手牌当作【${get.translation(card)}】使用`);
				next.backup("sxrmbingqu_backup");
				next.set("norestore", true);
				next.set("custom", {
					add: {},
					replace: { window() {} },
				});
				next.set("forced", true);
				await next;
			}
		},
		subSkill: {
			backup: {
				filterCard(card) {
					return get.itemtype(card) == "card";
				},
				position: "h",
				log: false,
				allowChooseAll: true,
				ai1(card) {
					return 6 - get.value(card);
				},
			},
		},
	},
	sxrmfanxin: {
		audio: 2,
		trigger: {
			global: ["phaseBefore", "dieAfter"],
			player: "enterGame",
		},
		filter(event, player) {
			if (event.name == "die") {
				return player.getStorage("sxrmfanxin").includes(event.player);
			}
			return (event.name != "phase" || game.phaseNumber == 0) && game.hasPlayer(current => current != player && !player.getStorage("sxrmfanxin").includes(current));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt(event.skill),
					prompt2: "选择一名其他角色，令其获得【暴怒】和【无谋】",
					filterTarget: (card, player, target) => {
						return target != player && !player.getStorage("sxrmfanxin").includes(target);
					},
					ai(target) {
						const player = get.player();
						return -get.attitude(player, target);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			player.markAuto(event.name, [target]);
			await target.addSkills(["baonu", "wumou"]);
		},
		intro: { content: "当前“燔心”角色：$" },
		onremove: true,
		derivation: ["baonu", "wumou"],
		group: ["sxrmfanxin_draw"],
		subSkill: {
			draw: {
				audio: "sxrmfanxin",
				trigger: { global: "phaseBegin" },
				filter(event, player) {
					const target = event.player;
					return player.getStorage("sxrmfanxin").includes(target) && target.hasMark("baonu");
				},
				async cost(event, trigger, player) {
					const target = trigger.player,
						num = Math.min(5, target.countMark("baonu"));
					let list = Array.from({ length: num }).map((_, i) => get.cnNumber(i + 1, true));
					list.push("cancel2");
					const result = await player
						.chooseControl({
							prompt: get.prompt(event.skill, target),
							prompt2: `移去${get.translation(target)}的至多5枚“暴怒”标记并摸等量张牌`,
							controls: list,
							ai() {
								return _status.event.choice;
							},
						})
						.set("choice", num - 1)
						.forResult();
					event.result = {
						bool: result.control != "cancel2",
						cost_data: result.index + 1,
					};
				},
				logTarget: "player",
				async content(event, trigger, player) {
					const num = event.cost_data;
					event.targets[0].removeMark("baonu", num);
					await player.draw(num);
				},
			},
		},
	},
};

export const translate = {
	sxrm_zhugeliang: "嗔诸葛亮",
	sxrm_zhugeliang_prefix: "嗔",
	sxrmbingqu: "并驱",
	sxrmbingqu_info: "准备阶段，你可以与一名其他角色各声明一种普通锦囊牌，然后双方依次将半数手牌（向上取整）当对方声明的牌使用。",
	sxrmfanxin: "燔心",
	sxrmfanxin_info: `①游戏开始或你以此法选择的角色死亡后，你可以选择一名其他角色，称为“燔心”角色。其获得${get.poptip("baonu")}和${get.poptip("wumou")}。②“燔心”角色回合开始时，你可以移去其至多5枚“暴怒”标记并摸等量张牌。`,
};

export const characterTitle = {
	sxrm_zhugeliang: "人也神也",
};

export const rank = "ap";

export const rarity = "epic";
