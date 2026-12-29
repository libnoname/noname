import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_chengong: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["twmingce", "sbzhichi"],
	},
};

export const skill = {
	sbzhichi: {
		audio: 2,
		trigger: { player: "damageEnd" },
		forced: true,
		async content(event, trigger, player) {
			player.addTempSkill("sbzhichi_muteki");
		},
		subSkill: {
			muteki: {
				audio: "sbzhichi",
				trigger: { player: "damageBegin4" },
				charlotte: true,
				forced: true,
				group: "sbzhichi_egg",
				async content(event, trigger, player) {
					trigger.cancel();
				},
				mark: true,
				intro: { content: "我无敌啦！" },
				ai: {
					maixie: true,
					maixie_hp: true,
					nofire: true,
					nothunder: true,
					nodamage: true,
					effect: {
						target(card, player, target, current) {
							if (get.tag(card, "damage")) {
								return "zeroplayertarget";
							}
						},
					},
				},
			},
			egg: {
				trigger: { player: "die" },
				charlotte: true,
				forced: true,
				silent: true,
				forceDie: true,
				async content(event, trigger, player) {
					player.chat("你是真滴牛批");
				},
			},
		},
	},
};

export const translate = {
	sb_chengong_prefix: "谋",
	sb_chengong: "谋陈宫",
	sbzhichi: "智迟",
	sbzhichi_info: "锁定技，当你受到伤害后，防止你本回合受到的伤害。",
	"#sbzhichi1": "将军勿急，我等可如此行事。",
	"#sbzhichi2": "哎！怪我智迟，竟少算一步。",
	"#sb_chengong:die": "何必多言！宫唯求一死……",
};

export const characterTitle = {
	sb_chengong: "刚直壮烈",
};

export const rank = "c";

export const rarity = "junk";
