import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_liubei: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["dcrende"],
	},
};

export const skill = {
	//缺德刘备
	dcrende: {
		audio: "rerende",
		enable: "phaseUse",
		filter(event, player) {
			return game.hasPlayer(current => {
				return lib.skill.dcrende.filterTarget(null, player, current);
			});
		},
		discard: false,
		lose: false,
		delay: false,
		filterTarget(card, player, target) {
			if (player.getStorage("dcrende_targeted").includes(target)) {
				return false;
			}
			return player != target && target.countGainableCards(player, "h") > 1;
		},
		async content(event, trigger, player) {
			player.addTempSkill("dcrende_targeted", "phaseUseAfter");
			player.markAuto("dcrende_targeted", [event.target]);
			await player.gainPlayerCard(event.target, "h", true, 2);
			const list = get.inpileVCardList(info => {
				return info[0] == "basic" && player.hasUseTarget(new lib.element.VCard({ name: info[2], nature: info[3], isCard: true }), null, true);
			});
			if (list.length) {
				const result = await player
					.chooseButton(["仁德：你可以视为使用一张基本牌", [list, "vcard"]])
					.set("ai", button => {
						return get.player().getUseValue({ name: button.link[2], nature: button.link[3], isCard: true });
					})
					.forResult();
				if (!result?.links?.length) {
					return;
				}
				await player.chooseUseTarget(get.autoViewAs({ name: result.links[0][2], nature: result.links[0][3], isCard: true }), true);
			}
		},
		subSkill: {
			targeted: {
				onremove: true,
				charlotte: true,
			},
		},
		ai: {
			fireAttack: true,
			order(skill, player) {
				return 10;
			},
			result: {
				player: 1,
				target(player, target) {
					if (target.hasSkillTag("noh")) {
						return -0.1;
					}
					return -2;
				},
			},
			threaten: 3,
		},
	},
};

export const translate = {
	dc_liubei: "经典刘备",
	dc_liubei_prefix: "经典",
	dcrende: "仁德",
	dcrende_info: "出牌阶段每名角色限一次。你可以获得一名其他角色两张手牌，然后视为使用一张基本牌。",
};

export const characterTitle = {
	dc_liubei: "乱世的枭雄",
};

export const rank = "am";

export const rarity = "epic";
