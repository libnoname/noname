import { get, _status, ui, game, lib } from "noname";
const type = "card";
const guozhan = {
  name: "guozhan",
  connect: true,
  card: {
    zhaoshu: {
      audio: true,
      mode: ["guozhan"],
      bingzhu: ["刘宏", "袁术", "司马炎"],
      fullskin: true,
      type: "equip",
      subtype: "equip5",
      skills: ["zhaoshu_skill"],
      async content(event, trigger, player) {
        if (player.getStat().skill.zhaoshu_skill) {
          delete player.getStat().skill.zhaoshu_skill;
        }
        for (const current of game.filterPlayer2()) {
          if (current.getStat().skill.zhaoshu_global) {
            delete current.getStat().skill.zhaoshu_global;
          }
        }
        const target = event.target;
        const cards = event.cards.filterInD();
        if (cards.length && target.isAlive()) {
          target.addToExpansion(cards, "gain2").gaintag.add("zhaoshu_skill");
          target.addSkill("zhaoshu_skill");
          game.addGlobalSkill("zhaoshu_global");
        }
      },
      async onEquip(event, trigger, player) {
        if (player.getStat().skill.zhaoshu_skill) {
          delete player.getStat().skill.zhaoshu_skill;
        }
        for (const current of game.filterPlayer2()) {
          if (current.getStat().skill.zhaoshu_global) {
            delete current.getStat().skill.zhaoshu_global;
          }
        }
        if (player.isAlive()) {
          player.addToExpansion({
            cards: [event.card],
            animate: "giveAuto",
            gaintag: ["zhaoshu_skill"]
          });
          player.markAuto("zhaoshu_skill", [event.card]);
          player.addSkill("zhaoshu_skill");
          game.addGlobalSkill("zhaoshu_global");
        }
      },
      ai: {
        order: 12,
        value: 3,
        useful: 1,
        result: {
          keepAI: true,
          target: 1
        }
      }
    },
    gz_haolingtianxia: {
      audio: true,
      mode: ["guozhan"],
      fullskin: true,
      type: "trick",
      enable: true,
      filterTarget(card, player, target) {
        return target !== player && !target.isMinHp();
      },
      async content(event, trigger, player) {
        const target = event.target;
        const judge = get.mode() === "guozhan" ? "identity" : "group";
        if (!target.isIn()) {
          return;
        }
        const str = get.translation(target);
        const card = new lib.element.VCard({ name: "sha", isCard: true });
        const targets = game.filterPlayer((current) => current !== target).sortBySeat();
        for (const current of targets) {
          if (!target.isIn()) {
            return;
          }
          if (!current || !current.isIn() || current.hasSkill("diaohulishan")) {
            continue;
          }
          let choiceList = [`弃置一张牌，视为对${str}使用一张【杀】`, `弃置${str}一张牌`];
          let choices = ["出杀", "弃牌", "cancel2"];
          if (current[judge] === "wei") {
            choiceList[0] = choiceList[0].slice(6);
            choiceList[1] = `获得${choiceList[1].slice(2)}`;
            choices[1] = "得牌";
          }
          if (!current.canUse(card, target, false) || current[judge] !== "wei" && !current.countDiscardableCards(current, "he")) {
            choiceList[0] = `<span style="opacity:0.5">${choiceList[0]}</span>`;
            choices.remove("出杀");
          }
          if (!target.countCards("he")) {
            choiceList[1] = `<span style="opacity:0.5">${choiceList[1]}</span>`;
            choices.remove(current[judge] === "wei" ? "得牌" : "弃牌");
          }
          if (choices.length > 1) {
            const { control } = await current.chooseControl(choices).set("prompt", "号令天下：请选择其中一项").set("target", target).set("ai", () => {
              const player2 = get.event().player;
              const target2 = get.event().target;
              const choices2 = get.event().controls;
              const guohe = new lib.element.VCard({ name: "guohe_copy2" });
              const shunshou = new lib.element.VCard({ name: "shunshou_copy2" });
              const sha = new lib.element.VCard({ name: "sha" });
              const num = Math.max(0, choices2.includes("弃牌") ? get.effect(target2, guohe, player2) : 0, choices2.includes("得牌") ? get.effect(target2, shunshou, player2) : 0);
              if (choices2.includes("出杀") && get.effect(player2, guohe, player2) + get.effect(target2, sha, player2) > num) {
                return "出杀";
              }
              if (choices2.includes("得牌") && num > 0) {
                return "得牌";
              }
              if (choices2.includes("弃牌") && num > 0) {
                return "弃牌";
              }
              return "cancel2";
            }).forResult();
            if (control !== "cancel2") {
              if (control === "出杀") {
                if (current[judge] !== "wei") {
                  await current.chooseToDiscard("he", true);
                }
                await current.useCard(card, target, false);
              } else {
                await current[current[judge] === "wei" ? "gainPlayerCard" : "discardPlayerCard"](target, true, "he").set("boolline", true);
              }
            }
          }
        }
      },
      ai: {
        order: 6,
        value: 9,
        useful: 6,
        tag: {
          damage: 1,
          discard: 1,
          loseCard: 1
        },
        result: {
          target(player, target) {
            return -1.5 * (game.countPlayer() - 1);
          }
        }
      }
    },
    gz_kefuzhongyuan: {
      audio: true,
      mode: ["guozhan"],
      fullskin: true,
      type: "trick",
      enable: true,
      filterTarget: true,
      selectTarget: [1, Infinity],
      async content(event, trigger, player) {
        const target = event.target;
        const judge = get.mode() === "guozhan" ? "identity" : "group";
        let p1 = "请选择【杀】的目标";
        let p2 = "或点击「取消」摸一张牌";
        if (target[judge] === "shu") {
          p1 += "（伤害+1）";
          p2 = "或点击「取消」摸两张牌";
        }
        const next = target.chooseUseTarget("sha", p1, p2, false);
        if (target[judge] === "shu") {
          next.set("oncard", () => {
            _status.event.baseDamage++;
          });
        }
        const result = await next.forResult();
        if (!result.bool) {
          target.draw(target[judge] === "shu" ? 2 : 1);
        }
      },
      ai: {
        wuxie(target, card, player, viewer) {
          if (get.mode() === "guozhan") {
            if (!_status._aozhan) {
              if (!player.isMajor()) {
                if (!viewer.isMajor()) {
                  return 0;
                }
              }
            }
          }
        },
        order: 4,
        value: 9,
        useful: 6,
        tag: {
          gain: 1
        },
        result: { target: 1.5 }
      }
    },
    gz_guguoanbang: {
      audio: true,
      mode: ["guozhan"],
      fullskin: true,
      type: "trick",
      enable: true,
      selectTarget: -1,
      toself: true,
      filterTarget(card, player, target) {
        return target === player;
      },
      modTarget: true,
      async content(event, trigger, player) {
        const { target } = event;
        const judge = get.mode() === "guozhan" ? "identity" : "group";
        await target.draw(8);
        if (!target.countDiscardableCards(target, "h")) {
          return;
        }
        const targets = game.filterPlayer((current) => current !== target && current[judge] === "wu");
        const result = await target.chooseToDiscard("请弃置至少六张手牌", [6, target.countCards("h")], true, "h", "allowChooseAll").set("ai", (card) => {
          const player2 = get.event().player;
          const targetx = get.event().targetx;
          if (2 * ui.selected.targets >= targetx.filter((current) => get.attitude(player2, current) > 0).length) {
            return 0;
          }
          return 6 - get.value(card);
        }).set("targetx", targets).forResult();
        if (target[judge] !== "wu" || !result.cards?.someInD("d")) {
          return;
        }
        const give_cards = result.cards.filterInD("d");
        while (targets.length && give_cards.length) {
          let result2;
          result2 = await target.chooseButton(["是否将弃置的牌交给其他吴势力角色？", give_cards], [1, 2]).set("ai", (button) => {
            const player2 = get.event().player;
            const targetx = get.event().targetx;
            const { link } = button;
            if (targetx.some((current) => get.attitude(player2, current) > 0)) {
              return get.value(link);
            }
            if (!ui.selected.buttons.length && get.name(link) === "du" && targetx.some((current) => get.attitude(player2, current) < 0 && !current.hasSkillTag("nodu"))) {
              return 1;
            }
            return 0;
          }).set("targetx", targets).set("cards", give_cards).forResult();
          if (result2?.bool && result2?.links?.length) {
            const { links } = result2;
            result2 = await target.chooseTarget(true, `选择获得${get.translation(links)}的角色`, (card, player2, target2) => {
              return get.event().targetx.includes(target2);
            }).set("targetx", targets).set("ai", (target2) => {
              const player2 = get.event().player;
              const toEnemy = get.event().toEnemy;
              let att = get.attitude(player2, target2);
              if (toEnemy) {
                if (target2.hasSkillTag("nodu")) {
                  return 0;
                }
                return 1 - att;
              }
              if (att < 3) {
                return 0;
              }
              if (target2.hasSkillTag("nogain")) {
                att /= 10;
              }
              return Math.max(0.1, att / Math.sqrt(1 + target2.countCards("h")));
            }).set("toEnemy", get.name(links[0]) === "du").forResult();
            if (result2?.bool && result2?.targets?.length) {
              const [current] = result2.targets;
              target.line(current, "green");
              targets.remove(current);
              give_cards.removeArray(links);
              const next = current.gain(links, "gain2");
              next.giver = target;
              await next;
            } else {
              break;
            }
          } else {
            break;
          }
        }
      },
      ai: {
        wuxie(target, card, player, viewer) {
          if (get.mode() === "guozhan") {
            if (!_status._aozhan) {
              if (!player.isMajor()) {
                if (!viewer.isMajor()) {
                  return 0;
                }
              }
            }
          }
        },
        order: 8,
        value: 9,
        useful: 6,
        tag: {
          draw: 8,
          loseCard: 6,
          discard: 6
        },
        result: {
          target(player, target) {
            const judge = get.mode() === "guozhan" ? "identity" : "group";
            if (target[judge] !== "wu") {
              return 3;
            }
            return Math.max(3, Math.min(8, 2 * game.countPlayer((current) => current[judge] === "wu")));
          }
        }
      }
    },
    gz_wenheluanwu: {
      audio: true,
      mode: ["guozhan"],
      fullskin: true,
      type: "trick",
      enable: true,
      filterTarget: true,
      selectTarget: -1,
      ignoreTarget(card, player, target) {
        return target.countCards("h") === 0;
      },
      async content(event, trigger, player) {
        const target = event.target;
        const judge = get.mode() === "guozhan" ? "identity" : "group";
        if (!target.countCards("h") || !player.isIn()) {
          return;
        }
        target.showHandcards();
        const str = get.translation(target);
        const result = await player.chooseControl().set("prompt", "文和乱武：请选择一项").set("choiceList", [`令${str}弃置两张类型不同的手牌`, `弃置${str}的一张手牌`]).set("ai", () => {
          const target2 = _status.event.getParent().target;
          const hs = target2.getCards("h");
          const type2 = [];
          const att = get.attitude(_status.event.player, target2);
          if (hs.length < 2) {
            return att > 0 ? 1 : 0;
          }
          hs.forEach((i) => {
            type2.add(get.type2(i, target2));
          });
          if (target2[judge] !== "qun") {
            if (Boolean(att > 0) === Boolean(type2.length > 1)) {
              return 1;
            }
            return 0;
          }
          if (type2.length < 2 || target2.hp < 3) {
            return att > 0 ? 1 : 0;
          }
          if (hs.length === 2) {
            return att > 0 ? 0 : 1;
          }
          return att > 0 ? 1 : 0;
        }).forResult();
        let result2;
        if (result.index === 0) {
          const list = [];
          const hs = target.getCards("h");
          for (const i of hs) {
            if (lib.filter.cardDiscardable(i, target, "gz_wenheluanwu")) {
              list.add(get.type2(i, target));
            }
            if (list.length > 1) {
              break;
            }
          }
          if (list.length > 1) {
            result2 = await target.chooseToDiscard("h", true, "请弃置两张类型不同的手牌", 2, (card, player2) => {
              if (!ui.selected.cards.length) {
                return true;
              }
              return get.type2(card, target) !== get.type2(ui.selected.cards[0], target);
            }).set("complexCard", true).forResult();
          } else if (list.length === 1) {
            result2 = await target.chooseToDiscard("h", true).forResult();
          } else {
            return;
          }
        } else {
          result2 = await player.discardPlayerCard(target, "h", true, "visible").forResult();
        }
        if (target[judge] === "qun" && target.isIn() && !target.countCards("h") && result2.bool) {
          await target.draw(Math.min(5, target.hp));
        }
      },
      ai: {
        order: 6,
        value: 10,
        useful: 6,
        tag: {
          discard: 1.5,
          loseCard: 1.5
        },
        result: { target: -1.5 }
      }
    },
    liulongcanjia: {
      audio: true,
      mode: ["guozhan"],
      bingzhu: ["曹操"],
      fullskin: true,
      type: "equip",
      subtype: "equip6",
      subtypes: ["equip3", "equip4"],
      nomod: true,
      nopower: true,
      //unique:true,
      distance: {
        globalFrom: -1,
        globalTo: 1
      },
      skills: ["liulongcanjia"],
      ai: {
        equipValue(card, player) {
          if (player.countCards("e", { subtype: ["equip3", "equip4"] }) > 1) {
            return 1;
          }
          if (player.hasSkill("gzzongyu")) {
            return 9;
          }
          if (game.hasPlayer((current) => current.hasSkill("gzzongyu") && get.attitude(player, current) <= 0)) {
            return 1;
          }
          return 7.2;
        },
        basic: {
          equipValue: 7.2
        }
      }
    },
    minguangkai: {
      audio: true,
      mode: ["guozhan"],
      fullskin: true,
      type: "equip",
      subtype: "equip2",
      skills: ["minguangkai_cancel", "minguangkai_link"],
      ai: {
        basic: {
          equipValue: 6
        }
      }
    },
    dinglanyemingzhu: {
      audio: true,
      mode: ["guozhan"],
      bingzhu: ["孙权"],
      fullskin: true,
      type: "equip",
      subtype: "equip5",
      nomod: true,
      nopower: true,
      loseDelay: false,
      unique: true,
      global: "g_dinglanyemingzhu_ai",
      skills: ["dinglanyemingzhu_skill"],
      ai: {
        equipValue(card, player) {
          if (player.hasSkill("jubao")) {
            return 8;
          }
          if (player.hasSkill("gz_zhiheng")) {
            return 6;
          }
          if (game.hasPlayer((current) => current.hasSkill("jubao") && get.attitude(player, current) <= 0)) {
            return 0;
          }
          return 7;
        },
        basic: {
          equipValue: 6.5
        }
      },
      async onLose(event, trigger, player) {
        if (player.getStat().skill.dinglanyemingzhu_skill) {
          delete player.getStat().skill.dinglanyemingzhu_skill;
        }
      }
    },
    feilongduofeng: {
      audio: true,
      mode: ["guozhan"],
      bingzhu: ["刘备"],
      fullskin: true,
      type: "equip",
      subtype: "equip1",
      nomod: true,
      nopower: true,
      unique: true,
      global: "g_feilongduofeng_ai",
      distance: { attackFrom: -1 },
      skills: ["feilongduofeng", "feilongduofeng3"],
      ai: {
        equipValue(card, player) {
          if (player.hasSkill("zhangwu")) {
            return 9;
          }
          if (game.hasPlayer((current) => current.hasSkill("zhangwu") && get.attitude(player, current) <= 0)) {
            return 1;
          }
          return 8;
        },
        basic: {
          equipValue: 7
        }
      }
    },
    taipingyaoshu: {
      audio: true,
      fullskin: true,
      type: "equip",
      subtype: "equip2",
      bingzhu: ["张角", "庄周"],
      cardcolor: "heart",
      nomod: true,
      nopower: true,
      unique: true,
      global: ["g_taipingyaoshu_ai"],
      skills: ["taipingyaoshu"],
      ai: {
        equipValue(card, player) {
          if (player.hasSkill("wendao")) {
            return 9;
          }
          if (game.hasPlayer((current) => current.hasSkill("wendao") && get.attitude(player, current) <= 0)) {
            return 1;
          }
          return 6;
        },
        basic: {
          equipValue: 6
        }
      },
      filterLose(card, player) {
        if (player.hasSkillTag("unequip2")) {
          return false;
        }
        return true;
      },
      loseDelay: false,
      async onLose(event, trigger, player) {
        player.addTempSkill("taipingyaoshu_lose");
      }
    },
    jilinqianyi: {
      audio: true,
      mode: ["guozhan"],
      bingzhu: ["司马懿"],
      fullskin: true,
      type: "equip",
      subtype: "equip1",
      nomod: true,
      nopower: true,
      unique: true,
      skills: ["jilinqianyi_skill"],
      ai: {
        equipValue(card, player) {
          if (!player.getDamagedHp()) {
            return 0;
          }
          if (player.hasSkill("gz_shujuan")) {
            return 9;
          }
          if (game.hasPlayer((current) => current.hasSkill("gz_shujuan") && get.attitude(player, current) <= 0 && player.getDamagedHp())) {
            return 1;
          }
          return 4;
        },
        basic: {
          equipValue: 7
        }
      }
    },
    yuxi: {
      audio: true,
      mode: ["guozhan"],
      bingzhu: ["刘宏", "袁术", "司马炎"],
      fullskin: true,
      type: "equip",
      subtype: "equip5",
      skills: ["yuxi_skill"],
      ai: {
        equipValue: 9
      }
    },
    xietianzi: {
      audio: true,
      fullskin: true,
      type: "trick",
      enable(card, player, event) {
        if (get.mode() === "guozhan" && !player.isMajor()) {
          return false;
        }
        if (player.hasSkill("xietianzi")) {
          return false;
        }
        if (_status.currentPhase !== player) {
          return false;
        }
        let evt = event || _status.event;
        if (evt.name !== "chooseToUse") {
          evt = evt.getParent("chooseToUse");
        }
        return evt.type === "phase";
      },
      toself: true,
      filterTarget(card, player, target) {
        return player === target;
      },
      selectTarget: -1,
      async content(event, trigger, player) {
        const evt = _status.event.getParent("phaseUse");
        if (evt && evt.name === "phaseUse") {
          evt.skipped = true;
        }
        event.target.addTempSkill("xietianzi");
      },
      ai: {
        order: 0.5,
        value: 4,
        useful: 2,
        result: {
          target(player, target) {
            if (target.countCards("h") >= 2) {
              return 1;
            }
            return 0;
          }
        }
      }
    },
    shuiyanqijunx: {
      audio: true,
      fullskin: true,
      type: "trick",
      cardnature: "thunder",
      filterTarget(card, player, target) {
        return target !== player && (get.mode() !== "guozhan" || _status.mode === "yingbian" || _status.mode === "free" || target.hasCards("e"));
      },
      enable: true,
      defaultYingbianEffect: "add",
      async content(event, trigger, player) {
        const target = event.target;
        const discardableEquips = target.getCards("e", (card) => lib.filter.cardDiscardable(card, target, "shuiyanqijunx"));
        if (event.card.yingbian_all) {
          await target.discard({ cards: discardableEquips });
          await target.damage({ nature: "thunder" });
          return;
        }
        if (!discardableEquips.length) {
          const next = target.damage();
          if (!get.is.single()) {
            game.setNature(next, "thunder", true);
          }
          await next;
          return;
        }
        const result = await target.chooseControl({
          prompt: "水淹七军",
          prompt2: `请选择一项：⒈弃置装备区里的所有牌；⒉受到${get.translation(player)}造成的1点雷电伤害。`,
          controls: ["discard_card", "take_damage"],
          ai(event2, player2) {
            const eff = get.damageEffect(player2, event2.player, player2, "thunder");
            if (eff > 0) {
              return "take_damage";
            }
            if (player2.hasSkillTag("noe")) {
              return "discard_card";
            }
            if (!eff) {
              return "take_damage";
            }
            if (player2.isDamaged() && player2.hasCard((card) => get.name(card) === "baiyin" && get.recoverEffect(player2, player2, _status.event.player) > 0, "e")) {
              return "discard_card";
            }
            if (player2.hasCard((card) => get.value(card, player2) <= 0, "e") && !player2.hasCard((card) => get.value(card, player2) > Math.max(7, 12 - player2.hp), "e")) {
              return "discard_card";
            }
            if (lib.skill.huxinjing.filter?.(
              // @ts-expect-error /-/
              {
                player: player2,
                card: event2.card,
                source: event2.player,
                num: 1
              },
              player2
            )) {
              return "take_damage";
            }
            if (player2.hp > 2 && player2.countCards("e") > 2 || player2.hp > 1 && player2.countCards("e") > 3) {
              return "take_damage";
            }
            return "discard_card";
          }
        }).forResult();
        if (result.control === "discard_card") {
          await target.discard({ cards: discardableEquips });
        } else {
          const next = target.damage();
          if (!get.is.single()) {
            game.setNature(next, "thunder", true);
          }
          await next;
        }
      },
      ai: {
        canLink(player, target, card) {
          if (!target.isLinked() || player.hasSkill("jueqing") || target.hasSkill("gangzhi") || player.hasSkill("gangzhi")) {
            return false;
          }
          const es = target.getCards("e");
          let val = 0;
          if (!es.length) {
            return true;
          }
          for (const i of es) {
            if (i.name === "baiyin" && target.isDamaged() && get.recoverEffect(target)) {
              val += get.value({ name: "tao" }, target);
            } else {
              val -= get.value(i, target);
            }
          }
          if (0.15 * val > 2 * get.sgn(get.damageEffect(target, player, target, "thunder"))) {
            return false;
          }
          return true;
        },
        order: 6,
        value: 4,
        useful: 2,
        tag: {
          damage: 1,
          thunderDamage: 1,
          natureDamage: 1,
          loseCard: 1
        },
        yingbian(card, player, targets, viewer) {
          if (get.attitude(viewer, player) <= 0) {
            return 0;
          }
          if (get.cardtag(card, "yingbian_all")) {
            if (targets.filter((current) => {
              return get.damageEffect(current, player, player, "thunder") > 0 && current.countCards("e", (card2) => get.value(card2, current) <= 0) < 2 && current.countCards("e", (card2) => get.value(card2, current) > 0) > 0;
            }).length) ;
          }
          if (get.cardtag(card, "yingbian_add")) {
            if (game.hasPlayer((current) => !targets.includes(current) && lib.filter.targetEnabled2(card, player, current) && get.effect(current, card, player, player) > 0)) ;
          }
          return 0;
        },
        result: {
          target(player, target, card, isLink) {
            const es = target.getCards("e");
            const eff = 2 * get.sgn(get.damageEffect(target, player, target, "thunder"));
            if (isLink || !es.length) {
              return eff;
            }
            let val = 0;
            for (const i of es) {
              if (i.name === "baiyin" && target.isDamaged() && get.recoverEffect(target)) {
                val += 6;
              } else {
                val -= get.value(i, target);
              }
            }
            return Math.max(eff, 0.15 * val);
          }
        }
      }
    },
    lulitongxin: {
      fullskin: true,
      audio: true,
      type: "trick",
      enable(card, player) {
        if (get.mode() === "versus") {
          return true;
        }
        return game.hasPlayer((current) => current.isMajor());
      },
      mode: ["guozhan", "versus"],
      filterTarget: true,
      recastable: true,
      changeTarget(player, targets) {
        const target = targets[0];
        game.filterPlayer((current) => {
          if (get.mode() === "versus") {
            return current.isFriendOf(target);
          }
          return current.isMajor() === target.isMajor() && current !== target && !current.hasSkill("diaohulishan");
        }, targets);
      },
      async content(event, trigger, player) {
        const target = event.target;
        if (get.mode() === "versus") {
          if (target.isEnemyOf(player)) {
            await target.link(true);
          } else if (target.isLinked()) {
            await target.draw();
          }
        } else if (target.isLinked()) {
          await target.draw();
        } else {
          await target.link();
        }
      },
      ai: {
        order: 7.5,
        value: 4,
        useful: 2,
        wuxie: (target, card, player, viewer, status) => {
          if (target.hasSkillTag("noLink") || target.hasSkillTag("nodamage") || target.hasSkillTag("nofire") || target.hasSkillTag("nothunder")) {
            return 0;
          }
          if (get.damageEffect(target, player, viewer, "thunder") >= 0 || get.damageEffect(target, player, viewer, "fire") >= 0) {
            return 0;
          }
          if (target.hp + target.hujia > 2 && target.mayHaveShan(viewer, "use")) {
            return 0;
          }
        },
        result: {
          target(player, target) {
            if (target.hasSkillTag("noLink") || target.hasSkillTag("nodamage")) {
              return 0;
            }
            if (get.mode() === "versus") {
              if (target.isFriendOf(player)) {
                return target.isLinked() ? 1 : 0;
              }
              return target.isLinked() ? 0 : -1;
            }
            return target.isLinked() ? 1 : -1;
          }
        }
      }
    },
    lianjunshengyan: {
      fullskin: true,
      audio: true,
      type: "trick",
      enable(card, player) {
        if (get.mode() === "guozhan") {
          return !player.isUnseen();
        }
        return true;
      },
      mode: ["guozhan", "boss"],
      filterTarget(card, player, target) {
        if (get.mode() === "guozhan") {
          return target !== player && target.identity !== "unknown" && !target.isFriendOf(player);
        }
        return true;
      },
      selectTarget() {
        return get.mode() === "guozhan" ? 1 : -1;
      },
      changeTarget(player, targets) {
        if (get.mode() === "guozhan") {
          const target = targets[0];
          targets.push(player);
          if (target.identity !== "ye") {
            game.filterPlayer((current) => target !== current && target.isFriendOf(current) && !current.hasSkill("diaohulishan"), targets);
          }
        }
      },
      async content(event, trigger, player) {
        const target = event.target;
        const targets = event.targets;
        if (get.mode() !== "guozhan") {
          if (player === target) {
            await target.draw(game.filterPlayer().length);
          } else {
            await target.chooseDrawRecover(true);
          }
          return;
        }
        if (target !== player) {
          await target.draw();
          await target.link(false);
          return;
        }
        const num = targets.length - 1;
        const damaged = target.maxHp - target.hp;
        if (damaged === 0) {
          await target.draw(num);
          return;
        }
        const list = [];
        for (let i = Math.min(num, damaged); i >= 0; i--) {
          list.push(`摸${num - i}回${i}`);
        }
        const result = await target.chooseControl({
          prompt: "请分配自己的摸牌数和回复量",
          controls: list,
          ai() {
            return 0;
          }
        }).forResult();
        if (typeof result.control === "string") {
          const index = result.control.indexOf("回");
          const draw = parseInt(result.control.slice(1, index));
          const recover = parseInt(result.control.slice(index + 1));
          if (draw) {
            await target.draw(draw);
          }
          if (recover) {
            await target.recover({ num: recover });
          }
        }
      },
      ai: {
        wuxie(target, card, player, viewer) {
          if (get.mode() === "guozhan") {
            if (!_status._aozhan) {
              if (!player.isMajor()) {
                if (!viewer.isMajor()) {
                  return 0;
                }
              }
            }
          }
        },
        order: 6,
        value: 4,
        useful: 2,
        result: {
          target(player, target) {
            if (player === target) {
              return 2;
            }
            return 1;
          }
        }
      }
    },
    chiling: {
      fullskin: true,
      audio: true,
      type: "trick",
      enable() {
        return game.hasPlayer((current) => current.isUnseen());
      },
      mode: ["guozhan"],
      //global:['g_chiling1','g_chiling2','g_chiling3'],
      filterTarget(card, player, target) {
        return target.isUnseen();
      },
      selectTarget: -1,
      chooseai(event, player) {
        if (player.hasSkillTag("mingzhi_yes")) {
          return "选项一";
        }
        if (_status.event.controls.includes("选项三")) {
          if (player.hasSkillTag("mingzhi_no")) {
            return "选项三";
          }
          return Math.random() < 0.5 ? "选项一" : "选项三";
        }
        if (_status.event.getParent().nomingzhi) {
          if (_status.event.controls.includes("选项二")) {
            return "选项二";
          }
          return "选项一";
        }
        if (player.hasSkillTag("maixie_hp") || player.hp <= 2) {
          return "选项一";
        }
        return Math.random() < 0.5 ? "选项一" : "选项二";
      },
      async content(event, trigger, player) {
        const target = event.target;
        const choiceList = ["明置一张武将牌，然后摸一张牌", "失去1点体力"];
        event.nomingzhi = target.hasSkillTag("nomingzhi", false, null, true);
        if (event.nomingzhi) {
          choiceList.shift();
        }
        if (target.hasCards("he", { type: "equip" })) {
          choiceList.push("弃置一张装备牌");
        }
        const result = await target.chooseControl({
          prompt: "敕令",
          choiceList,
          ai: lib.card.chiling.chooseai
        }).forResult();
        let index = result.index;
        if (event.nomingzhi) {
          index++;
        }
        if (index === 0) {
          const result2 = await target.chooseControl({
            prompt: "选择要明置的武将牌",
            controls: ["主将", "副将"],
            ai() {
              return Math.floor(Math.random() * 2);
            }
          }).forResult();
          if (result2.index === 0) {
            await target.showCharacter(0);
          } else {
            await target.showCharacter(1);
          }
          await target.draw();
        } else if (index === 1) {
          await target.loseHp();
        } else {
          await target.chooseToDiscard({
            filterCard: get.filter({ type: "equip" }),
            position: "he",
            forced: true
          });
        }
      },
      destroy(card, targetPosition, player, event) {
        if (event.name !== "lose" && event.name !== "cardsDiscard" || targetPosition !== "discardPile") {
          return false;
        }
        const evt = event.getParent().relatedEvent;
        if (evt && evt.name === "useCard") {
          return false;
        }
        return true;
      },
      onDestroy() {
        const currentPhase = _status.currentPhase;
        if (currentPhase) {
          _status.chiling = true;
          currentPhase.addTempSkill("g_chiling3");
        }
        if (!lib.inpile.includes("zhaoshu")) {
          lib.inpile.push("zhaoshu");
          const card = game.createCard2("zhaoshu", "club", 3);
          game.log(card, "被置于了牌堆底");
          ui.cardPile.appendChild(card);
          game.updateRoundNumber();
        }
      },
      ai: {
        order: 6,
        result: {
          target: -1
        },
        tag: {
          multitarget: 1,
          multineg: 1
        }
      }
    },
    diaohulishan: {
      fullskin: true,
      audio: true,
      type: "trick",
      enable: true,
      global: "g_diaohulishan",
      filterTarget(card, player, target) {
        return target !== player;
      },
      selectTarget: [1, 2],
      async content(event, trigger, player) {
        event.target.addTempSkill("diaohulishan");
      },
      ai: {
        order: 10,
        value: 4,
        useful: [2, 1],
        wuxie() {
          return 0;
        },
        result: {
          player(player, target) {
            if (target.hasSkill("undist") || target.hasSkill("diaohulishan")) {
              return 0;
            }
            return player.countCards("hs", (card) => {
              if (ui.selected.cards.includes(card) || get.name(card) === "diaohulishan") {
                return false;
              }
              const cardx = get.autoViewAs({ name: get.name(card), nature: get.nature(card), cards: [card] }, [card]);
              if (!player.hasUseTarget(cardx, null, true)) {
                return false;
              }
              const select = get.select(cardx);
              if (select[1] === -1) {
                if (player.canUse(cardx, target, null, true)) {
                  return get.effect(target, cardx, player, player) < 0;
                }
                return false;
              }
              let eff1 = player.getUseValue(cardx, null, true);
              target.addSkill("undist");
              let eff2 = player.getUseValue(cardx, null, true);
              target.removeSkill("undist");
              return eff2 > eff1;
            });
          }
        }
      }
    },
    huxinjing: {
      fullskin: true,
      type: "equip",
      subtype: "equip2",
      cardcolor: "club",
      skills: ["huxinjing"],
      filterTarget(card, player, target) {
        if (get.mode() === "guozhan" && player !== target) {
          return false;
        }
        return target.canEquip(card, true);
      },
      selectTarget() {
        return get.mode() === "guozhan" ? -1 : 1;
      },
      toself: false,
      ai: {
        basic: {
          equipValue: 6
        }
      }
    },
    huoshaolianying: {
      fullskin: true,
      audio: true,
      type: "trick",
      cardnature: "fire",
      manualConfirm: true,
      filterTarget(card, player, target) {
        if (get.mode() === "guozhan") {
          const next = player.getNext();
          if (!next) {
            return false;
          }
          return target === next || target.inline(next);
        }
        if (player === target) {
          return false;
        }
        if (game.hasPlayer((current) => current.isLinked() && current !== player)) {
          if (!target.isLinked()) {
            return false;
          }
          const distance = get.distance(player, target, "absolute");
          return !game.hasPlayer((current) => {
            if (target !== current && current !== player && current.isLinked()) {
              const dist2 = get.distance(player, current, "absolute");
              if (dist2 < distance) {
                return true;
              }
              if (dist2 === distance && parseInt(current.dataset.position) < parseInt(target.dataset.position)) {
                return true;
              }
            }
          });
        }
        const dist = get.distance(player, target);
        return !game.hasPlayer((current) => current !== player && get.distance(player, current) < dist);
      },
      enable: true,
      selectTarget: -1,
      modTarget: true,
      async content(event, trigger, player) {
        event.target.damage("fire");
      },
      ai: {
        order: 5,
        value: 6,
        tag: {
          damage: 1,
          natureDamage: 1,
          fireDamage: 1
        },
        result: {
          target(player, target, card) {
            if (target.hasSkillTag("nofire") || target.hasSkillTag("nodamage", null, {
              source: player,
              card,
              natures: ["fire"]
            })) {
              return 0;
            }
            if (target.hasSkill("xuying") && target.countCards("h") === 0) {
              return 0;
            }
            if (!target.isLinked()) {
              return get.damageEffect(target, player, target, "fire");
            }
            return game.countPlayer((current) => {
              if (current.isLinked()) {
                return get.sgn(get.damageEffect(current, player, target, "fire"));
              }
            });
          }
        }
      }
    },
    yuanjiao: {
      audio: true,
      fullskin: true,
      type: "trick",
      enable(card, player) {
        if (get.mode() === "guozhan" && player.isUnseen()) {
          return false;
        }
        return true;
      },
      filterTarget(card, player, target) {
        if (get.mode() !== "guozhan") {
          return target.group !== player.group;
        }
        if (target.identity === "unknown" || player.identity === "unknown") {
          return false;
        }
        return player.isEnemyOf(target);
      },
      async content(event, trigger, player) {
        event.target.draw(1, "nodelay");
        player.draw(3);
      },
      ai: {
        wuxie(target, card, player, viewer) {
          if (get.mode() === "guozhan") {
            if (!_status._aozhan) {
              if (!player.isMajor()) {
                if (!viewer.isMajor()) {
                  return 0;
                }
              }
            }
          }
        },
        basic: {
          useful: 4,
          value: 8,
          order: 9
        },
        result: {
          target: 1,
          player: 3
        }
      }
    },
    zhibi: {
      audio: true,
      fullskin: true,
      type: "trick",
      enable: true,
      recastable: true,
      filterTarget(card, player, target) {
        if (player === target) {
          return false;
        }
        return target.isUnseen(2) || target.hasCards("h");
      },
      async content(event, trigger, player) {
        const target = event.target;
        if (!player.storage.zhibi) {
          player.storage.zhibi = [];
        }
        player.storage.zhibi.add(target);
        const controls = [];
        if (target.hasCards("h")) {
          controls.push("手牌");
        }
        if (target.isUnseen(0)) {
          controls.push("主将");
        }
        if (target.isUnseen(1)) {
          controls.push("副将");
        }
        if (!controls.length) {
          return;
        }
        let control = controls[0];
        if (controls.length > 1) {
          const result = await player.chooseControl({
            controls,
            ai() {
              return 1;
            }
          }).forResult();
          control = result.control;
        }
        let content;
        const str = `${get.translation(target)}的`;
        if (control === "手牌") {
          content = [`${str}手牌`, target.getCards("h")];
          game.log(player, "观看了", target, "的手牌");
        } else if (control === "主将") {
          content = [`${str}主将`, [[target.name1], "character"]];
          game.log(player, "观看了", target, "的主将");
        } else {
          content = [`${str}副将`, [[target.name2], "character"]];
          game.log(player, "观看了", target, "的副将");
        }
        await player.chooseControl({ controls: ["ok"] }).set("dialog", content);
      },
      mode: ["guozhan"],
      ai: {
        order: 9.5,
        wuxie() {
          return 0;
        },
        result: {
          player(player, target) {
            if (player.countCards("h") <= player.hp) {
              return 0;
            }
            if (player.storage.zhibi && player.storage.zhibi.includes(target)) {
              return 0;
            }
            return target.isUnseen() ? 1 : 0;
          }
        }
      }
    },
    yiyi: {
      audio: true,
      fullskin: true,
      type: "trick",
      enable: true,
      filterTarget(card, player, target) {
        if (get.mode() === "guozhan") {
          return target.isFriendOf(player);
        }
        if (get.is.versus()) {
          return player.side === target.side;
        }
        return true;
      },
      selectTarget() {
        if (get.mode() === "guozhan") {
          return -1;
        }
        return [1, 3];
      },
      async content(event, trigger, player) {
        await event.target.draw(2);
        event.target.chooseToDiscard(2, "he", true).ai = get.disvalue;
      },
      ai: {
        wuxie() {
          return 0;
        },
        basic: {
          order: 9,
          useful: 1.5,
          value: 3
        },
        result: {
          target(player, target) {
            let i;
            let add = 0;
            let y = 1;
            let tars = 0;
            if (!ui.selected.cards) {
              y = 0;
            }
            if (ui.selected.targets) {
              tars = 0.01 * ui.selected.targets.length;
            } else {
              tars = 0;
            }
            if (target === player) {
              i = player.countCards("h", (card) => {
                if (y > 0 && ui.selected.cards.includes(card)) {
                  return false;
                }
                if (!y && get.name(card) === "yiyi") {
                  y = -1;
                  return false;
                }
                return true;
              });
            } else {
              i = target.countCards("he");
            }
            if (target.hasSkillTag("noh")) {
              add++;
            }
            return add + Math.sqrt(i / 3.6 + tars) / 2;
          }
        },
        tag: {
          draw: 2,
          loseCard: 2,
          discard: 2,
          multitarget: true,
          norepeat: 1
        }
      }
    },
    wuliu: {
      fullskin: true,
      type: "equip",
      subtype: "equip1",
      global: "g_wuliu_skill",
      distance: { attackFrom: -1 },
      ai: {
        equipValue(card, player) {
          if (player.identity === "unknown" || player.identity === "ye") {
            return 2;
          }
          return 2 + game.countPlayer((current) => current.isFriendOf(player)) / 2;
        },
        basic: {
          equipValue: 3
        }
      },
      skills: ["wuliu_skill"],
      mode: ["guozhan"],
      bingzhu: ["孙权"]
    },
    sanjian: {
      fullskin: true,
      type: "equip",
      subtype: "equip1",
      bingzhu: ["纪灵"],
      distance: { attackFrom: -2 },
      ai: {
        basic: {
          equipValue: 4
        }
      },
      skills: ["sanjian_skill"]
    },
    jingfanma: {
      fullskin: true,
      type: "equip",
      subtype: "equip4",
      distance: { globalFrom: -1 }
    }
  },
  skill: {
    zhaoshu_skill: {
      equipSkill: true,
      charlotte: true,
      enable: "phaseUse",
      usable: 1,
      filter(event, player) {
        const cards = player.getExpansions("zhaoshu_cards");
        if (cards.length < 4) {
          return false;
        }
        const suits = new Set(cards.map((card) => get.suit(card, false)));
        return suits.size >= 4;
      },
      delay: false,
      async content(event, trigger, player) {
        const cards = player.getExpansions("zhaoshu_cards");
        await player.loseToDiscardpile({ cards });
        await game.delayx();
        const list = [
          ["spade", 12, "gz_haolingtianxia"],
          ["diamond", 1, "gz_kefuzhongyuan"],
          ["heart", 1, "gz_guguoanbang"],
          ["club", 12, "gz_wenheluanwu"]
        ].filter((card) => !lib.inpile.includes(card[2]));
        if (list.length) {
          const card = list.randomGet();
          lib.inpile.add(card[2]);
          await player.gain({
            cards: [game.createCard2(card[2], card[0], card[1], void 0)],
            animate: "gain2"
          });
        }
      },
      ai: {
        order: 10,
        result: { player: 1 }
      },
      mark: true,
      marktext: "诏",
      intro: {
        name: "诏书",
        mark(dialog, content, player) {
          const expansionCards = player.getExpansions("zhaoshu_skill");
          dialog.add(expansionCards);
          dialog.addText("<ul><li>与你势力相同的角色的出牌阶段限一次，其可以将一张手牌（小势力角色改为至多两张）置于【诏书】上，称为“应”。</li><li>出牌阶段限一次，若你的“应”中包含至少四种花色，则你可以发动“锦囊召唤”，将所有“应”置入弃牌堆，然后随机获得一张未加入游戏的势力锦囊牌。</li></ul>", false);
          const cards = player.getExpansions("zhaoshu_cards");
          if (cards.length) {
            dialog.addAuto(cards);
          }
        },
        content: "expansion",
        markcount(content, player) {
          return player.getExpansions("zhaoshu_cards").length;
        }
      },
      onremove(player, skill) {
        const cards = player.getExpansions(skill).concat(player.getExpansions("zhaoshu_cards"));
        if (cards.length) {
          player.loseToDiscardpile(cards);
        }
      }
    },
    zhaoshu_global: {
      enable: "phaseUse",
      usable: 1,
      filter(event, player) {
        if (!player.countCards("h")) {
          return false;
        }
        return game.hasPlayer((current) => current.hasSkill("zhaoshu_skill") && current.isFriendOf(player));
      },
      filterCard: true,
      selectCard() {
        if (_status.event.player.isNotMajor()) {
          return [1, 2];
        }
        return [1, 1];
      },
      position: "h",
      discard: false,
      lose: false,
      delay: false,
      check(card) {
        const player = _status.event.player;
        const cards = ui.selected.cards.concat(game.findPlayer((current) => current.hasSkill("zhaoshu_skill") && current.isFriendOf(player))?.getExpansions("zhaoshu_cards") ?? []);
        const suit = get.suit(card, false);
        for (const current of cards) {
          if (get.suit(current) === suit) {
            return 0;
          }
        }
        return 5 + player.needsToDiscard() * 1.5 - get.value(card);
      },
      filterTarget(card, player, target) {
        return target.hasSkill("zhaoshu_skill") && target.isFriendOf(player);
      },
      selectTarget() {
        if (game.countPlayer((current) => current.hasSkill("zhaoshu_skill") && current.isFriendOf(_status.event.player)) === 1) {
          return -1;
        }
        return 1;
      },
      prompt() {
        const player = _status.event.player;
        const targets = game.filterPlayer((current) => current.hasSkill("zhaoshu_skill") && current.isFriendOf(player));
        return `将${player.isNotMajor() ? "至多两" : "一"}张手牌置于${get.translation(targets)}的【诏书】上`;
      },
      async content(event, trigger, player) {
        const target = event.target;
        const cards = event.cards;
        await target.addToExpansion({
          cards,
          source: player,
          animate: "give",
          gaintag: ["zhaoshu_cards"]
        });
        target.markSkill("zhaoshu_skill");
      },
      ai: {
        order: 1,
        result: {
          player: 1
        }
      }
    },
    liulongcanjia: {
      equipSkill: true,
      mod: {
        canBeReplaced(card, player) {
          if (player.getVEquips("liulongcanjia").includes(card)) {
            return false;
          }
        }
      }
    },
    minguangkai_cancel: {
      equipSkill: true,
      trigger: { target: "useCardToTarget" },
      forced: true,
      check(event, player) {
        return get.effect(event.target, event.card, event.player, player) < 0;
      },
      filter(event, player) {
        if (["huoshaolianying", "huogong"].includes(event.card.name)) {
          return true;
        }
        if (event.card.name === "sha") {
          return game.hasNature(event.card, "fire");
        }
        return false;
      },
      async content(event, trigger, player) {
        trigger.getParent().targets.remove(player);
      },
      ai: {
        effect: {
          target(card, player, target, current) {
            if (["huoshaolianying", "huogong"].includes(card.name) || card.name === "sha" && game.hasNature(card, "fire")) {
              return "zeroplayertarget";
            }
          }
        }
      }
    },
    minguangkai_link: {
      equipSkill: true,
      trigger: { player: "linkBefore" },
      forced: true,
      filter(event, player) {
        return player.isNotMajor() && !player.isLinked();
      },
      async content(event, trigger, player) {
        trigger.cancel();
      },
      ai: {
        noLink: true
      }
    },
    dinglanyemingzhu_skill: {
      equipSkill: true,
      inherit: "zhiheng",
      filter(event, player) {
        return !player.hasSkill("gz_zhiheng", true);
      },
      selectCard() {
        const player = _status.event.player;
        return [1, player.maxHp];
      },
      filterCard(card, player) {
        const cards = player.getEquips("dinglanyemingzhu");
        if (cards.length) {
          return cards.some((card2) => card2 !== card && !ui.selected.cards.includes(card2));
        }
        return true;
      },
      prompt: "出牌阶段限一次，你可以弃置至多X张牌（X为你的体力上限），然后摸等量的牌"
    },
    g_dinglanyemingzhu_ai: {
      ai: {
        effect: {
          player_use(card, player) {
            if (player.hasSkill("jubao")) {
              return;
            }
            if (card.name === "dinglanyemingzhu" && game.hasPlayer((current) => current.hasSkill("jubao") && get.attitude(player, current) <= 0)) {
              return [0, 0, 0, 0];
            }
          }
        }
      }
    },
    g_feilongduofeng_ai: {
      ai: {
        effect: {
          player_use(card, player) {
            if (player.hasSkill("zhangwu")) {
              return;
            }
            if (card.name === "feilongduofeng" && game.hasPlayer((current) => current.hasSkill("zhangwu") && get.attitude(player, current) <= 0)) {
              return [0, 0, 0, 0];
            }
          }
        }
      }
    },
    g_taipingyaoshu_ai: {
      ai: {
        effect: {
          player_use(card, player) {
            if (player.hasSkill("wendao")) {
              return;
            }
            if (card.name === "taipingyaoshu" && game.hasPlayer((current) => current.hasSkill("wendao") && get.attitude(player, current) <= 0)) {
              return [0, 0, 0, 0];
            }
          },
          target_use(card, player, target) {
            if (target._g_taipingyaoshu_temp) {
              return;
            }
            if (get.subtype(card) === "equip2" && target.getEquip("taipingyaoshu") && !target.countEmptySlot(2)) {
              target._g_taipingyaoshu_temp = true;
              const lose = get.effect(target, { name: "losehp" }, target, target);
              let draw = 2 * get.effect(target, { name: "draw" }, target, target);
              delete target._g_taipingyaoshu_temp;
              if (lose < 0 && target.hp <= 1 && !target.hasCard((i) => {
                return get.name(i) === "tao" && lib.filter.cardEnabled(i, target, "forceEnable");
              })) {
                draw = 0;
              }
              return [1, (lose + draw) / get.attitude(target, target)];
            }
          }
        }
      }
    },
    feilongduofeng: {
      equipSkill: true,
      trigger: { player: "useCardToPlayered" },
      logTarget: "target",
      check(event, player) {
        return get.attitude(player, event.target) <= 0;
      },
      filter(event, player) {
        return event.card.name === "sha" && event.target.hasCards("he");
      },
      async content(event, trigger, player) {
        await trigger.target.chooseToDiscard({
          position: "he",
          forced: true
        });
      }
    },
    feilongduofeng2: {
      equipSkill: true,
      trigger: { source: "dieAfter" },
      filter(event, player) {
        if (event.reason && event.reason.card && event.reason.card.name === "sha") {
          return event.player.isDead() && lib.group.includes(player.identity) && player.isMinor();
        }
        return false;
      },
      logTarget: "player",
      // @ts-ignore
      content: [
        async (event, trigger, player) => {
          const list = [];
          for (const name of _status.characterlist) {
            const info = lib.character[name];
            if (info[4] && info[4].includes("jun")) {
              continue;
            }
            if (info[1] === player.identity) {
              list.push(name);
            }
          }
          event.identity = event.player.identity;
          if (trigger.player === game.me && !_status.auto) {
            event.dialog = ui.create.dialog("是否选择一名角色重新加入游戏？", [list, "character"]);
            event.filterButton = () => true;
            event.player = game.me;
            event.custom.replace.confirm = () => {
              if (!ui.selected.buttons.length) {
                event.directresult = "refuse";
              } else {
                event.directresult = ui.selected.buttons[0].link;
              }
              event.dialog.close();
              if (ui.confirm) {
                ui.confirm.close();
              }
              delete event.player;
              game.resume();
            };
            event.switchToAuto = () => {
              event.directresult = list.randomGet();
              event.dialog.close();
              if (ui.confirm) {
                ui.confirm.close();
              }
              delete event.player;
            };
            game.check();
            game.pause();
          } else if (trigger.player.isOnline()) {
            trigger.player.send(
              (player2, list2) => {
                if (_status.auto) {
                  _status.event._result = list2.randomGet();
                } else {
                  const next = game.createEvent("replacePlayer");
                  next.source = player2;
                  next.list = list2;
                  next.setContent(async (event2, trigger2, player3) => {
                    event2.dialog = ui.create.dialog("是否选择一名角色重新加入游戏？", [event2.list, "character"]);
                    event2.filterButton = () => true;
                    event2.player = event2.source;
                    event2.custom.replace.confirm = () => {
                      if (!ui.selected.buttons.length) {
                        event2.result = "refuse";
                      } else {
                        event2.result = ui.selected.buttons[0].link;
                      }
                      event2.dialog.close();
                      if (ui.confirm) {
                        ui.confirm.close();
                      }
                      delete event2.player;
                      game.resume();
                      game.uncheck();
                    };
                    event2.switchToAuto = () => {
                      event2.result = event2.list.randomGet();
                      event2.dialog.close();
                      if (ui.confirm) {
                        ui.confirm.close();
                      }
                      delete event2.player;
                      game.uncheck();
                    };
                    game.check();
                    game.pause();
                  });
                }
                game.resume();
              },
              trigger.player,
              list
            );
            trigger.player.wait();
            game.pause();
          } else {
            event.directresult = list.randomGet();
          }
          event.list = list;
        },
        async (event, trigger, player) => {
          game.uncheck();
          if (!event.directresult) {
            if (event.resultOL) {
              event.directresult = event.resultOL[trigger.player.playerid];
            }
            if (!event.directresult || event.directresult === "ai") {
              event.directresult = event.list.randomGet();
            }
          }
          if (event.directresult === "refuse") {
            game.log(trigger.player, "拒绝重新加入游戏");
            return;
          }
          game.log(trigger.player, "重新加入游戏");
          const name = event.directresult;
          game.log(trigger.player, "将主将替换为", `#b${name}`);
          _status.characterlist.remove(name);
          game.broadcastAll(
            (source, name2, identity) => {
              source.revive(2, false);
              source.identity = identity;
              source._group = identity;
              source.setIdentity();
              if (source === game.me) {
                ui.arena.classList.remove("selecting");
              }
            },
            trigger.player,
            name,
            event.identity
          );
          trigger.player.draw();
          trigger.player.reinit(trigger.player.name1, name, false);
          trigger.player.removeCharacter(1);
          trigger.getParent("damage").untrigger(false, trigger.player);
          game.addVideo("setIdentity", trigger.player, event.identity);
        }
      ]
    },
    feilongduofeng3: {
      equipSkill: true,
      trigger: { source: "dying" },
      filter(event, player) {
        const evt = event.getParent("damage");
        return evt && evt.card && evt.card.name === "sha" && event.player.countGainableCards(player, "h") > 0;
      },
      //priority:7,
      logTarget: "player",
      prompt2: "获得该角色的一张手牌",
      check(event, player) {
        return get.attitude(player, event.player) < 0;
      },
      async content(event, trigger, player) {
        await player.gainPlayerCard(trigger.player, "h", true);
      }
    },
    taipingyaoshu: {
      equipSkill: true,
      mod: {
        maxHandcard(player, num) {
          if (get.mode() === "guozhan") {
            if (player.hasSkill("hongfa", null, null, false)) {
              num += player.getExpansions("huangjintianbingfu").length;
            }
            return num + game.countPlayer((current) => current.isFriendOf(player));
          }
          return num + game.countGroup() - 1;
        }
      },
      trigger: { player: "damageBegin4" },
      filter(event, player) {
        if (player.hasSkillTag("unequip2")) {
          return false;
        }
        if (event.source && event.source.hasSkillTag("unequip", false, {
          name: event.card ? event.card.name : null,
          target: player,
          card: event.card
        })) {
          return false;
        }
        if (event.nature) {
          return true;
        }
      },
      forced: true,
      async content(event, trigger, player) {
        trigger.cancel();
      },
      ai: {
        nofire: true,
        nothunder: true,
        effect: {
          target(card, player, target, current) {
            if (target.hasSkillTag("unequip2")) {
              return;
            }
            if (player.hasSkillTag("unequip", false, {
              name: card ? card.name : null,
              target,
              card
            }) || player.hasSkillTag("unequip_ai", false, {
              name: card ? card.name : null,
              target,
              card
            })) {
              return;
            }
            if (get.tag(card, "natureDamage")) {
              return "zeroplayertarget";
            }
            if (card.name === "tiesuo") {
              return 0.01;
            }
          }
        }
      },
      subSkill: {
        lose: {
          audio: "taipingyaoshu",
          forced: true,
          charlotte: true,
          equipSkill: true,
          trigger: {
            player: "loseAfter",
            global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"]
          },
          filter: (event, player) => {
            return !player.hasSkillTag("unequip2");
          },
          getIndex(event, player) {
            const evt = event.getl(player);
            const lostCards = [];
            evt.es.forEach((card) => {
              const VEquip = evt.vcard_map.get(card);
              if (VEquip.name === "taipingyaoshu") {
                lostCards.add(VEquip);
              }
            });
            return lostCards.length;
          },
          async content(event, trigger, player) {
            await player.draw(2);
            if (player.hp > 1) {
              await player.loseHp();
            }
          }
        }
      }
    },
    g_taipingyaoshu: {},
    yuxi_skill: {
      equipSkill: true,
      trigger: { player: "phaseDrawBegin2" },
      forced: true,
      filter(event, player) {
        return !player.isUnseen() && !event.numFixed;
      },
      async content(event, trigger, player) {
        trigger.num++;
      },
      ai: {
        threaten: 1.3,
        forceMajor: true
      },
      group: "yuxi_skill2"
    },
    yuxi_skill2: {
      equipSkill: true,
      trigger: { player: "phaseUseBegin" },
      forced: true,
      filter(event, player) {
        if (player.isUnseen()) {
          return false;
        }
        return game.hasPlayer((current) => player.canUse("zhibi", current));
      },
      async content(event, trigger, player) {
        await player.chooseUseTarget("玉玺：选择知己知彼的目标", { name: "zhibi", isCard: true });
      }
    },
    xietianzi: {
      forced: true,
      popup: false,
      nopop: true,
      filter(event, player) {
        return player.hasCards("h");
      },
      trigger: {
        player: "phaseDiscardAfter"
      },
      async content(event, trigger, player) {
        player.removeSkill("xietianzi");
        const result = await player.chooseToDiscard({
          prompt: "是否弃置一张手牌并获得一个额外回合？",
          position: "h",
          ai(card) {
            return 10 - get.value(card);
          }
        }).forResult();
        if (result.bool) {
          player.insertPhase();
        }
      }
    },
    g_chiling3: {
      mode: ["guozhan"],
      trigger: { player: "phaseEnd" },
      forced: true,
      popup: false,
      filter() {
        return _status.chiling === true;
      },
      async content(event, trigger, player) {
        _status.chiling = false;
        const targets = game.filterPlayer((target) => target.isUnseen());
        targets.sort(lib.sort.seat);
        for (const target of targets) {
          const choiceList = ["明置一张武将牌，然后摸一张牌", "失去1点体力"];
          if (target.hasCards("he", { type: "equip" })) {
            choiceList.push("弃置一张装备牌");
          }
          const result = await target.chooseControl({
            prompt: "敕令",
            choiceList,
            ai: lib.card.chiling.chooseai
          }).forResult();
          if (result.control === "选项一") {
            const result2 = await target.chooseControl({
              prompt: "选择要明置的武将牌",
              controls: ["主将", "副将"],
              ai() {
                return Math.floor(Math.random() * 2);
              }
            }).forResult();
            if (result2.index === 0) {
              await target.showCharacter(0);
            } else {
              await target.showCharacter(1);
            }
            await target.draw();
          } else if (result.control === "选项二") {
            await target.loseHp();
          } else {
            await target.chooseToDiscard({
              filterCard: get.filter({ type: "equip" }),
              position: "he",
              forced: true
            });
          }
        }
      }
    },
    g_diaohulishan: {},
    diaohulishan: {
      charlotte: true,
      group: "undist",
      init(player) {
        if (player.isIn()) {
          game.broadcastAll((player2) => {
            player2.classList.add("out");
          }, player);
          game.log(player, "移出了游戏");
        }
      },
      onremove(player) {
        if (player.isOut()) {
          game.broadcastAll((player2) => {
            player2.classList.remove("out");
          }, player);
          game.log(player, "移回了游戏");
        }
      }
    },
    huxinjing: {
      equipSkill: true,
      trigger: { player: "damageBegin4" },
      // forced:true,
      filter(event, player) {
        if (event.num < player.hp && (get.mode() === "guozhan" || event.num <= 1)) {
          return false;
        }
        const cards = player.getEquips("huxinjing");
        if (!cards.length) {
          return false;
        }
        if (player.hasSkillTag("unequip2")) {
          return false;
        }
        if (event.source && event.source.hasSkillTag("unequip", false, {
          name: event.card ? event.card.name : null,
          target: player,
          card: event.card
        })) {
          return false;
        }
        return true;
      },
      async content(event, trigger, player) {
        trigger.cancel();
        const e2 = player.getEquips("huxinjing");
        if (e2.length) {
          player.discard(e2);
        }
        player.removeSkill("huxinjing");
      }
    },
    wuliu_skill: {
      equipSkill: true
    },
    g_wuliu_skill: {
      equipSkill: true,
      mod: {
        attackRange(player, distance) {
          return distance + game.countPlayer((current) => {
            if (current === player || !current.isFriendOf(player)) {
              return false;
            }
            if (current.hasSkill("wuliu_skill")) {
              return true;
            }
          });
        }
      }
    },
    sanjian_skill: {
      equipSkill: true,
      audio: true,
      trigger: { source: "damageSource" },
      direct: true,
      filter(event, player) {
        if (event.player.isDead()) {
          return false;
        }
        if (player.countCards("h") === 0) {
          return false;
        }
        if (!event.card) {
          return false;
        }
        if (event.card.name !== "sha") {
          return false;
        }
        if (!event.notLink()) {
          return false;
        }
        return game.hasPlayer((current) => current !== event.player && get.distance(event.player, current) <= 1);
      },
      async content(event, trigger, player) {
        const damaged = trigger.player;
        const result = await player.chooseCardTarget({
          filterCard: lib.filter.cardDiscardable,
          filterTarget(card, player2, target) {
            const damaged2 = _status.event.damaged;
            return get.distance(damaged2, target) <= 1 && target !== damaged2;
          },
          ai1(card) {
            return 9 - get.value(card);
          },
          ai2(target) {
            const player2 = _status.event.player;
            return get.damageEffect(target, player2, player2);
          },
          prompt: get.prompt("sanjian")
        }).set("damaged", damaged).forResult();
        if (result.bool) {
          player.logSkill("sanjian_skill", result.targets);
          await player.discard(result.cards);
          await result.targets[0].damage();
        }
      }
    },
    jilinqianyi_skill: {
      equipSkill: true,
      audio: true,
      trigger: {
        player: "useCard1"
      },
      forced: true,
      firstDo: true,
      filter(event, player) {
        if (event.card.name !== "sha") {
          return false;
        }
        return game.hasPlayer((current) => player.inRange(current) && !event.targets?.includes(current));
      },
      logTarget(event, player) {
        return game.filterPlayer((current) => player.inRange(current) && !event.targets?.includes(current));
      },
      async content(event, trigger, player) {
      },
      global: "jilinqianyi_skill_global",
      mod: {
        attackRange(player, distance) {
          const cards = player.getEquips("jilinqianyi");
          if (player.hasSkill("jilinqianyi_skill", null, false) || cards.some((card) => !ui.selected.cards.includes(card))) {
            return distance + player.getDamagedHp() - 1;
          }
        }
      },
      subSkill: {
        global: {
          mod: {
            cardEnabled(card, player) {
              let evt = _status.event?.getParent("useCard", true, true);
              while (evt) {
                if (evt?.card?.name === "sha" && evt.player?.getEquips("jilinqianyi").length) {
                  break;
                } else {
                  evt = evt.getParent("useCard", true);
                }
              }
              if (evt && !evt.targets?.includes(player) && evt.player.inRange(player)) {
                return false;
              }
            },
            cardSavable(card, player) {
              let evt = _status.event?.getParent("useCard", true, true);
              while (evt) {
                if (evt?.card?.name === "sha" && evt.player?.getEquips("jilinqianyi").length) {
                  break;
                } else {
                  evt = evt.getParent("useCard", true);
                }
              }
              if (evt && !evt.targets?.includes(player) && evt.player.inRange(player)) {
                return false;
              }
            }
          }
        }
      }
    }
  },
  translate: {
    liulongcanjia: "六龙骖驾",
    liulongcanjia_info: "锁定技。①此牌占用1个进攻坐骑和1个防御坐骑槽位，且不可被替换。②你计算与其他角色的距离-1，其他角色计算与你的距离+1。",
    minguangkai: "明光铠",
    minguangkai_cancel: "明光铠",
    minguangkai_link: "明光铠",
    minguangkai_info: "锁定技。①当你成为【火烧连营】、【火攻】或火【杀】的目标时，取消之。②当你即将横置前，若你是小势力角色，取消之。",
    dinglanyemingzhu: "定澜夜明珠",
    dinglanyemingzhu_bg: "珠",
    dinglanyemingzhu_info: `锁定技，若你拥有${get.poptip("gz_zhiheng")}，则你取消${get.poptip("gz_zhiheng")}的弃置牌数限制，否则你视为拥有${get.poptip("dinglanyemingzhu_skill")}。`,
    dinglanyemingzhu_skill: "制衡",
    dinglanyemingzhu_skill_info: "出牌阶段限一次。你可以弃置至多X张牌（X为你的体力上限），然后摸等量的牌。",
    feilongduofeng: "飞龙夺凤",
    feilongduofeng2: "飞龙夺凤",
    feilongduofeng3: "飞龙夺凤",
    feilongduofeng_info: "①当你使用【杀】指定目标后，你可令目标角色弃置一张牌。②当你因使用【杀】而令其他角色进入濒死状态时，你可以获得其一张手牌。",
    taipingyaoshu: "太平要术",
    taipingyaoshu_info: "锁定技。①当你即将受到属性伤害时，取消之。②你的手牌上限+X（X为场上势力数-1）。③当你失去装备区里的【太平要术】时，你摸两张牌，然后若你的体力值大于1，你失去1点体力。",
    taipingyaoshu_info_guozhan: "锁定技。①当你即将受到属性伤害时，取消之。②你的手牌上限+X（X为与你势力相同的角色数）。③当你失去装备区里的【太平要术】时，你摸两张牌，然后若你的体力值大于1，你失去1点体力。",
    jilinqianyi: "戢鳞潜翼",
    jilinqianyi_info: "锁定技。①此武器的攻击范围为你已损失的体力值。②你使用【杀】的结算过程中，你攻击范围内的非目标角色不能使用牌。",
    jilinqianyi_skill: "戢鳞潜翼",
    jilinqianyi_skill_info: "你使用【杀】的结算过程中，你攻击范围内的非目标角色不能使用牌。",
    yuxi_skill: "玉玺",
    yuxi_skill2: "玉玺",
    yuxi: "玉玺",
    yuxi_info: "锁定技，若你有明置的武将牌，则：①你的势力视为唯一的大势力。②摸牌阶段开始时，你令额定摸牌数+1。③出牌阶段开始时，你视为使用【知己知彼】。",
    xietianzi: "挟令",
    xietianzi_info: "出牌阶段，对自己使用。你结束出牌阶段。本回合的弃牌阶段结束时，你可以弃置一张手牌，获得一个额外的回合。",
    xietianzi_info_guozhan: "出牌阶段，对身为大势力角色的自己使用。你结束出牌阶段。本回合的弃牌阶段结束时，你可以弃置一张手牌，获得一个额外的回合。",
    shuiyanqijunx: "水淹七军",
    shuiyanqijunx_info: "出牌阶段，对一名其他角色使用。目标角色选择一项：⒈弃置装备区里的所有牌（至少一张）。⒉受到你造成的1点雷电伤害。",
    shuiyanqijunx_info_guozhan: "出牌阶段，对一名装备区里有牌的其他角色使用。目标角色选择一项：⒈弃置装备区里的所有牌。⒉受到你造成的1点雷电伤害。",
    lulitongxin: "勠力同心",
    lulitongxin_info: "出牌阶段，对所有大势力角色或所有小势力角色使用。若目标角色：未横置，则其横置；已横置，则其摸一张牌。",
    lulitongxin_info_versus: "出牌阶段，对所有己方角色或所有敌方角色使用。若目标角色：未横置，则其横置；已横置，则其摸一张牌。",
    lianjunshengyan: "联军盛宴",
    lianjunshengyan_info: "出牌阶段，对你和你选择的除你的势力外的一个势力的所有角色使用。若目标角色：为你，你选择摸Y张牌并回复X-Y点体力（X为该势力的角色数，Y∈[0,X]）；不为你，其摸一张牌，然后重置。",
    lianjunshengyan_info_boss: "出牌阶段，对场上所有角色使用。你摸X张牌（X为存活角色数），其他角色依次选择回复1点体力或摸一张牌。",
    chiling: "敕令",
    chiling_info: "①出牌阶段，对所有没有势力的角色使用。目标角色选择一项：1、明置一张武将牌，然后摸一张牌；2、弃置一张装备牌；3、失去1点体力。②当【敕令】因判定或弃置而置入弃牌堆时，系统将之移出游戏并将【诏书】置于牌堆底，然后系统于当前回合结束后视为对所有没有势力的角色使用【敕令】。",
    diaohulishan: "调虎离山",
    diaohulishan_info: "出牌阶段，对至多两名其他角色使用。目标角色于此回合视为移出游戏。",
    huoshaolianying: "火烧连营",
    huoshaolianying_bg: "烧",
    huoshaolianying_info_guozhan: "出牌阶段，对你的下家及其队列中的所有角色使用。你对目标角色造成1点火属性伤害。",
    huoshaolianying_info: "出牌阶段，对距离最小的一名横置角色使用（若无横置角色，则改为对距离最小的所有角色使用），你对目标造成1点火属性伤害。",
    yuanjiao: "远交近攻",
    yuanjiao_info: "出牌阶段，对一名与你势力不同的其他角色使用。其摸一张牌，然后你摸三张牌。",
    yuanjiao_info_guozhan: "出牌阶段，对一名与你势力不同且已确定势力的其他角色使用。其摸一张牌，然后你摸三张牌。",
    yuanjiao_bg: "交",
    zhibi: "知己知彼",
    zhibi_info: "出牌阶段，对一名有手牌或有暗置武将牌的其他角色使用。你选择一项：⒈观看其手牌。⒉观看其的一张暗置武将牌。",
    yiyi: "以逸待劳",
    yiyi_info_guozhan: "出牌阶段，对所有与你势力相同的角色使用。目标角色摸两张牌，然后弃置两张牌。",
    yiyi_info_combat: "出牌阶段，对所有己方角色使用。目标角色摸两张牌，然后弃置两张牌。",
    yiyi_info: "出牌阶段，对至多三名角色使用。目标角色摸两张牌，然后弃置两张牌。",
    yiyi_bg: "逸",
    wuliu: "吴六剑",
    wuliu_info: "锁定技，与你势力相同的所有其他角色的攻击范围+1。",
    sanjian: "三尖两刃刀",
    sanjian_info: "当你因执行【杀】而对A造成伤害后，你可以弃置一张牌并选择一名其他角色B（A至B的距离需为1）。你对B造成1点伤害。",
    wuliu_skill: "吴六剑",
    sanjian_skill: "三尖两刃刀",
    jingfanma_bg: "-马",
    jingfanma: "惊帆",
    jingfanma_info: "锁定技，你计算与其他角色的距离-1。",
    huxinjing_bg: "镜",
    huxinjing: "护心镜",
    huxinjing_info: "此牌可对其他角色使用。当你受到伤害时，若伤害值大于1或大于等于你的体力值，则你可以将所有【护心镜】置入弃牌堆，然后防止此伤害。",
    huxinjing_info_guozhan: "当你受到伤害时，若伤害值大于等于你的体力值，则你可以将所有【护心镜】置入弃牌堆，然后防止此伤害。",
    gz_haolingtianxia: "号令天下",
    gz_haolingtianxia_info: "出牌阶段，对一名体力值不为全场最少的角色使用。所有其他角色依次可以选择一项：①弃置一张牌（魏势力角色无需弃牌），视为对目标角色使用一张【杀】；②弃置目标角色的一张牌（魏势力角色改为获得其一张牌）。",
    gz_kefuzhongyuan: "克复中原",
    gz_kefuzhongyuan_info: "出牌阶段，对任意名角色使用。目标角色选择一项：①视为使用一张【杀】（蜀势力角色以此法使用【杀】的伤害值基数+1）；②摸一张牌（蜀势力角色改为摸两张牌）。",
    gz_guguoanbang: "固国安邦",
    gz_guguoanbang_info: "出牌阶段，对你自己使用。你摸八张牌，然后弃置至少六张手牌。然后若你的势力为吴，则你可以将你以此法弃置的牌交给其他吴势力角色（每名角色至多获得两张牌）。",
    gz_wenheluanwu: "文和乱武",
    gz_wenheluanwu_info: "出牌阶段，对所有角色使用。目标角色展示所有手牌，然后你选择一项：①令其弃置两张类型不同的手牌；②你弃置其一张手牌。然后若其为群势力角色且其没有手牌，则其将手牌摸至当前体力值（至多为5）。",
    zhaoshu: "诏书",
    zhaoshu_skill: "锦囊召唤",
    zhaoshu_global: "诏书",
    zhaoshu_cards: "应",
    zhaoshu_info: "<li>出牌阶段，对你自己使用。你将此牌置于目标的武将牌上。<br><li>与你势力相同的角色的出牌阶段限一次，其可以将一张手牌（小势力角色改为至多两张）置于【诏书】上，称为“应”。<br><li>出牌阶段限一次，若你的“应”中包含至少四种花色，则你可以发动“锦囊召唤”：将所有“应”置入弃牌堆，然后随机获得一张未加入游戏的势力锦囊牌。"
  },
  list: [
    ["heart", 9, "yuanjiao"],
    ["club", 3, "zhibi"],
    ["club", 4, "zhibi"],
    ["diamond", 4, "yiyi"],
    ["heart", 11, "yiyi"],
    ["diamond", 6, "wuliu"],
    ["diamond", 12, "sanjian"],
    ["heart", 3, "jingfanma"],
    ["spade", 4, "shunshou"],
    ["spade", 12, "guohe"],
    ["spade", 11, "wuxie"],
    ["spade", 3, "huoshaolianying", "fire"],
    ["club", 11, "huoshaolianying", "fire"],
    ["heart", 12, "huoshaolianying", "fire"],
    ["club", 2, "huxinjing"],
    ["heart", 2, "diaohulishan"],
    ["diamond", 10, "diaohulishan"],
    ["heart", 1, "lianjunshengyan"],
    ["club", 3, "chiling"],
    ["spade", 12, "lulitongxin"],
    ["club", 10, "lulitongxin"],
    ["club", 12, "shuiyanqijunx"],
    ["heart", 13, "shuiyanqijunx"],
    ["spade", 1, "xietianzi"],
    ["diamond", 1, "xietianzi"],
    ["diamond", 4, "xietianzi"],
    ["club", 1, "yuxi"]
  ]
};
export {
  guozhan as default,
  type
};
