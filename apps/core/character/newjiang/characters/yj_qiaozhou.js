import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yj_qiaozhou: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["shiming", "jiangxi"],
	},
};

export const skill = {
	//谯周
	shiming: {
		audio: 2,
		trigger: { global: "phaseDrawBegin1" },
		round: 1,
		check(event, player) {
			return true;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			const cards = get.cards(3, true);
			let result = await player
				.chooseButton(["识命：是否将其中一张置于牌堆底？", cards.slice(0)])
				.set("ai", button => {
					const { att, damage, player } = get.event();
					const val = get.value(button.link, player);
					if ((att > 0 && damage < 0) || (att <= 0 && damage > 0)) {
						return 6 - val;
					}
					return val - 5.99;
				})
				.set("att", get.attitude(player, target))
				.set("damage", get.damageEffect(target, target, player) > 0 && target.hp <= 3 ? 1 : -1)
				.forResult();
			if (result?.bool && result.links?.length) {
				const { links: cards } = result;
				player.popup("一下", "wood");
				game.log(player, "将一张牌置于了牌堆底");
				await game.cardsGotoPile(cards);
			}
			result = await target
				.chooseBool("是否跳过摸牌阶段并对自己造成1点伤害，然后从牌堆底摸三张牌？")
				.set("ai", () => _status.event.bool)
				.set("bool", get.damageEffect(target, target) >= -6 || target.hp > 3)
				.forResult();
			if (result?.bool) {
				trigger.cancel();
				await target.damage(target);
				await target.draw(3, "bottom");
			}
		},
	},
	jiangxi: {
		audio: 2,
		trigger: { global: "phaseEnd" },
		filter(event, player) {
			const zhu = game.findPlayer(current => current.getSeatNum() == 1);
			return (
				(zhu &&
					player.storage["shiming_roundcount"] &&
					(game.getGlobalHistory("changeHp", evt => {
						return evt.player == zhu && evt._dyinged;
					}).length > 0 ||
						zhu.getHistory("damage").length == 0)) ||
				!game.hasPlayer2(current => current.getHistory("damage").length > 0)
			);
		},
		direct: true,
		seatRelated: true,
		async content(event, trigger, player) {
			const zhu = game.findPlayer(current => current.getSeatNum() == 1);
			if (zhu && player.storage["shiming_roundcount"]) {
				if (
					game.getGlobalHistory("changeHp", evt => {
						return evt.player == zhu && evt._dyinged;
					}).length > 0 ||
					zhu.getHistory("damage").length == 0
				) {
					const result = await player.chooseBool(get.prompt(event.name), "重置〖识命〗").forResult();
					if (result?.bool) {
						player.logSkill(event.name);
						event.logged = true;
						player.refreshSkill("shiming");
						await player.draw();
					}
				}
			}
			if (!game.hasPlayer2(current => current.getHistory("damage").length > 0)) {
				const result = await player
					.chooseBool(get.prompt(event.name), `与${get.translation(trigger.player)}各摸一张牌`)
					.set(
						"choice",
						(() => {
							let eff = current => get.effect(current, { name: "draw" }, player, player);
							return eff(trigger.player) + eff(player) > 0;
						})()
					)
					.forResult();
				if (result?.bool) {
					if (!event.logged) {
						player.logSkill(event.name);
					}
					await trigger.player.draw("nodelay");
					await player.draw();
				}
			}
		},
	},
};

export const translate = {
	yj_qiaozhou: "谯周",
	shiming: "识命",
	shiming_info: "每轮限一次。一名角色的摸牌阶段，你可以观看牌堆顶的三张牌，并可以将其中一张置于牌堆底。然后该角色可以改为对自己造成1点伤害，然后从牌堆底摸三张牌。",
	jiangxi: "将息",
	jiangxi_info: `一名角色的回合结束时，若一号位于此回合内进入过濒死状态或未受到过伤害，你可以重置${get.poptip("shiming")}并摸一张牌；若所有角色均未受到过伤害，你可以与当前回合角色各摸一张牌。`,
	"#shiming1": "今天命在北，我等已尽人事。",
	"#shiming2": "益州国疲民敝，非人力可续之。",
	"#jiangxi1": "典午忽兮，月酉没兮。",
	"#jiangxi2": "周慕孔子遗风，可与刘、扬同轨。",
	"#yj_qiaozhou:die": "炎汉百年之业，吾一言毁之……",
};

export const characterTitle = {
	yj_qiaozhou: "谶星沉祚",
};

export const rank = "bp";

export const rarity = "rare";
