import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ns_zanghong: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["nsshimeng"],
	},
};

export const skill = {
	//臧洪
	nsshimeng: {
		enable: "phaseUse",
		usable: 1,
		selectTarget: [1, Infinity],
		filterTarget: true,
		async contentBefore(event, trigger, player) {
			const parent = event.getParent();
			if (parent == null) {
				return;
			}
			parent._nsshimeng_count = [0, 0];
		},
		async content(event, trigger, player) {
			const { target } = event;
			let result;

			// step 0
			if (!target.isIn()) {
				return;
			}
			result = await target
				.chooseToUse("使用一张【杀】，或摸一张牌", function (card, player) {
					if (get.name(card) != "sha") {
						return false;
					}
					return lib.filter.cardEnabled.apply(this, arguments);
				})
				.set("addCount", false)
				.forResult();

			// step 1
			const parent = event.getParent();
			if (!parent) {
				return;
			}
			if (result.bool) {
				parent._nsshimeng_count[0]++;
			} else {
				parent._nsshimeng_count[1]++;
				await target.draw();
			}
		},
		async contentAfter(event, trigger, player) {
			const list = event.getParent()?._nsshimeng_count;
			if (list[0] < list[1]) {
				await player.changeHujia(1);
				await player.loseHp();
			}
		},
		ai: {
			order: 3.05,
			result: {
				player(player, target) {
					var att = get.attitude(player, target);
					if (att <= 0) {
						return 0;
					}
					if (player.hp > 1 || player.countCards("hs", ["tao", "jiu"])) {
						return 1;
					}
					if (!ui.selected.targets.length) {
						if (target != player) {
							return 0;
						}
						if (player.hasSha()) {
							return 1;
						}
						return 0;
					}
					if (ui.selected.targets.length > 1 && !target.hasSha()) {
						return 0;
					}
					return 1;
				},
			},
		},
	},
};

export const translate = {
	ns_zanghong: "臧洪",
	nsshimeng: "誓盟",
	nsshimeng_info: "出牌阶段限一次，你可以选择任意名角色。这些角色依次选择一项：⒈摸一张牌。⒉使用一张【杀】。然后若选择前者角色数大于选择后者的角色数，则你获得1点护甲并失去1点体力。",
};

export const characterTitle = {
	ns_zanghong: "#g阿七",
};

export const rank = "bp";

export const rarity = "epic";
