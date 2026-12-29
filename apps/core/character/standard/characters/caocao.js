import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	caocao: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["jianxiong", "hujia"],
		isZhugong: true,
	},
};

export const skill = {
	hujia: {
		audio: 2,
		audioname: ["re_caocao"],
		audioname2: {
			pe_jun_caocao: "sbhujia",
		},
		zhuSkill: true,
		trigger: { player: ["chooseToRespondBefore", "chooseToUseBefore"] },
		filter(event, player) {
			if (event.responded) {
				return false;
			}
			if (player.storage.hujiaing) {
				return false;
			}
			if (!player.hasZhuSkill("hujia")) {
				return false;
			}
			if (!event.filterCard({ name: "shan", isCard: true }, player, event)) {
				return false;
			}
			return game.hasPlayer(current => current !== player && current.group === "wei");
		},
		check(event, player) {
			if (get.damageEffect(player, event.player, player) >= 0) {
				return false;
			}
			return true;
		},
		async content(event, trigger, player) {
			let current = player.next;
			while (true) {
				event.current = current;
				if (current === player) {
					return;
				}

				let bool = false;
				if (current.group === "wei") {
					if ((current === game.me && !_status.auto) || get.attitude(current, player) > 2 || current.isOnline()) {
						player.storage.hujiaing = true;
						const next = current.chooseToRespond({
							prompt: `是否替${get.translation(player)}打出一张闪？`,
							filterCard: get.filter({ name: "shan" }),
							ai() {
								const event = get.event();
								return get.attitude(event.player, event.source) - 2;
							},
						});
						next.set("skillwarn", `替${get.translation(player)}打出一张闪`);
						next.autochoose = lib.filter.autoRespondShan;
						next.set("source", player);
						bool = !!(await next.forResult()).bool;
					}
				}
				player.storage.hujiaing = false;
				if (bool) {
					trigger.result = { bool: true, card: { name: "shan", isCard: true } };
					trigger.responded = true;
					trigger.animate = false;
					if (typeof current.ai.shown === "number" && current.ai.shown < 0.95) {
						current.ai.shown += 0.3;
						if (current.ai.shown > 0.95) {
							current.ai.shown = 0.95;
						}
					}
					return;
				} else {
					current = current.next;
				}
			}
		},
		ai: {
			respondShan: true,
			skillTagFilter(player) {
				if (player.storage.hujiaing) {
					return false;
				}
				if (!player.hasZhuSkill("hujia")) {
					return false;
				}
				return game.hasPlayer(current => current != player && current.group == "wei");
			},
		},
	},
	jianxiong: {
		audio: 2,
		audioname2: { caoying: "lingren_jianxiong" },
		preHidden: true,
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return get.itemtype(event.cards) === "cards" && get.position(event.cards[0], true) === "o";
		},
		async content(event, trigger, player) {
			player.gain({
				cards: trigger.cards,
				animate: "gain2",
			});
		},
		ai: {
			maixie: true,
			maixie_hp: true,
			effect: {
				target(card, player, target) {
					if (player.hasSkillTag("jueqing", false, target)) {
						return [1, -1];
					}
					if (get.tag(card, "damage")) {
						return [1, 0.55];
					}
				},
			},
		},
	},
};

export const translate = {
	caocao: "曹操",
	hujia: "护驾",
	hujia_info: "主公技，当你需要使用或打出一张【闪】时，你可以令其他魏势力角色选择是否打出一张【闪】。若有角色响应，则你视为使用或打出了一张【闪】。",
	jianxiong: "奸雄",
	jianxiong_info: "当你受到伤害后，你可以获得对你造成伤害的牌。",
	"#jianxiong1": "宁教我负天下人，休教天下人负我！",
	"#jianxiong2": "吾好梦中杀人！",
	"#hujia1": "魏将何在？",
	"#hujia2": "来人！护驾！",
	"#caocao:die": "霸业未成未成啊！",
};

export const characterTitle = {
	caocao: "魏武帝",
};

export const characterIntro = {
	caocao: "魏武帝曹操，字孟德，小名阿瞒、吉利，沛国谯人。精兵法，善诗歌，乃治世之能臣，乱世之奸雄也。",
};

export const rank = "d";

export const rarity = "junk";
