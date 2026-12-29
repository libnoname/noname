import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	caimao: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["olzuolian", "oljingzhou"],
	},
};

export const skill = {
	//蔡瑁
	olzuolian: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return player.getHp() > 0 && game.hasPlayer(target => target.countCards("h"));
		},
		filterTarget(card, player, target) {
			return target.countCards("h");
		},
		selectTarget() {
			return [1, get.event().player.getHp()];
		},
		usable: 1,
		multitarget: true,
		multiline: true,
		async content(event, trigger, player) {
			const targets = event.targets.sortBySeat();
			const cards = targets.slice().map(i => i.getCards("h").randomGet());
			const next = player
				.showCards(cards, get.translation(player) + "发动了【佐练】")
				.set("customButton", button => {
					const target = get.owner(button.link);
					button.querySelector(".info").innerHTML = target.getName();
				})
				.set("log", (cards, player) => [player, "展示了", cards.map(card => get.owner(card)), "的", cards])
				.set("delay_time", Math.min(targets.length * 2.5, 7.5))
				.set("closeDialog", false);
			await next;
			//videoId只有执行了事件才会有！
			const id = next.videoId;
			const update = id => {
				const dialog = get.idDialog(id);
				if (dialog) {
					const div = dialog.querySelector(".caption");
					div.innerHTML = "是否将这些牌与牌堆或弃牌堆中的属性杀交换？";
					ui.update();
				}
			};
			if (player.isOnline2()) {
				player.send(update, id);
			} else {
				update(id);
			}
			const result = await player.chooseBool().set("dialog", get.idDialog(id)).forResult();
			game.broadcastAll("closeDialog", id);
			if (!result?.bool) {
				return;
			}
			const cards_cardPile = Array.from(ui.cardPile.childNodes).filter(i => i.name == "sha" && get.nature(i, false));
			const cards_discardPile = Array.from(ui.discardPile.childNodes).filter(i => i.name == "sha" && get.nature(i, false));
			let hasFire = true;
			for (let i = 0; i < targets.length; i++) {
				let target = targets[i];
				let card = cards[i];
				let cardx;
				if (hasFire) {
					let cardxs = get.cardPile(card => {
						return card.name == "sha" && game.hasNature(card, "fire");
					});
					if (cardxs) {
						cardx = cardxs;
					} else {
						hasFire = false;
					}
				}
				if (!hasFire) {
					let cardxs = get.cardPile(card => {
						return card.name == "sha" && get.nature(card, false);
					});
					if (cardxs) {
						cardx = cardxs;
					} else {
						player.popup("杯具");
						player.chat("我属性【杀】呢？！");
						game.log("但牌堆和弃牌堆都没有属性【杀】！");
						return;
					}
				}
				if (!cardx) {
					return;
				}
				let position;
				if (cards_cardPile.includes(cardx)) {
					position = "牌堆";
					target.$throw([card], 1000);
					await target
						.lose([card], ui.cardPile)
						.set("insert_index", () => {
							return ui.cardPile.childNodes[get.event().num];
						})
						.set("num", cards_cardPile.indexOf(cardx));
				} else if (cards_discardPile.includes(cardx)) {
					position = "弃牌堆";
					await target.loseToDiscardpile(card);
				}
				game.log(target, "将", cards[i], `与${position}的`, cardx, "交换");
				await target.gain(cardx, "gain2").set("log", false);
			}
		},
		ai: {
			order: 10,
			result: {
				target(player, target) {
					//插个眼，等PZ157拯救此AI
					return 0.5 - Math.random();
				},
			},
		},
	},
	oljingzhou: {
		audio: 2,
		trigger: { player: "damageBegin3" },
		filter(event, player) {
			return player.getHp() > 0;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), [1, player.getHp()])
				.set("ai", target => {
					const player = get.event().player,
						trigger = get.event().getTrigger();
					if (trigger.hasNature() && target == player) {
						return -get.effect(target, { name: "tiesuo" }, player, player);
					}
					return get.effect(target, { name: "tiesuo" }, player, player);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			for (const i of event.targets) {
				await i.link(!i.isLinked());
			}
		},
	},
	//裴秀
	//我们三国杀也有属于自己的爽文.jpg
	olmaozhu: {
		audio: 2,
		trigger: { source: "damageBegin1" },
		filter(event, player) {
			const count = lib.skill.olmaozhu.countSkill;
			if (!player.isPhaseUsing() || count(player) <= count(event.player)) {
				return false;
			}
			const evtx = event.getParent("phaseUse");
			return !player.getHistory("sourceDamage", evt => {
				return evt.getParent("phaseUse") == evtx && count(player) > count(evt.player);
			}).length;
		},
		forced: true,
		logTarget: "player",
		async content(event, trigger, player) {
			trigger.num++;
		},
		countSkill(player) {
			return player.getSkills(null, false, false).filter(i => {
				const info = get.info(i);
				if (info) {
					if (info.charlotte) {
						return get.plainText(get.translation(`${i}_info`)).length > 0;
					}
					return true;
				}
				return false;
			}).length;
		},
		mod: {
			cardUsable(card, player, num) {
				if (card.name == "sha") {
					return num + lib.skill.olmaozhu.countSkill(player);
				}
			},
			maxHandcard(player, num) {
				return num + lib.skill.olmaozhu.countSkill(player);
			},
		},
	},
	oljinlan: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			const count = lib.skill.olmaozhu.countSkill;
			return player.countCards("h") < Math.max(...game.filterPlayer().map(i => count(i)));
		},
		manualConfirm: true,
		prompt() {
			const count = lib.skill.olmaozhu.countSkill;
			return "将手牌数摸至" + get.cnNumber(Math.max(...game.filterPlayer().map(i => count(i)))) + "张";
		},
		usable: 1,
		async content(event, trigger, player) {
			const count = lib.skill.olmaozhu.countSkill;
			await player.drawTo(Math.max(...game.filterPlayer().map(i => count(i))));
		},
		ai: {
			order: 0.000000114514191981,
			result: { player: 1 },
		},
	},
};

export const translate = {
	olmaozhu: "茂著",
	olmaozhu_info: "锁定技。①你的手牌上限和使用【杀】的额定次数+X（X为你拥有的技能数）。②当你于出牌阶段首次对技能数小于你的角色造成伤害时，此伤害+1。",
	oljinlan: "尽览",
	oljinlan_info: "出牌阶段限一次，你可以将手牌数摸至Y张（Y为场上技能数最多的角色的技能数）。",
	oljinlan_append: '<span style="font-family: yuanli"><li><span style="text-decoration: line-through;">补丁×</span>注意事项：<br>拥有Charlotte标签但拥有技能描述的技能和持有的战法计入〖茂著〗〖尽览〗的技能数计算</span>',
	caimao: "蔡瑁",
	olzuolian: "佐练",
	olzuolian_tag: "展示牌",
	olzuolian_info: "出牌阶段限一次，你可以选择至多X名有手牌的角色（X为你的体力值），你随机展示这些角色的各一张手牌，然后你可以令这些角色依次将展示牌与牌堆和弃牌堆中的属性【杀】进行交换。",
	oljingzhou: "精舟",
	oljingzhou_info: "当你受到伤害时，你可以选择至多X名角色（X为你的体力值）这些角色中处于/未处于连环状态的角色重置/横置武将牌。",
	"#oljingzhou1": "艨艟连江，敌必不战自退。",
	"#oljingzhou2": "精舟锐进，直捣孙家老巢。",
	"#olzuolian1": "有我操练水军，曹公大可放心！",
	"#olzuolian2": "好！儿郎们很有精神！",
	"#caimao:die": "丞相，末将忠心耿耿呀……",
};

export const characterTitle = {
	caimao: "蛟海腾云",
};

export const characterIntro = {
	caimao: "蔡瑁，字德珪，生卒年不详。襄阳蔡州人，东汉末年荆州名士。少年时与曹操交好。初平元年（公元190年），刘表为荆州刺史。时宗贼猖獗，蔡瑁协助刘表诛杀宗贼，平定荆州之地，蔡瑁因此得刘表重用，并在刘表任镇南将军时担任他的军师。刘表病亡后，蔡瑁拥护刘表幼子刘琮继位，并逼迫他投降南征的曹操。蔡瑁在曹操麾下历任从事中郎、司马、长水校尉，受封汉阳亭侯。",
};

export const rank = "bp";

export const rarity = "rare";
