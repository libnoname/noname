import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_xiahouyuan: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["sbshensu", "sbzhengzi"],
		names: "夏侯|渊",
	},
};

export const skill = {
	//谋夏侯渊
	sbshensu: {
		audio: 2,
		trigger: { player: "phaseBegin" },
		filter(event, player) {
			return ["phaseJudge|phaseDraw", "phaseDraw|phaseUse", "phaseUse|phaseDiscard"].some(item => {
				return item.split("|").every(i => !player.skipList.includes(i));
			});
		},
		async cost(event, trigger, player) {
			const list = ["phaseJudge|phaseDraw", "phaseDraw|phaseUse", "phaseUse|phaseDiscard"];
			const result = await player
				.chooseButton({
					createDialog: [
						get.prompt2(event.skill),
						[
							list.map(item => {
								return [
									item,
									`跳过${item
										.split("|")
										.map(i => get.translation(i))
										.join("和")}`,
								];
							}),
							"textbutton",
						],
					],
					selectButton: [1, 3],
				})
				.set("filterButton", button => {
					const player = get.player();
					return button.link.split("|").every(i => !player.skipList.includes(i));
				})
				.set("ai", button => {
					const player = get.player();
					const item = button.link;
					const skipList = item.split("|");
					const effectMap = new Map([
						["phaseJudge", -player.getVCards("j").reduce((sum, card) => sum + get.effect(player, { name: card.name }, player, player), 0)],
						["phaseDraw", -get.effect(player, { name: "wuzhong" }, player, player)],
						["phaseUse", -player.getCards("hs", card => player.hasValueTarget(card)).reduce((sum, card) => sum + player.getUseValue(card), 0)],
						["phaseDiscard", player.needsToDiscard()],
					]);
					const goon = skipList.includes("phaseUse");
					const vcard = get
						.inpileVCardList(info => info[2] === "sha")
						.filter(info => {
							const card = new lib.element.VCard({ name: "sha", nature: info[3], storage: { sbshensu: goon }, isCard: true });
							return player.hasValueTarget(card, false);
						});
					return (
						(() => {
							if (!vcard.length) {
								return 0;
							}
							return Math.max(
								...vcard.map(info => {
									const card = new lib.element.VCard({ name: "sha", nature: info[3], storage: { sbshensu: goon }, isCard: true });
									return player.getUseValue(card, false);
								})
							);
						})() + skipList.reduce((sum, name) => sum + effectMap.get(name), 0)
					);
				})
				.forResult();
			event.result = { bool: result?.bool, cost_data: list.filter(item => (result?.links ?? []).includes(item)) };
		},
		async content(event, trigger, player) {
			const cost_data = event.cost_data.map(item => item.split("|")).flat();
			const skipList = cost_data.toUniqued();
			for (const i of skipList) {
				player.skip(i);
			}
			game.log(player, "跳过了", `#y${get.translation(skipList)}`);
			let num = 0;
			let targets = [];
			while (num < event.cost_data.length) {
				num++;
				const goon = event.cost_data[num - 1].includes("phaseUse");
				const vcard = get
					.inpileVCardList(info => info[2] === "sha")
					.filter(info => {
						const card = new lib.element.VCard({
							name: "sha",
							nature: info[3],
							storage: { sbshensu: goon, sbshensu_targets: targets },
							isCard: true,
						});
						return player.hasUseTarget(card, false);
					});
				if (vcard.length > 0) {
					const [link] =
						vcard.length > 1
							? (
									await player
										.chooseButton({
											createDialog: ["神速：请选择你要视为使用的【杀】", `<div class="text center">无距离限制${goon ? "且不可被响应" : ""}</div>`, [vcard, "vcard"]],
											forced: true,
										})
										.set("ai", button => {
											const {
												player,
												infoMap: [goon, targets],
											} = get.event();
											const card = new lib.element.VCard({
												name: "sha",
												nature: button.link[3],
												storage: { sbshensu: goon, sbshensu_targets: targets },
												isCard: true,
											});
											return Math.max(...game.filterPlayer(target => player.canUse(card, target, false)).map(target => get.effect(target, card, player, player)));
										})
										.set("infoMap", [goon, targets])
										.forResult()
								).links
							: vcard;
					if (link) {
						const card = new lib.element.VCard({
							name: "sha",
							nature: link[3],
							storage: { sbshensu: goon, sbshensu_targets: targets },
							isCard: true,
						});
						const aims =
							(
								await player
									.chooseUseTarget({
										card,
										forced: true,
										addCount: false,
										nodistance: true,
									})
									.set("oncard", () => {
										const event = get.event();
										if (event.card.storage.sbshensu) {
											event.directHit.addArray(game.players);
											game.log(event.card, "不可被响应");
										}
									})
									.forResult()
							).targets ?? [];
						targets = aims || [];
						continue;
					}
				}
			}
			if (cost_data.length !== skipList.length) {
				await player.turnOver();
			}
		},
		ai: {
			directHit_ai: true,
			skillTagFilter(playe, tag, arg) {
				return arg?.card?.storage?.sbshensu;
			},
		},
		locked: false,
		mod: {
			playerEnabled(card, player, target) {
				const targets = card.storage?.sbshensu_targets;
				if (Array.isArray(targets) && targets.includes(target)) {
					return false;
				}
			},
		},
	},
	sbzhengzi: {
		audio: 2,
		trigger: { player: "phaseEnd" },
		filter(event, player) {
			if (player.isHealthy()) {
				return false;
			}
			return player.getHistory("sourceDamage").reduce((sum, evt) => sum + evt.num, 0) >= player.getHp();
		},
		frequent: true,
		async content(event, trigger, player) {
			const recoverEvent = player.recover();
			const linkEvent = player.link(false);
			const turnOverEvent = player.turnOver(false);
			await recoverEvent;
			await linkEvent;
			await turnOverEvent;
		},
	},
};

export const translate = {
	sb_xiahouyuan: "谋夏侯渊",
	sb_xiahouyuan_prefix: "谋",
	sbshensu: "神速",
	sbshensu_info: "回合开始时，你可以选择并执行以下任意项：①跳过判定阶段和摸牌阶段；②跳过摸牌阶段和出牌阶段；③跳过出牌阶段和弃牌阶段。你每选择一项，视为使用一张无距离限制的【杀】（连续使用的【杀】不可指定相同目标；若对应选项包含出牌阶段，则此【杀】不可被响应）。若你选择的项中包含重复阶段，则你将武将牌翻面。",
	sbzhengzi: "整辎",
	sbzhengzi_info: "回合结束时，若你本回合造成的伤害不少于你的体力值，则你可以回复1点体力并复原武将牌。",
	"#sbshensu1": "兵贵出奇，先夺者胜。",
	"#sbshensu2": "诸将岂不闻兵贵神速乎？",
	"#sbzhengzi1": "整军深垒，备以待敌。",
	"#sbzhengzi2": "整甲缮兵，以乘其敝。",
	"#sb_xiahouyuan:die": "若非中其奸计，吾岂会命丧贼手？",
};

export const characterTitle = {
	sb_xiahouyuan: "虎步关右",
};

export const rank = "b";

export const rarity = "rare";
