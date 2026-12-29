import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wuanguo: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["diezhang", "duanwan"],
	},
};

export const skill = {
	//武安国
	diezhang: {
		audio: 2,
		locked: false,
		zhuanhuanji(player, skill) {
			if (!player.storage.duanwan) {
				player.storage[skill] = !player.storage[skill];
			}
		},
		trigger: { global: ["eventNeutralized", "shaMiss"] },
		filter(event, player) {
			if (player.hasSkill("diezhang_used")) {
				return false;
			}
			if (event.type !== "card") {
				return false;
			}
			const evt = event._neutralize_event;
			const user = event.player;
			let responder;
			if (event.name === "sha") {
				responder = event.target;
			} else {
				if (evt.type !== "card") {
					return false;
				}
				responder = evt.player;
			}
			if (!player.storage.diezhang) {
				if (user !== player || responder === player) {
					return false;
				}
				return player.countDiscardableCards(player, "he") > 0 && player.canUse("sha", responder, false);
			}
			if (user === player || responder !== player) {
				return false;
			}
			return player.canUse("sha", user, false);
		},
		async cost(event, trigger, player) {
			const evt = trigger._neutralize_event;
			const user = trigger.player;
			const responder = trigger.name === "sha" ? trigger.target : evt.player;
			const num = player.storage.duanwan ? 2 : 1;
			const target = player.storage.diezhang ? user : responder;
			const next = player.storage.diezhang
				? player.chooseBool({
						prompt: get.prompt("diezhang", target),
						prompt2: `摸${get.cnNumber(num)}张牌，视为对其使用一张【杀】`,
						ai() {
							return get.event().goon;
						},
					})
				: player
						.chooseToDiscard({
							prompt: get.prompt("diezhang", target),
							prompt2: `弃置一张牌，视为对其使用${get.cnNumber(num)}张【杀】`,
							position: "he",
							ai(card) {
								return get.event().goon ? 6 - get.value(card) : 0;
							},
						})
						.set("chooseonly", true);
			next.set("goon", get.effect(target, { name: "sha" }, player, player) > 0);
			event.result = await next.forResult();
			event.result.targets = [target];
			event.result.cost_data = {
				num,
			};
		},
		logTarget: "targets",
		async content(event, trigger, player) {
			if (player.storage.duanwan) {
				player.addTempSkill("diezhang_used");
			}
			player.changeZhuanhuanji("diezhang");

			const target = event.targets[0];
			const num = event.cost_data.num;
			if (!event.cards?.length) {
				await player.draw({
					num,
					nodelay: true,
				});
				await player.useCard({
					card: get.autoViewAs({ name: "sha", isCard: true }),
					targets: [target],
					addCount: false,
				});
				return;
			}
			await player.discard({ cards: event.cards });
			for (let i = 0; i < num; ++i) {
				await player.useCard({
					card: get.autoViewAs({ name: "sha", isCard: true }),
					targets: [target],
					addCount: false,
				});
			}
		},
		marktext: "☯",
		mark: true,
		intro: {
			content(storage, player) {
				const cnNum = get.cnNumber(player.storage.duanwan ? 2 : 1);
				if (storage) {
					return `当其他角色使用牌被你抵消后，你可以摸${cnNum}张牌，视为对其使用一张【杀】。`;
				}
				return `当你使用牌被其他角色抵消后，你可以弃置一张牌，视为对其使用${cnNum}张【杀】。`;
			},
		},
		mod: {
			cardUsable(card, player, num) {
				if (!player.storage.duanwan && card.name === "sha") {
					return num + 1;
				}
			},
		},
		subSkill: { used: { charlotte: true } },
	},
	duanwan: {
		audio: 2,
		enable: "chooseToUse",
		skillAnimation: true,
		animationColor: "soil",
		limited: true,
		filter(event, player) {
			return event.type === "dying" && player === event.dying;
		},
		async content(event, trigger, player) {
			player.changeZhuanhuanji("diezhang");
			player.awakenSkill(event.name);
			const num = 2 - player.hp;
			if (num > 0) {
				await player.recover({ num });
			}
		},
		ai: {
			save: true,
			skillTagFilter(player, tag, target) {
				return player === target;
			},
			result: { player: 1 },
		},
	},
};

export const translate = {
	wuanguo: "武安国",
	diezhang: "叠嶂",
	diezhang_info: "转换技。①出牌阶段，你使用【杀】的次数上限+1。②阳：当你使用牌被其他角色抵消后，你可以弃置一张牌，视为对其使用X张【杀】；阴：当其他角色使用牌被你抵消后，你可以摸X张牌，视为对其使用一张【杀】（X为1）。",
	duanwan: "断腕",
	duanwan_info: `限定技，当你处于濒死状态时，你可以将体力回复至2点，然后删除〖叠嶂①〗和当前转换技状态的〖叠嶂②〗分支，并将${get.poptip("diezhang")}修改为“每回合限一次”且将X修改为2。`,
	"#diezhang1": "某家这大锤，舞起来那叫一个万夫莫敌。",
	"#diezhang2": "贼吕布何在？某家来取汝性命了！",
	"#duanwan1": "好你个吕奉先，竟敢卸我膀子！",
	"#duanwan2": "汝这匹夫，为何往手腕上招呼？",
	"#wuanguo:die": "吕奉先，你给某家等着！",
};

export const dynamicTranslate = {
	diezhang(player) {
		const bool = player.storage.diezhang;
		let cnNum = get.cnNumber(player.storage.duanwan ? 2 : 1);
		let yang = "当你使用牌被其他角色抵消后，你可以弃置一张牌，视为对其使用" + cnNum + "张【杀】",
			yin = "当其他角色使用牌被你抵消后，你可以摸" + cnNum + "张牌，视为对其使用一张【杀】";
		if (bool) {
			if (player.storage.duanwan) {
				yang = `<span style="text-decoration: line-through; ">${yang}</span>`;
			}
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			if (player.storage.duanwan) {
				yin = `<span style="text-decoration: line-through; ">${yin}</span>`;
			}
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = player.storage.duanwan ? "" : "①出牌阶段，你使用【杀】的次数上限+1。②",
			end = "。";
		start += "转换技。" + (player.storage.duanwan ? "每回合限一次，" : "");
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
};

export const characterTitle = {
	wuanguo: "虎口折腕",
};

export const characterIntro = {
	wuanguo: "武安国，历史小说《三国演义》中人物，是北海太守孔融的部将，兵器为一把长柄铁锤，重五十余斤。诸侯伐董时，双方于虎牢关相峙，吕布撰战，一合而斩穆顺，关东军大惊。北海太守孔融部将武安国，使铁锤飞马而出，吕布挥戟拍马来迎，战到十余合，一戟砍断安国手腕，安国弃锤于地而走，八路军兵齐出，这才救了他性命。",
};

export const rank = "bm";

export const rarity = "rare";
