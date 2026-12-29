import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	caosong: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["cslilu", "csyizheng"],
	},
};

export const skill = {
	cslilu: {
		audio: 2,
		trigger: { player: "phaseDrawBegin1" },
		filter(event, player) {
			return !event.numFixed;
		},
		check(event, player) {
			return Math.min(player.maxHp, 5) - player.countCards("h") > 3 || game.hasPlayer(current => current !== player && get.attitude(player, current) > 0);
		},
		async content(event, trigger, player) {
			trigger.changeToZero();
			await player.drawTo(Math.min(player.maxHp, 5));
			const handCount = player.countCards("h");
			if (!handCount) {
				return;
			}
			let prompt = "将至少一张手牌交给一名其他角色";
			const markCount = player.countMark("cslilu");
			if (markCount < handCount) {
				if (markCount > 0) {
					prompt += `。若给出的牌数大于${get.cnNumber(markCount)}张，则你`;
				} else {
					prompt += "，并";
				}
				prompt += "加1点体力上限并回复1点体力";
			}
			const hasBeneficiary = game.hasPlayer(current => current !== player && get.attitude(player, current) > 0 && !current.hasSkillTag("nogain") && !current.hasJudge("lebu"));
			const goon = hasBeneficiary && markCount < handCount ? markCount + 1 : 1;
			const result = await player
				.chooseCardTarget({
					prompt,
					filterCard: true,
					filterTarget: lib.filter.notMe,
					selectCard: [1, Infinity],
					forced: true,
					ai1: card => {
						if (ui.selected.cards.length >= _status.event.goon) {
							return 0;
						}
						if (get.tag(card, "damage") && game.hasPlayer(current => current !== player && get.attitude(player, current) > 0 && !current.hasSkillTag("nogain") && !current.hasJudge("lebu") && current.hasValueTarget(card))) {
							return 1;
						}
						return 1 / Math.max(0.1, get.value(card));
					},
					ai2: target => Math.sqrt(5 - Math.min(4, target.countCards("h"))) * get.attitude(_status.event.player, target),
					allowChooseAll: true,
				})
				.set("goon", goon)
				.forResult();
			if (!result.bool) {
				return;
			}
			const currentMarkCount = player.countMark("cslilu");
			const giveEvent = player.give(result.cards, result.targets[0]);
			let gainMaxHpEvent;
			let recoverEvent;
			if (result.cards.length > currentMarkCount) {
				gainMaxHpEvent = player.gainMaxHp();
				recoverEvent = player.recover();
			}
			player.storage.cslilu = result.cards.length;
			player.markSkill("cslilu");
			await giveEvent;
			if (gainMaxHpEvent) {
				await gainMaxHpEvent;
				await recoverEvent;
			}
		},
	},
	csyizheng: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget: lib.filter.notMe,
					ai: target => {
						if (target.isTurnedOver() || target.hasJudge("lebu")) {
							return 0;
						}
						return get.attitude(_status.event.player, target) * Math.max(0, target.countCards("h") - 2);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			player.storage.csyizheng2 = target;
			player.addTempSkill("csyizheng2", { player: "phaseBegin" });
		},
		ai: {
			combo: "cslilu",
		},
	},
	csyizheng2: {
		audio: "csyizheng",
		trigger: {
			global: ["recoverBegin", "damageBegin1"],
		},
		forced: true,
		charlotte: true,
		sourceSkill: "csyizheng",
		logTarget(event) {
			return event.name === "damage" ? event.source : event.player;
		},
		filter(event, player) {
			const target = lib.skill.csyizheng2.logTarget(event);
			if (target !== player.storage.csyizheng2) {
				return false;
			}
			return player.maxHp > target.maxHp;
		},
		async content(event, trigger, player) {
			await player.loseMaxHp();
			trigger.num++;
		},
		mark: "character",
		intro: {
			content: "$造成伤害或回复体力时，若你的体力上限大于其，则你减1点体力上限，然后此伤害/回复量+1",
		},
	},
};

export const translate = {
	caosong: "曹嵩",
	cslilu: "礼赂",
	cslilu_info: "摸牌阶段，你可以放弃摸牌，改为将手牌摸至X张（X为你的体力上限和5中的最小值），然后将至少一张手牌交给一名其他角色。若你以此法给出的牌数大于你上次以此法给出的牌数，则你加1点体力上限并回复1点体力。",
	csyizheng: "翊正",
	csyizheng2: "翊正",
	csyizheng_info: "结束阶段开始时，你可以选择一名其他角色。你的下回合开始前，当该角色造成伤害或回复体力时，若其体力上限小于你，则你减1点体力上限，且令此伤害值/回复值+1。",
	"#cslilu1": "乱狱滋丰，以礼赂之。",
	"#cslilu2": "微薄之礼，聊表敬意！",
	"#csyizheng1": "玉树盈阶，望子成龙！",
	"#csyizheng2": "择善者，翊赞季兴。",
	"#caosong:die": "孟德，勿忘汝父之仇！",
};

export const characterTitle = {
	caosong: "依权弼子",
};

export const characterIntro = {
	caosong: "曹嵩（？—194年），字巨高，沛郡谯县（今安徽省亳州市）人。东汉大臣，大长秋曹腾的养子，曹操之父亲。门荫入仕，历任司隶校尉、鸿胪卿、大司农，位列九卿，位高权重。中平四年（187年），靠着贿赂中官，出任太尉，位列三公。中平五年（188年），受累于黄巾之乱，坐罪免官。兴平元年（194年），投奔兖州牧曹操，遇害于徐州。延康元年（220年），追尊魏国太王。曹魏建立后，追尊皇帝，谥号为太。",
};

export const rank = "am";

export const rarity = "epic";
