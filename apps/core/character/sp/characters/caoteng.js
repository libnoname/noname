import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	caoteng: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["olyongzu", "olqingliu"],
	},
};

export const skill = {
	//曹腾
	olyongzu: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return game.hasPlayer(t => t != player);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), lib.filter.notMe)
				.set("ai", target => {
					const player = get.event().player;
					if (get.attitude(player, target) <= 0) {
						return 0;
					}
					const list = get
						.info("olyongzu")
						.getList(player, target)
						.map(listx => listx[0][1])
						.filter(effect => !effect.filter || effect.filter(player));
					return Math.max(...list.map(effect => effect.ai(player))) + Math.max(...list.map(effect => effect.ai(target)));
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			let list = get.info("olyongzu").getList(player, target),
				choosed;
			for (const current of [player, target]) {
				const result = await current
					.chooseButton(["拥族：请选择一项执行", [list.filter(effect => choosed !== effect[0][0]), "textbutton"]], true)
					.set("filterButton", button => {
						const effect = button.link[1];
						return !effect.filter || effect.filter(get.player());
					})
					.set("target", target)
					.set("ai", button => {
						const { dialog, player, target } = get.event();
						const effect = button.link[1],
							buttons = dialog.buttons.slice(0).remove(button);
						if (target !== player) {
							const targetButton = buttons.maxBy(buttonx => buttonx.link[1].ai(target));
							if (targetButton) {
								return effect.ai(player) + targetButton.link[1].ai(target) * get.sgnAttitude(player, target);
							}
						}
						return effect.ai(player);
					})
					.forResult();
				if (result.bool) {
					if (!choosed) {
						choosed = result.links[0][0];
					}
					await result.links[0][1].content(current);
				}
			}
		},
		getList(player, target) {
			let list = [
				[
					"摸两张牌",
					{
						async content(player) {
							await player.draw(2);
						},
						ai(player) {
							return get.effect(player, { name: "draw" }, player, player);
						},
					},
				],
				[
					"回复1点体力",
					{
						async content(player) {
							await player.recover();
						},
						ai(player) {
							return get.recoverEffect(player, player, player);
						},
					},
				],
				[
					"复原武将牌",
					{
						async content(player) {
							if (player.isTurnedOver()) {
								await player.turnOver(false);
							}
							if (player.isLinked()) {
								await player.link(false);
							}
						},
						ai(player) {
							return (player.isTurnedOver() ? 3 : 0) + (player.isLinked() ? 2 : 0);
						},
					},
				],
			];
			if (get.mode() == "guozhan" ? target.isFriendOf(player) : target.group == player.group) {
				list.addArray([
					[
						"手牌上限+1",
						{
							async content(player) {
								player.addSkill("olyongzu_hand");
								player.addMark("olyongzu_hand", 1, false);
							},
							ai: () => 1,
						},
					],
					[
						"若为魏/群势力，则获得【奸雄】/【天命】直到你的下个回合开始",
						{
							async content(player) {
								player.addTempSkill("olyongzu_skill", { player: "phaseBegin" });
								const group = player[get.mode() == "guozhan" ? "identity" : "group"];
								const skill = group == "wei" ? "rejianxiong" : "tianming";
								await player.addAdditionalSkills("olyongzu_skill", skill, true);
							},
							filter: player => ["wei", "qun"].includes(player[get.mode() == "guozhan" ? "identity" : "group"]),
							ai(player) {
								return player[get.mode() == "guozhan" ? "identity" : "group"] == "wei" ? 2 : 3;
							},
						},
					],
				]);
			}
			return list.map(listx => [listx, listx[0]]);
		},
		derivation: ["rejianxiong", "tianming"],
		ai: { threaten: 3.5 },
		subSkill: {
			skill: {
				charlotte: true,
			},
			hand: {
				charlotte: true,
				markimage: "image/card/handcard.png",
				intro: { content: "手牌上限+#" },
				mod: {
					maxHandcard(player, num) {
						return num + player.countMark("olyongzu_hand");
					},
				},
			},
		},
	},
	olqingliu: {
		audio: 2,
		trigger: {
			global: "phaseBefore",
			player: ["enterGame", "dyingAfter"],
		},
		filter(event, player) {
			if (event.name == "dying") {
				const group = player.storage.olqingliu;
				if (!group || player.group == group) {
					return false;
				}
				return (
					game
						.getAllGlobalHistory("everything", evt => {
							return (
								evt.name == "dying" &&
								evt.player == player &&
								!game.getAllGlobalHistory("everything", evtx => {
									return evtx.name == "die" && evtx.player == player && evtx.getParent().name == "dying";
								}).length
							);
						})
						.indexOf(event) == 0
				);
			}
			return event.name != "phase" || game.phaseNumber == 0;
		},
		forced: true,
		async content(event, trigger, player) {
			if (trigger.name == "dying") {
				await player.changeGroup(player.storage.olqingliu);
			} else {
				const result = await player
					.chooseControl("wei", "qun")
					.set("ai", () => {
						return get.rand(0, 1);
					})
					.set("prompt", "清流：请选择你的势力")
					.forResult();
				if (result.control) {
					const group = result.control;
					player.popup(group + "2");
					game.log(player, "选择了", "#y" + get.translation(group + "2"));
					player.storage.olqingliu = group == "wei" ? "qun" : "wei";
					if (player.group != group) {
						await player.changeGroup(group);
					}
				}
			}
		},
	},
	rejianxiong_caoteng: { audio: true },
};

export const translate = {
	caoteng: "曹腾",
	olyongzu: "拥族",
	olyongzu_info: `准备阶段，你可以选择一名其他角色。你与其依次选择不同的一项执行：①摸两张牌；②回复1点体力；③复原武将牌。若你与其势力相同，则额外添加两项：④手牌上限+1；⑤若势力为魏/群，则获得技能${get.poptip("rejianxiong")}/${get.poptip("tianming")}直到执行此选项者的下回合开始。`,
	olqingliu: "清流",
	olqingliu_info: "锁定技。①游戏开始时，你选择魏国和群雄中的一个，将势力变更至此势力。②当你首次脱离濒死状态后，你将势力变更至〖清流①〗未选择的势力。",
	"#olyongzu1": "既拜我为父，咱家当视汝为骨肉。",
	"#olyongzu2": "天地君亲师，此五者最须尊崇。",
	"#rejianxiong_caoteng": "躬行禁闱，不敢争一时之气。",
	"#olqingliu1": "谁说这宦官，皆是大奸大恶之人？",
	"#olqingliu2": "咱家要让这天下人知道，宦亦有贤。",
	"#caoteng:die": "种暠害我，望陛下明鉴……",
};

export const characterTitle = {
	caoteng: "魏高帝",
};

export const characterIntro = {
	caoteng: "曹腾（生卒年不详），字季兴，沛国谯（今安徽亳县）人，曹节（曹萌）之子，东汉宦官。永宁元年（120年），顺帝做太子时，邓太后看到曹腾年纪轻，又谨慎厚道，派其侍奉皇太子读书，因此得到顺帝宠信。顺帝即位（126年）后，曹腾任小黄门，后升迁至中常侍。因策划迎立桓帝有功，迁大长秋，被封为费亭侯，加位特进。曹腾用事宫中三十多年，未有显著过失，并能推荐贤人，受到种暠弹劾，却称种暠为能吏，因此受到人们赞美。曹腾是曹魏王朝中六个拥有帝号的人物之一，在中国历史上，还是唯一一个被正式授予正统皇帝称号的宦官。",
};

export const rank = "bp";

export const rarity = "epic";
