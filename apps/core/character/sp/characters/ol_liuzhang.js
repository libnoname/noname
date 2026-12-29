import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_liuzhang: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["olfengwei", "olzonghu"],
	},
};

export const skill = {
	//OL刘璋
	olfengwei: {
		audio: 2,
		trigger: { global: "roundStart" },
		forced: true,
		async content(event, trigger, player) {
			const nums = Array.from({ length: 5 }).map((_, i) => get.cnNumber(i + 1) + "张");
			const result = await player
				.chooseControl(nums)
				.set("prompt", "奉蔚：请选择摸牌数")
				.set("ai", () => get.event().controls.at(-1))
				.forResult();
			player.addTempSkill("olfengwei_debuff", "roundStart");
			const next = player.draw(result.index + 1);
			next.gaintag.add("olfengwei_debuff");
			await next;
		},
		subSkill: {
			debuff: {
				charlotte: true,
				trigger: {
					player: ["damageBegin3", "phaseDrawBefore"],
				},
				filter(event, player) {
					if (event.name == "damage" && !event.card) {
						return false;
					}
					return player.hasCard(card => card.hasGaintag("olfengwei_debuff"), "h");
				},
				forced: true,
				async content(event, trigger, player) {
					if (trigger.name == "damage") {
						trigger.num++;
					} else {
						trigger.cancel();
					}
				},
				onremove(player, skill) {
					player.removeGaintag(skill);
				},
			},
		},
	},
	olzonghu: {
		audio: 2,
		enable: "chooseToUse",
		filter(event, player) {
			if (player.countCards("he") < Math.min(3, game.roundNumber)) {
				return false;
			}
			if (event.type == "wuxie" || player.hasSkill("olzonghu_used")) {
				return false;
			}
			for (var name of ["sha", "shan"]) {
				if (event.filterCard({ name: name, isCard: true }, player, event)) {
					return true;
				}
			}
			return false;
		},
		chooseButton: {
			dialog(event, player) {
				var vcards = [];
				for (var name of ["sha", "shan"]) {
					var card = { name: name, isCard: true };
					if (event.filterCard(card, player, event)) {
						vcards.push(["基本", "", name]);
					}
				}
				var dialog = ui.create.dialog("宗护", [vcards, "vcard"], "hidden");
				dialog.direct = true;
				return dialog;
			},
			backup(links, player) {
				return {
					filterTarget: lib.filter.notMe,
					selectTarget: 1,
					filterCard: true,
					selectCard() {
						const count = Math.min(3, game.roundNumber);
						return [count, count];
					},
					position: "he",
					lose: false,
					discard: false,
					visible: false,
					popname: true,
					ignoreMod: true,
					viewAs: {
						name: links[0][2],
						suit: "none",
						number: "none",
						isCard: true,
					},
					log: false,
					ai1(card) {
						return 1 / (1.1 + Math.max(-1, get.value(card)));
					},
					ai2(target) {
						const att = get.attitude(get.player(), target);
						if (att <= 0) {
							return false;
						}
						if (target.hasSkillTag("nogain")) {
							return 0;
						}
						if (ui.selected.cards.length && ui.selected.cards[0].name == "du") {
							return target.hasSkillTag("nodu") ? 0 : -10;
						}
						if (target.hasJudge("lebu")) {
							return 0;
						}
						const nh = target.countCards("h");
						return Math.max(1, 5 - nh);
					},
					async precontent(event, trigger, player) {
						player.addTempSkill("olzonghu_used");
						const skill = "olzonghu";
						const cards = event.result.cards.slice(0);
						const target = event.result.targets[0];
						delete event.result.cards;
						player.logSkill(skill);
						await player.give(cards, target, false);
						const viewAs = get.autoViewAs({
							name: event.result.card.name,
							isCard: true,
						});
						game.broadcastAll(
							(viewAs, skill) => {
								lib.skill[`${skill}_backup2`].viewAs = viewAs;
							},
							viewAs,
							skill
						);
						const evt = event.getParent();
						evt.set("_backupevent", `${skill}_backup2`);
						evt.set("openskilldialog", `请选择${get.translation(event.result.card.name)}的目标`);
						evt.backup(`${skill}_backup2`);
						evt.set("norestore", true);
						evt.set("custom", {
							add: {},
							replace: { window() {} },
						});
						evt.goto(0);
					},
				};
			},
			prompt(links, player) {
				return `宗护：将${Math.min(3, game.roundNumber)}张牌交给一名其他角色，视为使用一张【${get.translation(links[0][2])}】`;
			},
		},
		ai: {
			order(item, player) {
				let event = get.event();
				if (!game.hasPlayer(current => current != player && get.attitude(player, current) > 0) && game.roundNumber > 2) {
					return 0;
				}
				if (event.filterCard({ name: "sha" }, player, event)) {
					if (
						!player.hasShan() &&
						!game.hasPlayer(function (current) {
							return player.canUse("sha", current) && current.hp == 1 && get.effect(current, { name: "sha" }, player, player) > 0;
						})
					) {
						return 0;
					}
					return 2.95;
				}
				return 1;
			},
			respondSha: true,
			respondShan: true,
			skillTagFilter(player, tag, arg) {
				if (arg === "respond" || player.hasSkill("olzonghu_used")) {
					return false;
				}
			},
			result: {
				player: 1,
			},
		},
		subSkill: {
			backup2: {
				filterCard: () => false,
				selectCard: -1,
				log: false,
			},
			used: {
				charlotte: true,
				mark: true,
				onremove: true,
				intro: {
					content: "本回合已发动",
				},
			},
		},
	},
};

export const translate = {
	ol_liuzhang: "OL刘璋",
	ol_liuzhang_prefix: "OL",
	olfengwei: "奉蔚",
	olfengwei_info: "锁定技，每轮开始时，你摸至多五张牌。若你有本轮获得的“奉蔚”牌，则你跳过摸牌阶段且受到牌造成的伤害+1。",
	olzonghu: "宗护",
	olzonghu_info: "每回合限一次，当你需要使用【杀】或【闪】时，你可以将X张牌交给一名其他角色，视为使用之（X为游戏轮数且至多为3）。",
	"#olfengwei1": "我辈怀璧，恐难虞其罪。",
	"#olfengwei2": "益州地大物博，必为虎狼所觊。",
	"#olzonghu1": "国祚不败，作那守户之犬又怎样？",
	"#olzonghu2": "先父继我以大任，望诸君共保基业。",
	"#ol_liuzhang:die": "刘备呀刘备，我怎么就信了你！",
};

export const characterTitle = {
	ol_liuzhang: "求仁失益",
};

export const rank = "b";

export const rarity = "rare";
