import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_shen_jiangwei: {
		sex: "male",
		group: "shen",
		hp: 4,
		skills: ["mbtiantao", "mbxinghun", "mbshenpei"],
	},
};

export const skill = {
	//手杀神姜维
	mbtiantao: {
		audio: 2,
		trigger: {
			player: "phaseJieshuBegin",
		},
		forced: true,
		async content(event, trigger, player) {
			const position = ["h", "e", "j"]; //.filter(pos => player.countDiscardableCards(player, pos)),
			const map = { h: "手牌区", e: "装备区", j: "判定区" };
			let list = position.map(i => map[i]);
			let result;
			result = await player
				.chooseControl({ controls: list })
				.set("prompt", `###${get.translation(event.name)}：选择一个区域并弃置其中所有牌###然后选择弃置任意名其他角色对应区域内的各一张牌。`)
				.set("ai", (event, player) => {
					const targets = game.filterPlayer(current => current !== player);
					const { position, controls } = get.event();
					const list = {};
					for (const pos of position) {
						let info = targets
							.filter(target => target.countDiscardableCards(player, pos))
							.reduce((sum, target) => {
								const eff = get.effect(target, { name: "guohe_copy", position: pos }, player, player);
								return eff > 0 ? sum + eff : sum;
							}, 0);
						list[pos] = info - (pos === "j" ? -1 : 1) * get.value(player.getDiscardableCards(player, pos));
					}
					let choice = Object.entries(list).sort((a, b) => b[1] - a[1])[0];
					return { h: "手牌区", e: "装备区", j: "判定区" }[choice[0]];
				})
				.set("position", position)
				.forResult();
			if (!result?.control || result.control === "cancel2") {
				return;
			}
			const pos = { 手牌区: "h", 装备区: "e", 判定区: "j" }[result.control];
			let doneList = new Map();
			result = await player.modedDiscard(player.getCards(pos)).forResult();
			if (result?.cards?.length) {
				doneList.set(player, result.cards);
			}
			if (game.hasPlayer(current => current != player && current.hasDiscardableCards(player, pos))) {
				result = await player
					.chooseTarget({
						prompt: `天涛：选择任意名其他角色，弃置其${{ h: "手牌区", e: "装备区", j: "判定区" }[pos]}内的一张牌`,
						filterTarget(card, player, target) {
							return player != target && target.hasDiscardableCards(player, get.event().pos);
						},
						selectTarget: [1, Infinity],
						ai(target) {
							const { pos, player } = get.event();
							return get.effect(target, { name: "guohe_copy", position: pos }, player, player);
						},
						forced: true,
					})
					.set("pos", pos)
					.forResult();
				if (result?.bool && result.targets?.length) {
					const targets = result.targets;
					player.line(targets);
					for (const target of targets) {
						result = await player.discardPlayerCard({ target, position: pos, forced: true }).forResult();
						if (result?.bool && result.links?.length) {
							doneList.set(target, result.links);
						}
					}
				}
			}
			if ([...doneList.keys()].length) {
				const targets = [...doneList.entries()].filter(([_, cards]) => !cards.some(card => get.name(card) === "sha")).map(([target]) => target);
				await game.doAsyncInOrder(targets.sortBySeat(), async target => target.loseHp());
			}
		},
	},
	mbxinghun: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		manualConfirm: true,
		async content(event, trigger, player) {
			const num = 5;
			const cards = get.cards(num, true);
			let result = await player
				.chooseToMove_new("星魂：选择任意张手牌进行交换", true)
				.set("list", [
					["牌堆顶的牌", cards],
					["你的手牌", player.getCards("h")],
				])
				.set("filterMove", (from, to, moved) => typeof to !== "number")
				.set("processAI", list => {
					const player = get.player();
					let cards = list
						.map(i => i[1])
						.flat()
						.sort((a, b) => get.value(b, player) - get.value(a, player));
					let sha = cards.filter(card => get.name(card, player) === "sha");
					cards.removeArray(sha);
					const hs = [];
					let num = Math.ceil(sha.length / 2);
					if (num <= player.countCards("h")) {
						hs.addArray(sha.slice(0, num));
						sha.removeArray(hs);
					}
					if (hs.length < player.countCards("h")) {
						hs.addArray(cards.slice(0, player.countCards("h") - hs.length));
						cards.removeArray(hs);
					}
					const top = sha.concat(cards);
					return [top, hs];
				})
				.forResult();
			if (result?.bool) {
				await game
					.loseAsync({
						player,
						cards: result.moved.flat(),
						moved: result.moved,
					})
					.setContent(async (event, trigger, player) => {
						const { cards, moved } = event;
						const hs = player.getCards("h");
						const gain = moved[1].filter(card => !hs.includes(card));
						const puts = moved[0].filter(card => hs.includes(card));
						const originPile = cards.slice().removeArray(hs);
						//将手牌中有变动的和牌堆顶的牌送入处理区
						if (puts.length) {
							player.$throw(puts.length, 1000);
							await player.lose(puts, ui.ordering).set("getlx", false);
						}
						await game.cardsGotoOrdering(originPile);
						//手牌部分
						if (gain.length) {
							await player.gain(gain, "draw").set("getlx", false);
							//调整手牌顺序
							/*player.getCards("h").forEach(i => i.goto(ui.special));
							player.directgain(moved[1].slice().reverse(), false);*/
						}
						//牌堆部分
						await game.cardsGotoPile(moved[0].slice().reverse(), ["insert_card", true]);
						//知情牌
						game.addCardKnower(moved[0], player);
					});
			}
			if (!game.hasPlayer(current => current !== player)) {
				return;
			}
			result = await player
				.chooseTarget(`星魂：选择一名其他角色，令其展示牌堆顶和你的手牌共计${get.cnNumber(num)}张牌`, true)
				.set("filterTarget", (_, player, target) => target !== player)
				.set("ai", target => {
					const { player } = get.event();
					return get.effect(target, { name: "sha" }, player, player);
				})
				.forResult();
			if (result?.bool && result.targets?.length) {
				const [target] = result.targets;
				player.line(target, "thunder");
				let showCards = [];
				const top = get.cards(5, true);
				if (player.countCards("h")) {
					const dialog = [];
					dialog.push("星魂：请选择五张牌");
					dialog.add(`<div class="text center">${get.translation(player)}的手牌</div>`);
					if (target.hasSkillTag("viewHandcard", null, player, true)) {
						dialog.push(player.getCards("h"));
					} else {
						dialog.push([player.getCards("h"), "blank"]);
					}
					dialog.addArray([`<div class="text center">牌堆顶</div>`, [top, "blank"]]);
					const result = await target
						.chooseButton(5, true)
						.set("createDialog", dialog)
						.set("top", top)
						.set("target", player)
						.set("ai", () => Math.random())
						.forResult();
					showCards = result?.links || [];
				} else {
					showCards = top;
				}
				await target
					.showCards(showCards, `${get.translation(target)}因【${get.translation(event.name)}】展示`)
					.set("customButton", (button, event) => {
						if (event.top?.includes(button.link)) {
							game.createButtonCardsetion("牌堆顶", button);
						}
					})
					.set("top", top)
					.set("delay_time", 5);
				if (showCards.some(card => get.name(card) === "sha")) {
					let sha = showCards.filter(card => get.name(card) === "sha");
					while (sha.length) {
						let card = sha.shift();
						if (player.canUse(card, target, false, false)) {
							if (top.includes(card)) {
								top.remove(card);
							}
							await player.useCard(card, target, false);
						}
					}
				}
			}
		},
		ai: {
			order(item, player) {
				if (player.countCards("hs", card => get.tag(card, "draw"))) {
					return 1;
				}
				return 20;
			},
			result: {
				player(player) {
					if (!game.hasPlayer(current => current !== player && get.effect(current, { name: "sha" }, player, player) > 0)) {
						return 0;
					}
					return 1;
				},
			},
		},
	},
	mbshenpei: {
		audio: 2,
		limited: true,
		skillAnimation: true,
		animationColor: "metal",
		derivation: ["mbhuitian"],
		trigger: {
			player: "dying",
		},
		check(event, player) {
			return !player.canSave(player) || player.countCards("hs", card => get.tag(card, "save")) <= -player.hp;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const num = game.getAllGlobalHistory("everything", evt => {
				if (evt.name !== "dying" || evt.player !== player) {
					return false;
				}
				return true;
			}).length;
			if (num > 0) {
				await player.recover(num);
				if (!game.hasPlayer(current => current != player)) return;
				const result = await player
					.chooseTarget(`神霈：选择一名其他角色对其造成${num}点雷电伤害`, true, lib.filter.notMe)
					.set("ai", target => {
						const { player } = get.event();
						return get.damageEffect(target, player, player, "thunder");
					})
					.forResult();
				if (result?.bool && result.targets?.length) {
					player.line(result.targets, "thunder");
					await result.targets[0].damage(num, "thunder");
				}
			}
			await player.addSkills("mbhuitian");
		},
	},
	mbhuitian: {
		audio: 4,
		trigger: {
			global: ["roundStart", "phaseEnd"],
		},
		filter(event, player, name) {
			if (name === "roundStart") {
				return player.hasAllHistory("useSkill", evt => evt.skill === "mbhuitian");
			}
			return event.player.getHp() > player.getHp();
		},
		async cost(event, trigger, player) {
			if (event.triggername === "roundStart") {
				event.result = {
					bool: true,
					die: true,
				};
			} else {
				event.result = await player
					.chooseBool(get.prompt2(event.skill))
					.set(
						"choice",
						(() => {
							if (player.hasAllHistory("useSkill", evt => evt.skill === "mbhuitian")) {
								return true;
							} else if (player.hp > 0 && player.hp < 3 && player.countCards("hes") < 3) {
								return true;
							} else if (trigger.player.getHistory().isRound) {
								return true;
							}
							return false;
						})()
					)
					.forResult();
			}
		},
		logAudio: (a, b, c, d, costResult) => (costResult.die ? ["mbhuitian3.mp3", "mbhuitian4.mp3"] : 2),
		async content(event, tigger, player) {
			if (event.triggername === "roundStart") {
				await player.die();
			} else {
				await player.draw();
				player.insertPhase(event.name);
			}
		},
	},
};

export const translate = {
	mb_shen_jiangwei: "手杀神姜维",
	mb_shen_jiangwei_prefix: "手杀神",
	mbtiantao: "天涛",
	mbtiantao_info: "锁定技，结束阶段，你选择一个区域并弃置其中所有牌，然后依次弃置任意名其他角色相同区域各一张牌，因此弃置牌且未弃置【杀】的角色失去1点体力。",
	mbxinghun: "星魂",
	mbxinghun_info: "出牌阶段限一次，你可以观看牌堆顶五张牌，用任意张手牌与其中的等量张牌进行交换并任意排序，然后你令一名其他角色展示你的手牌与牌堆顶的共计五张牌，你对其依次使用其中的【杀】。",
	mbshenpei: "神霈",
	mbshenpei_info: `限定技，当你进入濒死状态时，你可以回复X点体力(X为你本局游戏进入过濒死状态的次数)，然后对一名其他角色造成等量点雷电伤害并获得${get.poptip("mbhuitian")}。`,
	mbhuitian: "回天",
	mbhuitian_info: "一名角色的回合结束时，若其体力值大于你，你可以摸一张牌并执行一个额外的回合。每轮开始时，若你发动过此技能，你死亡。",
	"#mbxinghun1": "仰观紫微知兴替，俯察将星照铁衣。",
	"#mbxinghun2": "既晓九星所向，傲破万难独前。",
	"#mbtiantao1": "以此天穹之水，涤瑕荡秽。",
	"#mbtiantao2": "心怀浊恶之徒，岂能成神雨之清？",
	"#mbshenpei1": "雄山峻壑终踏过，须信寒过总是春。",
	"#mbshenpei2": "世有云霓之望，维必借天馈之！",
	"#mbhuitian1": "胸怀赤义，敢问苍天争命数！",
	"#mbhuitian2": "但凭天数，偏立腹地逆乾坤！",
	"#mbhuitian3": "何妨后人评说，维自无愧苍生。",
	"#mbhuitian4": "山河依在，碧血长流！",
	"#mb_shen_jiangwei:die": "身陨何妨作星斗，与日同天卫九州。",
};

export const characterTitle = {
	mb_shen_jiangwei: "万民承霖",
};

export const rank = "a";

export const rarity = "legend";
