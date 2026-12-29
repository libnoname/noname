import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_zhangliao: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["new_retuxi"],
	},
};

export const skill = {
	new_retuxi: {
		audio: "retuxi",
		audioname2: { gz_jun_caocao: "jianan_tuxi" },
		trigger: {
			player: "phaseDrawBegin2",
		},
		direct: true,
		preHidden: true,
		filter(event, player) {
			return (
				event.num > 0 &&
				!event.numFixed &&
				game.hasPlayer(function (target) {
					return target.countCards("h") > 0 && player != target;
				})
			);
		},
		async content(event, trigger, player) {
			let result;

			// step 0
			let num = get.copy(trigger.num);
			if (get.mode() == "guozhan" && num > 2) {
				num = 2;
			}
			result = await player
				.chooseTarget(get.prompt("new_retuxi"), "获得至多" + get.translation(num) + "名角色的各一张手牌，然后少摸等量的牌", [1, num], (card, player, target) => target.countCards("h") > 0 && player != target)
				.set("ai", target => {
					let att = get.attitude(_status.event.player, target);
					if (target.hasSkill("tuntian")) {
						return att / 10;
					}
					return 1 - att;
				})
				.setHiddenSkill("new_retuxi")
				.forResult();

			// step 1
			if (result.bool) {
				result.targets.sortBySeat();
				player.logSkill("new_retuxi", result.targets);
				await player.gainMultiple(result.targets);
				trigger.num -= result.targets.length;
			} else {
				return;
			}

			// step 2
			if (trigger.num <= 0) {
				await game.delay();
			}
		},
		ai: {
			threaten: 1.6,
			expose: 0.2,
		},
	},
	/*reqicai:{
		trigger:{player:'equipEnd'},
		frequent:true,
		content:function(){
			player.draw();
		},
		mod:{
			targetInRange:function(card,player,target,now){
				var type=get.type(card);
				if(type=='trick'||type=='delay') return true;
			}
		},
	},*/
	retuxi: {
		audio: 2,
		trigger: { player: "phaseDrawBegin2" },
		direct: true,
		filter(event) {
			return event.num > 0;
		},
		async content(event, trigger, player) {
			// step 0
			const result = await player
				.chooseTarget(
					get.prompt("retuxi"),
					[1, trigger.num],
					function (card, player, target) {
						return target.countCards("h") > 0 && player != target && target.countCards("h") >= player.countCards("h");
					},
					function (target) {
						var att = get.attitude(_status.event.player, target);
						if (target.hasSkill("tuntian")) {
							return att / 10;
						}
						return 1 - att;
					}
				)
				.forResult();
			// step 1
			if (result.bool) {
				player.logSkill("retuxi", result.targets);
				await player.gainMultiple(result.targets);
				trigger.num -= result.targets.length;
			} else {
				event.finish();
				return;
			}
			// step 2
			if (trigger.num <= 0) {
				await game.delay();
			}
		},
		ai: {
			threaten: 1.6,
			expose: 0.2,
		},
	},
};

export const translate = {
	re_zhangliao: "界张辽",
	re_zhangliao_prefix: "界",
	new_retuxi: "突袭",
	new_retuxi_info: "摸牌阶段摸牌时，你可以少摸任意张牌，然后获得等量的角色的各一张手牌。",
	new_retuxi_info_guozhan: "摸牌阶段摸牌时，你可以少摸至多两张牌，然后获得等量的角色的各一张手牌。",
	retuxi: "突袭",
	retuxi_info: "摸牌阶段摸牌时，你可以少摸任意张牌，然后选择等量的手牌数大于或等于你的其他角色，获得这些角色的各一张手牌。",
	"#retuxi1": "快马突袭，占尽先机！",
	"#retuxi2": "马似飞影，枪如霹雳！",
	"#re_zhangliao:die": "被敌人占了先机……呃……",
};

export const characterTitle = {
	re_zhangliao: "晋阳侯",
};

export const rank = "bm";

export const rarity = "junk";
