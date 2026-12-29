import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	old_caocao: {
		sex: "male",
		group: "shen",
		hp: 3,
		skills: ["junkguixin", "feiying"],
		dieAudios: ["shen_caocao"],
	},
};

export const skill = {
	//魏武帝
	junkguixin: {
		audio: "guixin",
		forbid: ["guozhan"],
		init() {
			if (!_status.junkguixin) {
				_status.junkguixin = [];
				if (!_status.characterlist) {
					game.initCharacterList();
				}
				for (const name of _status.characterlist) {
					_status.junkguixin.addArray(
						get.character(name, 3).filter(skill => {
							const info = get.info(skill);
							return info && info.zhuSkill && (!info.ai || !info.ai.combo);
						})
					);
				}
			}
		},
		trigger: { player: "phaseEnd" },
		filter(event, player) {
			return !_status.junkguixin.some(skill => !player.hasSkill(skill, null, false, false)) || game.hasPlayer(current => current != player);
		},
		direct: true,
		async content(event, trigger, player) {
			const controls = ["获得技能", "修改势力"];
			if (!_status.junkguixin.some(skill => !player.hasSkill(skill, null, false, false))) {
				controls.shift();
			}
			if (!game.hasPlayer(current => current != player)) {
				controls.shift();
			}
			if (!controls.length) {
				return;
			}
			controls.push("cancel2");
			const result = await player
				.chooseControl({
					controls,
					prompt: get.prompt2(event.name),
					ai() {
						return _status.event.controls.length === 3 ? "获得技能" : "cancel2";
					},
				})
				.forResult();
			if (result?.control === "cancel2") {
				return;
			}
			const control = result.control;
			if (control === "获得技能") {
				const skills = _status.junkguixin.filter(skill => !player.hasSkill(skill, null, false, false));
				if (skills.length) {
					const list = skills.map(skill => [
						skill,
						'<div class="popup text" style="width:calc(100% - 10px);display:inline-block"><div class="skill">' +
							(() => {
								let str = get.translation(skill);
								if (!lib.skill[skill]?.nobracket) {
									str = "【" + str + "】";
								}
								return str;
							})() +
							"</div><div>" +
							lib.translate[skill + "_info"] +
							"</div></div>",
					]);
					const result = await player
						.chooseButton({
							createDialog: ["归心：选择获得一个主公技", [list, "textbutton"]],
							forced: true,
							ai() {
								return 1 + Math.random();
							},
						})
						.forResult();
					if (result?.bool) {
						player.logSkill(event.name);
						await player.addSkill(result.links);
					}
				}
			} else if (control === "修改势力" && game.hasPlayer(current => current != player)) {
				const result = await player
					.chooseTarget({
						prompt: "请选择【归心】的目标",
						prompt2: "更改一名其他角色的势力",
						filterTarget: lib.filter.notMe,
						forced: true,
						ai() {
							return 1 + Math.random();
						},
					})
					.forResult();
				if (result?.bool) {
					const target = result.targets[0];
					player.logSkill(event.name, target);
					const groups = lib.group.filter(group => group !== "shen" && group !== target.group);
					if (groups.length) {
						const result = await player
							.chooseControl({
								prompt: `请选择${get.translation(target)}要变更的势力`,
								controls: groups,
								ai() {
									return get.event().controls.randomGet();
								},
							})
							.forResult();
						if (result?.control) {
							player.popup(get.translation(result.control + "2"));
							await target.changeGroup(result.control);
						}
					}
				}
			}
		},
	},
};

export const translate = {
	old_caocao: "旧神曹操",
	old_caocao_prefix: "旧神",
	junkguixin: "归心",
	junkguixin_info: "回合结束时，你可以选择一项：①获得剩余武将牌堆的所有主公技的其中一个技能；②更改一名其他角色的势力。",
};

export const characterTitle = {
	old_caocao: "挟汉临诸夏",
};

export const rank = "c";
