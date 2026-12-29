import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	hm_yudu: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["hm_dafu", "hm_jipin"],
		img: "image/character/yudu.jpg",
	},
};

export const skill = {
	//于毒
	hm_dafu: {
		trigger: { player: "useCardToPlayered" },
		prompt2(event, player) {
			const target = event.target;
			return `令${get.translation(target)}摸一张牌并令其不能响应此牌？`;
		},
		filter(event, player) {
			return get.is.damageCard(event.card);
		},
		check(event, player) {
			return get.attitude(player, event.target) < 0;
		},
		logTarget: "target",
		async content(event, trigger, player) {
			await trigger.target.draw();
			trigger.getParent().directHit.add(trigger.target);
		},
	},
	hm_jipin: {
		trigger: {
			source: "damageSource",
		},
		filter(event, player) {
			return event.player.countCards("h") > player.countCards("h");
		},
		async cost(event, trigger, player) {
			const next = player.gainPlayerCard(trigger.player, "h");
			const result = await next.forResult();
			event.result = {
				bool: result.bool,
				cards: result.cards,
				targets: [trigger.player],
			};
		},
		async content(event, trigger, player) {
			const next = player.chooseCardTarget();
			next.set("prompt", "将此牌交给一名其他角色");
			next.set("cardx", event.cards[0]);
			next.set("filterCard", card => {
				const evt = _status.event;
				return card === evt.cardx;
			});
			next.set("filterTarget", lib.filter.notMe);
			const result = await next.forResult();
			if (result.bool) {
				player.give(result.cards, result.targets[0], false);
			}
		},
	},
};

export const translate = {
	hm_yudu: "汉末于毒",
	hm_yudu_prefix: "汉末",
	hm_dafu: "打富",
	hm_dafu_info: "你使用伤害牌指定目标后，你可令目标角色摸一张牌，然后其不能响应此牌。",
	hm_jipin: "济贫",
	hm_jipin_info: "你对手牌数大于你的角色造成伤害后，你可以获得其一张手牌，然后可以将之交给一名其他角色。",
};

export const characterTitle = {
	hm_yudu: "劫富济贫",
};

export const characterIntro = {
	hm_yudu: "于毒（？—193年），朝歌（今河南省鹤壁市淇县）人，东汉末年黄巾农民起义军黑山分军首领。先是与白绕、眭固等攻略魏郡、东郡，被曹操击败。后与大陆各地的其他叛乱军联手，对袁绍的本据地——邺城展开袭击，虽然造成一时威胁，但仍不敌袁绍军队的猛烈反击，最终败北。随后袁绍乘胜追击，攻入其位于朝歌鹿场山苍岩谷的大本营，斩杀于毒。",
};

export const rank = "c";

export const rarity = "junk";
