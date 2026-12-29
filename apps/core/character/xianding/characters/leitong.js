import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	leitong: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["kuiji"],
	},
};

export const skill = {
	kuiji: {
		audio: 2,
		usable: 1,
		enable: "phaseUse",
		filter(event, player) {
			if (player.hasJudge("bingliang")) {
				return false;
			}
			return player.hasCards("hes", card => get.color(card) === "black" && get.type(card) === "basic");
		},
		position: "hes",
		discard: false,
		lose: false,
		delay: false,
		prepare(cards, player) {
			player.$give(cards, player, false);
		},
		filterCard(card, player, event) {
			const bingliang = get.autoViewAs({ name: "bingliang", cards: [card] }, [card]);
			return get.color(card) === "black" && get.type(card) === "basic" && player.canAddJudge(bingliang);
		},
		selectTarget: -1,
		filterTarget(card, player, target) {
			return player === target;
		},
		check(card) {
			return 9 - get.value(card);
		},
		async content(event, trigger, player) {
			const { cards } = event;
			await player.addJudge({ name: "bingliang" }, cards);
			await player.draw();
			const identityMode = ["identity", "guozhan"].includes(get.mode());
			const result = await player
				.chooseTarget({
					prompt: identityMode ? "选择一名除你外体力值最大的角色，对其造成2点伤害" : "选择一名体力值最大的敌方角色，对其造成2点伤害",
					filterTarget: identityMode ? (card, player, target) => player !== target && !game.hasPlayer(current => current !== player && current.hp > target.hp) : (card, player, target) => target.isEnemyOf(player) && !game.hasPlayer(current => current.isEnemyOf(player) && current.hp > target.hp),
					ai(target) {
						const player = _status.event.player;
						const effect = get.damageEffect(target, player, player);
						if (target.hasSkillTag("filterDamage", null, { player }, true)) {
							return effect;
						}
						return 2 * effect;
					},
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			const target = result.targets[0];
			player.line(target);
			await target.damage(2);
		},
		ai: {
			result: {
				target(player, target) {
					const identityMode = ["identity", "guozhan"].includes(get.mode());
					const es = game.hasPlayer(identityMode ? i => i !== player && !game.hasPlayer(j => player !== j && j.hp > i.hp) && get.attitude(player, i) < 0 : i => i.isEnemyOf(player) && !game.hasPlayer(j => j.hp > i.hp && j.isEnemyOf(player)) && get.attitude(player, i) < 0);
					return es ? 2 : -1.5;
				},
			},
			order: 12,
		},
		group: "kuiji_dying",
		subSkill: {
			dying: {
				trigger: { global: "dying" },
				filter(event, player) {
					const evt = event.getParent(2);
					return evt && evt.name === "kuiji";
				},
				locked: true,
				direct: true,
				async content(event, trigger, player) {
					const identityMode = ["identity", "guozhan"].includes(get.mode());
					const list = game.filterPlayer(identityMode ? current => current !== trigger.player && !game.hasPlayer(i => trigger.player !== i && i.hp < current.hp) : current => current.isFriendOf(player) && !game.hasPlayer(i => i.hp < current.hp && i.isFriendOf(player))).filter(i => i.isDamaged());
					let result;
					if (list.length > 1) {
						result = await player
							.chooseTarget({
								prompt: "溃击：选择一名角色回复1点体力",
								forced: true,
								filterTarget: (_card, _player, target) => _status.event.list.includes(target),
								ai: target => get.recoverEffect(target, player, _status.event.player),
							})
							.set("list", list)
							.forResult();
					} else {
						result = { bool: Boolean(list.length), targets: list };
					}
					if (!result.bool) {
						return;
					}
					const target = result.targets[0];
					player.logSkill("kuiji", target);
					await target.recover();
				},
			},
		},
	},
};

export const translate = {
	leitong: "雷铜",
	kuiji: "溃击",
	kuiji_info: "出牌阶段限一次。你可以将一张黑色基本牌当作【兵粮寸断】置于你的判定区，然后摸一张牌。若如此做，你可以对体力值最多的一名对手造成2点伤害。对手因此进入濒死状态时，你或队友体力值最少的一方回复1点体力。",
	kuiji_info_identity: "出牌阶段限一次。你可以将一张黑色基本牌当做【兵粮寸断】置于你的判定区，摸一张牌，然后你可以对体力值最多的一名其他角色造成2点伤害。该角色因此进入濒死状态时，你可令一名除其外体力值最少的角色回复1点体力。",
	kuiji_info_guozhan: "出牌阶段限一次。你可以将一张黑色基本牌当做【兵粮寸断】置于你的判定区，摸一张牌，然后你可以对体力值最多的一名其他角色造成2点伤害。该角色因此进入濒死状态时，你可令一名除其外体力值最少的角色回复1点体力。",
	"#kuiji1": "绝域奋击，孤注一掷。",
	"#kuiji2": "舍得一身剐，不畏君王威。",
	"#leitong:die": "翼德救我……",
};

export const characterTitle = {
	leitong: "石铠之鼋",
};

export const characterIntro = {
	leitong: "雷铜（？-218年），阴平（今甘肃文县）人，氐族，东汉末年益州名将。本属益州牧刘璋麾下。刘备攻取益州后，归刘备麾下。参加汉中之战，为魏将张郃所杀。",
};

export const rank = "bp";

export const rarity = "epic";
