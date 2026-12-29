import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	quyi: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["fuqi", "jiaozi"],
	},
};

export const skill = {
	fuqi: {
		targetprompt2: target => {
			const player = get.player(),
				card = get.card();
			if (get.type(card) == "trick" || (get.type(card) == "basic" && !["shan", "tao", "jiu", "du"].includes(card.name))) {
				if (target !== player && get.distance(target, player) <= 1) {
					return "不可响应";
				}
			}
		},
		onChooseToUse(event) {
			event.targetprompt2.add(lib.skill.fuqi.targetprompt2);
		},
		onChooseTarget(event) {
			event.targetprompt2.add(lib.skill.fuqi.targetprompt2);
		},
		audio: 2,
		forced: true,
		trigger: {
			player: "useCard",
		},
		filter(event, player) {
			return (
				event.card &&
				(get.type(event.card) == "trick" || (get.type(event.card) == "basic" && !["shan", "tao", "jiu", "du"].includes(event.card.name))) &&
				game.hasPlayer(function (current) {
					return current != player && get.distance(current, player) <= 1;
				})
			);
		},
		async content(event, trigger, player) {
			trigger.directHit.addArray(
				game.filterPlayer(current => {
					return current !== player && get.distance(current, player) <= 1;
				})
			);
		},
		ai: {
			directHit_ai: true,
			skillTagFilter(player, tag, arg) {
				return get.distance(arg.target, player) <= 1;
			},
		},
	},
	jiaozi: {
		audio: 2,
		trigger: { player: "damageBegin3", source: "damageBegin1" },
		forced: true,
		filter(event, player) {
			return player.isMaxHandcard(true);
		},
		async content(event, trigger, player) {
			trigger.num++;
		},
		ai: { presha: true },
	},
};

export const translate = {
	fuqi: "伏骑",
	fuqi_info: "锁定技，当你使用牌时，你令所有与你距离为1的其他角色不能使用或打出牌响应此牌。",
	jiaozi: "骄恣",
	jiaozi_info: "锁定技，若你的手牌数为全场唯一最多，则当你造成或受到伤害时，此伤害+1。",
	quyi: "麴义",
	"#fuqi1": "既来之，休走之！",
	"#fuqi2": "白马？哼，定叫他有来无回！",
	"#jiaozi1": "今日之获，皆是吾之功劳。",
	"#jiaozi2": "今吾于此，尔等皆为飞灰！",
	"#quyi:die": "为主公戎马一生，主公为何如此对我！",
};

export const characterTitle = {
	quyi: "名门的骁将",
};

export const characterIntro = {
	quyi: "麴义（又作曲义、鞠义），生卒年不详，是东汉末年军阀袁绍部下的将领，能征善战，屡建战功，早年在凉州，精通羌人战法，率领着袁绍的精锐部队。后来由于自恃功高而骄纵不轨，被袁绍所杀。",
};

export const rank = "b";

export const rarity = "rare";
