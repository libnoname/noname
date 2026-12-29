import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_cuimao: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["mbzhengbi", "mbfengying"],
		names: "崔|琰-毛|玠",
	},
};

export const skill = {
	//崔琰毛玠
	mbzhengbi: {
		audio: 4,
		onremove: ["mbzhengbi", "mbzhengbi_used"],
		logAudio: index => (typeof index == "number" ? "mbzhengbi" + index + ".mp3" : 2),
		intro: { content: "可选择的角色+#" },
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return game.hasPlayer(target => target != player);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget(card, player, target) {
						return target != player && target.hasCards("hej");
					},
					selectTarget: [1, 1 + player.countMark(event.skill)],
					ai(target) {
						const player = get.player();
						const storage = player.getStorage("mbzhengbi_used");
						const att = get.attitude(player, target);
						if (att > 0) {
							if (!storage.includes(target) || target.hasCards("j")) {
								return 114515 - target.countCards("hej");
							}
							return 0;
						}
						return 114514 - target.countCards("hej");
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const { targets } = event;
			await game.doAsyncInOrder(targets, async target => {
				const result = await target
					.chooseControl({
						prompt: `征辟：请选择令${get.translation(player)}获得的牌数`,
						controls: [1, 2, 3].map(i => i.toString()),
						choice: get.attitude(player, target) > 0 ? 2 : 0,
					})
					.forResult();
				const { index } = result;
				if (typeof index == "number") {
					if (index + 1 == 3 && !player.getStorage(event.name + "_used").includes(target)) {
						player.logSkill(event.name, null, null, null, [get.rand(3, 4)]);
						player.addMark(event.name, 1, false);
						player.markAuto(event.name + "_used", target);
					}
					await player.gainPlayerCard({ target, position: "hej", selectButton: index + 1, forced: true, allowChooseAll: true });
					await player.chooseToGive({ target, position: "he", forced: true, selectCard: index + 1, allowChooseAll: true });
				}
			});
		},
	},
	mbfengying: {
		audio: 4,
		logAudio: () => 2,
		limited: true,
		skillAnimation: true,
		animationColor: "thunder",
		enable: "phaseUse",
		filterTarget: true,
		async content(event, trigger, player) {
			const { target, name } = event;
			player.awakenSkill(name);
			const targets = game.filterPlayer(i => target.inRange(i));
			await game.doAsyncInOrder(targets, async source => {
				if (source.hasCards("hs", card => lib.filter.targetEnabled2(get.autoViewAs({ name: "wuzhong" }, [card]), source, target))) {
					await source
						.chooseToUse({ forced: true })
						.set("openskilldialog", `奉迎：将一张手牌当做【无中生有】对${get.translation(target)}使用`)
						.set("norestore", true)
						.set("_backupevent", `${event.name}_backup`)
						.set("custom", {
							add: {},
							replace: { window() {} },
						})
						.backup(`${event.name}_backup`)
						.set("targetRequired", true)
						.set("complexTarget", true)
						.set("complexSelect", true)
						.set("pre_target", target);
				}
			});
			if (target.isMaxMaxHp()) {
				player.addTempSkill(event.name + "_effect");
			}
		},
		ai: {
			order: 10,
			result: {
				target(player, target) {
					if (target.isMaxMaxHp()) {
						return 2 + game.countPlayer(i => target.inRange(i));
					}
					return game.countPlayer(i => target.inRange(i));
				},
			},
		},
		subSkill: {
			effect: {
				audio: "mbfengying",
				logAudio: () => ["mbfengying3.mp3", "mbfengying4.mp3"],
				charlotte: true,
				forced: true,
				trigger: { global: "phaseEnd" },
				async content(event, trigger, player) {
					player.removeSkill(event.name);
					player.insertPhase();
				},
				mark: true,
				intro: { content: "当前回合结束时获得一个额外回合" },
			},
			backup: {
				viewAs: { name: "wuzhong" },
				filterCard(card) {
					return get.itemtype(card) == "card";
				},
				position: "hs",
				selectCard: 1,
				check(card) {
					return 6 - get.value(card);
				},
				filterTarget(card, player, target) {
					if (target != get.event().pre_target) {
						return false;
					}
					return lib.filter.targetEnabled2.call(this, card, player, target);
				},
				log: false,
			},
		},
	},
};

export const translate = {
	mb_cuimao: "手杀崔琰毛玠",
	mb_cuimao_prefix: "手杀",
	mbzhengbi: "征辟",
	mbzhengbi_info: "准备阶段，你可以选择至多一名其他角色，其选择令你获得其区域里的一至三张牌，然后你交给其等量张牌。每名角色限一次，若其选择三，此技能可选择的角色数+1。",
	mbfengying: "奉迎",
	mbfengying_info: "限定技，出牌阶段，你可以选择一名角色并令其攻击范围内的所有其他角色各将一张手牌当【无中生有】对其使用。若该角色体力上限为全场最大，此回合结束时你获得一个额外的回合。",
	"#mbzhengbi1": "用人使天下白治，正身率一世之杰。",
	"#mbzhengbi2": "正时风谓之清雅，秉忠直四海归心。",
	"#mbzhengbi3": "共掌东曹，为君遴羽，为民择天。",
	"#mbzhengbi4": "清明颂于山野，天下莫不砥砺！",
	"#mbfengying1": "夫天道佐义，民望助顺，得者自成霸业。",
	"#mbfengying2": "如今之势，自是奉顺者昌，奉逆者亡。",
	"#mbfengying3": "为君为公，臣等至死不渝！",
	"#mbfengying4": "公既奉迎天子，则天下莫敌也。",
	"#mb_cuimao:die": "尽忠言非搏美名，问心无愧而己……",
};

export const characterTitle = {
	//mb_gaoxiang: "",
	mb_cuimao: "日出月盛",
};

export const rank = "b";

export const rarity = "rare";
