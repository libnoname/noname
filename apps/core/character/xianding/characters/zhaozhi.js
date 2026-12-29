import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhaozhi: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["dctongguan", "dcmengjie"],
	},
};

export const skill = {
	//赵直
	dctongguan: {
		audio: 2,
		trigger: {
			global: "phaseBegin",
		},
		filter(event, player) {
			return event.player.getAllHistory().find(history => history.isMe && !history.isSkipped) === event.player.getHistory() && lib.skill.dctongguan.derivation.some(skill => (player.getStorage("dctongguan")[skill] || 0) < 2);
		},
		forced: true,
		locked: false,
		logTarget: "player",
		derivation: ["dctongguan_wuyong", "dctongguan_gangying", "dctongguan_duomou", "dctongguan_guojue", "dctongguan_renzhi"],
		async content(event, trigger, player) {
			const skills = lib.skill.dctongguan.derivation.slice();
			const controls = skills.filter(skill => (player.getStorage("dctongguan")[skill] || 0) < 2);
			const choiceList = skills.map(skill => {
				let style = "";
				switch (player.getStorage("dctongguan")[skill]) {
					case 1:
						style = ' style="opacity:0.65;"';
						break;
					case 2:
						style = ' style="text-decoration:line-through; opacity:0.3;"';
						break;
				}
				const name = get.translation(lib.translate[`${skill}_ab`] || get.translation(skill).slice(0, 2));
				const count = get.cnNumber(player.getStorage("dctongguan")[skill] || 0);
				return `<div class="skill">「${name}」</div><div${style}>${get.skillInfoTranslation(skill, player, false)}（已选过${count}次）</div>`;
			});
			const target = trigger.player;
			const result = await player
				.chooseControl({
					controls,
					choiceList,
					prompt: `统观：为${get.translation(target)}选择一个属性`,
					ai: () => {
						const skillInfo = target
							.getSkills(null, false, false)
							.map(skill => get.skillInfoTranslation(skill, null, false))
							.join("");
						const choices = [];
						if (controls.includes("dctongguan_wuyong") && /你对\S{1,15}造成\S{1,10}伤害/.test(skillInfo)) {
							choices.push("dctongguan_wuyong");
						}
						if (controls.includes("dctongguan_gangying") && /回复\S{1,5}体力/.test(skillInfo) && player.getFriends().length) {
							choices.push("dctongguan_gangying");
						}
						if (controls.includes("dctongguan_duomou") && /你(可|可以)?摸\S{1,3}张牌/.test(skillInfo)) {
							choices.push("dctongguan_duomou");
						}
						if (controls.includes("dctongguan_guojue") && /(当【过河拆桥】使用|((弃置|获得)\S{1,5}其他角色\S{1,7}牌|))/.test(skillInfo)) {
							choices.push("dctongguan_guojue");
						}
						if (controls.includes("dctongguan_renzhi") && /交给\S{0,5}其他角色/.test(skillInfo) && player.getFriends().length) {
							choices.push("dctongguan_renzhi");
						}
						return choices.length ? choices.randomGet() : controls.randomGet();
					},
				})
				.set("displayIndex", false)
				.forResult();
			if (!result.control) {
				return;
			}
			const skill = result.control;
			player.localMarkSkill(skill, target, event);
			game.log(player, "为", target, "选择了", "#g一个属性");
			target.addSkill(skill);
			if (!player.storage.dctongguan) {
				player.storage.dctongguan = {};
			}
			if (!player.storage.dctongguan[skill]) {
				player.storage.dctongguan[skill] = 0;
			}
			player.storage.dctongguan[skill]++;
		},
		localMark(skill, player) {
			const name = skill;
			let info;
			if (player.marks[name]) {
				player.updateMarks();
			}
			if (lib.skill[name]) {
				info = lib.skill[name].intro;
			}
			if (!info) {
				return;
			}
			if (player.marks[name]) {
				player.marks[name].info = info;
			} else {
				player.marks[name] = player.mark(name, info);
			}
			player.updateMarks();
		},
		ai: {
			combo: "dcmengjie",
		},
		subSkill: {
			forceFinish: { charlotte: true },
			wuyong: {
				marktext: "勇",
				intro: {
					name: "武勇",
					content: "属性目标：造成伤害",
				},
				charlotte: true,
				silent: true,
				nopop: true,
			},
			gangying: {
				marktext: "刚",
				intro: {
					name: "刚硬",
					content: "属性目标：回复体力，或手牌数大于体力值",
				},
				charlotte: true,
				silent: true,
				nopop: true,
			},
			duomou: {
				marktext: "谋",
				intro: {
					name: "多谋",
					content: "属性目标：于摸牌阶段外摸牌",
				},
				charlotte: true,
				silent: true,
				nopop: true,
			},
			guojue: {
				marktext: "决",
				intro: {
					name: "果决",
					content: "属性目标：弃置或获得其他角色牌",
				},
				charlotte: true,
				silent: true,
				nopop: true,
			},
			renzhi: {
				marktext: "仁",
				intro: {
					name: "仁智",
					content: "属性目标：交给其他角色牌",
				},
				charlotte: true,
				silent: true,
				nopop: true,
			},
		},
	},
	dcmengjie: {
		audio: 2,
		trigger: {
			global: "phaseEnd",
		},
		forced: true,
		direct: true,
		locked: false,
		filter(event, player) {
			const target = event.player;
			if ((target.hasSkill("dctongguan_gangying") && (target.countCards("h") > target.hp || game.getGlobalHistory("changeHp", evt => evt.player === target && evt.getParent().name === "recover").length > 0)) || (target.hasSkill("dctongguan_wuyong") && target.getHistory("sourceDamage").length) || (target.hasSkill("dctongguan_duomou") && target.getHistory("gain", evt => evt.getParent().name === "draw" && evt.getParent("phaseDraw").name !== "phaseDraw").length)) {
				return true;
			}
			const { guojue, renzhi } = lib.skill.dcmengjie.getSpecialProperties(target);
			return (target.hasSkill("dctongguan_guojue") && guojue) || (target.hasSkill("dctongguan_renzhi") && renzhi);
		},
		getSpecialProperties(target) {
			let guojue = false;
			let renzhi = false;
			for (const current of game.filterPlayer2()) {
				if (current === target) {
					continue;
				}
				if (
					!guojue &&
					current.hasHistory("lose", evt => {
						if (evt.type === "discard") {
							return (evt.discarder || evt.getParent(2).player) === target && Boolean(evt.getl(current).cards2.length);
						}
						if (evt.type !== "gain") {
							return false;
						}
						const gainEvent = evt.getParent();
						if (gainEvent.giver || gainEvent.getParent().name === "gift") {
							return false;
						}
						const cards = gainEvent.getg(target);
						return cards.length > 0 && gainEvent.getl(current).cards2.some(card => cards.includes(card));
					})
				) {
					guojue = true;
				}
				if (
					!renzhi &&
					current.hasHistory("gain", evt => {
						if (evt.giver !== target || evt.getParent().name === "gift") {
							return false;
						}
						return Boolean(evt.cards.length);
					})
				) {
					renzhi = true;
				}
			}
			return { guojue, renzhi };
		},
		rules: [target => target.getHistory("sourceDamage").length, target => target.countCards("h") > target.hp || game.getGlobalHistory("changeHp", evt => evt.player === target && evt.getParent().name === "recover").length > 0, target => target.getHistory("gain", evt => evt.getParent().name === "draw" && evt.getParent("phaseDraw").name !== "phaseDraw").length, (target, bool) => bool, (target, bool) => bool],
		async content(event, trigger, player) {
			const target = trigger.player;
			const skills = lib.skill.dctongguan.derivation;
			const { guojue, renzhi } = lib.skill.dcmengjie.getSpecialProperties(target);
			const specialProperties = [guojue, renzhi];
			for (let index = 0; index < skills.length; index++) {
				if (!target.hasSkill(skills[index]) || !lib.skill.dcmengjie.rules[index](target, specialProperties[index - 3])) {
					continue;
				}
				switch (index) {
					case 0: {
						if (!game.hasPlayer(current => current !== player)) {
							break;
						}
						const result = await player
							.chooseTarget({
								prompt: "梦解：对一名其他角色造成1点伤害",
								forced: true,
								filterTarget: lib.filter.notMe,
								ai: target => get.damageEffect(target, player, player),
							})
							.forResult();
						if (!result.bool) {
							break;
						}
						const damageTarget = result.targets[0];
						player.logSkill("dcmengjie", damageTarget);
						await damageTarget.damage();
						break;
					}
					case 1: {
						if (!game.hasPlayer(target => target !== player && target.isDamaged())) {
							break;
						}
						const result = await player
							.chooseTarget({
								prompt: "梦解：令一名角色回复1点体力",
								filterTarget: (_card, _player, target) => target.isDamaged(),
								ai: target => get.recoverEffect(target, player, player),
							})
							.forResult();
						if (!result.bool) {
							break;
						}
						const recoverTarget = result.targets[0];
						player.logSkill("dcmengjie", recoverTarget);
						await recoverTarget.recover();
						break;
					}
					case 2:
						player.logSkill("dcmengjie");
						await player.draw(2);
						break;
					case 3: {
						if (!game.hasPlayer(target => target.hasDiscardableCards(player, "hej"))) {
							break;
						}
						const result = await player
							.chooseTarget({
								prompt: "梦解：弃置一名角色区域内至多两张牌",
								forced: true,
								filterTarget: (_card, player, target) => target.hasDiscardableCards(player, "hej"),
								ai: target => get.effect(target, { name: "guohe" }, player, player),
							})
							.forResult();
						if (!result.bool) {
							break;
						}
						const discardTarget = result.targets[0];
						player.logSkill("dcmengjie", discardTarget);
						await player.discardPlayerCard({
							target: discardTarget,
							forced: true,
							position: "hej",
							selectButton: [1, 2],
						});
						break;
					}
					case 4: {
						if (!game.hasPlayer(current => current !== player)) {
							break;
						}
						const result = await player
							.chooseTarget({
								prompt: "梦解：令一名其他角色将手牌补至上限",
								forced: true,
								filterTarget: (_card, player, target) => target !== player,
								ai: target => {
									let attitude = get.attitude(_status.event.player, target);
									if (target.hasSkillTag("nogain")) {
										attitude /= 6;
									}
									if (attitude > 2) {
										return Math.min(5, target.maxHp) - target.countCards("h");
									}
									return attitude / 3;
								},
							})
							.forResult();
						if (!result.bool) {
							break;
						}
						const drawTarget = result.targets[0];
						player.logSkill("dcmengjie", drawTarget);
						const num = Math.min(5, drawTarget.maxHp - drawTarget.countCards("h"));
						await drawTarget.draw(num);
						break;
					}
				}
				await game.delayx();
			}
		},
		ai: {
			combo: "dctongguan",
		},
	},
};

export const translate = {
	zhaozhi: "赵直",
	dctongguan: "统观",
	dctongguan_info: "一名角色的第一个回合开始时，你为其选择一项属性（每个属性至多选两次，且仅对你可见）。",
	dcmengjie: "梦解",
	dcmengjie_info: `一名角色的回合结束时，若其本回合完成了其${get.poptip("dctongguan")}属性，你执行对应效果：<ul><li>「武勇」造成伤害：对一名其他角色造成1点伤害；</li><li>「刚硬」回复体力，或手牌数大于体力值：令一名角色回复1点体力；</li><li>「多谋」于摸牌阶段外摸牌：摸两张牌；</li><li>「果决」弃置或获得其他角色的牌：弃置一名角色区域内至多两张牌；</li><li>「仁智」交给其他角色牌：令一名其他角色将手牌补至体力上限（至多摸五张）。</li></ul>`,
	dctongguan_wuyong: "武勇",
	dctongguan_wuyong_info: "任务目标：造成伤害。",
	dctongguan_gangying: "刚硬",
	dctongguan_gangying_info: "任务目标：回复体力，或手牌数大于体力值。",
	dctongguan_duomou: "多谋",
	dctongguan_duomou_info: "任务目标：于摸牌阶段外摸牌。",
	dctongguan_guojue: "果决",
	dctongguan_guojue_info: "任务目标：弃置或获得其他角色的牌。",
	dctongguan_renzhi: "仁智",
	dctongguan_renzhi_info: "任务目标：交给其他角色牌。",
	"#dctongguan1": "极目宇宙，可观如织之命数。",
	"#dctongguan2": "命河长往，唯我立于川上。",
	"#dcmengjie1": "唇舌之语，难言虚实之境。",
	"#dcmengjie2": "解梦之术，如镜中观花尔。",
	"#zhaozhi:die": "解人之梦者，犹在己梦中……",
};

export const characterTitle = {
	zhaozhi: "捕梦黄粱",
};

export const characterIntro = {
	zhaozhi: "赵直，豫章人，生于公元175年左右，死年不详，字不详。为蜀汉官方占梦者。曾预言蒋琬位极人臣、何祗48岁去世、魏延离死期不远，后果一一应验。",
};

export const rank = "am";

export const rarity = "rare";
