import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_shiki: {
		sex: "female",
		group: "shen",
		groupInGuozhan: "key",
		hp: 3,
		maxHp: 5,
		skills: ["shiki_omusubi"],
		names: "神山|识",
	},
};

export const skill = {
	//神山识
	shiki_omusubi: {
		audio: 2,
		trigger: { global: "roundStart" },
		direct: true,
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget(get.prompt2("shiki_omusubi"), lib.filter.notMe)
				.set("ai", target => {
					const player = _status.event.player;
					if (player.isHealthy()) {
						return 0;
					}
					if (player.hp < 3 && player.getDamagedHp() < 2) {
						return 0;
					}
					const list = [];
					if (lib.character[target.name]) {
						list.addArray(lib.character[target.name][3]);
					}
					if (lib.character[target.name1]) {
						list.addArray(lib.character[target.name1][3]);
					}
					if (lib.character[target.name2]) {
						list.addArray(lib.character[target.name2][3]);
					}
					const filtered = list.filter(i => !player.hasSkill(i));
					if (!filtered.length) {
						return 0;
					}
					return 1 + Math.random();
				})
				.forResult();

			if (result.bool) {
				const target = result.targets[0];
				player.logSkill("shiki_omusubi", target);
				await player.loseMaxHp();
				const list = [];
				if (lib.character[target.name]) {
					list.addArray(lib.character[target.name][3]);
				}
				if (lib.character[target.name1]) {
					list.addArray(lib.character[target.name1][3]);
				}
				if (lib.character[target.name2]) {
					list.addArray(lib.character[target.name2][3]);
				}
				await player.addSkills(list);
				game.broadcastAll(function (list) {
					lib.character.key_shiki[3].addArray(list);
					game.expandSkills(list);
					for (const i of list) {
						const info = lib.skill[i];
						if (!info) {
							continue;
						}
						if (!info.audioname2) {
							info.audioname2 = {};
						}
						info.audioname2.key_shiki = "shiki_omusubi";
					}
				}, list);
			}
		},
	},
};

export const translate = {
	key_shiki: "神山识",
	key_shiki_ab: "神山识",
	shiki_omusubi: "御结",
	shiki_omusubi_info: "每轮开始时，你可以减1点体力上限，然后将一名其他角色武将牌上的技能加入到你的武将牌上。",
	shiki_omusubi_append: '<span style="font-family: yuanli">来吧，羽依里。用你的手，让我变成那只真正的鬼吧！</span>',
	"#shiki_omusubi1": "始めるんだ…神山識",
	"#shiki_omusubi2": "大切な人を守るために！",
	"#key_shiki:die": "ありがとう…羽依里くん…",
};

export const rank = "s";

export const rarity = "legend";
