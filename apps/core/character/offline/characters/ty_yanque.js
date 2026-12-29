import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ty_yanque: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["tysiji", "tycangshen"],
		names: "null|null",
	},
};

export const skill = {
	tysiji: {
		trigger: { global: "phaseEnd" },
		filter(event, player) {
			if (
				!event.player.hasHistory("lose", evt => {
					const evtx = evt.relatedEvent || evt.getParent();
					return !["useCard", "respond"].includes(evtx.name);
				})
			) {
				return false;
			}
			return (
				player.countCards("hes") &&
				player.canUse(
					{
						name: "sha",
						nature: "stab",
					},
					event.player,
					false
				)
			);
		},
		direct: true,
		clearTime: true,
		async content(event, trigger, player) {
			const next = player.chooseToUse();
			next.set("openskilldialog", `${get.translation(event.name)}：是否将一张牌当作刺【杀】对${get.translation(trigger.player)}使用？`);
			next.set("norestore", true);
			next.set("_backupevent", `${event.name}_backup`);
			next.set("custom", {
				add: {},
				replace: { window() {} },
			});
			next.backup(`${event.name}_backup`);
			next.set("targetRequired", true);
			next.set("complexSelect", true);
			next.set("complexTarget", true);
			next.set("filterTarget", function (card, player, target) {
				const { sourcex } = get.event();
				if (target !== sourcex && !ui.selected.targets.includes(sourcex)) {
					return false;
				}
				return lib.filter.targetEnabled.apply(this, arguments);
			});
			next.set("sourcex", trigger.player);
			next.set("addCount", false);
			next.set("logSkill", event.name);
			await next;
		},
		subSkill: {
			backup: {
				filterCard(card) {
					return get.itemtype(card) === "card";
				},
				viewAs: {
					name: "sha",
					nature: "stab",
				},
				selectCard: 1,
				position: "hes",
				ai1(card) {
					return 7 - get.value(card);
				},
				log: false,
			},
		},
	},
};

export const translate = {
	ty_yanque: "阎鹊",
	tysiji: "伺机",
	tysiji_info: "其他角色回合结束时，若其本回合不因使用或打出而失去过牌，你可以将一张牌当无距离限制的刺【杀】对其使用。",
};

export const characterTitle = {
	ty_yanque: "神出鬼没",
};

export const characterIntro = {
	ty_yanque: "刘备率蜀汉雄狮伐吴，途经诸乡。沿途黎庶咸感其仁德之召，箪食壶浆，夹道以迎。刘备屯军修整之际，亦不缀微服私访，察民情、恤疾苦，每以温语慰问，布施恩泽于四方。一日夜阑人静，玄德公自外回营，行至幽深之处，忽逢数名刺客，皆头戴乌鹊之冠，身披轻捷之裳。骤然暴起，意图行刺。虽侍卫忠勇奋激，终因寡不敌众，难以抵挡。玄德公亦年岁已高，此刻难以匹敌。",
};

export const rank = "bp";

export const rarity = "rare";
