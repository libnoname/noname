import { Is } from "./is.js";
import { Promises } from "./promises.js";
import { rootURL } from "../../noname.js";
import { pinyin, convert, addDict } from "../../node_modules/.pnpm/pinyin-pro@3.28.0/node_modules/pinyin-pro/dist/index.js";
import dictionary from "./pinyins/noname-dict.js";
import { Audio } from "./audio.js";
import { AsyncGeneratorFunction, GeneratorFunction, AsyncFunction, userAgentLowerCase } from "../util/index.js";
import "../util/sandbox.js";
import JSZip from "../../_virtual/index2.js";
import { HTMLPoptipElement } from "../library/poptip.js";
import { CacheContext } from "../library/cache/cacheContext.js";
import { lib } from "../library/index.js";
import { ui } from "../ui/index.js";
import { game } from "../game/index.js";
import { _status } from "../status/index.js";
import { security } from "../util/sandbox/security.js";
import { ErrorManager, CodeSnippet } from "../util/sandbox/error.js";
const TYPE_KEY = "a60e024487f63a67c634d782aaaf1127";
class Get {
  is = new Is();
  promises = new Promises();
  Audio = Audio;
  /**
   * 获取一张延时锦囊牌实际占用的延时栏
   *
   * @param { string | Card | VCard | CardBaseUIData } obj
   * @param { false | Player } [player]
   * @returns { string[] }
   */
  judgeSlots(obj, player) {
    if (typeof obj == "string") {
      obj = { name: obj };
    }
    if (typeof obj != "object" || obj === null) {
      return [];
    }
    const name = get.name(obj, player);
    if (!lib.card[name]) {
      return [];
    }
    const list = [name];
    if (Array.isArray(obj.judgeSlots)) {
      return get.copy(obj.judgeSlots).addArray(list);
    }
    if (lib.card[name].judgeSlots) {
      const judgeSlots = get.copy(lib.card[name].judgeSlots);
      list.addArray(Array.isArray(judgeSlots) ? judgeSlots : [judgeSlots]);
    }
    return list;
  }
  /**
   * 将一组卡牌按花色或颜色分组，生成最终可用于dialog.addNewRow方法的参数列表，用于使用#Player.chooseButton/Player.chooseButtonTarget使用createDialog创建对话框的需要从一组卡牌中选择所有某种颜色/花色的牌的技能，用法可参考手杀曹髦/手杀陆郁生
   * @param {Card[]} cards 要分组的卡牌
   * @param {'suit'|'color'} type 分组类型 目前仅支持'suit'/'color'
   * @param {false | Player} player get.suit/get.color的player参数
   * @returns {Array<Row_Item_Option | Row_Item_Option[]>} 返回一个列表，每一项是一个分组配置（addNewRow方法的参数RowItem）或一对分组配置组成的数组
   */
  addNewRowList(cards, type = "suit", player = false) {
    function createCustom() {
      return function(itemContainer) {
        const { count, type: type2 } = this;
        let link;
        if (type2 === "suit") {
          link = this.suit;
        } else if (type2 === "color") {
          link = this.color;
        }
        itemContainer.link = link;
        Object.setPrototypeOf(itemContainer, lib.element.Button.prototype);
        itemContainer.addEventListener(lib.config.touchscreen ? "touchend" : "click", ui.click.button);
        itemContainer.closest(".dialog").buttons.add(itemContainer);
        itemContainer.buttonid ??= get.id();
        function formatStr(str, type3) {
          if (type3 === "color") {
            return str.replace("红色", '<span style="color: red; ">$&</span>');
          }
          return str.replace(/(?:♥︎|♦︎)/g, '<span style="color: red; ">$&</span>');
        }
        let div = ui.create.div(itemContainer);
        const innerHTML = count ? formatStr(`${get.translation(link)}牌${count}张`, type2) : formatStr(`没有${get.translation(link)}牌`, type2);
        div.css({
          innerHTML,
          position: "absolute",
          width: "100%",
          bottom: "1%",
          height: "35%",
          background: "#352929bf",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          fontSize: "1.2em",
          zIndex: "2"
        });
      };
    }
    let itemContainerCss = {
      border: "solid #c6b3b3 2px",
      minHeight: "100px"
    };
    const groupCards = Object.groupBy(cards, (card) => get[type](card, player));
    if (type == "suit") {
      groupCards.heart ??= [];
      groupCards.diamond ??= [];
      groupCards.spade ??= [];
      groupCards.club ??= [];
    } else if (type == "color") {
      groupCards.red ??= [];
      groupCards.black ??= [];
    }
    const keys = Object.keys(groupCards).sort((a, b) => {
      let arr = [];
      if (type == "suit") {
        arr = lib.suits.slice();
      } else if (type == "color") {
        arr = Object.keys(lib.color);
      }
      return arr.indexOf(a) - arr.indexOf(b);
    });
    const list = [];
    while (keys.length) {
      let key1 = keys.shift();
      let cards1 = groupCards[key1];
      let key2 = keys.shift();
      let cards2 = groupCards[key2];
      if (key2) {
        list.push([
          {
            item: cards1,
            ItemNoclick: true,
            custom: createCustom(),
            itemContainerCss,
            [type]: key1,
            count: cards1.length,
            type
          },
          {
            item: cards2,
            ItemNoclick: true,
            custom: createCustom(),
            itemContainerCss,
            [type]: key2,
            count: cards2.length,
            type
          }
        ]);
      } else {
        list.push({
          item: cards1,
          ItemNoclick: true,
          custom: createCustom(),
          itemContainerCss,
          [type]: key1,
          count: cards1.length,
          type
        });
      }
    }
    return list;
  }
  /**
   * 获取牌的牌面信息
   * @param { Card | VCard | CardBaseUIData } node
   * @param { Player } player
   * @returns { string }
   */
  cardDescription(node, player) {
    let str = "", name = node.name;
    if (lib.translate[name + "_info"]) {
      if (lib.card[name].type && lib.translate[lib.card[name].type]) {
        str += "" + get.translation(lib.card[name].type) + "牌|";
      }
      if (get.subtype(name)) {
        str += "" + get.translation(get.subtype(name)) + "|";
      }
      if (lib.card[name] && lib.card[name].addinfomenu) {
        str += "" + lib.card[name].addinfomenu + "|";
      }
      if (get.subtype(name) == "equip1") {
        let added = false;
        if (lib.card[node.name] && lib.card[node.name].distance) {
          const dist = lib.card[node.name].distance;
          if (dist.attackFrom) {
            added = true;
            str += "攻击范围：" + (-dist.attackFrom + 1) + "|";
          }
        }
        if (!added) {
          str += "攻击范围：1|";
        }
      }
    }
    if (lib.card[name].cardPrompt) {
      str += "" + lib.card[name].cardPrompt(node, player) + "|";
    } else if (lib.translate[name + "_info"]) {
      str += "" + lib.translate[name + "_info"] + "|";
    }
    if (lib.translate[name + "_append"]) {
      str += "" + lib.translate[name + "_append"] + "|";
    }
    if (get.is.yingbianConditional(node)) {
      const yingbianEffects = get.yingbianEffects(node);
      if (!yingbianEffects.length) {
        const defaultYingbianEffect = get.defaultYingbianEffect(node);
        if (lib.yingbian.prompt.has(defaultYingbianEffect)) {
          yingbianEffects.push(defaultYingbianEffect);
        }
      }
      if (yingbianEffects.length) {
        str += `应变：${yingbianEffects.map((value) => lib.yingbian.prompt.get(value)).join("；")}|`;
      }
    }
    return str;
  }
  /**
   * 获取当前事件是由何skill/card事件衍生并生成相应的卡牌信息提示
   * @param {Player} player
   * @param {GameEvent} sourceEvent
   * @returns {GameEvent|string}
   */
  cardsetion(player, sourceEvent) {
    if (game.online) {
      return;
    }
    if (!player && sourceEvent) {
      player = game.me;
    }
    const info = lib.translate;
    const { name, targets, judgestr } = _status.event;
    const playername = get.slimName(player?.name);
    const SeatNum = player.getSeatNum();
    const addSeat = game.hasPlayer2((current) => current != player && get.slimName(current?.name) == playername, true) && typeof SeatNum == "number";
    let border = get.groupnature(get.bordergroup(player?.name));
    let eventInfo = `<span style="font-weight:700"><span data-nature=${border}><span style="letter-spacing:0.1em">${playername}${addSeat ? "[" + SeatNum + "]" : ""}</span></span><br/><span style="color:#FFD700">`;
    let name1 = name, name2 = _status.event.getParent().name, th_skill = false, evt1 = get.event(), evt2 = get.event().getParent();
    if (["lose", "loseAsync"].includes(name) && !lib.skill[name2] && _status.event.getParent(2).name != "die" || name == "gain" && !info[get.event().getParent().name]) {
      name1 = _status.event.getParent(2).name;
      evt1 = _status.event.getParent(2);
      name2 = _status.event.getParent(3).name;
      evt2 = _status.event.getParent(3);
    }
    if (name1 == "compareMultiple" || name2 == "compareMultiple" || name1?.indexOf("Callback") != -1 || name2?.indexOf("Callback") != -1) {
      name1 = _status.event.getParent(4).name;
      evt1 = _status.event.getParent(4);
      name2 = _status.event.getParent(5).name;
      evt2 = _status.event.getParent(5);
    } else if (name1 == "useCard" && name2 == "chooseUseTarget" && !evt1.skill) {
      name1 = _status.event.getParent(2).name;
      evt1 = _status.event.getParent(2);
      name2 = _status.event.getParent(3).name;
      evt2 = _status.event.getParent(3);
    }
    const banned = ["phaseJudge", "equip", "phaseUse"], bannedEvent = ["phase"];
    if (banned.includes(name1) || bannedEvent.includes(evt1.name)) {
      name1 = false;
      evt1 = false;
    }
    if (banned.includes(name2) || bannedEvent.includes(evt2.name)) {
      name2 = false;
      evt2 = false;
    }
    if (name1 && !info[name1]) {
      if (name1.indexOf("equip_") == 0) {
        name1 = name1.slice(6);
      } else if (name1.indexOf("pre_") == 0) {
        name1 = name1.slice(4);
        if (name1.indexOf("_backup") != -1 && !info[name1]) {
          name1 = name1.slice(0, name1.indexOf("_backup"));
        }
      } else if (name1.indexOf("lose_") == 0) {
        name1 = name1.slice(5);
      } else if (name1.indexOf("_lose") != -1 && name1.length - name1.indexOf("_lose") == 5) {
        name1 = name1.slice(0, name1.length - 5);
      }
    }
    if (name2 && !info[name2]) {
      if ((name2 == "chooseToUse" || name2 == "chooseToRespond" || name2 == "_wuxie") && evt2.childEvents) {
        let tempEvt;
        for (let key of evt2.childEvents) {
          if (key.name.indexOf("pre_") == 0) {
            tempEvt = key;
            break;
          }
        }
        if (tempEvt) {
          name2 = tempEvt.name;
        } else if (name2 == "chooseToUse" && info[evt2.getParent().name] && lib.skill[evt2.getParent().name] && !banned.includes(evt2.getParent().name)) {
          evt2 = evt2.getParent();
          name2 = evt2.name;
        }
      }
      if (name2.indexOf("equip_") == 0) {
        name2 = name2.slice(6);
      } else if (name2.indexOf("pre_") == 0) {
        name2 = name2.slice(4);
        if (name2.indexOf("_backup") != -1) {
          name2 = name2.slice(0, name2.indexOf("_backup"));
        }
      } else if (name2.indexOf("lose_") == 0) {
        name2 = name2.slice(5);
      } else if (name2.indexOf("_lose") != -1 && name2.length - name2.indexOf("_lose") == 5) {
        name2 = name2.slice(0, name2.length - 5);
      }
    }
    if (name1 == "useSkill") {
      name1 = get.sourceSkillFor(evt1.skill);
    }
    if (name2 == "useSkill") {
      name2 = get.sourceSkillFor(evt2.skill);
    }
    if (_status.event.skill) {
      let skill = _status.event.skill;
      if (info[get.sourceSkillFor(skill)]) {
        th_skill = true;
        eventInfo += info[get.sourceSkillFor(skill)];
        if (sourceEvent) {
          return _status.event;
        }
      }
    } else if (name1 && info[name1] || evt1.skill && info[get.sourceSkillFor(evt1.skill)]) {
      if (name1 && info[name1]) {
        if (lib.card[name1] && evt1.card && evt1.card.nature && info[evt1.card.nature]) {
          eventInfo += info[evt1.card.nature];
        }
        eventInfo += info[name1];
      } else {
        eventInfo += info[get.sourceSkillFor(evt1.skill)];
      }
      th_skill = true;
      if (sourceEvent) {
        return evt1;
      }
    } else if (name2 && info[name2] || evt2.skill && info[get.sourceSkillFor(evt2.skill)]) {
      if (name2 && info[name2]) {
        if (lib.card[name2] && evt2.card && evt2.card.nature && info[evt2.card.nature]) {
          eventInfo += info[evt2.card.nature];
        }
        eventInfo += info[name2];
      } else {
        eventInfo += info[get.sourceSkillFor(evt2.skill)];
      }
      th_skill = true;
      if (sourceEvent) {
        return evt2;
      }
    }
    eventInfo += "</span>";
    if (sourceEvent) {
      return false;
    }
    switch (name) {
      case "chooseToCompare": {
        eventInfo += "拼点";
        break;
      }
      case "phaseJudge": {
        let card = _status.event.card;
        let cardName = card.viewAs || card.name;
        eventInfo += get.translation(cardName);
        break;
      }
      case "useCard": {
        eventInfo += "使用";
        break;
      }
      case "lose": {
        let event = _status.event, evt = event.getParent();
        if (event.type && event.type == "discard") {
          eventInfo += "弃置";
        } else if (event.getParent(2).name == "recast" && event.getParent(3).name != "_recasting") {
          eventInfo += "重铸";
        }
        break;
      }
      case "loseAsync": {
        let event = _status.event;
        if (event.type && event.type == "discard") {
          eventInfo += "弃置";
        }
        break;
      }
      case "useSkill": {
        let skill = _status.event.skill;
        break;
      }
      case "respond": {
        eventInfo += "打出";
        break;
      }
      case "judge": {
        eventInfo += (!th_skill && judgestr ? judgestr : "") + "判定";
        break;
      }
    }
    eventInfo += "</span>";
    return eventInfo;
  }
  /**
   * 返回牌名“【XXX】”形式的数组
   * @param { Function } [filter]
   * @returns { string[] }
   */
  cardTranslation(filter = lib.filter.all) {
    let list = [];
    if (get["#cardTranslation"]) {
      list = get["#cardTranslation"];
    } else {
      for (const key in lib.cardPack) {
        list.addArray(lib.cardPack[key]);
      }
      get["#cardTranslation"] = list;
    }
    return list.filter(filter).map((c) => `【${get.translation(c)}】`);
  }
  /**
   * 获取装备牌对应的技能
   * @param { Card[]|VCard[] } cards
   * @returns { any[] }
   */
  skillsFromEquips(cards) {
    return cards.reduce((skills, card) => {
      if (Array.isArray(card.skills)) {
        skills.addArray(card.skills);
        return skills;
      }
      const info = get.info(card, false);
      if (info.skills) {
        skills.addArray(info.skills);
      }
      return skills;
    }, []);
  }
  /**
   * 将一个传统格式的character转化为Character对象格式
   * @param { Array|Object|import("../library/element/character").Character } data
   * @returns {import("../library/element/character").Character}
   */
  convertedCharacter(data) {
    if (!(data instanceof lib.element.Character)) {
      return new lib.element.Character(data);
    }
    return data;
  }
  /**
   * 返回 VCard[] 形式的所有牌，用于印卡将遍历
   * @param {Function} [filter]
   * @returns {string[][]}
   */
  inpileVCardList(filter) {
    let list = [];
    for (const name of lib.inpile) {
      const type = get.type(name);
      const info = [type, "", name];
      if (!filter || filter(info)) {
        list.push(info);
      }
      if (name == "sha") {
        for (const nature of lib.inpile_nature) {
          const info2 = [type, "", name, nature];
          if (!filter || filter(info2)) {
            list.push(info2);
          }
        }
      }
    }
    return list;
  }
  /**
   * 根据(Player的)座次数n（从1开始）获取对应的“n号位”翻译
   * @param {number | Player} seat
   * @returns { string }
   */
  seatTranslation(seat) {
    if (get.itemtype(seat) === "player") {
      seat = seat.getSeatNum() - 1;
    }
    return `${get.cnNumber(seat + 1, true)}号位`;
  }
  /**
   * @param {number} numberOfPlayers
   * @returns {string[]}
   */
  identityList(numberOfPlayers) {
    const modeConfig = lib.config.mode_config;
    if (modeConfig) {
      const identityConfig = modeConfig.identity;
      if (identityConfig) {
        const identityLists = identityConfig.identity;
        if (identityLists) {
          const identityList = identityLists[numberOfPlayers - 2];
          if (Array.isArray(identityList)) {
            return identityList.slice();
          }
        }
      }
    }
    const numberOfPlayersExceptLord = numberOfPlayers - 1, numberOfLoyalists = Math.round(numberOfPlayersExceptLord * 3 / 9), numberOfSpys = Math.round(numberOfPlayersExceptLord * 2 / 9);
    return ["zhu"].concat(
      Array.from(
        {
          length: numberOfLoyalists
        },
        () => "zhong"
      ),
      Array.from(
        {
          length: numberOfSpys
        },
        () => "nei"
      ),
      Array.from(
        {
          length: numberOfPlayersExceptLord - numberOfLoyalists - numberOfSpys
        },
        () => "fan"
      )
    );
  }
  /**
   * Generate an object URL from the Base64-encoded octet stream
   *
   * 从Base64编码的八位字节流生成对象URL
   */
  objectURL(octetStream) {
    const objectURLMap = lib.objectURL;
    if (objectURLMap.has(octetStream)) {
      return objectURLMap.get(octetStream);
    }
    const objectURL = URL.createObjectURL(new Blob([Uint8Array.from(atob(octetStream.replace(/^data:[\s\S]*\/[\s\S]*;base64,/, "")), (character) => character.charCodeAt())]));
    objectURLMap.set(octetStream, objectURL);
    return objectURL;
  }
  /**
   * Get the card name length
   *
   * 获取此牌的字数
   * @param { Card } card
   * @param { Player } [player]
   * @returns { number }
   */
  cardNameLength(card, player) {
    const actualCardName = lib.actualCardName, name = get.translation(typeof card == "string" ? card : get.name(card, player));
    return (actualCardName.has(name) ? actualCardName.get(name) : name).length;
  }
  //Yingbian
  //应变
  /**
   * Get the Yingbian conditions (of the card)
   *
   * 获取（此牌的）应变条件
   */
  yingbianConditions(card) {
    return get.complexYingbianConditions(card).concat(get.simpleYingbianConditions(card));
  }
  complexYingbianConditions(card) {
    const complexYingbianConditions = Array.from(lib.yingbian.condition.complex.keys());
    return card ? complexYingbianConditions.filter((value) => get.cardtag(card, `yingbian_${value}`)) : complexYingbianConditions;
  }
  simpleYingbianConditions(card) {
    const simpleYingbianConditions = Array.from(lib.yingbian.condition.simple.keys());
    return card ? simpleYingbianConditions.filter((value) => get.cardtag(card, `yingbian_${value}`)) : simpleYingbianConditions;
  }
  /**
   * Get the Yingbian effects (of the card)
   *
   * 获取（此牌的）应变效果
   */
  yingbianEffects(card) {
    const yingbianEffects = Array.from(lib.yingbian.effect.keys());
    return card ? yingbianEffects.filter((value) => get.cardtag(card, `yingbian_${value}`)) : yingbianEffects;
  }
  /**
   * Get the default Yingbian effect of the card
   *
   * 获取此牌的默认应变效果
   */
  defaultYingbianEffect(card) {
    const info = get.info(card);
    return info && info.defaultYingbianEffect || null;
  }
  /**
   * 优先度判断
   * @param { string } skill
   * @returns { number }
   */
  priority(skill) {
    const info = get.info(skill);
    if (!info) {
      return 0;
    }
    if ("_priority" in info) {
      return info._priority;
    }
    let priority = 0;
    if (info.priority) {
      priority = info.priority * 100;
    }
    if (info.silent) {
      priority++;
    }
    if (info.equipSkill) {
      priority -= 25;
    }
    if (info.cardSkill) {
      priority -= 50;
    }
    if (info.ruleSkill) {
      priority -= 75;
    }
    info._priority = priority;
    return priority;
  }
  /**
   * 新装备栏相关
   *
   * 获取一张装备牌实际占用的装备栏(君曹操六龙)
   *
   * 用法同{@link subtype}，返回数组
   *
   * @param { string | Card | VCard | CardBaseUIData } obj
   * @param { false | Player } [player]
   * @returns { string[] }
   */
  subtypes(obj, player) {
    if (typeof obj == "string") {
      obj = { name: obj };
    }
    if (typeof obj != "object" || obj === null) {
      return [];
    }
    if (Array.isArray(obj.subtypes)) {
      return get.copy(obj.subtypes);
    }
    var name = get.name(obj, player);
    if (!lib.card[name]) {
      return [];
    }
    if (lib.card[name].subtypes) {
      const subtypes = get.copy(lib.card[name].subtypes);
      return subtypes;
    } else if (lib.card[name].subtype) {
      const subtype = lib.card[name].subtype;
      return [subtype];
    }
    return [];
  }
  //装备栏 END
  /**
   * @param {string} chinese
   * @param {boolean|undefined} withTone
   * @returns { any[] }
   */
  pinyin(chinese, withTone) {
    let result = [];
    const pinyins = lib.pinyins;
    if (pinyins && pinyins[chinese] && Array.isArray(pinyins[chinese])) {
      result = pinyins[chinese].slice(0);
    } else {
      result = pinyin(chinese, { type: "array" });
    }
    if (withTone === false) {
      result = convert(result, { format: "toneNone" });
    }
    return result;
  }
  /**
   * @param { string } str
   * @returns { string }
   */
  yunmu(str) {
    if (lib.pinyins._metadata.zhengtirendu.includes(convert(str, { format: "toneNone" }))) {
      return "-" + str[str.length - 1];
    }
    for (let i of lib.pinyins._metadata.shengmu) {
      if (str.startsWith(i)) {
        str = str.slice(i.length);
        if (str[0] == "u" && lib.pinyins._metadata.special_shengmu.includes(i)) {
          str = "ü" + str.slice(1);
        }
        break;
      }
    }
    if (str.length > 0) {
      for (let i in lib.pinyins._metadata.feijiemu) {
        if (str[0] == i) {
          let goon = false;
          for (let j of lib.pinyins._metadata.feijiemu[i]) {
            if (str.startsWith(j)) {
              goon = true;
            }
          }
          if (!goon) {
            str = str.slice(1);
          }
          break;
        }
      }
    }
    return str;
  }
  /**
   * 用于将参数转换为字符串，作为缓存的key。
   */
  paramToCacheKey() {
    var str = "";
    for (var arg of arguments) {
      if (arg === null || arg === void 0) {
        str += arg + "-";
        continue;
      }
      if (arg.playerid) {
        str += "p:" + arg.playerid;
      } else if (arg.cardid) {
        str += "c:" + arg.cardid;
      } else if (arg.name) {
        str += "n:" + arg.name;
      } else {
        str += "s:" + arg;
      }
      str += "-";
    }
    return str;
  }
  /**
   * @param { string } str
   * @returns { string|null }
   */
  yunjiao(str) {
    str = convert(str, { format: "toneNone" });
    if (lib.pinyins._metadata.zhengtirendu.includes(str)) {
      str = "-" + str[str.length - 1];
    } else {
      for (let i of lib.pinyins._metadata.shengmu) {
        if (str.startsWith(i)) {
          str = str.slice(i.length);
          if (str[0] == "u" && lib.pinyins._metadata.special_shengmu.includes(i)) {
            str = "ü" + str.slice(1);
          }
          break;
        }
      }
    }
    for (let i in lib.pinyins._metadata.yunjiao) {
      if (lib.pinyins._metadata.yunjiao[i].includes(str)) {
        return i;
      }
    }
    return null;
  }
  /**
   * @param { string } skill
   * @param { Player } player
   * @returns { string[] }
   */
  skillCategoriesOf(skill, player) {
    const list = [], info = get.info(skill);
    if (!info) {
      return list;
    }
    if (get.is.locked(skill, player)) {
      list.add("锁定技");
    }
    if (info.zhuSkill) {
      list.add("主公技");
    }
    if (info.limited) {
      list.add("限定技");
    }
    if (info.juexingji) {
      list.add("觉醒技");
    }
    if (get.is.zhuanhuanji(skill, player)) {
      list.add("转换技");
    }
    if (info.hiddenSkill) {
      list.add("隐匿技");
    }
    if (info.clanSkill) {
      list.add("宗族技");
    }
    if (info.groupSkill) {
      list.add("势力技");
    }
    if (info.dutySkill) {
      list.add("使命技");
    }
    if (info.chargeSkill) {
      list.add("蓄力技");
    }
    if (info.zhenfa) {
      list.add("阵法技");
    }
    if (info.mainSkill) {
      list.add("主将技");
    }
    if (info.viceSkill) {
      list.add("副将技");
    }
    if (info.lordSkill) {
      list.add("君主技");
    }
    if (info.chargingSkill) {
      list.add("蓄能技");
    }
    if (info.charlotte) {
      list.add("Charlotte");
    }
    if (info.sunbenSkill) {
      list.add("昂扬技");
    }
    if (info.persevereSkill) {
      list.add("持恒技");
    }
    if (info.transformSkill) {
      list.add("变身技");
    }
    if (info.comboSkill) {
      list.add("连招技");
    }
    if (info.feedPigSkill) {
      list.add("威主技");
    }
    if (get.is.qidingSkill(skill, player)) {
      list.add("契定技");
    }
    if (info.categories) {
      list.addArray(info.categories(skill, player));
    }
    return list;
  }
  numOf(obj, item) {
    return obj.filter((element) => element == item).length;
  }
  connectNickname() {
    return typeof lib.config.connect_nickname == "string" ? lib.config.connect_nickname.slice(0, 12) : "无名玩家";
  }
  /**
   * 返回智囊牌名组成的数组
   * @param { Function | boolean } [filter]
   * @returns { String[] }
   */
  zhinangs(filter) {
    var list = (_status.connectMode ? lib.configOL : lib.config).zhinang_tricks;
    if (!list || !list.filter || !list.length) {
      return get.inpile("trick", "trick").randomGets(3);
    }
    if (filter === false) {
      return list.slice(0);
    }
    list = list.filter((card) => lib.inpile.includes(card));
    if (list.length) {
      return list;
    }
    return get.inpile("trick", "trick").randomGets(3);
  }
  /**
   * 用于获取武将的姓氏和名字
   * @param { string } str 武将ID
   * @param { string | undefined } [defaultSurname] 默认姓氏
   * @param { string | undefined } [defaultName] 默认名字，为空则设“某”
   * @returns { Array } 返回由[姓氏, 名字]组成的数组
   */
  characterSurname(str, defaultSurname, defaultName) {
    const info = get.character(str).names;
    if (!info) {
      let rawName = get.rawName(str);
      return [[rawName[0], rawName.slice(1)]];
    }
    let infoarr = info.split("-");
    let names = [];
    for (let i = 0; i < infoarr.length; i++) {
      let name = infoarr[i].split("|");
      if (name[0] === "null") {
        name[0] = defaultSurname || "";
      }
      if (name[1] === "null") {
        name[1] = defaultName || "某";
      }
      names.push([name[0], name[1]]);
    }
    return names;
  }
  /**
   * 获取角色称号，默认返回纯文本
   * @param {Player|string} name 玩家对象或角色名
   * @param {boolean} [name2=false] 是否返回玩家副将的称号
   * @param {boolean} [plainText=true] 是否返回纯文本
   * @returns {string} 称号
   */
  characterTitle(player, name2 = false, plainText = true) {
    if (get.itemtype(player) == "player") {
      player = name2 ? player.name2 : player.name;
    }
    let characterTitle = lib.characterTitle[player] || "";
    if (plainText) {
      if (characterTitle.startsWith("#")) {
        characterTitle = characterTitle.slice(2);
      }
      return get.plainText(characterTitle);
    }
    return characterTitle;
  }
  /**
   * 返回角色对应的原角色
   * @param { string } str
   * @returns { string }
   * @example
   * //以界曹操为例
   * get.sourceCharacter("re_caocao") == "caocao"
   */
  sourceCharacter(str) {
    if (str) {
      for (var i in lib.characterReplace) {
        if (lib.characterReplace[i].includes(str)) {
          return i;
        }
      }
    }
    return str;
  }
  /**
   * 返回玩家是否处于幸运星状态
   * @param { Player } player
   * @returns { boolean }
   */
  isLuckyStar(player) {
    if (player && player.hasSkillTag("luckyStar")) {
      return true;
    }
    if (_status.connectMode) {
      return false;
    }
    return (!player || player == game.me || player.isUnderControl()) && lib.config.lucky_star == true;
  }
  infoHp(hp) {
    if (typeof hp == "number") {
      return hp;
    } else if (typeof hp == "string") {
      if (hp.includes("/")) {
        const num = hp.split("/")[0];
        if (num) {
          if (num == "Infinity" || num == "∞") {
            return Infinity;
          } else {
            return parseInt(num);
          }
        }
      } else if (hp == "Infinity" || hp == "∞") {
        return Infinity;
      }
    }
    return 0;
  }
  infoMaxHp(hp) {
    if (typeof hp == "number") {
      return hp;
    } else if (typeof hp == "string") {
      if (hp.includes("/")) {
        const num = hp.split("/")[1];
        if (num) {
          if (num == "Infinity" || num == "∞") {
            return Infinity;
          } else {
            return parseInt(num);
          }
        }
      } else if (hp == "Infinity" || hp == "∞") {
        return Infinity;
      }
    }
    return 0;
  }
  infoHujia(hp) {
    if (typeof hp == "string" && hp.includes("/")) {
      const num = hp.split("/")[2];
      if (num) {
        if (num == "Infinity" || num == "∞") {
          return Infinity;
        } else {
          return parseInt(num);
        }
      }
    }
    return 0;
  }
  /**
   * 获取牌堆底的牌
   * @param { number } [num = 1] 默认为1
   * @param { boolean } [putBack] 是否放回牌堆底
   * @returns { Card[] | Card } num为0返回Card，否则返回Cards
   */
  bottomCards(num, putBack) {
    if (_status.waitingForCards) {
      ui.create.cards.apply(ui.create, _status.waitingForCards);
      delete _status.waitingForCards;
    }
    var list = [];
    if (typeof num != "number") {
      num = 1;
    }
    if (num <= 0) {
      return [];
    }
    while (num--) {
      if (ui.cardPile.hasChildNodes() == false) {
        game.washCard();
      }
      if (ui.cardPile.hasChildNodes() == false) {
        game.over("平局");
        return [];
      }
      var cardx = ui.cardPile.removeChild(ui.cardPile.lastChild);
      cardx.original = "c";
      list.push(cardx);
    }
    if (putBack) {
      for (let i = list.length - 1; i >= 0; i--) {
        ui.cardPile.appendChild(list[i]);
      }
    }
    game.updateRoundNumber();
    return list;
  }
  /**
   * 返回本回合进入[过]弃牌堆的牌
   * @returns { Card[] }
   */
  discarded() {
    return game.getGlobalHistory("everything", (evt) => {
      if (!evt.cards?.length) {
        return false;
      }
      return evt.name === "cardsDiscard" || evt.position == ui.discardPile;
    }).reduce((cards, evt) => cards.addArray(evt.cards), []);
  }
  cardOffset() {
    var x = ui.arena.getBoundingClientRect();
    var y = ui.window.getBoundingClientRect();
    return -y.width / 2 + (x.left + x.width / 2);
  }
  colorspan(str) {
    if (str[0] == "#") {
      var color;
      switch (str[1]) {
        case "r":
          color = "fire";
          break;
        case "p":
          color = "legend";
          break;
        case "b":
          color = "blue";
          break;
        case "g":
          color = "green";
          break;
        default:
          return str.slice(2);
      }
      return '<span class="' + color + "text " + color + 'auto">' + str.slice(2) + "</span>";
    }
    return str;
  }
  /**
   * 设置事件的提示文本；已有主提示时写入副提示。
   *
   * @param { GameEvent } next - 需要设置提示文本的事件
   * @param { string } str - 提示文本；以"###"开头时可拆分为prompt和prompt2
   * @returns { void }
   */
  evtprompt(next, str) {
    if (next.prompt) {
      next.set("prompt2", str);
    } else {
      if (str.startsWith("###")) {
        const prompts = str.slice(3).split("###");
        if (prompts[0]) {
          next.set("prompt", prompts[0]);
        }
        if (prompts[1]) {
          next.set("prompt2", prompts[1]);
        }
      } else {
        next.set("prompt", str);
      }
    }
  }
  /**
   * 将一张牌或虚拟牌数据转为对应的虚拟牌。
   *
   * @param { Card | VCard | CardBaseUIData } card - 要转换的牌或虚拟牌数据
   * @param { Card[] } [cards] - 组成虚拟牌的实体牌
   * @param { Player | false } [owner] - 获取牌面信息时参考的玩家
   * @returns { VCard } 转换后的虚拟牌；单参数传入VCard时直接返回原对象
   */
  autoViewAs(card, cards, owner) {
    if (arguments.length === 1 && card instanceof lib.element.VCard) {
      return card;
    }
    return new lib.element.VCard(card, cards, void 0, void 0, owner);
  }
  /**
   * @deprecated
   */
  _autoViewAs(card, cards) {
    var info = get.info(card);
    if (info.autoViewAs) {
      if (cards === false) {
        return {
          name: info.autoViewAs
        };
      } else if (Array.isArray(cards)) {
        return {
          name: info.autoViewAs,
          cards: cards.slice(0)
        };
      } else if (get.itemtype(card) == "card") {
        return {
          name: info.autoViewAs,
          cards: [card]
        };
      } else {
        return {
          name: info.autoViewAs,
          suit: card.suit,
          number: card.number,
          nature: card.nature
        };
      }
    } else {
      if (card.isCard || get.itemtype(card) == "card") {
        var next = {
          name: get.name(card),
          suit: get.suit(card),
          number: get.number(card),
          nature: get.nature(card),
          isCard: true,
          cardid: card.cardid,
          wunature: card.wunature,
          storage: get.copy(card.storage),
          cards: get.copy(card.cards)
        };
        if (get.itemtype(cards) == "cards" && !card.cards) {
          next.cards = cards.slice(0);
        } else if (get.itemtype(card) == "card") {
          next.cards = [card];
        }
        return next;
      } else if (get.is.object(card) && get.itemtype(cards) == "cards" && !card.cards) {
        card = get.copy(card);
        card.cards = cards.slice(0);
      }
      return card;
    }
  }
  /**
   * 用于`get.max`和`get.min`的内部函数，感谢Javascript已经有了真正的私有化。
   *
   * 考虑到该函数不会暴露出去，干脆不考虑命名规范了，怎么申必怎么来。
   *
   * @param { any[] } list
   * @param { string | ((item: any) => number)} func
   * @param { "item" | "list" | undefined } type
   * @param { number } sign - 正为max，负为min
   */
  static #_extreme(list, func, type, sign) {
    if (typeof func === "string") {
      const key = func;
      func = (item) => item[key];
    }
    if (!list.length) {
      if (type === "list") {
        return [];
      }
      if (type === "item") {
        return void 0;
      }
      return func(void 0);
    }
    let result = list[0];
    let extreme = func(result);
    if (type === "list") {
      const resultList = [result];
      for (let i = 1; i < list.length; i++) {
        const item = list[i];
        const value = func(item);
        const compared = sign * (value - extreme);
        if (compared > 0) {
          extreme = value;
          resultList.length = 0;
          resultList.push(item);
        } else if (value == extreme) {
          resultList.push(item);
        }
      }
      return resultList;
    }
    for (let i = 1; i < list.length; i++) {
      const item = list[i];
      const value = func(item);
      if (sign * (value - extreme) > 0) {
        result = item;
        extreme = value;
      }
    }
    return type === "item" ? result : extreme;
  }
  /**
   * 获取列表中指定数值最大的结果。
   *
   * @template T
   * @overload
   * @param { T[] } list - 待比较的列表
   * @param { string | ((item: T) => number) } func - 用于取数值的属性名或函数
   * @returns { number | undefined }
   *
   * @template T
   * @overload
   * @param { T[] } list - 待比较的列表
   * @param { string | ((item: T) => number) } func - 用于取数值的属性名或函数
   * @param { "item" } type - 返回最大项
   * @returns { T | undefined }
   *
   * @template T
   * @overload
   * @param { T[] } list - 待比较的列表
   * @param { string | ((item: T) => number) } func - 用于取数值的属性名或函数
   * @param { "list" } type - 返回所有并列最大项
   * @returns { T[] }
   */
  max(list, func, type) {
    return Get.#_extreme(list, func, type, 1);
  }
  /**
   * 获取列表中指定数值最小的结果。
   *
   * @template T
   * @overload
   * @param { T[] } list - 待比较的列表
   * @param { string | ((item: T) => number) } func - 用于取数值的属性名或函数
   * @returns { number | undefined }
   *
   * @template T
   * @overload
   * @param { T[] } list - 待比较的列表
   * @param { string | ((item: T) => number) } func - 用于取数值的属性名或函数
   * @param { "item" } type - 返回最小项
   * @returns { T | undefined }
   *
   * @template T
   * @overload
   * @param { T[] } list - 待比较的列表
   * @param { string | ((item: T) => number) } func - 用于取数值的属性名或函数
   * @param { "list" } type - 返回所有并列最小项
   * @returns { T[] }
   */
  min(list, func, type) {
    return Get.#_extreme(list, func, type, -1);
  }
  /**
   * 获取一张装备牌的兵主
   * @param { string | Card | VCard  } name
   * @returns {String[]}
   */
  bingzhu(name) {
    if (typeof name != "string") {
      name = get.name(name);
    }
    const list = [], info = lib.card[name];
    if (lib.cardBingzhu[name]) {
      list.addArray(lib.cardBingzhu[name]);
    }
    if (info.derivation) {
      const names = get.characterSurname(info.derivation).map((list2) => list2.join(""));
      list.addArray(names);
    }
    if (info.bingzhu) {
      list.addArray(info.bingzhu);
    }
    return list.filter((surname) => surname !== "某");
  }
  /**
   * @overload
   * @param { string } name
   * @returns { import("../library/element/character").Character }
   */
  /**
   * @template { 0 | 1 | 2 | 3 | 4 } T
   * @overload
   * @param { string } name
   * @param { T } num
   * @returns { Character[T] }
   */
  character(name, num) {
    let info = lib.character[name];
    if (!info) {
      const pack = Object.keys(lib.characterPack).find((pack2) => name in lib.characterPack[pack2]);
      if (pack) {
        info = lib.characterPack[pack][name];
      }
    }
    if (typeof num === "number") {
      if (!info) {
        info = [];
      }
      if (info[num]) {
        return info[num];
      }
      if (num === 3 || num === 4) {
        return [];
      }
      return;
    }
    return get.convertedCharacter(info || { isNull: true });
  }
  characterInitFilter(name) {
    const info = get.character(name);
    if (!info) {
      return [];
    }
    return info.initFilters || [];
  }
  /**
   * 返回武将介绍
   * @param { string } name
   * @returns { string }
   */
  characterIntro(name) {
    if (lib.characterIntro[name]) {
      return lib.characterIntro[name];
    }
    var tags = get.character(name, 4);
    if (tags) {
      for (var i = 0; i < tags.length; i++) {
        if (tags[i].startsWith("des:")) {
          return tags[i].slice(4);
        }
      }
    }
    while (name.includes("_") && !lib.characterIntro[name]) {
      name = name.slice(name.indexOf("_") + 1);
    }
    if (lib.characterIntro[name]) {
      return lib.characterIntro[name];
    }
    return "暂无武将介绍";
  }
  bordergroup(info, raw) {
    if (typeof info == "string") {
      info = get.character(info);
    }
    if (info.groupBorder) {
      return info.groupBorder;
    }
    return raw ? "" : info.group || "";
  }
  groupnature(group, method) {
    var nature = lib.groupnature[group];
    if (!nature) {
      return "";
    }
    if (method == "raw") {
      return nature;
    }
    return nature + "mm";
  }
  /**
   * Get the source of the skill or event
   *
   * 获取一个技能或事件的某个属性的源技能
   * @param { string | Object } skill - 传入的技能或事件
   * @param { string } [text] - 要获取的属性（不填写默认获取sourceSkill）
   * @returns { string }
   */
  sourceSkillFor(skill, text) {
    if (!text) {
      text = "sourceSkill";
    }
    if (typeof skill !== "string") {
      skill = skill[text] || skill.skill;
    }
    let info = lib.skill[skill];
    while (true) {
      if (!info || typeof info[text] !== "string") {
        break;
      }
      skill = info[text];
      info = lib.skill[skill];
    }
    return skill;
  }
  /**
   * 判定数字的正负，若num大于0，返回1，若num小于0，返回-1，若num等于0，返回0
   * @param { number } num
   * @returns { 1 | -1 | 0 }
   */
  sgn(num) {
    if (num > 0) {
      return 1;
    }
    if (num < 0) {
      return -1;
    }
    return 0;
  }
  /**
   * 生成随机数，若存在num2，返回num到num2之间的随机数，否则返回0到num之间的随机数
   * @param { number } num
   * @param { number } [num2]
   * @returns { number }
   */
  rand(num, num2) {
    if (typeof num2 == "number") {
      return num + Math.floor(Math.random() * (num2 - num + 1));
    } else {
      return Math.floor(Math.random() * num);
    }
  }
  sort(arr, method, arg) {
    return method == "seat" ? arr.sortBySeat(arg) : void 0;
  }
  /**
   * 返回一个按座次排序的玩家数组
   * @param { Player[] } arr
   * @param { Player } target
   * @returns { Player[] }
   */
  sortSeat(arr, target) {
    return arr.sortBySeat(target);
  }
  /**
   * @param { (zip: JSZip) => any } callback
   */
  zip(callback) {
    callback(new JSZip());
  }
  delayx(num, max) {
    if (typeof num != "number") {
      num = 1;
    }
    if (typeof max != "number") {
      max = Infinity;
    }
    switch (lib.config.game_speed) {
      case "vslow":
        return Math.min(max, 2.5 * num);
      case "slow":
        return Math.min(max, 1.5 * num);
      case "fast":
        return Math.min(max, 0.7 * num);
      case "vfast":
        return Math.min(max, 0.4 * num);
      case "vvfast":
        return Math.min(max, 0.2 * num);
      default:
        return Math.min(max, num);
    }
  }
  /**
   * 返回发动技能时的询问提示文本。
   *
   * @param { string } skill - 技能名
   * @param { Player } [target] - 技能目标
   * @param { Player } [player] - 发动技能的玩家，默认取当前事件玩家
   * @returns { string }
   */
  prompt(skill, target, player) {
    player ??= get.player();
    if (target) {
      let str = get.translation(target);
      if (target === player) {
        str += "（你）";
      }
      return `是否对${str}发动〖${get.skillTranslation(skill, player)}〗？`;
    }
    return `是否发动〖${get.skillTranslation(skill, player)}〗？`;
  }
  /**
   * 返回发动技能时的询问提示文本，并在存在技能描述时附加描述。
   *
   * @param { string } skill - 技能名
   * @param { Player } [target] - 技能目标
   * @param { Player } [player] - 发动技能的玩家，默认取当前事件玩家
   * @returns { string }
   */
  prompt2(skill, target, player) {
    const str = get.prompt(skill, target, player);
    if (!lib.translate[`${skill}_info`]) {
      return str;
    }
    return `###${str}###${lib.translate[`${skill}_info`]}`;
  }
  url(master) {
    var url = lib.config.updateURL || lib.updateURL;
    if (url[url.length - 1] != "/") {
      url += "/";
    }
    if (master != "nodev") {
      return url + "master/";
    } else {
      return url + "v" + lib.version + "/";
    }
  }
  round(num, f) {
    var round = Math.pow(10, f);
    return Math.round(num * round) / round;
  }
  playerNumber() {
    var num;
    if (_status.brawl && _status.brawl.playerNumber) {
      num = _status.brawl.playerNumber;
    } else {
      num = get.config("player_number");
    }
    return parseInt(num) || 2;
  }
  benchmark(func1, func2, iteration, arg) {
    var tic, toc;
    var key1, key2;
    if (!arg) {
      arg = [];
    }
    if (Array.isArray(func2)) {
      key1 = func2[0];
      key2 = func2[1];
    } else if (typeof func2 == "string") {
      key1 = func2;
      func2 = iteration || 100;
    } else if (typeof func2 == "number") {
      arg = iteration || arg;
      iteration = func2;
    }
    tic = get.utc();
    for (var i = 0; i < iteration; i++) {
      if (key1) {
        func1[key1](arg.randomGet());
      } else {
        func1(arg.randomGet());
      }
    }
    toc = get.utc();
    if (typeof func2 == "number") {
      return toc - tic;
    }
    console.log("time1: " + (toc - tic));
    tic = get.utc();
    for (var i = 0; i < iteration; i++) {
      if (key2) {
        func1[key2](arg.randomGet());
      } else {
        func2(arg.randomGet());
      }
    }
    toc = get.utc();
    console.log("time2: " + (toc - tic));
  }
  /**
   * 此方法仅用作将技能/卡牌代码转为字符串，返回值无法直接进行反序列化
   * @param { any } obj
   * @param { number } [level = 0]
   * @param { boolean } [keepMethodSyntax = false] 是否保留对象方法的语法
   */
  stringify(obj, level = 0, keepMethodSyntax = false) {
    let indent = "";
    for (let i = 0; i < level; i++) {
      indent += "    ";
    }
    try {
      if (get.objtype(obj) === "object") {
        let str = "{\n";
        for (const key in obj) {
          let keyString = (/[^a-zA-Z]/.test(key) ? `"${key}"` : key) + ": ";
          const isFunctionMethod = get.is.functionMethod(obj, key);
          const valueString = get.stringify(obj[key], level + 1, isFunctionMethod);
          if (isFunctionMethod) {
            keyString = "";
          }
          str += indent + "    " + keyString + valueString + ",\n";
        }
        str += indent + "}";
        return str;
      } else if (typeof obj === "function") {
        let str = obj.toString().replace(/\t/g, "    ");
        if (!keepMethodSyntax) {
          if (obj instanceof AsyncGeneratorFunction) {
            str = str.replace(/^async\s*\*\s*(?=[\w$]+\s*\()/, "async function* ");
          } else if (obj instanceof GeneratorFunction) {
            str = str.replace(/^\*\s*(?=[\w$]+\s*\()/, "function* ");
          } else if (obj instanceof AsyncFunction) {
            str = str.replace(/^async\s+(?!function\b)(?=[\w$]+\s*\()/, "async function ");
          } else if (!/^(?:function|class)\b/.test(str)) {
            str = str.replace(/^(?:get|set)\s+(?=[\w$]+\s*\()/, "function ").replace(/^(?=[\w$]+\s*\()/, "function ");
          }
        }
        let lastLine = str.slice(str.lastIndexOf("\n"));
        let originIndent = Math.floor((/\S/.exec(lastLine)?.index ?? lastLine.length) / 4);
        for (let i = 0; i < Math.abs(originIndent - level); i++) {
          if (originIndent >= level) {
            str = str.replace(/\n {4}/g, "\n");
          } else {
            str = str.replace(/\n/g, "\n    ");
          }
        }
        return str;
      } else if (Array.isArray(obj)) {
        const rand = parseInt(get.id());
        obj = obj.map((i) => i === Infinity ? rand : i === -Infinity ? -rand : i);
        return JSON.stringify(obj).replace(new RegExp(rand.toString(), "g"), "Infinity");
      } else {
        if (obj === Infinity) {
          return "Infinity";
        }
        if (obj === -Infinity) {
          return "-Infinity";
        }
        return JSON.stringify(obj);
      }
    } catch (e) {
      return "";
    }
  }
  /**
   * 深拷贝函数（虽然只处理了部分情况）
   *
   * 除了普通的Object和NullObject，均不考虑自行赋值的数据，但会原样将Symbol复制过去
   *
   * @template T
   * @param {T} obj - 要复制的对象，若不是对象则直接返回原值
   * @param {boolean} [copyKeyDeep = false] - 是否深复制`Map`的`key`
   * @param {WeakMap<object, unknown>} [map] - 拷贝用的临时存储，用于处理循环引用（请勿自行赋值）
   * @returns {T} - 深拷贝后的对象，若传入值不是对象则为传入值
   */
  copy(obj, copyKeyDeep = false, map = /* @__PURE__ */ new WeakMap()) {
    const getType = (obj2) => Object.prototype.toString.call(obj2);
    const canTranverse = {
      "[object Map]": true,
      "[object Set]": true,
      "[object Object]": true,
      "[object Array]": true,
      "[object Arguments]": true,
      "[object Date]": true
    };
    if (typeof obj !== "object" || obj === null || !canTranverse[getType(obj)]) {
      return obj;
    }
    if (map.has(obj)) {
      return map.get(obj);
    }
    const constructor = obj.constructor;
    const target = constructor ? Array.isArray(obj) || obj instanceof Map || obj instanceof Set || constructor === Object ? (
      // @ts-expect-error ignore
      new constructor()
    ) : constructor.name in window && /\[native code\]/.test(constructor.toString()) ? (
      // @ts-expect-error ignore
      new constructor(obj)
    ) : obj : /* @__PURE__ */ Object.create(null);
    if (target === obj) {
      return target;
    }
    map.set(obj, target);
    if (obj instanceof Map) {
      obj.forEach((value, key) => {
        target.set(copyKeyDeep ? get.copy(key, copyKeyDeep, map) : key, get.copy(value, copyKeyDeep, map));
      });
    } else if (obj instanceof Set) {
      obj.forEach((value) => {
        target.add(get.copy(value, copyKeyDeep, map));
      });
    }
    const descriptors = Object.getOwnPropertyDescriptors(obj);
    if (descriptors) {
      for (const [key, descriptor] of Object.entries(descriptors)) {
        const { enumerable, configurable } = descriptor;
        if (Object.prototype.hasOwnProperty.call(obj, key)) {
          const result = { enumerable, configurable };
          if (Object.prototype.hasOwnProperty.call(descriptor, "value")) {
            result.value = get.copy(descriptor.value, copyKeyDeep, map);
            result.writable = descriptor.writable;
          } else {
            const { get: get2, set } = descriptor;
            result.get = get2;
            result.set = set;
          }
          Reflect.defineProperty(target, key, result);
        }
      }
    }
    const symbols = Object.getOwnPropertySymbols(obj);
    symbols.forEach((symbol) => {
      target[symbol] = get.copy(obj[symbol], copyKeyDeep, map);
    });
    return target;
  }
  plainTextMap = /* @__PURE__ */ new Map();
  /**
   * 用于将HTML代码转换为纯文本。
   * @param { string } htmlContent
   * @returns { string }
   */
  plainText(htmlContent) {
    if (htmlContent.includes("<") || htmlContent.includes(">")) {
      if (this.plainTextMap.has(htmlContent)) {
        return this.plainTextMap.get(htmlContent);
      }
      const parser = new DOMParser(), doc = parser.parseFromString(htmlContent || "", "text/html");
      doc.querySelectorAll("noname-poptip").forEach((poptip) => {
        Object.setPrototypeOf(poptip, HTMLPoptipElement.prototype);
        poptip.createdCallback();
      });
      const text = doc.body.textContent || doc.body.innerText;
      this.plainTextMap.set(htmlContent, text);
      return text;
    }
    return htmlContent;
  }
  inpilefull(type) {
    var list = [];
    for (var i in lib.cardPile) {
      for (var j = 0; j < lib.cardPile[i].length; j++) {
        var info = lib.cardPile[i][j];
        if (lib.inpile.includes(info[2]) && get.type(info[2]) == type) {
          list.push({
            name: info[2],
            suit: info[0],
            number: info[1],
            nature: info[3]
          });
        }
      }
    }
    return list;
  }
  inpile(type, filter) {
    var list = [];
    if (filter == "trick") {
      for (var i = 0; i < lib.inpile.length; i++) {
        if (get.type(lib.inpile[i], "trick") == type) {
          list.push(lib.inpile[i]);
        }
      }
    } else {
      for (var i = 0; i < lib.inpile.length; i++) {
        if (typeof type == "function") {
          if (type(lib.inpile[i])) {
            list.push(lib.inpile[i]);
          }
        } else {
          if (typeof filter == "function" && !filter(lib.inpile[i])) {
            continue;
          }
          if (type.startsWith("equip") && type.length == 6) {
            if (get.subtype(lib.inpile[i]) == type) {
              list.push(lib.inpile[i]);
            }
          } else {
            if (get.type(lib.inpile[i]) == type) {
              list.push(lib.inpile[i]);
            }
          }
        }
      }
    }
    return list;
  }
  inpile2(type) {
    return get.inpile(type, "trick");
  }
  typeCard(type, filter) {
    var list = [];
    for (var i in lib.card) {
      if (lib.card[i].mode && lib.card[i].mode.includes(get.mode()) == false) {
        continue;
      }
      if (lib.card[i].destroy) {
        continue;
      }
      if (typeof filter == "function" && !filter(i)) {
        continue;
      }
      if (lib.config.bannedcards.includes(i)) {
        continue;
      }
      if (!lib.translate[i + "_info"]) {
        continue;
      }
      if (type.startsWith("equip") && type.length == 6 || type.startsWith("hslingjian") && type.length == 11 || type.startsWith("spell_")) {
        if (get.subtype(i) == type) {
          list.push(i);
        }
      } else {
        if (get.type(i) == type) {
          list.push(i);
        }
      }
    }
    return list;
  }
  libCard(filter) {
    var list = [];
    for (var i in lib.card) {
      if (lib.card[i].mode && lib.card[i].mode.includes(get.mode()) == false) {
        continue;
      }
      if (lib.card[i].destroy) {
        continue;
      }
      if (lib.config.bannedcards.includes(i)) {
        continue;
      }
      if (!lib.translate[i + "_info"]) {
        continue;
      }
      if (filter(lib.card[i], i)) {
        list.push(i);
      }
    }
    return list;
  }
  ip() {
    if (!require) {
      return "";
    }
    var interfaces = require("os").networkInterfaces();
    for (var devName in interfaces) {
      if (devName.includes("VMware")) {
        continue;
      }
      var iface = interfaces[devName];
      for (var i = 0; i < iface.length; i++) {
        var alias = iface[i];
        if (alias.family === "IPv4" && alias.address !== "127.0.0.1" && !alias.internal) {
          return alias.address;
        }
      }
    }
  }
  modetrans(config, server) {
    if (config.mode == "doudizhu") {
      switch (config.doudizhu_mode) {
        case "kaihei":
          return "开黑斗地主";
        case "huanle":
          return "欢乐斗地主";
        case "binglin":
          return "兵临城下";
        case "online":
          return "智斗三国";
        default:
          return "休闲" + (config.double_character ? "双将" : "") + "斗地主";
      }
    }
    if (config.mode == "versus") {
      switch (config.versus_mode) {
        case "1v1":
          return "单人对决";
        case "2v2":
          return "欢乐成双";
        case "3v3":
          return "血战到底";
        case "4v4":
          return "四人对决";
        case "guandu":
          return "官渡之战";
      }
    }
    if (config.mode == "single") {
      switch (config.single_mode) {
        case "normal":
          return "新１ｖ１";
        case "changban":
          return "血战长坂坡";
        case "dianjiang":
          return "点将单挑";
        case "wuxianhuoli":
          return "无限火力";
      }
    }
    if (config.mode == "identity") {
      switch (config.identity_mode) {
        case "purple":
          return "三对三对二";
        case "zhong":
          return (config.double_character ? "双将" : "") + "忠胆英杰";
        case "stratagem":
          return get.cnNumber(parseInt(config.number)) + "人" + (config.double_character ? "双将" : "") + "谋攻";
        default:
          return `${get.cnNumber(parseInt(config.number))}人${config.double_nei ? "双内" : ""}${config.enable_commoner ? "带民" : ""}${config.double_character ? "双将" : ""}身份`;
      }
    }
    if (config.mode == "guozhan") {
      if (config.separatism) {
        return "群雄割据";
      }
      if (config.guozhan_mode != "normal") {
        switch (config.guozhan_mode) {
          case "yingbian":
            return "应变国战";
          case "old":
            return "怀旧国战";
        }
      }
    }
    if (server) {
      return get.translation(get.plainText(config.mode)) + "模式";
    } else {
      return get.cnNumber(parseInt(config.number)) + "人" + get.translation(get.plainText(config.mode));
    }
  }
  /**
   * 获取联机可用武将列表
   * @param { (name: string) => boolean } [func] 自定义筛选方法，符合条件的排除
   * @returns { string[] }
   */
  charactersOL(func) {
    let list = [];
    let libCharacter = {};
    for (let i = 0; i < lib.configOL.characterPack.length; i++) {
      const pack = lib.characterPack[lib.configOL.characterPack[i]];
      for (let j in pack) {
        if (typeof func == "function" && func(j)) {
          continue;
        }
        if (lib.connectBanned.includes(j)) {
          continue;
        }
        if (lib.character[j]) {
          libCharacter[j] = pack[j];
        }
      }
    }
    for (let i in libCharacter) {
      if (lib.filter.characterDisabled(i, libCharacter)) {
        continue;
      }
      list.push(i);
    }
    return list;
  }
  trimip(str) {
    var len = str.length - 5;
    if (str.lastIndexOf(":8080") == len) {
      str = str.slice(0, len);
    }
    return str;
  }
  mode() {
    return lib[_status.connectMode ? "configOL" : "config"].mode;
  }
  idDialog(id) {
    return ui.dialogs.find((dialog) => dialog.videoId == id) || null;
  }
  arenaState() {
    var state = {
      number: ui.arena.dataset.number,
      players: {},
      mode: _status.mode,
      dying: _status.dying,
      servermode: window.isNonameServer,
      roomId: game.roomId,
      over: _status.over,
      inpile: lib.inpile,
      inpile_nature: lib.inpile_nature
    };
    for (const [key, value] of lib.commonArea) {
      state[value.areaStatusName] = _status[value.areaStatusName];
    }
    for (var i in lib.playerOL) {
      state.players[i] = lib.playerOL[i].getState();
    }
    return state;
  }
  skillState(player) {
    var skills = {
      global: lib.skill.global
    };
    var skillinfo = {};
    for (var i in lib.playerOL) {
      skills[i] = {
        skills: lib.playerOL[i].skills,
        hiddenSkills: lib.playerOL[i].hiddenSkills,
        invisibleSkills: lib.playerOL[i].invisibleSkills,
        additionalSkills: lib.playerOL[i].additionalSkills,
        disabledSkills: lib.playerOL[i].disabledSkills,
        tempSkills: lib.playerOL[i].tempSkills,
        storage: lib.playerOL[i].storage
      };
    }
    skills.skillinfo = skillinfo;
    if (player) {
      skills.stat = player.getStat();
    }
    return skills;
  }
  id() {
    return Math.floor(1e6 + 9e6 * Math.random()).toString() + (10 + lib.status.globalId++);
  }
  zhu(player, skill, group) {
    if (typeof player == "string") {
      skill = player;
      player = null;
    }
    var mode = get.mode();
    if (mode == "identity") {
      if (_status.mode == "purple") {
        if (!player) {
          return null;
        }
        var zhu = game[player.identity.slice(0, 1) + "Zhu"];
        if (!zhu) {
          return null;
        }
        if (skill && !zhu.hasSkill(skill)) {
          return null;
        }
        return zhu;
      }
      if (!game.zhu) {
        return null;
      }
      if (skill && !game.zhu.hasSkill(skill)) {
        return null;
      }
      if (game.zhu.isZhu) {
        return game.zhu;
      }
    } else if (mode == "versus" && (_status.mode == "four" || _status.mode == "guandu")) {
      for (var i = 0; i < game.players.length; i++) {
        if (game.players[i].isZhu) {
          if (skill && !game.players[i].hasSkill(skill)) {
            continue;
          }
          if (!player) {
            return game.players[i];
          }
          if (player.side == game.players[i].side) {
            return game.players[i];
          }
        }
      }
    } else if (mode == "guozhan") {
      for (var i = 0; i < game.players.length; i++) {
        if (get.is.jun(game.players[i]) && !game.players[i].isUnseen()) {
          if (skill && !game.players[i].hasSkill(skill)) {
            continue;
          }
          if (!player) {
            return game.players[i];
          }
          if (player.identity == game.players[i].identity) {
            return game.players[i];
          } else if (group && group == game.players[i].identity) {
            return game.players[i];
          }
        }
      }
    }
    return null;
  }
  config(item, mode) {
    mode = mode || lib.config.mode;
    if (!lib.config.mode_config[mode]) {
      return;
    }
    return lib.config.mode_config[mode][item];
  }
  coinCoeff(list) {
    var num = 0;
    for (var i = 0; i < list.length; i++) {
      var rank = get.rank(list[i]);
      switch (rank) {
        case "sp":
          return 0.1;
        case "s":
          num += 0.4;
          break;
        case "ap":
          num += 0.6;
          break;
        case "a":
          num += 0.8;
          break;
        case "am":
          num += 0.95;
          break;
        case "bp":
          num += 1.05;
          break;
        case "b":
          num += 1.2;
          break;
        case "bm":
          num += 1.4;
          break;
        case "c":
          num += 1.6;
          break;
        case "d":
          num += 1.8;
          break;
      }
    }
    return num / list.length;
  }
  rank(name, num) {
    if (typeof name === "object" && name.name) {
      name = name.name;
    }
    num = num === true ? 9 : typeof num === "number" ? num : false;
    if (name === _status.lord) {
      return num ? Math.round(7 * (num - 1) / 8 + 1) : "ap";
    }
    const RANK_MAP = [
      { key: "s", factor: 8, ref: lib.rank.s },
      { key: "ap", factor: 7, ref: lib.rank.ap },
      { key: "a", factor: 6, ref: lib.rank.a },
      { key: "am", factor: 5, ref: lib.rank.am },
      { key: "bp", factor: 4, ref: lib.rank.bp },
      // 中位数等级
      { key: "b", factor: 3, ref: lib.rank.b },
      { key: "bm", factor: 2, ref: lib.rank.bm },
      { key: "c", factor: 1, ref: lib.rank.c },
      { key: "d", factor: 0, ref: lib.rank.d }
    ];
    for (const { key, factor, ref } of RANK_MAP) {
      if (ref.includes(name)) {
        return num ? Math.round(factor * (num - 1) / 8 + 1) : key;
      }
    }
    const charInfo = lib.character[name];
    if (charInfo?.isBoss || charInfo?.isBossAllowed || charInfo?.isHiddenBoss) {
      return num ? Math.round(9 * (num - 1) / 8 + 1) : "sp";
    }
    console.warn(`"${name}"未配置等级，已按众数"bp"处理`);
    return num ? Math.round(4 * (num - 1) / 8 + 1) : "bp";
  }
  skillRank(skill, type, grouped) {
    var info = lib.skill[skill];
    var player = _status.event.skillRankPlayer || _status.event.player;
    if (!info) {
      return 0;
    }
    if (info.ai) {
      if (info.ai.halfneg) {
        return 0;
      }
      if (player?.hasSkill && info?.ai?.combo) {
        let skills = info.ai.combo;
        if (!Array.isArray(skills)) {
          skills = [skills];
        }
        if (!skills.every((skill2) => player.hasSkill(skill2, null, null, false))) {
          return 0;
        }
      }
      if (info.ai.neg) {
        return -1;
      }
    }
    var num = 1;
    var threaten = 1;
    if (info.ai && info.ai.threaten) {
      if (typeof info.ai.threaten == "number") {
        threaten = info.ai.threaten;
      } else if (typeof info.ai.threaten == "function" && player) {
        threaten = info.ai.threaten(player, player);
      }
    }
    if (type && type.includes("in")) {
      if (info.enable == "phaseUse") {
        num += 0.5;
      }
      if (info.trigger && info.trigger.player) {
        var list = Array.isArray(info.trigger.player) ? info.trigger.player : [info.trigger.player];
        var add = false;
        for (var i of list) {
          if (i.startsWith("phase")) {
            num += 0.5;
            add = true;
          } else {
            for (var j of lib.phaseName) {
              if (i.indexOf[j] == 0) {
                num += 0.5;
                add = true;
                break;
              }
            }
          }
          if (add) {
            break;
          }
        }
      }
      if (info.trigger && (typeof info.trigger.player == "string" && info.trigger.player.startsWith("use") || info.trigger.source)) {
        num += 0.3;
      }
      if (num > 1 && threaten > 1) {
        num += Math.sqrt(threaten) - 1;
      }
    }
    if (type && type.includes("out")) {
      if (threaten < 1) {
        num *= 1 / Math.sqrt(threaten);
      }
      if (info.trigger) {
        if (info.trigger.global) {
          var list = Array.isArray(info.trigger.global) ? info.trigger.global : [info.trigger.global];
          num += Math.min(3, list.length) / 10;
          for (var i of list) {
            if (i.startsWith("lose") || i.startsWith("use")) {
              num += 0.3;
            }
            if (i.startsWith("cardsDiscard")) {
              num += 0.4;
            }
          }
        }
        if (info.trigger.target || typeof info.trigger.player == "string" && (info.trigger.player.startsWith("damage") || info.trigger.player.startsWith("lose"))) {
          num += 0.1;
        }
      }
      if (info.ai) {
        if (info.ai.maixie || info.ai.maixie_hp || info.ai.maixie_defend) {
          num += 0.5;
        }
        if (info.ai.nolose || info.ai.noh || info.ai.noe || info.ai.nodiscard) {
          num += 0.3;
        }
      }
    }
    if (!grouped) {
      var groups = game.expandSkills([skill]);
      groups.remove(skill);
      var ggt = [];
      for (var i = 0; i < groups.length; i++) {
        var gi = get.skillRank(groups[i], type, true);
        if (gi < 0) {
          num -= 0.5;
        } else if (gi > 1) {
          ggt.push(gi);
        }
      }
      if (ggt.length) {
        num += Math.max.apply(this, ggt) - 1 + ggt.length / 20;
      }
    }
    return num;
  }
  targetsInfo(targets) {
    var info = [];
    for (var i = 0; i < targets.length; i++) {
      info.push(targets[i].dataset.position);
    }
    return info;
  }
  infoTargets(infos) {
    return Array.from(infos || []).map((info) => game.playerMap[info]);
  }
  cardInfo(card) {
    return [card.suit, card.number, card.name, card.nature, card.cardid];
  }
  cardsInfo(cards = []) {
    return Array.from(cards).map(get.cardInfo);
  }
  infoCard(info) {
    if (!lib.cardOL) {
      lib.cardOL = {};
    }
    let card;
    try {
      const id = info[4];
      if (!id) {
        card = ui.create.card();
        if (info && info[2]) {
          card.init(info);
        }
      } else if (lib.cardOL[id]) {
        if (lib.cardOL[id].name != info[2]) {
          if (info && info[2]) {
            lib.cardOL[id].init(info);
          }
        }
        card = lib.cardOL[id];
      } else {
        card = ui.create.card();
        card.cardid = id;
        if (info && info[2]) {
          card.init(info);
        }
        lib.cardOL[id] = card;
      }
    } catch (e) {
      console.log(e);
    }
    return card || info;
  }
  infoCards(infos) {
    return Array.from(infos || []).map(get.infoCard);
  }
  vcardInfo(card) {
    return Object.entries(card).reduce((stringifying, entry) => {
      const key = entry[0];
      if (entry[1] !== void 0) {
        stringifying[key] = JSON.stringify(get.stringifiedResult(entry[1]));
      }
      return stringifying;
    }, {});
  }
  vcardsInfo(cards = []) {
    return Array.from(cards).map(get.vcardInfo);
  }
  infoVCard(card) {
    if (!lib.vcardOL) {
      lib.vcardOL = {};
    }
    const datas = Object.entries(card).reduce((vcard, entry) => {
      const key = entry[0];
      if (key === "cards") {
        vcard[key] = get.infoCards(entry[1]);
      } else if (entry[1] !== void 0) {
        vcard[key] = JSON.parse(entry[1]);
      }
      return vcard;
    }, {});
    const vid = datas.vcardID;
    if (!vid || !lib.vcardOL) {
      return new lib.element.VCard(datas);
    }
    if (vid in lib.vcardOL) {
      const vcard = lib.vcardOL[vid];
      Object.keys(vcard).forEach((entry) => {
        delete vcard[entry];
      });
      Object.keys(datas).forEach((key) => {
        const value = datas[key];
        if (Array.isArray(value)) {
          vcard[key] = value.slice();
        }
        vcard[key] = value;
      });
      return vcard;
    } else {
      const card2 = new lib.element.VCard(datas);
      lib.vcardOL[vid] = card2;
      return card2;
    }
  }
  infoVCards(infos) {
    return Array.from(infos || []).map(get.infoVCard);
  }
  cardInfoOL(card) {
    return "_noname_card:" + JSON.stringify([card.cardid, card.suit, card.number, card.name, card.nature]);
  }
  infoCardOL(info) {
    if (!lib.cardOL) {
      return info;
    }
    var card;
    try {
      var info = JSON.parse(info.slice(13));
      var id = info.shift();
      if (!id) {
        card = ui.create.card();
        if (info && info[2]) {
          card.init(info);
        }
      } else if (lib.cardOL[id]) {
        if (lib.cardOL[id].name != info[2]) {
          if (info && info[2]) {
            lib.cardOL[id].init(info);
          }
        }
        card = lib.cardOL[id];
      } else if (game.online) {
        card = ui.create.card();
        card.cardid = id;
        if (info && info[2]) {
          card.init(info);
        }
        lib.cardOL[id] = card;
      }
    } catch (e) {
      console.log(e);
    }
    return card || info;
  }
  cardsInfoOL(cards) {
    return Array.from(cards || []).map(get.cardInfoOL);
  }
  infoCardsOL(infos) {
    return Array.from(infos || []).map(get.infoCardOL);
  }
  playerInfoOL(player) {
    return "_noname_player:" + player.playerid;
  }
  infoPlayerOL(info) {
    return lib.playerOL ? lib.playerOL[info.slice(15)] || info : info;
  }
  playersInfoOL(players) {
    return Array.from(players || []).map(get.playerInfoOL);
  }
  infoPlayersOL(infos) {
    return Array.from(infos || []).map(get.infoPlayerOL);
  }
  /** @type {RegExp} */
  #specialHeadPattern = /^(?:async\b)?\s*[\w$]+\s*=>/;
  /** @type {RegExp} */
  #functionHeadPattern = /^(?:async\b\s*)?(?:function\b\s*)?(?:\*\s*)?(?:[\w$]+\b\s*)?\(/;
  /** @type {RegExp} */
  #illegalFunctionHeadPattern = /^(?:async\b\s*)?\*\s*\(/;
  /** @type {RegExp} */
  #functionNeckPattern = /^\)\s*(?:=>\s*\{|=>|\{)/;
  /** @type {RegExp} */
  #identifierPattern = /\b[\w$]+\b/;
  /** @type {RegExp} */
  #asyncHeadPattern = /^async[\s*(]/;
  /**
   * ```plain
   * 测试一段代码是否为函数参数列表
   * ```
   *
   * @param {string} paramstr
   * @returns { boolean }
   */
  isFunctionParam(paramstr) {
    if (paramstr.length == 0) {
      return true;
    }
    const canCreateFunction = security.isSandboxRequired() && security.importSandbox().Marshal.canCreateFunction;
    if (canCreateFunction) {
      return canCreateFunction(paramstr, "");
    }
    try {
      new Function(paramstr, "");
      return true;
    } catch (e) {
      return false;
    }
  }
  /**
   * ```plain
   * 测试一段代码是否为函数体
   * ```
   *
   * @typedef {"async"|"generator"|"agenerator"|"any"|null} FunctionType
   *
   * @param {string} code
   * @param {FunctionType} type
   * @returns {boolean}
   */
  isFunctionBody(code, type = (
    /* (function(){return null})() */
    null
  )) {
    const canCreateFunction = security.isSandboxRequired() && security.importSandbox().Marshal.canCreateFunction;
    if (canCreateFunction) {
      return canCreateFunction("", code, type);
    }
    if (type == "any") {
      return ["async", "generator", "agenerator", null].some((t) => get.isFunctionBody(code, t));
    }
    try {
      switch (type) {
        default:
          new Function(code);
          break;
        case "generator":
          new GeneratorFunction(code);
          break;
        case "async":
          new AsyncFunction(code);
          break;
        case "agenerator":
          new AsyncGeneratorFunction(code);
          break;
      }
    } catch (e) {
      return false;
    }
    return true;
  }
  /**
   * ```plain
   * 清洗函数体代码
   * ```
   *
   * @param {string} str
   * @param {boolean} log
   * @returns {string}
   */
  pureFunctionStr(str, log = false) {
    const emptyFunction = "function () {}";
    str = str.trim();
    const specialMatch = get.#specialHeadPattern.exec(str);
    if (specialMatch) {
      let body = str.slice(specialMatch[0].length).trim();
      if (body.startsWith("{") && body.endsWith("}")) {
        body = body.slice(1, -1);
      } else {
        body = `return ${body}`;
      }
      if (!get.isFunctionBody(body, "any")) {
        if (log) {
          console.warn("发现无法识别的远程代码:", str);
        }
        return emptyFunction;
      }
      return `${specialMatch[0]}{${body}}`;
    }
    const functionHead = get.#functionHeadPattern.exec(str);
    if (!functionHead) {
      if (log) {
        console.warn("发现无法识别的远程代码:", str);
      }
      return emptyFunction;
    }
    if (get.#illegalFunctionHeadPattern.test(functionHead[0])) {
      if (log) {
        console.warn("发现无法识别的远程代码:", str);
      }
      return emptyFunction;
    }
    const headLen = functionHead[0].length;
    let start = headLen;
    let foundClose;
    let verifiedParams = null;
    while ((foundClose = str.indexOf(")", start)) >= 0) {
      const tempParams = str.slice(headLen, foundClose);
      if (get.isFunctionParam(tempParams)) {
        verifiedParams = tempParams;
        break;
      }
      start = foundClose + 1;
    }
    if (verifiedParams == null) {
      if (log) {
        console.warn("发现无法识别的远程代码:", str);
      }
      return emptyFunction;
    }
    const neckStart = str.slice(foundClose);
    const neckMatch = get.#functionNeckPattern.exec(neckStart);
    if (!neckMatch) {
      if (log) {
        console.warn("发现无法识别的远程代码:", str);
      }
      return emptyFunction;
    }
    if (neckMatch[0].includes("=>")) {
      let funcHead = functionHead[0];
      let idMatch;
      while (idMatch = get.#identifierPattern.exec(funcHead)) {
        if (idMatch[0] != "async") {
          if (log) {
            console.warn("发现无法识别的远程代码:", str);
          }
          return emptyFunction;
        }
        funcHead = funcHead.slice(idMatch.index + idMatch[0].length);
      }
    } else {
      let funcHead = functionHead[0];
      let idMatch;
      while (idMatch = get.#identifierPattern.exec(funcHead)) {
        if (idMatch[0] != "async") {
          break;
        }
        funcHead = funcHead.slice(idMatch.index + idMatch[0].length);
      }
      if (!idMatch) {
        if (log) {
          console.warn("发现无法识别的远程代码:", str);
        }
        return emptyFunction;
      }
    }
    const isBlock = neckMatch[0].endsWith("{");
    let funcBody;
    if (isBlock) {
      if (!str.endsWith("}")) {
        if (log) {
          console.warn("发现无法识别的远程代码:", str);
        }
        return emptyFunction;
      }
      funcBody = "{" + str.slice(foundClose + neckMatch[0].length);
    } else {
      funcBody = `{ return ${str.slice(foundClose + neckMatch[0].length)}; }`;
    }
    let funcType = 0;
    if (functionHead[0].includes("*")) {
      funcType |= 1;
    }
    if (get.#asyncHeadPattern.test(functionHead[0])) {
      funcType |= 2;
    }
    const checkType = [null, "generator", "async", "agenerator"][funcType];
    if (!get.isFunctionBody(funcBody, checkType)) {
      if (log) {
        console.warn("发现无法识别的远程代码:", str);
      }
      return emptyFunction;
    }
    let finalStr = ` (${verifiedParams}) ${funcBody}`;
    if (funcType & 1) {
      finalStr = "*" + finalStr;
    }
    finalStr = "function" + finalStr;
    if (funcType & 2) {
      finalStr = "async " + finalStr;
    }
    return finalStr;
  }
  funcInfoOL(func) {
    if (typeof func == "function") {
      if (func._filter_args) {
        return "_noname_func:" + JSON.stringify(get.stringifiedResult(func._filter_args, 3));
      }
      const decompileFunction = security.isSandboxRequired() ? security.importSandbox().Marshal.decompileFunction : Function.prototype.call.bind(Function.prototype.toString);
      const str = decompileFunction(func);
      if (/\{\s*\[native code\]\s*\}/.test(str)) {
        return "_noname_func:function () {}";
      }
      return "_noname_func:" + get.pureFunctionStr(str);
    }
    return "";
  }
  infoFuncOL(info) {
    let func;
    if ("sandbox" in window) {
      console.log("[infoFuncOL] info:", info);
    }
    const str = get.pureFunctionStr(info.slice(13), true);
    if ("sandbox" in window) {
      console.log("[infoFuncOL] pured:", str);
    }
    try {
      if (/\{\s*\[native code\]\s*\}/.test(str)) {
        return function() {
        };
      }
      if (security.isSandboxRequired()) {
        const loadStr = `return (${str});`;
        const box = security.currentSandbox();
        if (!box) {
          throw new ReferenceError("没有找到当前沙盒");
        }
        func = box.exec(loadStr);
        ErrorManager.setCodeSnippet(func, new CodeSnippet(str, 5));
      } else {
        func = security.exec(`return (${str});`);
        ErrorManager.setCodeSnippet(func, new CodeSnippet(str, 3));
      }
    } catch (e) {
      console.error(`${e} in 
${str}`);
      return function() {
      };
    }
    if (Array.isArray(func)) {
      func = get.filter.apply(this, get.parsedResult(func));
    }
    return func;
  }
  eventInfoOL(item, level, noMore) {
    return get.itemtype(item) == "event" ? `_noname_event:${JSON.stringify(
      Object.entries(item).reduce((stringifying, entry) => {
        const key = entry[0];
        if (key == "_trigger") {
          if (noMore !== false) {
            stringifying[key] = get.eventInfoOL(entry[1], null, false);
          }
        } else if (!lib.element.GameEvent.prototype[key] && key != "content" && get.itemtype(entry[1]) != "event") {
          stringifying[key] = get.stringifiedResult(entry[1], null, false);
        }
        return stringifying;
      }, {})
    )}` : "";
  }
  /**
   * @param {string} item
   */
  infoEventOL(item) {
    const evt = new lib.element.GameEvent();
    try {
      Object.entries(JSON.parse(item.slice(14))).forEach((entry) => {
        const key = entry[0];
        if (typeof evt[key] != "function") {
          evt[key] = get.parsedResult(entry[1]);
        }
      });
    } catch (error) {
      console.log(error);
    }
    return evt || item;
  }
  vcardInfoOL(item) {
    return "_noname_vcard:" + JSON.stringify(
      Object.entries(item).reduce((stringifying, entry) => {
        const key = entry[0];
        stringifying[key] = get.stringifiedResult(entry[1]);
        return stringifying;
      }, {})
    );
  }
  vcardsInfoOL(cards) {
    return Array.from(cards || []).map(get.vcardInfoOL);
  }
  infoVCardOL(item) {
    const rawCard = JSON.parse(item.slice(14));
    const datas = Object.entries(rawCard).reduce((vcard, entry) => {
      const key = entry[0];
      vcard[key] = get.parsedResult(entry[1]);
      return vcard;
    }, {});
    const vid = datas.vcardID;
    if (!vid || !lib.vcardOL) {
      return new lib.element.VCard(datas);
    }
    if (vid in lib.vcardOL) {
      const vcard = lib.vcardOL[vid];
      Object.keys(vcard).forEach((entry) => {
        delete vcard[entry];
      });
      Object.keys(datas).forEach((key) => {
        const value = datas[key];
        if (Array.isArray(value)) {
          vcard[key] = value.slice();
        }
        vcard[key] = value;
      });
      return vcard;
    } else {
      const card = new lib.element.VCard(datas);
      lib.vcardOL[vid] = card;
      return card;
    }
  }
  infoVCardsOL(infos) {
    return Array.from(infos || []).map(get.infoVCardOL);
  }
  /**
   * @param {Map} map 要序列化的Map
   * @param {number} [level] 最大的序列化嵌套层级
   * @param {false | null} [nomore] 传递false取消内部事件的序列化
   */
  mapInfoOL(map, level, nomore) {
    const info = {};
    for (const [key, value] of map.entries()) {
      Array.prototype.push.call(info, [get.stringifiedResult(key, level, nomore), get.stringifiedResult(value, level, nomore)]);
    }
    info[TYPE_KEY] = "map";
    return info;
  }
  /**
   * @param {Set} set 要序列化的Set
   * @param {number} [level] 最大的序列化嵌套层级
   * @param {false | null} [nomore] 传递false取消内部事件的序列化
   */
  setInfoOL(set, level, nomore) {
    const info = {};
    for (const value of set) {
      Array.prototype.push.call(info, get.stringifiedResult(value, level, nomore));
    }
    info[TYPE_KEY] = "set";
    return info;
  }
  infoMapOL(item) {
    const map = /* @__PURE__ */ new Map();
    for (const index in item) {
      if (!isFinite(Number(index))) {
        break;
      }
      const pair = item[index];
      if (!Array.isArray(pair) || pair.length !== 2) {
        continue;
      }
      map.set(get.parsedResult(pair[0]), get.parsedResult(pair[1]));
    }
    return map;
  }
  infoSetOL(item) {
    const set = /* @__PURE__ */ new Set();
    for (const index in item) {
      if (!isFinite(Number(index))) {
        break;
      }
      set.add(get.parsedResult(item[index]));
    }
    return set;
  }
  stringifiedResult(item, level, nomore) {
    if (!item) {
      return item;
    }
    if (typeof item == "function") {
      return get.funcInfoOL(item);
    } else if (typeof item == "object") {
      switch (get.itemtype(item)) {
        case "card":
          return get.cardInfoOL(item);
        case "cards":
          return get.cardsInfoOL(item);
        case "vcard":
          return get.vcardInfoOL(item);
        case "vcards":
          return get.vcardsInfoOL(item);
        case "player":
          return get.playerInfoOL(item);
        case "players":
          return get.playersInfoOL(item);
        case "event":
          if (nomore === false) {
            return "";
          }
          return get.eventInfoOL(item);
        default:
          if (typeof level != "number") {
            level = 8;
          }
          if (Array.isArray(item)) {
            if (level == 0) {
              return [];
            }
            const result = [];
            for (let i = 0; i < item.length; i++) {
              result.push(get.stringifiedResult(item[i], level - 1, nomore));
            }
            return result;
          } else {
            if (level == 0) {
              return {};
            }
            const type = Object.prototype.toString.call(item).slice(8, -1);
            switch (type) {
              case "Map":
                return get.mapInfoOL(item, level - 1, nomore);
              case "Set":
                return get.setInfoOL(item, level - 1, nomore);
              case "Object": {
                const result = {};
                for (const i in item) {
                  result[i] = get.stringifiedResult(item[i], level - 1, nomore);
                }
                return result;
              }
              default:
                return {};
            }
          }
      }
    } else if (item === Infinity) {
      return "_noname_infinity";
    } else {
      return item;
    }
  }
  parsedResult(item) {
    if (!item) {
      return item;
    }
    if (typeof item == "string") {
      if (item.startsWith("_noname_func:")) {
        return get.infoFuncOL(item);
      } else if (item.startsWith("_noname_card:")) {
        return get.infoCardOL(item);
      } else if (item.startsWith("_noname_vcard:")) {
        return get.infoVCardOL(item);
      } else if (item.startsWith("_noname_player:")) {
        return get.infoPlayerOL(item);
      } else if (item.startsWith("_noname_event:")) {
        return get.infoEventOL(item);
      } else if (item == "_noname_infinity") {
        return Infinity;
      } else {
        return item;
      }
    } else if (Array.isArray(item)) {
      const result = [];
      for (let i = 0; i < item.length; i++) {
        result.push(get.parsedResult(item[i]));
      }
      return result;
    } else if (typeof item == "object") {
      if (TYPE_KEY in item) {
        switch (item[TYPE_KEY]) {
          case "map":
            return get.infoMapOL(item);
          case "set":
            return get.infoSetOL(item);
        }
      }
      const result = {};
      for (const i in item) {
        result[i] = get.parsedResult(item[i]);
      }
      return result;
    } else {
      return item;
    }
  }
  verticalStr(str, sp) {
    if (typeof str != "string") {
      return "";
    }
    return Array.from(str).filter((value) => value != "`").join("");
  }
  numStr(num, method) {
    if (num == Infinity) {
      if (method == "card") {
        return get.selectableCards().length + ui.selected.cards.length;
      }
      if (method == "target") {
        return get.selectableTargets().length + ui.selected.targets.length;
      }
      return "∞";
    }
    return num.toString();
  }
  rawName(str, noab = false) {
    let str2 = lib.translate[str];
    if (noab !== true && lib.translate[str + "_ab"]) {
      str2 = lib.translate[str + "_ab"];
    }
    if (str2) {
      if (lib.translate[str + "_prefix"]) {
        let prefixList = lib.translate[str + "_prefix"].split("|");
        while (prefixList.length) {
          const prefix = prefixList.shift();
          if (str2.startsWith(prefix)) {
            str2 = str2.slice(prefix.length);
            continue;
          }
          break;
        }
      }
      return str2;
    }
    return "";
  }
  /**
   * 作用修改：只读前缀 不读_ab
   */
  rawName2(str) {
    return get.rawName(str, true);
  }
  slimNameHorizontal(str) {
    let slimName = lib.translate[`${str}_ab`] || lib.translate[str];
    if (slimName) {
      if (lib.translate[`${str}_prefix`]) {
        let prefixList = lib.translate[str + "_prefix"].split("|");
        let setPrefix = [];
        while (prefixList.length) {
          const prefix = prefixList.shift();
          if (slimName.startsWith(prefix)) {
            setPrefix.push(prefix);
            slimName = slimName.slice(prefix.length);
            continue;
          }
          break;
        }
        if (setPrefix.length) {
          return `${setPrefix.map((prefix) => get.prefixSpan(prefix, str), "").join("")}<span>${slimName}</span>`;
        }
      }
      return slimName;
    }
    return "";
  }
  /**
   * @param {string} prefix
   * @param {string} name
   * @returns {string}
   */
  prefixSpan(prefix, name) {
    const config = lib.config.buttoncharacter_prefix;
    if (config == "off") {
      return "";
    }
    if (config == "simple") {
      const span2 = document.createElement("span");
      span2.innerHTML = prefix;
      return span2.outerHTML;
    }
    const namePrefix = lib.namePrefix.get(prefix), exists = Boolean(namePrefix);
    if (exists && "getSpan" in namePrefix) {
      return namePrefix.getSpan(prefix, name);
    }
    const span = document.createElement("span");
    if (exists) {
      if ("color" in namePrefix) {
        span.style.color = namePrefix.color;
      }
      if ("nature" in namePrefix) {
        span.dataset.nature = namePrefix.nature;
      }
      if ("showName" in namePrefix) {
        prefix = namePrefix.showName;
      }
    } else {
      span.style.color = "#ffffff";
    }
    span.innerHTML = prefix;
    return span.outerHTML;
  }
  slimName(str) {
    return get.verticalStr(get.slimNameHorizontal(str), true);
  }
  time() {
    if (lib.status.dateDelaying) {
      return lib.getUTC(lib.status.dateDelaying) - lib.getUTC(lib.status.date) - lib.status.dateDelayed;
    } else {
      return lib.getUTC(/* @__PURE__ */ new Date()) - lib.getUTC(lib.status.date) - lib.status.dateDelayed;
    }
  }
  utc() {
    return (/* @__PURE__ */ new Date()).getTime();
  }
  evtDistance(e1, e2) {
    var dx = (e1.clientX - e2.clientX) / game.documentZoom;
    var dy = (e1.clientY - e2.clientY) / game.documentZoom;
    return Math.sqrt(dx * dx + dy * dy);
  }
  xyDistance(from, to) {
    return Math.sqrt((from[0] - to[0]) * (from[0] - to[0]) + (from[1] - to[1]) * (from[1] - to[1]));
  }
  /**
   * @overload
   * @param { any } obj
   * @returns { 'position' | 'natures' | 'nature' | 'players' | 'cards' | 'select' | 'divposition' | 'button' | 'card' | 'vcard' | 'player' | 'dialog' | 'event' | void }
   *
   * @overload
   * @param { string } obj
   * @returns { 'position' | 'natures' | 'nature' }
   *
   * @overload
   * @param { Player[] } obj
   * @returns { 'players' }
   *
   * @overload
   * @param { Card[] } obj
   * @returns { 'cards' }
   *
   * @overload
   * @param { [number, number] } obj
   * @returns { 'select' }
   *
   * @overload
   * @param { [number, number, number, number] } obj
   * @returns { 'divposition' }
   *
   * @overload
   * @param { Button } obj
   * @returns { 'button' }
   *
   * @overload
   * @param { Card } obj
   * @returns { 'card' }
   *
   * @overload
   * @param { VCard } obj
   * @returns { 'vcard' }
   *
   * @overload
   * @param { Player } obj
   * @returns { 'player' }
   *
   * @overload
   * @param { Dialog } obj
   * @returns { 'dialog' }
   *
   * @overload
   * @param { GameEvent } obj
   * @returns { 'event' }
   */
  itemtype(obj) {
    if (typeof obj == "string") {
      if (obj.length <= 5) {
        let bool = true;
        for (let i = 0; i < obj.length; i++) {
          if (/h|e|j|s|x/.test(obj[i]) == false) {
            bool = false;
            break;
          }
        }
        if (bool) {
          return "position";
        }
      }
      if (obj.includes(lib.natureSeparator) && obj.split(lib.natureSeparator).every((n) => lib.nature.has(n))) {
        return "natures";
      }
      if (lib.nature.has(obj)) {
        return "nature";
      }
    }
    if (Array.isArray(obj) && obj.length > 0) {
      if (obj.every((p) => p instanceof lib.element.Player)) {
        return "players";
      }
      if (obj.every((p) => p instanceof lib.element.Card)) {
        return "cards";
      }
      if (obj.every((p) => p instanceof lib.element.VCard || get.is.object(p) && p.name && p.name in lib.card)) {
        return "vcards";
      }
      if (obj.length == 2) {
        if (typeof obj[0] == "number" && typeof obj[1] == "number") {
          if (obj[0] <= obj[1] || obj[1] <= -1) {
            return "select";
          }
        }
      }
      if (obj.length == 4) {
        if (obj.every((p) => typeof p == "number")) {
          return "divposition";
        }
      }
    }
    if (obj instanceof lib.element.Button || obj instanceof HTMLDivElement && obj.classList.contains("button")) {
      return "button";
    }
    if (obj instanceof lib.element.Card) {
      return "card";
    }
    if (obj instanceof lib.element.VCard || get.is.object(obj) && obj.name && obj.name in lib.card) {
      return "vcard";
    }
    if (obj instanceof lib.element.Player) {
      return "player";
    }
    if (obj instanceof lib.element.Dialog) {
      return "dialog";
    }
    if (obj instanceof lib.element.GameEvent) {
      return "event";
    }
    if (typeof obj !== "object" || obj === null) {
      return;
    }
    if (lib.experimental.symbol.itemType in obj) {
      return obj[lib.experimental.symbol.itemType];
    }
  }
  equipNum(card) {
    const subtypes = get.subtypes(card);
    if (subtypes.length) {
      return parseInt(subtypes[0].slice(5));
    }
    return 0;
  }
  /**
   * 返回对象的实际类型
   * @overload
   * @param { Array } obj
   * @returns { 'array' }
   *
   * @overload
   * @param { Object } obj
   * @returns { 'object' }
   *
   * @overload
   * @param { HTMLDivElement } obj
   * @returns { 'div' }
   *
   * @overload
   * @param { HTMLTableElement } obj
   * @returns { 'table' }
   *
   * @overload
   * @param { HTMLTableRowElement } obj
   * @returns { 'tr' }
   *
   * @overload
   * @param { HTMLTableCellElement } obj
   * @returns { 'td' }
   *
   * @overload
   * @param { HTMLBodyElement } obj
   * @returns { 'td' }
   *
   * @overload
   * @param { DocumentFragment } obj
   * @returns { 'fragment' }
   */
  objtype(obj) {
    if (Object.prototype.toString.call(obj) === "[object Array]") {
      return "array";
    }
    if (Object.prototype.toString.call(obj) === "[object Object]") {
      return "object";
    }
    if (Object.prototype.toString.call(obj) === "[object HTMLDivElement]") {
      return "div";
    }
    if (Object.prototype.toString.call(obj) === "[object HTMLTableElement]") {
      return "table";
    }
    if (Object.prototype.toString.call(obj) === "[object HTMLTableRowElement]") {
      return "tr";
    }
    if (Object.prototype.toString.call(obj) === "[object HTMLTableCellElement]") {
      return "td";
    }
    if (Object.prototype.toString.call(obj) === "[object HTMLBodyElement]") {
      return "td";
    }
    if (Object.prototype.toString.call(obj) === "[object DocumentFragment]") {
      return "fragment";
    }
  }
  /**
   * 返回牌的类型
   * @overload
   * @param { Card | VCard | string } obj
   * @param { 'trick' | null} [method]
   * @param { Player | false } [player]
   * @returns { string }
   */
  type(obj, method, player) {
    if (typeof obj == "string") {
      obj = { name: obj };
    }
    if (typeof obj != "object") {
      return;
    }
    var name = get.name(obj, player);
    if (!lib.card[name]) {
      if (!name?.startsWith("sha_")) {
        return;
      }
      if (name.slice(4).split("_").every((n) => lib.nature.has(n))) {
        return lib.card["sha"].type;
      }
    }
    if (method == "trick" && lib.card[name].type == "delay") {
      return "trick";
    }
    return lib.card[name].type;
  }
  type2(card, player) {
    return get.type(card, "trick", player);
  }
  /**
   * 返回牌的副类型
   * @param { string | Card | VCard | CardBaseUIData } obj
   * @param { false | Player } [player]
   * @returns { string | undefined }
   */
  subtype(obj, player) {
    if (typeof obj == "string") {
      obj = { name: obj };
    }
    if (typeof obj != "object") {
      return;
    }
    const name = get.name(obj, player);
    if (!lib.card[name]) {
      return;
    }
    let subtype = lib.card[name].subtype;
    return subtype;
  }
  equiptype(card, player) {
    var subtype = get.subtype(card, player);
    if (subtype.startsWith("equip")) {
      return parseInt(subtype[5]);
    }
    return 0;
  }
  /**
   * 返回牌的牌名
   * @param { Card | VCard | CardBaseUIData } card
   * @param { false | Player } [player]
   * @returns { string | undefined }
   */
  name(card, player) {
    if (get.itemtype(player) == "player" || player !== false && get.position(card) == "h") {
      var owner = player || get.owner(card);
      if (owner) {
        return game.checkMod(card, owner, card.name, "cardname", owner);
      }
    }
    return card.name;
  }
  /**
   * 返回牌的花色
   * @param {Card | VCard | Card[] | VCard[]} card
   * @param {false | Player} [player]
   * @returns {string | undefined }
   */
  suit(card, player) {
    if (typeof card !== "object") {
      return;
    }
    if (Array.isArray(card)) {
      if (card.length == 1) {
        return get.suit(card[0], player);
      }
      return "none";
    } else if (!("suit" in card) && Array.isArray(card.cards)) {
      return get.suit(card.cards, player);
    } else {
      if (player !== false) {
        const owner = player || get.owner(card);
        if (owner) {
          return game.checkMod(card, owner, game.checkMod(card, card.suit, "suit", owner), "cardsuit", owner);
        }
      }
      if (card.suit === "unsure" || lib.suits.includes(card.suit)) {
        return card.suit;
      }
      return "none";
    }
  }
  /**
   * 返回牌的颜色
   * @param {Card | VCard | Card[] | VCard[]} card
   * @param {false | Player} [player]
   * @returns {string | undefined }
   */
  color(card, player) {
    if (typeof card !== "object") {
      return;
    }
    if (Array.isArray(card)) {
      if (!card.length) {
        return "none";
      }
      const cards = card.slice(), color = get.color(cards.shift(), player);
      for (const anotherCard of cards) {
        if (get.color(anotherCard, player) != color) {
          return "none";
        }
      }
      return color;
    } else if (card.color === "unsure" || Object.keys(lib.color).includes(card.color)) {
      return card.color;
    } else if (Array.isArray(card.cards) && !lib.suit.includes(card.suit)) {
      return get.color(card.cards, player);
    } else {
      const suit = get.suit(card, player);
      for (const entry of Object.entries(lib.color)) {
        if (entry[1].includes(suit)) {
          return entry[0];
        }
      }
      return "none";
    }
  }
  /**
   * 返回牌的点数
   * @param {Card | VCard} card
   * @param {false | Player} [player]
   * @returns {number | undefined | "unsure" | null}
   */
  number(card, player) {
    if (typeof card !== "object") {
      return;
    }
    if (Array.isArray(card)) {
      if (card.length == 1) {
        return get.number(card[0], player);
      }
      return null;
    }
    var number = null;
    if ("number" in card) {
      number = card.number;
      if (number === "unsure") {
        return number;
      } else if (typeof number != "number") {
        number = null;
      }
    } else {
      if (card.cards && card.cards.length == 1) {
        number = get.number(card.cards[0], false);
      }
    }
    if (player !== false) {
      var owner = player || get.owner(card);
      if (owner) {
        return game.checkMod(card, owner, number, "cardnumber", owner);
      }
    }
    return number;
  }
  /**
   * 返回一张杀的属性。如有多种属性则用`lib.natureSeparator`分割开来。例：火雷【杀】的返回值为`fire|thunder`
   * @param {string | string[] | Card | VCard} card
   * @param {false | Player} [player]
   * @returns {string}
   */
  nature(card, player) {
    if (typeof card == "string") {
      return card.split(lib.natureSeparator).sort(lib.sort.nature).join(lib.natureSeparator);
    }
    if (Array.isArray(card)) {
      return card.sort(lib.sort.nature).join(lib.natureSeparator);
    }
    var nature = card.nature;
    if (get.itemtype(player) == "player" || player !== false && get.position(card) == "h") {
      var owner = get.owner(card);
      if (owner) {
        return game.checkMod(card, owner, nature, "cardnature", owner);
      }
    }
    return nature;
  }
  /**
   * 返回包含所有属性的数组
   * @param {string[] | string} card
   * @param {false | Player} [player]
   * @returns {string[]}
   */
  natureList(card, player) {
    if (!card) {
      return [];
    }
    if (get.itemtype(card) == "natures") {
      return card.split(lib.natureSeparator);
    }
    if (get.itemtype(card) == "nature") {
      return [card];
    }
    const natures = get.nature(card, player);
    if (typeof natures != "string") {
      return [];
    }
    return natures.split(lib.natureSeparator);
  }
  /**
   * 返回如何响应此牌的一个数组，其中包含字符串或者函数，具体用法可见player.canRespond
   * @param {string | Card | VCard | object } card（也支持一些标签，如trick，damage和all）
   * @param {false | Player} [player]
   * @returns {string[]}
   */
  canRespond(card, player) {
    let name;
    if (typeof card == "object") {
      name = get.name(card, player);
    } else {
      name = card;
    }
    if (typeof name != "string") {
      return [];
    }
    const filter = lib.respondMap[name];
    if (Array.isArray(filter)) {
      return filter;
    }
    if (typeof filter == "function") {
      return [filter];
    }
    return [];
  }
  /**
   * 获取一名角色的勾玉颜色（构思玩意）
   * @param {import("@/library/index.js").Player | { hp: number, maxHp: number}} player
   * @return {string}
   */
  hpColor(player) {
    let color;
    const { hp, maxHp } = player;
    if (hp > Math.round(maxHp / 2) || hp === maxHp) {
      color = "green";
    } else if (hp > Math.floor(maxHp / 3)) {
      color = "yellow";
    } else {
      color = "red";
    }
    return color;
  }
  /**
   * 返回牌堆顶的牌
   * @param { number } [num = 1] 默认为1
   * @param { boolean } [putBack] 是否放回牌堆顶
   * @returns { Card[] }
   */
  cards(num, putBack) {
    if (_status.waitingForCards) {
      ui.create.cards.apply(ui.create, _status.waitingForCards);
      delete _status.waitingForCards;
    }
    var list = [];
    if (typeof num != "number") {
      num = 1;
    }
    if (num <= 0) {
      return [];
    }
    while (num--) {
      if (ui.cardPile.hasChildNodes() == false) {
        game.washCard();
      }
      if (ui.cardPile.hasChildNodes() == false) {
        game.over("平局");
        return [];
      }
      var cardx = ui.cardPile.removeChild(ui.cardPile.firstChild);
      cardx.original = "c";
      list.push(cardx);
    }
    if (putBack) {
      for (let i = list.length - 1; i >= 0; i--) {
        ui.cardPile.insertBefore(list[i], ui.cardPile.firstChild);
      }
    }
    game.updateRoundNumber();
    return list;
  }
  judge(card) {
    const cardInfo = card.viewAs ? lib.card[card.viewAs] : get.info(card);
    return cardInfo && cardInfo.judge ? cardInfo.judge : () => 0;
  }
  judge2(card) {
    return card.viewAs ? lib.card[card.viewAs].judge2 : get.info(card).judge2;
  }
  distance(from, to, method) {
    if (from == to) {
      return 0;
    }
    if (!game.players.includes(from) && !game.dead.includes(from)) {
      return Infinity;
    }
    if (!game.players.includes(to) && !game.dead.includes(to)) {
      return Infinity;
    }
    let n = 1;
    if (game.chess) {
      let fxy = from.getXY(), txy = to.getXY();
      n = Math.abs(fxy[0] - txy[0]) + Math.abs(fxy[1] - txy[1]);
      if (method == "raw" || method == "pure" || method == "absolute") {
        return n;
      }
    } else if (to.isMin(true) || from.isMin(true)) {
      if (method == "raw" || method == "pure" || method == "absolute") {
        return n;
      }
    } else {
      let player = from, length = game.players.length;
      const totalPopulation = game.players.length + game.dead.length + 1;
      for (let iwhile = 0; iwhile < totalPopulation; iwhile++) {
        if (player.nextSeat != to) {
          player = player.nextSeat;
          if (player.isAlive() && !player.isOut() && !player.hasSkill("undist") && !player.isMin(true)) {
            n++;
          }
        } else {
          break;
        }
      }
      for (let i = 0; i < game.players.length; i++) {
        if (game.players[i].isOut() || game.players[i].hasSkill("undist") || game.players[i].isMin(true)) {
          length--;
        }
      }
      if (method == "absolute") {
        return n;
      }
      if (from.isDead()) {
        length++;
      }
      if (to.isDead()) {
        length++;
      }
      const left = from.hasSkillTag("left_hand"), right = from.hasSkillTag("right_hand");
      if (left === right) {
        n = Math.min(n, length - n);
      } else if (left == true) {
        n = length - n;
      }
      if (method == "raw" || method == "pure") {
        return n;
      }
    }
    n = game.checkMod(from, to, n, "globalFrom", from);
    n = game.checkMod(from, to, n, "globalTo", to);
    const equips1 = from.getVCards("e", function(card) {
      return !card.cards?.some((card2) => {
        return ui.selected.cards?.includes(card2);
      });
    }), equips2 = to.getVCards("e", function(card) {
      return !card.cards?.some((card2) => {
        return ui.selected.cards?.includes(card2);
      });
    });
    for (let i = 0; i < equips1.length; i++) {
      let info = get.info(equips1[i]).distance;
      if (!info) {
        continue;
      }
      if (info.globalFrom) {
        n += info.globalFrom;
      }
    }
    let m = n;
    for (let i = 0; i < equips2.length; i++) {
      let info = get.info(equips2[i]).distance;
      if (!info) {
        continue;
      }
      if (info.globalTo) {
        n += info.globalTo;
        m += info.globalTo;
      }
      if (info.attackTo) {
        m += info.attackTo;
      }
    }
    if (method == "attack") {
      m = game.checkMod(from, to, m, "attackFrom", from);
      m = game.checkMod(from, to, m, "attackTo", to);
      return m;
    } else if (method == "unchecked") {
      return n;
    }
    return Math.max(1, n);
  }
  /**
   * @overload
   * @param { string | Symbol } item
   * @returns { Skill }
   */
  /**
   * @overload
   * @param { Card | VCard | CardBaseUIData } item
   * @param { Player | false } [player]
   * @returns { CardInfo | void }
   */
  info(item, player) {
    if (typeof item == "string" || typeof item == "symbol") {
      const info = Reflect.get(lib.skill, item);
      if (!info) {
        const str = typeof item == "string" ? item : `[${item.toString()}]`;
        console.warn(`孩子，你的技能${str}是不是忘写了什么？！`);
        return {};
      }
      return info;
    }
    if (typeof item == "object") {
      var name = item.name;
      if (player !== false) {
        name = get.name(item, player);
      }
      return lib.card[name];
    }
  }
  /**
   * @param { number | Select | (()=>Select) } [select]
   * @returns { Select }
   */
  select(select) {
    if (typeof select == "function") {
      let result = get.select(select());
      if (typeof result == "number") {
        return [result, result];
      }
      return result;
    } else if (typeof select == "number") {
      return [select, select];
    } else if (select && get.itemtype(select) == "select") {
      return select;
    }
    return [1, 1];
  }
  card(original) {
    if (_status.event.skill) {
      const info = get.info(_status.event.skill);
      let card2 = info.viewAs;
      if (typeof card2 == "function") {
        card2 = card2(ui.selected.cards, _status.event.player);
      }
      if (card2) {
        if (!ui.selected.cards.length) {
          return get.autoViewAs(card2, card2.cards);
        }
        return get.autoViewAs(card2, ui.selected.cards);
      }
    }
    if (_status.event._get_card) {
      return _status.event._get_card;
    }
    var card = ui.selected.cards[0];
    if (original) {
      return card;
    }
    if (card) {
      card = get.autoViewAs(card, ui.selected.cards);
    }
    return card;
  }
  /**
   * @returns {GameEvent}
   */
  event() {
    return _status.event;
  }
  player() {
    return _status.event.player;
  }
  /**
   * 返回玩家的数组
   * @param {*} [sort]
   * @param { boolean } [dead] 包含死人
   * @param { boolean } [out] 包含移除游戏的人
   * @returns { Player[] }
   */
  players(sort, dead, out) {
    var players = game.players.slice(0);
    if (sort != false) {
      if (typeof sort == "function") {
        players.sort(sort);
      } else {
        players.sortBySeat(get.itemtype(sort) == "player" ? sort : _status.event.player);
      }
    }
    if (dead) {
      players = players.concat(game.dead);
    }
    if (!out) {
      players = players.filter((current) => !current.isOut());
    }
    return players;
  }
  /**
   * 返回指定角色所有的id，用于统一双将和单将的检查
   *
   * @author tangXins
   * @param {Player} player
   * @returns {string[]}
   */
  nameList(player) {
    let type;
    if (typeof player == "undefined" || (type = typeof player, type != "object") || (type = get.itemtype(player), type != "player")) {
      throw new Error(`函数接受了一个不是Player的东西: ${type}: ${player}`);
    }
    return ["name", "name1", "name2"].filter((prop) => player[prop]).map((prop) => player[prop]).toUniqued();
  }
  position(card, ordering) {
    if (get.itemtype(card) == "player") {
      return parseInt(card.dataset.position);
    }
    if (!card) {
      return null;
    }
    if (get.itemtype(card) == "vcard") {
      if (card.cards) {
        return get.position(card.cards[0], ordering);
      }
      return null;
    }
    if (card.timeout && card.destiny && card.destiny.classList) {
      if (card.destiny.classList.contains("equips")) {
        return "e";
      }
      if (card.destiny.classList.contains("judges")) {
        return "j";
      }
      if (card.destiny.classList.contains("expansions")) {
        return "x";
      }
      if (card.destiny.classList.contains("handcards")) {
        return card.classList.contains("glows") ? "s" : "h";
      }
      if (card.destiny.id == "cardPile") {
        return "c";
      }
      if (card.destiny.id == "discardPile") {
        return "d";
      }
      if (card.destiny.id == "special") {
        return "s";
      }
      if (card.destiny.id == "ordering") {
        return ordering ? "o" : "d";
      }
      return null;
    }
    if (!card.parentNode || !card.parentNode.classList) {
      return;
    }
    if (card.parentNode.classList.contains("equips")) {
      return "e";
    }
    if (card.parentNode.classList.contains("judges")) {
      return "j";
    }
    if (card.parentNode.classList.contains("expansions")) {
      return "x";
    }
    if (card.parentNode.classList.contains("handcards")) {
      return card.classList.contains("glows") ? "s" : "h";
    }
    if (card.parentNode.id == "cardPile") {
      return "c";
    }
    if (card.parentNode.id == "discardPile") {
      return "d";
    }
    if (card.parentNode.id == "special") {
      return "s";
    }
    if (card.parentNode.id == "ordering") {
      return ordering ? "o" : "d";
    }
    return null;
  }
  /**
   *
   * @param { string } str
   * @param { Player } [player]
   * @param { boolean } prefix 是否考虑重复技能前缀，默认为false
   * @returns { string }
   */
  skillTranslation(str, player, prefix = false) {
    let str2;
    if (get.itemtype(player) !== "player" || prefix === false) {
      return get.translation(str);
    }
    const name = lib.translate[str];
    if (!player?.getSkills("invisible", null, false).some((skill) => {
      if (!get.skillInfoTranslation(skill, player).length || lib.translate[skill] !== name) {
        return false;
      }
      return skill != str && get.sourceSkillFor(skill) != get.sourceSkillFor(str);
    })) {
      return get.translation(str);
    }
    const info = get.info(str);
    if (info?.duplicatePrefix !== void 0) {
      const prefix2 = info.duplicatePrefix;
      if (typeof prefix2 == "function") {
        return `${prefix2(player, str)}${name}`;
      }
      return `${prefix2}${name}`;
    }
    const map = lib.duplicatePrefix;
    for (let key in map) {
      if (str.startsWith(key) && lib.skill[str.slice(key.length)]) {
        return `${map[key]}${name}`;
      }
      let key2 = `${key}_`;
      if (str.startsWith(key2)) {
        return `${map[key]}${name}`;
      }
    }
    if (_status.skillOwner?.[str] !== void 0) {
      return `${get.translation(str)}（${get.translation(_status.skillOwner[str])}）`;
    }
    return get.translation(str);
  }
  skillInfoTranslation(name, player, noHTML = true) {
    let str = (() => {
      if (player && lib.dynamicTranslate[name]) {
        return lib.dynamicTranslate[name](player, name);
      }
      const str2 = lib.translate[name + "_info"];
      if (!str2) {
        return "";
      }
      return str2;
    })();
    if (typeof str === "string") {
      if (noHTML === true) {
        str = get.plainText(str);
      }
      return str;
    } else {
      console.warn(`孩子，你${name}的翻译传的是什么？！`);
      return "";
    }
  }
  /**
   * @returns {string}
   */
  translation(str, arg) {
    if (str && typeof str == "object" && (str.name || str._tempTranslate)) {
      if (str._tempTranslate) {
        return str._tempTranslate;
      }
      var str2;
      if (arg == "viewAs" && str.viewAs) {
        str2 = get.translation(str.viewAs);
      } else {
        str2 = get.translation(str.name);
      }
      if (str2 == "杀") {
        str2 = "";
        if (typeof str.nature == "string") {
          let natures = str.nature.split(lib.natureSeparator).sort(lib.sort.nature);
          for (let nature2 of natures) {
            str2 += lib.translate["nature_" + nature2] || lib.translate[nature2] || "";
          }
        }
        str2 += "杀";
      }
      if (get.itemtype(str) == "card" || str.isCard) {
        if (_status.cardtag && str.cardid) {
          var tagstr = "";
          for (var i in _status.cardtag) {
            if (_status.cardtag[i].includes(str.cardid)) {
              tagstr += lib.translate[i + "_tag"];
            }
          }
          if (tagstr) {
            str2 += "·" + tagstr;
          }
        }
        if (str.suit && str.number || str.isCard) {
          var cardnum = get.strNumber(get.number(str, false), true) || "";
          if (arg == "viewAs" && str.viewAs != str.name && str.viewAs) {
            str2 += "（" + get.translation(str) + "）";
          } else {
            str2 += "【" + get.translation(get.suit(str, false)) + cardnum + "】";
          }
        }
      }
      return str2;
    }
    if (Array.isArray(str)) {
      var str2 = get.translation(str[0], arg);
      for (var i = 1; i < str.length; i++) {
        str2 += "、" + get.translation(str[i], arg);
      }
      return str2;
    }
    if (get.itemtype(str) == "natures") {
      let natures = str.split(lib.natureSeparator).sort(lib.sort.nature);
      var str2 = "";
      for (var nature of natures) {
        str2 += lib.translate["nature_" + nature] || lib.translate[nature] || "";
      }
      return str2;
    }
    if (arg == "skill") {
      if (lib.translate[str + "_ab"]) {
        return lib.translate[str + "_ab"];
      }
      if (lib.translate[str]) {
        return lib.translate[str].slice(0, 2);
      }
      return str;
    } else if (arg == "info") {
      if (lib.translate[str + "_info"]) {
        return lib.translate[str + "_info"];
      }
      var str2 = str.slice(0, str.length - 1);
      if (lib.translate[str2 + "_info"]) {
        return lib.translate[str2 + "_info"];
      }
      if (str.lastIndexOf("_") > 0) {
        str2 = str.slice(0, str.lastIndexOf("_"));
        if (lib.translate[str2 + "_info"]) {
          return lib.translate[str2 + "_info"];
        }
      }
      str2 = str.slice(0, str.length - 2);
      if (lib.translate[str2 + "_info"]) {
        return lib.translate[str2 + "_info"];
      }
      if (lib.skill[str] && lib.skill[str].prompt) {
        return lib.skill[str].prompt;
      }
    }
    if (lib.translate[str]) {
      return lib.translate[str];
    }
    if (typeof str == "string") {
      if (lib.translate["nature_" + str]) {
        return lib.translate["nature_" + str];
      }
      return str;
    }
    if (typeof str == "number" || typeof str == "boolean") {
      return str.toString();
    }
    if (str && str.toString) {
      return str.toString();
    }
    return "";
  }
  menuZoom() {
    if (game.menuZoom === void 0 || game.menuZoom === null) {
      return game.documentZoom;
    }
    return game.menuZoom;
  }
  /**
   * 返回数字在扑克牌中的表示形式
   * @param { number } num
   * @param { boolean } [forced] 未获取点数字母对应元素时，若此参数不为false，则返回字符串格式
   * @returns { string }
   */
  strNumber(num, forced) {
    if (typeof num !== "number") {
      return;
    }
    let result = lib.numstrList.get(num);
    if (result === void 0 && forced !== false) {
      result = num.toString();
    }
    return result;
  }
  /**
   * 返回扑克牌中的表示形式对应的数字
   * @param { string } str
   * @param { boolean } [forced] 未获取字母点数对应元素时，若此参数不为false，则返回数字格式
   * @returns { number }
   */
  numString(str, forced) {
    if (typeof str !== "string") {
      return;
    }
    let result = lib.numstrList.entries().reduce((map, list) => {
      map[list[1]] = list[0];
      return map;
    }, {})[str];
    if (result === void 0 && forced !== false) {
      result = parseInt(str);
    }
    return result;
  }
  /**
   * 将阿拉伯数字转换为中文的表达形式
   * @param { number } num
   * @param { boolean } [ordinal]
   * @returns { string }
   */
  cnNumber(num, ordinal) {
    if (isNaN(num)) {
      return "";
    }
    let numStr = "" + num;
    if (numStr === "Infinity") {
      return "∞";
    }
    if (numStr === "-Infinity") {
      return "-∞";
    }
    if (!/^\d+$/.test(numStr)) {
      return num;
    }
    const chars = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九"];
    const units = ["", "十", "百", "千"];
    if (numStr.length <= 2) {
      if (numStr.length === 1) {
        return !ordinal && num === 2 ? "两" : chars[num];
      }
      return `${numStr[0] === "1" ? "" : chars[numStr[0]]}十${numStr[1] === "0" ? "" : chars[numStr[1]]}`;
    }
    numStr = numStr.replace(/(?=(\d{4})+$)/g, ",").split(",").filter(Boolean);
    const handleZero = (str) => {
      let result2 = str.replace(/零{2,}/g, "零");
      if (result2.length > 1) {
        result2 = result2.replace(/零+$/g, "");
      }
      return result2;
    };
    const _transform = (str) => {
      if (str === "2" && !ordinal) {
        return "两";
      }
      let result2 = "";
      for (let i = 0; i < str.length; i++) {
        const part = str[str.length - 1 - i];
        let char = chars[+part];
        let unit = units[i];
        if (char === "零") {
          unit = "";
        } else if (char === "一" && i === 1 && str.length === 2) {
          char = "";
        } else if (char === "二" && i > 1 && !ordinal) {
          char = "两";
        }
        result2 = char + unit + result2;
      }
      result2 = handleZero(result2);
      return result2;
    };
    let result = "";
    let tempYi = "";
    for (let i = 0; i < numStr.length; i++) {
      const part = numStr[numStr.length - 1 - i];
      let char = _transform(part);
      let unit = "";
      if (i % 2) {
        [unit, tempYi] = ["万" + tempYi, ""];
        if (char === "零") {
          unit = "";
        }
      } else {
        unit = "亿".repeat(i / 2);
        if (char === "零") {
          [unit, tempYi] = ["", unit];
        }
      }
      result = char + unit + result;
    }
    result = handleZero(result);
    return result;
  }
  /**
   * 遍历子元素
   * @param {...HTMLElement} elements
   * @returns {Iterable<HTMLElement>} 迭代器
   */
  *iterableChildNodes(...elements) {
    for (const element of elements) {
      for (const child of element.children) {
        yield child;
      }
    }
  }
  /**
   * 返回可以选择的按钮
   * @param {((a: Button, b: Button) => number)} [sort] 排序函数
   * @returns { Button[] }
   */
  selectableButtons(sort) {
    if (!_status.event.player) {
      return [];
    }
    var buttons = _status.event.dialog.buttons;
    var selectable = [];
    for (var i = 0; i < buttons.length; i++) {
      if (buttons[i].classList.contains("selectable") && buttons[i].classList.contains("selected") == false) {
        selectable.push(buttons[i]);
      }
    }
    if (sort) {
      selectable.sort(sort);
    }
    return selectable;
  }
  /**
   * 返回可以选择的牌
   * @param {((a: Card, b: Card) => number)} [sort] 排序函数
   * @returns { Card[] }
   */
  selectableCards(sort) {
    if (!_status.event.player) {
      return [];
    }
    var cards = _status.event.player.getCards("hes");
    var selectable = [];
    for (var i = 0; i < cards.length; i++) {
      if (cards[i].classList.contains("selectable") && cards[i].classList.contains("selected") == false) {
        selectable.push(cards[i]);
      }
    }
    if (sort) {
      selectable.sort(sort);
    }
    return selectable;
  }
  /**
   * @returns { string[] } 技能名数组
   */
  skills() {
    var skills = [];
    if (ui.skills) {
      skills = skills.concat(ui.skills.skills);
    }
    if (ui.skills2) {
      skills = skills.concat(ui.skills2.skills);
    }
    if (ui.skills3) {
      skills = skills.concat(ui.skills3.skills);
    }
    return skills;
  }
  /**
   * 返回所有可获得的技能列表（遍历所有武将并排除禁将、Boss、隐藏等特殊武将，同时支持自定义筛选和combo技能前置校验）
   *
   * @param { ((info: object, skill: string, character: string) => boolean) } [func] - 自定义筛选函数，返回falsy则排除该技能
   * @param { Player } [player] - 当前玩家，用于校验combo技能的前置条件
   * @returns { string[] } 可获得的技能名数组
   */
  gainableSkills(func, player) {
    const list = [];
    for (const i in lib.character) {
      if (lib.filter.characterDisabled(i)) {
        continue;
      }
      if (lib.filter.characterDisabled2(i)) {
        continue;
      }
      const character = lib.character[i];
      if (character.isBoss) {
        continue;
      }
      if (character.isHiddenBoss) {
        continue;
      }
      if (character.isMinskin) {
        continue;
      }
      if (character.isUnseen) {
        continue;
      }
      for (const skill of character.skills) {
        const info = lib.skill[skill];
        if (lib.filter.skillDisabled(skill)) {
          continue;
        }
        if (func && !func(info, skill, i)) {
          continue;
        }
        if (player?.hasSkill && info?.ai?.combo) {
          let skills = info.ai.combo;
          if (!Array.isArray(skills)) {
            skills = [skills];
          }
          if (!skills.every((comboSkill) => player.hasSkill(comboSkill, null, null, false))) {
            continue;
          }
        }
        list.add(skill);
      }
    }
    return list;
  }
  /**
   * 返回指定武将的所有可获得技能（排除Boss、隐藏等特殊判定，同时支持自定义筛选）
   *
   * @param { string } name - 武将名
   * @param { ((info: object, skill: string, character: string) => boolean) } [func] - 自定义筛选函数，返回falsy则排除该技能
   * @returns { string[] } 该武将可获得的技能名数组；武将不存在时返回空数组
   */
  gainableSkillsName(name, func) {
    const list = [];
    if (!name || !lib.character[name]) {
      return list;
    }
    const character = lib.character[name];
    if (character.isBoss) {
      return list;
    }
    if (character.isHiddenBoss) {
      return list;
    }
    if (character.isMinskin) {
      return list;
    }
    if (character.isUnseen) {
      return list;
    }
    for (const skill of character.skills) {
      const info = lib.skill[skill];
      if (lib.filter.skillDisabled(skill)) {
        continue;
      }
      if (func && !func(info, skill, name)) {
        continue;
      }
      list.add(skill);
    }
    return list;
  }
  /**
   * 返回所有可获得技能的武将列表（排除禁将等不可选武将，同时支持自定义筛选和排除场上已有武将）
   *
   * @param { ((info: object, name: string) => boolean) | true } [func] - 自定义筛选函数（返回falsy则排除该武将），或传入`true`以额外排除场上（含已死亡）玩家的武将
   * @returns { string[] } 可获得的武将名数组
   */
  gainableCharacters(func) {
    const list = [];
    for (const i in lib.character) {
      const info = lib.character[i];
      if (!info) {
        continue;
      }
      if (typeof func === "function" && !func(info, i)) {
        continue;
      }
      if (lib.filter.characterDisabled(i)) {
        continue;
      }
      if (lib.filter.characterDisabled2(i)) {
        continue;
      }
      list.push(i);
    }
    if (func === true) {
      const players = game.players.concat(game.dead);
      for (const player of players) {
        list.remove(player.name);
        list.remove(player.name1);
        list.remove(player.name2);
      }
    }
    return list;
  }
  /**
   * 返回可以选择的目标
   * @param {((a: Player, b: Player) => number)} [sort] 排序函数
   * @returns { Player[] }
   */
  selectableTargets(sort) {
    var selectable = [];
    var players = game.players.slice(0);
    if (_status.event.deadTarget || _status.event.skill && get.info(_status.event.skill)?.deadTarget || get.card() && get.info(get.card())?.deadTarget) {
      players.addArray(game.dead);
    }
    for (var i = 0; i < players.length; i++) {
      if (players[i].classList.contains("selectable") && players[i].classList.contains("selected") == false) {
        selectable.push(players[i]);
      }
    }
    selectable.randomSort();
    if (sort) {
      selectable.sort(sort);
    }
    return selectable;
  }
  static #cardProperFunctions = /* @__PURE__ */ new Set(["name", "type", "subtype", "color", "suit", "number"]);
  /**
   * 将过滤函数或对象条件标准化为过滤函数。
   *
   * 传入对象条件时，会检查返回函数调用参数中第 `index` 个对象是否匹配该条件。
   * 若被检查对象是牌，`name`、`type`、`subtype`、`color`、`suit`、`number` 会通过对应的 get 方法取值。
   *
   * @param { ((...args: any[]) => boolean) | Record<string, any> } [filter] 过滤函数或对象条件
   * @param { number } [index=0] 要检查的参数下标
   * @returns { (...args: any[]) => boolean } 标准化后的过滤函数
   */
  filter(filter, index) {
    if (typeof filter === "function") {
      return filter;
    }
    if (index == null) {
      index = 0;
    }
    const result = (...args) => {
      const item = args[index];
      if (filter == null) {
        return true;
      }
      if (filter == item) {
        return true;
      }
      const isCard = get.itemtype(item) === "card";
      for (const key in filter) {
        if (!Object.prototype.hasOwnProperty.call(filter, key)) {
          continue;
        }
        const value = filter[key];
        if (isCard) {
          const proper = Get.#cardProperFunctions.has(key);
          const target = proper ? get[key](item) : item[key];
          if (!matches(value, target)) {
            return false;
          }
        } else if (item[key] != value) {
          return false;
        }
      }
      return true;
    };
    result._filter_args = [filter, index];
    return result;
    function matches(value, target) {
      if (Array.isArray(value)) {
        return value.includes(target);
      }
      return target == value;
    }
  }
  /**
   * 返回玩家本回合牌的使用次数
   * @overload
   * @param { true } card
   * @param { Player } [player = _status.event.player]
   * @returns { number }
   *
   * @overload
   * @param { Card } card
   * @param { Player } [player = _status.event.player]
   * @returns { number }
   *
   * @overload
   * @param { string } card 牌名
   * @param { Player } [player = _status.event.player]
   * @returns { number }
   */
  cardCount(card, player) {
    var num;
    if (player == void 0) {
      player = _status.event.player;
    }
    if (card == true) {
      num = 0;
      var stat = player.getStat("card");
      for (var i in stat) {
        if (typeof stat[i] == "number") {
          num += stat[i];
        }
      }
      return num;
    }
    if (typeof card == "object") {
      card = card.name;
    }
    num = player.getStat("card")[card];
    if (num == void 0) {
      return 0;
    }
    return num;
  }
  /**
   * 返回玩家本回合某个主动技的使用次数
   * @param { string } skill 技能ID
   * @param { Player } [player = _status.event.player]
   * @returns { number }
   */
  skillCount(skill, player) {
    if (player == void 0) {
      player = _status.event.player;
    }
    var num = player.getStat("skill")[skill];
    if (num == void 0) {
      return 0;
    }
    return num;
  }
  /**
   * 返回牌的所有者
   * @param { Card } card
   * @param { 'judge' } [method]
   * @returns { Player | undefined }
   */
  owner(card, method) {
    return game.players.concat(game.dead).find((current) => {
      if (current.judging[0] == card && method != "judge") {
        return true;
      }
      if (card.timeout && card.destiny) {
        const destiny = card.destiny;
        if (destiny == current.node.handcards1 || destiny == current.node.handcards2) {
          return !card.classList.contains("removing");
        } else if (destiny == current.node.equips) {
          return !card.classListContains("removing", "feichu", "emptyequip");
        } else if (destiny == current.node.judges) {
          return !card.classListContains("removing", "feichu");
        } else if (destiny == current.node.expansions) {
          return !card.classListContains("removing");
        }
      }
      let parent = card.parentNode;
      if (parent == current.node.handcards1 || parent == current.node.handcards2) {
        return !card.classList.contains("removing");
      } else if (parent == current.node.equips) {
        return !card.classListContains("removing", "feichu", "emptyequip");
      } else if (parent == current.node.judges) {
        return !card.classListContains("removing", "feichu");
      } else if (parent == current.node.expansions) {
        return !card.classListContains("removing");
      }
      return false;
    });
  }
  noSelected() {
    return ui.selected.buttons.length + ui.selected.cards.length + ui.selected.targets.length == 0;
  }
  population(identity) {
    return identity == void 0 ? game.players.length + game.dead.length : game.players.filter((current) => current.identity == identity).length;
  }
  totalPopulation(identity) {
    return identity == void 0 ? game.players.length + game.dead.length : game.players.concat(game.dead).filter((current) => current.identity == identity).length;
  }
  /**
   * @param { Card | VCard } item
   * @param { string } tag
   */
  cardtag(item, tag) {
    return item.cardid && (get.itemtype(item) == "card" || !item.cards || !item.cards.length || item.name == item.cards[0].name) && _status.cardtag && _status.cardtag[tag] && _status.cardtag[tag].includes(item.cardid) || item.cardtags && item.cardtags.includes(tag);
  }
  tag(item, tag, item2, bool) {
    var result;
    if (get.info(item, bool) && get.info(item, bool).ai && get.info(item, bool).ai.tag) {
      result = get.info(item, bool).ai.tag[tag];
    }
    if (typeof result == "function") {
      return result(item, item2);
    }
    return result;
  }
  sortCard(sort) {
    var func;
    if (sort == "type_sort") {
      func = function(card) {
        var type = get.type(card, null, false);
        var subtype = get.subtype(card, false);
        if (lib.cardType[subtype]) {
          return lib.cardType[subtype];
        }
        if (lib.cardType[type]) {
          return lib.cardType[type];
        }
        switch (type) {
          case "basic":
            return 2;
          case "chess":
            return 1.5;
          case "trick":
            return -1;
          case "delay":
            return -2;
          case "equip":
            return -3;
          default:
            return -4;
        }
      };
    } else if (sort == "suit_sort") {
      func = function(card) {
        if (get.suit(card) == "heart") {
          return 2;
        }
        if (get.suit(card) == "diamond") {
          return 1;
        }
        if (get.suit(card) == "spade") {
          return -1;
        }
        if (get.suit(card) == "club") {
          return -2;
        }
      };
    } else if (sort == "number_sort") {
      func = function(card) {
        return get.number(card) - 7 + 0.5;
      };
    }
    return func;
  }
  difficulty() {
    switch (get.config("difficulty")) {
      case "easy":
        return 1;
      case "normal":
        return 2;
      case "hard":
        return 3;
      default:
        return 1;
    }
  }
  /**
   * 从指定区域获得一张牌
   *
   * @param { string | true | Record<string, any> | ((card: Card) => boolean) } pattern - 筛选条件，可以是牌名、属性对象或过滤函数；若为`true`，则表示任意一张牌
   * @param { boolean | "cardPile" | "discardPile" | "field" } [position] - 筛选区域，默认牌堆+弃牌堆：
   *
   * - cardPile: 仅牌堆
   * - discardPile: 仅弃牌堆
   * - field: 牌堆+弃牌堆+场上
   *
   * > 若为true且name为`string | VCard`类型，则在筛选区域内没有找到卡牌时创建一张`name`条件的牌
   *
   * @param { "top" | "bottom" | "random" } [start] - 遍历方式。默认top
   *
   * - top: 从牌堆/弃牌堆顶自顶向下遍历
   * - bottom: 从牌堆/弃牌堆底自底向上遍历
   * - random: 随机位置遍历
   *
   * @returns { Card | null }
   */
  cardPile(pattern, position, start = "top") {
    let filter;
    let create = false;
    let filtering = true;
    if (pattern === true) {
      filtering = false;
    } else if (typeof pattern === "function") {
      filter = pattern;
    } else if (pattern) {
      if (typeof pattern === "string") {
        filter = (card) => card.name === pattern;
      } else {
        const entries = [];
        for (const key in pattern) {
          const filterVal = pattern[key];
          entries.push({
            key,
            filterVal,
            isArray: Array.isArray(filterVal)
          });
        }
        filter = (card) => {
          for (const { key, filterVal, isArray } of entries) {
            const value = card[key];
            if (!value) {
              continue;
            }
            if (!isArray && value !== filterVal || isArray && !filterVal.includes(value)) {
              return false;
            }
          }
          return true;
        };
      }
      if (position === true) {
        create = true;
      }
    } else {
      console.error("调用get.cardPile()时未传入符合条件的参数name！");
      return null;
    }
    const matches = (card) => !filtering || filter(card);
    const findInPile = (pile, reverse = false) => {
      const nodes = pile.childNodes;
      const length = nodes.length;
      if (!length) {
        return null;
      }
      if (reverse) {
        let index2 = length;
        while (index2--) {
          const card = nodes[index2];
          if (matches(card)) {
            return card;
          }
        }
        return null;
      }
      let index = start === "random" ? get.rand(0, length - 1) : 0;
      let count = 0;
      while (count < length) {
        const card = nodes[index];
        if (matches(card)) {
          return card;
        }
        count++;
        index++;
        if (index === length) {
          index = 0;
        }
      }
      return null;
    };
    if (start === "bottom") {
      if (position !== "cardPile") {
        const card = findInPile(ui.discardPile, true);
        if (card) {
          return card;
        }
      }
      if (position !== "discardPile") {
        const card = findInPile(ui.cardPile, true);
        if (card) {
          return card;
        }
      }
      if (position === "field") {
        for (const current of game.filterPlayer().reverse()) {
          for (const card of reversedFieldCards(current)) {
            if (matches(card)) {
              return card;
            }
          }
        }
      }
      if (create) {
        return game.createCard(pattern);
      }
      return null;
    }
    if (position !== "discardPile") {
      const card = findInPile(ui.cardPile);
      if (card) {
        return card;
      }
    }
    if (position !== "cardPile") {
      const card = findInPile(ui.discardPile);
      if (card) {
        return card;
      }
    }
    if (position === "field") {
      for (const current of game.filterPlayer()) {
        for (const card of current.iterableGetCards("ej")) {
          if (matches(card)) {
            return card;
          }
        }
      }
    }
    if (create) {
      return game.createCard(pattern);
    }
    return null;
    function* reversedFieldCards(player) {
      const judges = player.node.judges.childNodes;
      let index = judges.length;
      while (index--) {
        const card = judges[index];
        if (card.classList.contains("removing") || card.classList.contains("feichu")) {
          continue;
        }
        yield card;
      }
      const equips = player.node.equips.childNodes;
      index = equips.length;
      while (index--) {
        const card = equips[index];
        if (card.classList.contains("removing") || card.classList.contains("feichu") || card.classList.contains("emptyequip")) {
          continue;
        }
        yield card;
      }
    }
  }
  /**
   * 从牌堆获得一张牌
   *
   * @param { string | true | Record<string, any> | ((card: Card) => boolean) } pattern - 筛选条件，可以是牌名、属性对象或过滤函数；若为`true`，则表示任意一张牌
   * @param { "top" | "bottom" | "random" } [start] - 遍历方式。默认top
   *
   * - top: 从牌堆/弃牌堆顶自顶向下遍历
   * - bottom: 从牌堆/弃牌堆底自底向上遍历
   * - random: 随机位置遍历
   *
   * @returns { Card | null }
   */
  cardPile2(pattern, start) {
    return get.cardPile(pattern, "cardPile", start || "top");
  }
  /**
   * 从弃牌堆获得一张牌
   *
   * @param { string | true | Record<string, any> | ((card: Card) => boolean) } pattern - 筛选条件，可以是牌名、属性对象或过滤函数；若为`true`，则表示任意一张牌
   * @param { "top" | "bottom" | "random" } [start] - 遍历方式。默认top
   *
   * - top: 从牌堆/弃牌堆顶自顶向下遍历
   * - bottom: 从牌堆/弃牌堆底自底向上遍历
   * - random: 随机位置遍历
   *
   * @returns { Card | null }
   */
  discardPile(pattern, start) {
    return get.cardPile(pattern, "discardPile", start || "top");
  }
  aiStrategy() {
    switch (get.config("ai_strategy")) {
      case "ai_strategy_1":
        return 1;
      case "ai_strategy_2":
        return 2;
      case "ai_strategy_3":
        return 3;
      case "ai_strategy_4":
        return 4;
      case "ai_strategy_5":
        return 5;
      case "ai_strategy_6":
        return 6;
      default:
        return 1;
    }
  }
  skillintro(name, learn, learn2) {
    var str = "";
    var skills = get.character(name, 3);
    var opacity;
    for (var i = 0; i < skills.length; i++) {
      if (lib.translate[skills[i]] && lib.translate[skills[i] + "_info"] && lib.skill[skills[i]]) {
        if (learn && lib.skill[skills[i]].unique && (learn2 || !lib.skill[skills[i]].gainable)) {
          opacity = "opacity:0.5";
        } else {
          opacity = "";
        }
        var skilltrans = get.translation(skills[i]).slice(0, 2);
        str += '<div class="skill" style="' + opacity + '">【' + skilltrans + '】</div><div style="' + opacity + '">' + get.skillInfoTranslation(skills[i], null, false) + '</div><div style="display:block;height:10px"></div>';
      }
    }
    return str;
  }
  intro(name) {
    var info = lib.character[name];
    var str = "性别：" + get.translation(info[0]) + "<br/>";
    str += "势力：" + get.translation(info[1]) + "<br/>";
    str += "体力：" + get.translation(info[2]) + "<br/>";
    str += "技能：";
    if (info[3].length) {
      str += get.translation(info[3][0]);
      for (var i = 1; i < info[3].length; i++) {
        str += "、" + get.translation(info[3][i]);
      }
    }
    return str;
  }
  storageintro(type, content, player, dialog, skill) {
    switch (type) {
      case "mark": {
        if (content > 0) {
          return "共有" + content + "个标记";
        }
        return false;
      }
      case "turn": {
        if (content > 0) {
          return "剩余" + content + "个回合";
        }
        return false;
      }
      case "time": {
        if (content > 0) {
          return "剩余" + content + "次";
        }
        return false;
      }
      case "limited": {
        if (content) {
          return "已发动";
        }
        return "未发动";
      }
      case "qidingSkill": {
        if (content) {
          return "此事已成";
        }
        return "契约未定";
      }
      case "info": {
        return lib.translate[skill + "_info"];
      }
      case "cardCount": {
        if (Array.isArray(content)) {
          return "共有" + get.cnNumber(content.length) + "张牌";
        }
        return false;
      }
      case "expansion": {
        content = player.getCards("x", function(card) {
          return card.hasGaintag(skill);
        });
        if (dialog && content.length) {
          dialog.addAuto(content);
        } else {
          return "没有卡牌";
        }
        return false;
      }
      case "card":
      case "cards": {
        if (get.itemtype(content) == "card") {
          content = [content];
        }
        if (dialog && get.itemtype(content) == "cards") {
          dialog.addAuto(content);
        } else {
          if (content && content.length) {
            return get.translation(content);
          }
        }
        if (Array.isArray(content) && !content.length) {
          return "没有卡牌";
        }
        return false;
      }
      case "player":
      case "players": {
        if (get.itemtype(content) == "player") {
          content = [content];
        }
        if (dialog && get.itemtype(content) == "players") {
          dialog.addAuto(content);
          return false;
        } else {
          if (content && content.length) {
            return get.translation(content);
          }
          return false;
        }
      }
      case "character":
      case "characters": {
        if (typeof content == "string") {
          content = [content];
        }
        if (dialog && Array.isArray(content)) {
          dialog.addAuto([content, "character"]);
          return false;
        } else {
          if (content && content.length) {
            return get.translation(content);
          }
          return false;
        }
      }
      default: {
        if (typeof type == "string") {
          type = type.replace(/#/g, content);
          type = type.replace(/&/g, get.cnNumber(content));
          type = type.replace(/\$/g, get.translation(content));
          return type;
        } else if (typeof type == "function") {
          return type(content, player, skill);
        }
        return false;
      }
    }
  }
  nodeintro(node, simple, evt, uiintro) {
    uiintro ??= ui.create.dialog("hidden", "notouchscroll");
    uiintro.setAttribute("id", "nodeintro");
    if (node.classList.contains("player") && !node.name) {
      return uiintro;
    }
    var i, translation, intro, str;
    if (node._nointro) {
      return;
    }
    let created = false;
    const createButtons = function(nameskin, avatarSetter) {
      const srcBase = get.skinPath(nameskin);
      if (!srcBase) {
        return;
      }
      game.getFileList(
        srcBase,
        (folders, files) => {
          if (!files.length) {
            return;
          }
          if (!created) {
            created = true;
            uiintro.add('<div class="text center">更改皮肤</div>');
          }
          const avatars = ui.create.div(".buttons.smallzoom.scrollbuttons");
          lib.setMousewheel(avatars);
          uiintro.add(avatars);
          const originButton = ui.create.div(".button.character.pointerdiv", avatars, function() {
            delete lib.config.skin[nameskin];
            if (lib.characterSubstitute[nameskin]) {
              for (const list2 of lib.characterSubstitute[nameskin]) delete lib.config.skin[list2[0]];
            }
            avatarSetter("origin");
            game.saveConfig("skin", lib.config.skin);
          });
          originButton.setBackground(nameskin, "character", "noskin");
          const originSkin = ui.create.caption(`<div class="text" data-nature=shenmm style="font-size: 12px">经典形象</div>`, originButton);
          originSkin.style.left = "1px";
          originSkin.style.bottom = "-1px";
          files.forEach((file) => {
            const src = `${srcBase}${file}`, skinname = file;
            const button = ui.create.div(".button.character.pointerdiv", avatars, function() {
              lib.config.skin[nameskin] = [skinname, src];
              if (lib.characterSubstitute[nameskin]) {
                for (const list2 of lib.characterSubstitute[nameskin]) {
                  const sub = list2[0], [fold, prefix] = skinname.split(".");
                  lib.config.skin[sub] = [skinname, `${srcBase}${fold}/${sub}.${prefix}`];
                }
              }
              avatarSetter(src);
              game.saveConfig("skin", lib.config.skin);
            });
            button.setBackgroundImage(src);
            const skinCaption = ui.create.caption(`<div class="text" data-nature=shenmm style="font-size: 12px">${get.translation(skinname.slice(0, -4))}</div>`, button);
            skinCaption.style.left = "1px";
            skinCaption.style.bottom = "-1px";
          });
        },
        () => {
        }
      );
    };
    if (typeof node._customintro == "function") {
      if (node._customintro(uiintro, evt) === false) {
        return;
      }
      if (evt) {
        lib.placePoppedDialog(uiintro, evt);
      }
    } else if (Array.isArray(node._customintro)) {
      var caption = node._customintro[0];
      var content = node._customintro[1];
      if (typeof caption == "function") {
        caption = caption(node);
      }
      if (typeof content == "function") {
        content = content(node);
      }
      uiintro.add(caption);
      uiintro.add('<div class="text center" style="padding-bottom:5px">' + content + "</div>");
    } else if (node.classList.contains("player") || node.linkplayer) {
      if (node.linkplayer) {
        node = node.link;
      }
      let capt = get.translation(node.name);
      const characterInfo = get.character(node.name), sex = node.sex || characterInfo[0];
      if (sex && sex != "unknown" && lib.config.show_sex) {
        capt += `&nbsp;&nbsp;${sex == "none" ? "无" : get.translation(sex)}`;
      }
      const group = node.group;
      if (group && group != "unknown" && lib.config.show_group) {
        capt += `&nbsp;&nbsp;${get.translation(group)}`;
      }
      uiintro.add(capt);
      if (lib.characterTitle[node.name]) {
        uiintro.addText(get.colorspan(lib.characterTitle[node.name]));
      }
      if (lib.characterAppend[node.name]) {
        uiintro.addText(get.colorspan(lib.characterAppend[node.name]));
      }
      if (lib.config.show_sortPack) {
        for (let packname in lib.characterPack) {
          if (node.name in lib.characterPack[packname]) {
            let pack = lib.translate[packname + "_character_config"], sort;
            if (lib.characterSort[packname]) {
              let sorted = lib.characterSort[packname];
              for (let sortname in sorted) {
                if (sorted[sortname].includes(node.name)) {
                  sort = `<span style = "font-size:small">${lib.translate[sortname]}</span>`;
                  break;
                }
              }
            }
            const sortPack = document.createElement("div");
            sortPack.innerHTML = `${pack}${sort ? `<br>[${sort}]` : ""}`;
            sortPack.appendChild(document.createElement("hr"));
            sortPack.insertBefore(document.createElement("hr"), sortPack.firstChild);
            uiintro.add(sortPack);
            break;
          }
        }
      }
      if (get.characterInitFilter(node.name)) {
        const initFilters = get.characterInitFilter(node.name).filter((tag) => {
          if (!lib.characterInitFilter[node.name]) {
            return true;
          }
          return lib.characterInitFilter[node.name](tag) !== false;
        });
        if (initFilters.length) {
          const str2 = initFilters.reduce((strx, stry) => strx + lib.InitFilter[stry] + "<br>", "").slice(0, -4);
          uiintro.addText(str2);
        }
      }
      var skills = node.getSkills(null, false, false).slice(0);
      var skills2 = game.filterSkills(skills, node);
      if (node == game.me && node.hiddenSkills.length) {
        skills.addArray(node.hiddenSkills);
      }
      for (var i in node.disabledSkills) {
        if (node.disabledSkills[i].length == 1 && node.disabledSkills[i][0] == i + "_awake" && !node.hiddenSkills.includes(i)) {
          skills.add(i);
        }
      }
      for (i = 0; i < skills.length; i++) {
        if (lib.skill[skills[i]] && (lib.skill[skills[i]].nopop || lib.skill[skills[i]].equipSkill)) {
          continue;
        }
        if (lib.translate[skills[i] + "_info"]) {
          if (lib.translate[skills[i] + "_ab"]) {
            translation = lib.translate[skills[i] + "_ab"];
          } else {
            translation = get.translation(skills[i]);
            if (!lib.skill[skills[i]].nobracket) {
              translation = `【${translation.slice(0, 2)}】`;
            }
          }
          if (node.forbiddenSkills[skills[i]]) {
            var forbidstr = '<div style="opacity:0.5"><div class="skill">' + translation + "</div><div>";
            if (node.forbiddenSkills[skills[i]].length) {
              forbidstr += "（与" + get.translation(node.forbiddenSkills[skills[i]]) + "冲突）<br>";
            } else {
              forbidstr += "（双将禁用）<br>";
            }
            forbidstr += get.skillInfoTranslation(skills[i], node, false) + "</div></div>";
            uiintro.add(forbidstr);
          } else if (!skills2.includes(skills[i])) {
            if (lib.skill[skills[i]].preHidden && get.mode() == "guozhan") {
              uiintro.add('<div><div class="skill" style="opacity:0.5">' + translation + '</div><div><span style="opacity:0.5">' + get.skillInfoTranslation(skills[i], node, false) + '</span><br><div class="underlinenode on gray" style="position:relative;padding-left:0;padding-top:7px">预亮技能</div></div></div>');
              var underlinenode = uiintro.content.lastChild.querySelector(".underlinenode");
              if (_status.prehidden_skills.includes(skills[i])) {
                underlinenode.classList.remove("on");
              }
              underlinenode.link = skills[i];
              underlinenode.listen(ui.click.hiddenskill);
            } else {
              uiintro.add('<div style="opacity:0.5"><div class="skill">' + translation + "</div><div>" + get.skillInfoTranslation(skills[i], node, false) + "</div></div>");
            }
          } else if (lib.skill[skills[i]].temp || !node.skills.includes(skills[i]) || lib.skill[skills[i]].thundertext) {
            if (lib.skill[skills[i]].frequent || lib.skill[skills[i]].subfrequent) {
              uiintro.add('<div><div class="skill thundertext thunderauto">' + translation + '</div><div class="thundertext thunderauto">' + get.skillInfoTranslation(skills[i], node, false) + '<br><div class="underlinenode on gray" style="position:relative;padding-left:0;padding-top:7px">自动发动</div></div></div>');
              var underlinenode = uiintro.content.lastChild.querySelector(".underlinenode");
              if (lib.skill[skills[i]].frequent) {
                if (lib.config.autoskilllist.includes(skills[i])) {
                  underlinenode.classList.remove("on");
                }
              }
              if (lib.skill[skills[i]].subfrequent) {
                for (var j = 0; j < lib.skill[skills[i]].subfrequent.length; j++) {
                  if (lib.config.autoskilllist.includes(skills[i] + "_" + lib.skill[skills[i]].subfrequent[j])) {
                    underlinenode.classList.remove("on");
                  }
                }
              }
              if (lib.config.autoskilllist.includes(skills[i])) {
                underlinenode.classList.remove("on");
              }
              underlinenode.link = skills[i];
              underlinenode.listen(ui.click.autoskill2);
            } else {
              uiintro.add('<div><div class="skill thundertext thunderauto">' + translation + '</div><div class="thundertext thunderauto">' + get.skillInfoTranslation(skills[i], node, false) + "</div></div>");
            }
          } else if (lib.skill[skills[i]].frequent || lib.skill[skills[i]].subfrequent) {
            uiintro.add('<div><div class="skill">' + translation + "</div><div>" + get.skillInfoTranslation(skills[i], node, false) + '<br><div class="underlinenode on gray" style="position:relative;padding-left:0;padding-top:7px">自动发动</div></div></div>');
            var underlinenode = uiintro.content.lastChild.querySelector(".underlinenode");
            if (lib.skill[skills[i]].frequent) {
              if (lib.config.autoskilllist.includes(skills[i])) {
                underlinenode.classList.remove("on");
              }
            }
            if (lib.skill[skills[i]].subfrequent) {
              for (var j = 0; j < lib.skill[skills[i]].subfrequent.length; j++) {
                if (lib.config.autoskilllist.includes(skills[i] + "_" + lib.skill[skills[i]].subfrequent[j])) {
                  underlinenode.classList.remove("on");
                }
              }
            }
            if (lib.config.autoskilllist.includes(skills[i])) {
              underlinenode.classList.remove("on");
            }
            underlinenode.link = skills[i];
            underlinenode.listen(ui.click.autoskill2);
          } else if (lib.skill[skills[i]].clickable && node.isIn() && node.isUnderControl(true)) {
            var intronode = uiintro.add('<div><div class="skill">' + translation + "</div><div>" + get.skillInfoTranslation(skills[i], node, false) + '<br><div class="menubutton skillbutton" style="position:relative;margin-top:5px">点击发动</div></div></div>').querySelector(".skillbutton");
            if (!_status.gameStarted || lib.skill[skills[i]].clickableFilter && !lib.skill[skills[i]].clickableFilter(node)) {
              intronode.classList.add("disabled");
              intronode.style.opacity = 0.5;
            } else {
              intronode.link = node;
              intronode.func = lib.skill[skills[i]].clickable;
              intronode.classList.add("pointerdiv");
              intronode.listen(() => uiintro.close());
              intronode.listen(ui.click.skillbutton);
            }
          } else {
            uiintro.add('<div><div class="skill">' + translation + "</div><div>" + get.skillInfoTranslation(skills[i], node, false) + "</div></div>");
          }
          if (lib.translate[skills[i] + "_append"]) {
            uiintro._place_text = uiintro.add('<div class="text">' + lib.translate[skills[i] + "_append"] + "</div>");
          }
        }
      }
      if (lib.config.right_range && _status.gameStarted) {
        uiintro.add(ui.create.div(".placeholder"));
        var table, tr, td;
        table = document.createElement("table");
        tr = document.createElement("tr");
        table.appendChild(tr);
        td = document.createElement("td");
        td.innerHTML = "距离";
        tr.appendChild(td);
        td = document.createElement("td");
        td.innerHTML = "手牌";
        tr.appendChild(td);
        td = document.createElement("td");
        td.innerHTML = "行动";
        tr.appendChild(td);
        td = document.createElement("td");
        td.innerHTML = "伤害";
        tr.appendChild(td);
        tr = document.createElement("tr");
        table.appendChild(tr);
        td = document.createElement("td");
        if (node == game.me || !game.me || !game.me.isIn()) {
          td.innerHTML = "-";
        } else {
          var dist1 = get.numStr(Math.max(1, game.me.distanceTo(node)));
          var dist2 = get.numStr(Math.max(1, node.distanceTo(game.me)));
          if (dist1 == dist2) {
            td.innerHTML = dist1;
          } else {
            td.innerHTML = dist1 + "/" + dist2;
          }
        }
        tr.appendChild(td);
        td = document.createElement("td");
        let handcardLimit = node.getHandcardLimit();
        td.innerHTML = `${node.countCards("h")}/${handcardLimit >= 114514 ? "∞" : handcardLimit}`;
        tr.appendChild(td);
        td = document.createElement("td");
        td.innerHTML = node.phaseNumber;
        tr.appendChild(td);
        td = document.createElement("td");
        (function() {
          let num = 0;
          for (var j2 = 0; j2 < node.stat.length; j2++) {
            if (typeof node.stat[j2].damage == "number") {
              num += node.stat[j2].damage;
            }
          }
          td.innerHTML = num;
        })();
        tr.appendChild(td);
        table.style.width = "calc(100% - 20px)";
        table.style.marginLeft = "10px";
        uiintro.content.appendChild(table);
        if (!lib.config.show_favourite) {
          table.style.paddingBottom = "5px";
        }
      }
      if (!simple || get.is.phoneLayout()) {
        var es = node.getCards("e");
        for (var i = 0; i < es.length; i++) {
          const special = [es[i]].concat(es[i].cards || []).find((j2) => j2.name == es[i].name && lib.card[j2.name]?.cardPrompt);
          var str = special ? lib.card[special.name].cardPrompt(special, node) : lib.translate[es[i].name + "_info"];
          uiintro.add('<div><div class="skill">' + es[i].outerHTML + "</div><div>" + str + "</div></div>");
          uiintro.content.lastChild.querySelector(".skill>.card").style.transform = "";
          if (lib.translate[es[i].name + "_append"]) {
            uiintro.add('<div class="text">' + lib.translate[es[i].name + "_append"] + "</div>");
          }
        }
        var js = node.getCards("j");
        for (var i = 0; i < js.length; i++) {
          const Vcard2 = js[i][js[i].cardSymbol];
          if (js[i].viewAs && Vcard2.cards.length == 1 && js[i].viewAs != Vcard2.cards[0].name) {
            let html = Vcard2.cards[0].outerHTML;
            let cardInfo2 = lib.card[js[i].viewAs], showCardIntro2 = true;
            if (cardInfo2.blankCard) {
              var cardOwner = get.owner(js[i]);
              if (cardOwner && !cardOwner.isUnderControl(true)) {
                showCardIntro2 = false;
              }
            }
            if (!showCardIntro2) {
              html = ui.create.button(js[i], "blank").outerHTML;
            }
            uiintro.add(`<div><div class="skill">${html}</div><div>${lib.translate[js[i].viewAs]}：${lib.card[js[i].viewAs]?.cardPrompt?.(js[i], node) || lib.translate[`${js[i].viewAs}_info`]}</div></div>`);
          } else {
            uiintro.add(`<div><div class="skill">${js[i].outerHTML}</div><div>${lib.translate[js[i].name]}：${lib.card[js[i].name]?.cardPrompt?.(js[i], node) || lib.translate[`${js[i].name}_info`]}</div></div>`);
          }
          uiintro.content.lastChild.querySelector(".skill>.card").style.transform = "";
        }
        if (get.is.phoneLayout()) {
          var markCoutainer = ui.create.div(".mark-container.marks");
          for (var i in node.marks) {
            var nodemark = node.marks[i].cloneNode(true);
            nodemark.classList.add("pointerdiv");
            nodemark.link = node.marks[i];
            nodemark.style.transform = "";
            markCoutainer.appendChild(nodemark);
            nodemark.listen(function() {
              uiintro.noresume = true;
              var rect = this.link.getBoundingClientRect();
              ui.click.intro.call(this.link, {
                clientX: rect.left + rect.width,
                clientY: rect.top + rect.height / 2
              });
              if (lib.config.touchscreen) {
                uiintro._close();
              }
            });
          }
          if (markCoutainer.childElementCount) {
            uiintro.addText("标记");
            uiintro.add(markCoutainer);
          }
        }
      }
      if (!game.observe && _status.gameStarted && game.me && node != game.me) {
        ui.throwEmotion = [];
        uiintro.addText("发送交互表情");
        var click = function() {
          if (_status.dragged) {
            return;
          }
          if (_status.justdragged) {
            return;
          }
          if (_status.throwEmotionWait) {
            return;
          }
          var emotion = this.link;
          if (game.online) {
            game.send("throwEmotion", node, emotion);
          } else {
            game.me.throwEmotion(node, emotion);
          }
          uiintro._close();
          _status.throwEmotionWait = true;
          setTimeout(
            function() {
              _status.throwEmotionWait = false;
              if (ui.throwEmotion) {
                for (var i2 of ui.throwEmotion) {
                  i2.classList.remove("exclude");
                }
              }
            },
            emotion == "flower" || emotion == "egg" ? 500 : 5e3
          );
        };
        var td;
        var table = document.createElement("div");
        table.classList.add("add-setting");
        table.style.margin = "0";
        table.style.width = "100%";
        table.style.position = "relative";
        var listi = ["flower", "egg"];
        for (var i = 0; i < listi.length; i++) {
          td = ui.create.div(".menubutton.reduce_radius.pointerdiv.tdnode");
          ui.throwEmotion.add(td);
          if (_status.throwEmotionWait) {
            td.classList.add("exclude");
          }
          td.link = listi[i];
          table.appendChild(td);
          td.innerHTML = "<span>" + get.translation(listi[i]) + "</span>";
          td.addEventListener(lib.config.touchscreen ? "touchend" : "click", click);
        }
        uiintro.content.appendChild(table);
        table = document.createElement("div");
        table.classList.add("add-setting");
        table.style.margin = "0";
        table.style.width = "100%";
        table.style.position = "relative";
        var listi = ["wine", "shoe"];
        if (game.me.storage.zhuSkill_shanli) {
          listi = ["yuxisx", "jiasuo"];
        }
        for (var i = 0; i < listi.length; i++) {
          td = ui.create.div(".menubutton.reduce_radius.pointerdiv.tdnode");
          ui.throwEmotion.add(td);
          if (_status.throwEmotionWait) {
            td.classList.add("exclude");
          }
          td.link = listi[i];
          table.appendChild(td);
          td.innerHTML = "<span>" + get.translation(listi[i]) + "</span>";
          td.addEventListener(lib.config.touchscreen ? "touchend" : "click", click);
        }
        uiintro.content.appendChild(table);
      }
      var modepack = lib.characterPack["mode_" + get.mode()];
      if (lib.config.show_favourite && lib.character[node.name] && game.players.includes(node) && (!modepack || !modepack[node.name]) && (!simple || get.is.phoneLayout())) {
        var addFavourite = ui.create.div(".text.center.pointerdiv");
        addFavourite.link = node.name;
        addFavourite.style.marginRight = "15px";
        if (lib.config.favouriteCharacter.includes(node.name)) {
          addFavourite.innerHTML = "移除收藏";
        } else {
          addFavourite.innerHTML = "添加收藏";
        }
        addFavourite.listen(ui.click.favouriteCharacter);
        uiintro.add(addFavourite);
      }
      if (!simple || get.is.phoneLayout()) {
        if (!node.name.startsWith("unknown")) {
          let viewInfo = ui.create.div(".text.center.pointerdiv");
          viewInfo.link = node;
          viewInfo.innerHTML = "查看资料";
          viewInfo.listen(function() {
            let player2 = this.link;
            let audioName = player2.skin.name || player2.name1 || player2.name;
            ui.click.charactercard(player2.name1 || player2.name, null, null, true, player2.node.avatar, audioName);
          });
          uiintro.add(viewInfo);
        }
      }
      if ((lib.config.change_skin || lib.skin) && (!simple || get.is.phoneLayout())) {
        [node.name1, node.name2].forEach((nameskin, index) => {
          if (nameskin) {
            createButtons(nameskin, (src) => {
              const avatar = node.node[index ? "avatar2" : "avatar"];
              if (src === "origin") avatar.setBackground(nameskin, "character");
              else avatar.style.backgroundImage = `url('${src}')`;
            });
          }
        });
      }
      uiintro.add(ui.create.div(".placeholder.slim"));
    } else if (node.classList.contains("mark") && node.info && node.parentNode && node.parentNode.parentNode && node.parentNode.parentNode.classList.contains("player")) {
      var info = node.info;
      var player = node.parentNode.parentNode;
      if (info.name) {
        if (typeof info.name == "function") {
          var named = info.name(player.storage[node.skill], player);
          if (named) {
            uiintro.add(named);
          }
        } else {
          uiintro.add(info.name);
        }
      } else if (info.name !== false) {
        uiintro.add(get.translation(node.skill));
      }
      if (typeof info.id == "string" && info.id.startsWith("subplayer") && player.isUnderControl(true) && player.storage[info.id] && !_status.video) {
        var storage = player.storage[info.id];
        uiintro.addText("当前体力：" + storage.hp + "/" + storage.maxHp);
        if (storage.hs.length) {
          uiintro.addText("手牌区");
          uiintro.addSmall(storage.hs);
        }
        if (storage.es.length) {
          uiintro.addText("装备区");
          uiintro.addSmall(storage.es);
        }
      }
      if (typeof info.mark == "function") {
        var stint = info.mark(uiintro, player.storage[node.skill], player, evt, node.skill);
        if (stint instanceof Promise) {
          uiintro.hide();
          stint.then(() => {
            uiintro.show();
            if (evt) {
              lib.placePoppedDialog(uiintro, evt);
            }
          });
        } else if (stint) {
          var placetext = uiintro.add('<div class="text" style="display:inline">' + stint + "</div>");
          if (!stint.startsWith('<div class="skill"')) {
            uiintro._place_text = placetext;
          }
        }
      } else {
        var stint = get.storageintro(info.content, player.storage[node.skill], player, uiintro, node.skill);
        if (stint) {
          if (stint[0] == "@") {
            uiintro.add('<div class="caption">' + stint.slice(1) + "</div>");
          } else {
            var placetext = uiintro.add('<div class="text" style="display:inline">' + stint + "</div>");
            if (!stint.startsWith('<div class="skill"')) {
              uiintro._place_text = placetext;
            }
          }
        }
      }
      uiintro.add(ui.create.div(".placeholder.slim"));
    } else if (node.classList.contains("card")) {
      if (ui.arena.classList.contains("observe") && node.parentNode.classList.contains("handcards")) {
        return;
      }
      var name = node.name, Vcard = node[node.cardSymbol] || false, trueCard = node;
      if (node.parentNode.cardMod) {
        var moded = false;
        for (var i in node.parentNode.cardMod) {
          var item = node.parentNode.cardMod[i](node);
          if (Array.isArray(item)) {
            moded = true;
            uiintro.add(item[0]);
            uiintro._place_text = uiintro.add('<div class="text" style="display:inline">' + item[1] + "</div>");
          }
        }
        if (moded) {
          return uiintro;
        }
      }
      if (node.link?.name && lib.card[node.link.name]) {
        name = node.link.name;
        Vcard = node.link[node.link.cardSymbol] || false;
        trueCard = node.link;
      }
      var cardPosition = get.position(trueCard);
      if ((cardPosition === "e" || cardPosition === "j") && trueCard.viewAs && trueCard.viewAs != name || Vcard && (Vcard.cards.length != 1 || Vcard.cards[0].name != name)) {
        uiintro.add(get.translation(trueCard.viewAs));
        var cardInfo = lib.card[trueCard.viewAs], showCardIntro = true;
        var cardOwner = get.owner(trueCard);
        if (cardInfo.blankCard) {
          if (cardOwner && !cardOwner.isUnderControl(true)) {
            showCardIntro = false;
          }
        }
        if (cardOwner && showCardIntro) {
          uiintro.isNotCard = true;
        }
        name = trueCard.viewAs;
      } else {
        if (node.extraEquip) {
          name = node.extraEquip[1];
          uiintro.add(`${get.translation(node.extraEquip[0])} ${get.translation(node.extraEquip[1])}`);
        } else {
          uiintro.add(get.translation(node));
        }
      }
      if (node._banning) {
        var clickBanned = function() {
          var banned2 = lib.config[this.bannedname] || [];
          if (banned2.includes(name)) {
            banned2.remove(name);
          } else {
            banned2.push(name);
          }
          game.saveConfig(this.bannedname, banned2);
          this.classList.toggle("on");
          if (node.updateBanned) {
            node.updateBanned();
          }
        };
        var modeorder = lib.config.modeorder || [];
        for (var i in lib.mode) {
          modeorder.add(i);
        }
        var list = [];
        uiintro.contentContainer.listen(function(e) {
          ui.click.touchpop();
          e.stopPropagation();
        });
        for (var i = 0; i < modeorder.length; i++) {
          if (node._banning == "online") {
            if (!lib.mode[modeorder[i]].connect) {
              continue;
            }
          } else if (modeorder[i] == "connect" || modeorder[i] == "brawl") {
            continue;
          }
          if (lib.config.all.mode.includes(modeorder[i])) {
            list.push(modeorder[i]);
          }
        }
        if (lib.card[name] && lib.card[name].type == "trick") {
          list.push("zhinang_tricks");
        }
        var page = ui.create.div(".menu-buttons.configpopped", uiintro.content);
        var banall = false;
        for (var i = 0; i < list.length; i++) {
          var cfg = ui.create.div(".config", list[i] == "zhinang_tricks" ? "设为智囊" : lib.translate[list[i]] + "模式", page);
          cfg.classList.add("toggle");
          if (list[i] == "zhinang_tricks") {
            cfg.bannedname = (node._banning == "offline" ? "" : "connect_") + "zhinang_tricks";
          } else if (node._banning == "offline") {
            cfg.bannedname = list[i] + "_bannedcards";
          } else {
            cfg.bannedname = "connect_" + list[i] + "_bannedcards";
          }
          cfg.listen(clickBanned);
          ui.create.div(ui.create.div(cfg));
          var banned = lib.config[cfg.bannedname] || [];
          if (banned.includes(name) == (list[i] == "zhinang_tricks")) {
            cfg.classList.add("on");
            banall = true;
          }
        }
        ui.create.div(".menubutton.pointerdiv", banall ? "全部禁用" : "全部启用", uiintro.content, function() {
          if (this.innerHTML == "全部禁用") {
            for (var i2 = 0; i2 < page.childElementCount; i2++) {
              if (page.childNodes[i2].bannedname.indexOf("zhinang_tricks") == -1 && page.childNodes[i2].bannedname && page.childNodes[i2].classList.contains("on")) {
                clickBanned.call(page.childNodes[i2]);
              }
            }
            this.innerHTML = "全部启用";
          } else {
            for (var i2 = 0; i2 < page.childElementCount; i2++) {
              if (page.childNodes[i2].bannedname.indexOf("zhinang_tricks") == -1 && page.childNodes[i2].bannedname && !page.childNodes[i2].classList.contains("on")) {
                clickBanned.call(page.childNodes[i2]);
              }
            }
            this.innerHTML = "全部禁用";
          }
        }).style.marginTop = "-10px";
        ui.create.div(".placeholder.slim", uiintro.content);
      } else {
        if (lib.translate[name + "_info"]) {
          if (!uiintro.nosub) {
            if (lib.card[name] && lib.card[name].derivation) {
              if (typeof lib.card[name].derivation == "string") {
                uiintro.add('<div class="text center">来源：' + get.translation(lib.card[name].derivation) + "</div>");
              } else if (lib.card[name].derivationpack) {
                uiintro.add('<div class="text center">来源：' + get.translation(lib.card[name].derivationpack + "_card_config") + "包</div>");
              }
            }
            let typeinfo = "";
            if (lib.card[name] && lib.card[name].unique) {
              typeinfo += "特殊" + get.translation(lib.card[name].type) + "牌";
            } else if (lib.card[name] && lib.card[name].type && lib.translate[lib.card[name].type]) {
              typeinfo += get.translation(lib.card[name].type) + "牌";
            }
            let vcard = get.owner(node)?.getVCards(get.position(node))?.find((card) => card.cards?.includes(node));
            if (get.subtypes(vcard || node, get.owner(node))?.length) {
              typeinfo += "-" + get.subtypes(vcard || node, get.owner(node)).map((type) => get.translation(type)).join("/");
            }
            if (typeinfo) {
              uiintro.add('<div class="text center">' + typeinfo + "</div>");
            }
            if (lib.card[name].unique && lib.card[name].type == "equip") {
              if (lib.cardPile.guozhan && lib.cardPack.guozhan.includes(name)) {
                uiintro.add('<div class="text center">专属装备</div>').style.marginTop = "-5px";
              } else {
                uiintro.add('<div class="text center">特殊装备</div>').style.marginTop = "-5px";
              }
            }
            if (lib.card[name] && lib.card[name].addinfomenu) {
              uiintro.add('<div class="text center">' + lib.card[name].addinfomenu + "</div>");
            }
            if (get.subtype(name, false) == "equip1") {
              var added = false;
              if (lib.card[name] && lib.card[name].distance) {
                var dist = lib.card[name].distance;
                if (dist.attackFrom) {
                  added = true;
                  const rangeCard = Vcard || trueCard[trueCard.cardSymbol] || (!trueCard.classList.contains("emptyequip") && lib.card[trueCard.name] ? trueCard : false);
                  const owner = get.owner(node);
                  const range = owner && rangeCard ? owner.getEquipRange([rangeCard]) : -dist.attackFrom + 1;
                  uiintro.add('<div class="text center">攻击范围：' + range + "</div>");
                }
              }
              if (!added) {
                uiintro.add('<div class="text center">攻击范围：1</div>');
              }
            }
          }
          if (lib.card[name].cardPrompt) {
            var str = lib.card[name].cardPrompt(node.link || node, get.owner(node)), placetext = uiintro.add('<div class="text" style="display:inline">' + str + "</div>");
            if (!str.startsWith('<div class="skill"')) {
              uiintro._place_text = placetext;
            }
          } else if (lib.translate[name + "_info"]) {
            var placetext = uiintro.add('<div class="text" style="display:inline">' + lib.translate[name + "_info"] + "</div>");
            if (!lib.translate[name + "_info"].startsWith('<div class="skill"')) {
              uiintro._place_text = placetext;
            }
          }
          if (get.is.yingbianConditional(node.link || node)) {
            const yingbianEffects = get.yingbianEffects(node.link || node);
            if (!yingbianEffects.length) {
              const defaultYingbianEffect = get.defaultYingbianEffect(node.link || node);
              if (lib.yingbian.prompt.has(defaultYingbianEffect)) {
                yingbianEffects.push(defaultYingbianEffect);
              }
            }
            if (yingbianEffects.length && showCardIntro) {
              uiintro.add(`<div class="text" style="font-family: yuanli">应变：${yingbianEffects.map((value) => lib.yingbian.prompt.get(value)).join("；")}</div>`);
            }
          }
          if (lib.translate[name + "_append"]) {
            uiintro.add('<div class="text" style="display:inline">' + lib.translate[name + "_append"] + "</div>");
          }
          if (uiintro.isNotCard) {
            if (Vcard?.cards?.length) {
              uiintro.add('<div class="text center">—— 对应实体牌 ——</div>');
              uiintro.addSmall(Vcard.cards);
            } else {
              uiintro.add('<div class="text center">（这是一张虚拟牌）</div>');
            }
          }
          if (node.gaintag?.length) {
            let gaintag = node.gaintag.map((tag) => {
              let translate = get.translation(tag);
              if (translate === tag && tag.startsWith("eternal_")) {
                translate = get.translation(tag.slice(8));
              }
              if (translate === "invisible") {
                return "";
              }
              return translate;
            }).filter((tag) => tag.length);
            if (gaintag?.length) {
              uiintro.add(" ");
              uiintro.add(`<div class="text" style="display:inline">此牌标签：${gaintag}</div>`);
            }
          }
        }
        uiintro.add(ui.create.div(".placeholder.slim"));
      }
    } else if (node.classList.contains("character")) {
      const character = node.link, characterInfo = get.character(node.link);
      let capt = get.translation(character);
      if (characterInfo) {
        const infoSex = characterInfo[0];
        if (infoSex && lib.config.show_sex) {
          capt += `&nbsp;&nbsp;${infoSex == "none" ? "无" : lib.translate[infoSex]}`;
        }
        const infoGroup = characterInfo[1];
        if (infoGroup && lib.config.show_group) {
          const group = get.is.double(character, true);
          if (group) {
            capt += `&nbsp;&nbsp;${group.map((value) => get.translation(value)).join("/")}`;
          } else {
            capt += `&nbsp;&nbsp;${lib.translate[infoGroup]}`;
          }
        }
      }
      uiintro.add(capt);
      if (lib.characterTitle[node.link]) {
        uiintro.addText(get.colorspan(lib.characterTitle[node.link]));
      }
      if (lib.characterAppend[node.link]) {
        uiintro.addText(get.colorspan(lib.characterAppend[node.link]));
      }
      if (lib.config.show_sortPack) {
        for (let packname in lib.characterPack) {
          if (node.link in lib.characterPack[packname]) {
            let pack = lib.translate[packname + "_character_config"], sort;
            if (lib.characterSort[packname]) {
              let sorted = lib.characterSort[packname];
              for (let sortname in sorted) {
                if (sorted[sortname].includes(node.link)) {
                  sort = `<span style = "font-size:small">[${lib.translate[sortname]}]</span>`;
                  break;
                }
              }
            }
            const sortPack = document.createElement("div");
            sortPack.innerHTML = `${pack}${sort ? `<br>${sort}` : ""}`;
            sortPack.appendChild(document.createElement("hr"));
            sortPack.insertBefore(document.createElement("hr"), sortPack.firstChild);
            uiintro.add(sortPack);
            break;
          }
        }
      }
      if (get.characterInitFilter(node.link)) {
        const initFilters = get.characterInitFilter(node.link).filter((tag) => {
          if (!lib.characterInitFilter[node.link]) {
            return true;
          }
          return lib.characterInitFilter[node.link](tag) !== false;
        });
        if (initFilters.length) {
          const str2 = initFilters.reduce((strx, stry) => strx + lib.InitFilter[stry] + "<br>", "").slice(0, -4);
          uiintro.addText(str2);
        }
      }
      if (node._banning) {
        var clickBanned = function() {
          var banned2 = lib.config[this.bannedname] || [];
          if (banned2.includes(character)) {
            banned2.remove(character);
          } else {
            banned2.push(character);
          }
          game.saveConfig(this.bannedname, banned2);
          this.classList.toggle("on");
          if (node.updateBanned) {
            node.updateBanned();
          }
        };
        var modeorder = lib.config.modeorder || [];
        for (var i in lib.mode) {
          modeorder.add(i);
        }
        var list = [];
        uiintro.contentContainer.listen(function(e) {
          ui.click.touchpop();
          e.stopPropagation();
        });
        for (var i = 0; i < modeorder.length; i++) {
          if (node._banning == "online") {
            if (!lib.mode[modeorder[i]].connect) {
              continue;
            }
            if (!lib.config["connect_" + modeorder[i] + "_banned"]) {
              lib.config["connect_" + modeorder[i] + "_banned"] = [];
            }
          } else if (modeorder[i] == "connect" || modeorder[i] == "brawl") {
            continue;
          }
          if (lib.config.all.mode.includes(modeorder[i])) {
            list.push(modeorder[i]);
          }
        }
        var page = ui.create.div(".menu-buttons.configpopped", uiintro.content);
        var banall = false;
        for (var i = 0; i < list.length; i++) {
          var cfg = ui.create.div(".config", lib.translate[list[i]] + "模式", page);
          cfg.classList.add("toggle");
          if (node._banning == "offline") {
            cfg.bannedname = list[i] + "_banned";
          } else {
            cfg.bannedname = "connect_" + list[i] + "_banned";
          }
          cfg.listen(clickBanned);
          ui.create.div(ui.create.div(cfg));
          var banned = lib.config[cfg.bannedname] || [];
          if (!banned.includes(character)) {
            cfg.classList.add("on");
            banall = true;
          }
        }
        if (node._banning == "offline") {
          var cfg = ui.create.div(".config", "随机选将可用", page);
          cfg.classList.add("toggle");
          cfg.listen(function() {
            this.classList.toggle("on");
            if (this.classList.contains("on")) {
              lib.config.forbidai_user.remove(character);
            } else {
              lib.config.forbidai_user.add(character);
            }
            game.saveConfig("forbidai_user", lib.config.forbidai_user);
          });
          ui.create.div(ui.create.div(cfg));
          if (!lib.config.forbidai_user.includes(character)) {
            cfg.classList.add("on");
          }
        }
        ui.create.div(".menubutton.pointerdiv", banall ? "全部禁用" : "全部启用", uiintro.content, function() {
          if (this.innerHTML == "全部禁用") {
            for (var i2 = 0; i2 < page.childElementCount; i2++) {
              if (page.childNodes[i2].bannedname && page.childNodes[i2].classList.contains("on")) {
                clickBanned.call(page.childNodes[i2]);
              }
            }
            this.innerHTML = "全部启用";
          } else {
            for (var i2 = 0; i2 < page.childElementCount; i2++) {
              if (page.childNodes[i2].bannedname && !page.childNodes[i2].classList.contains("on")) {
                clickBanned.call(page.childNodes[i2]);
              }
            }
            this.innerHTML = "全部禁用";
          }
        }).style.marginTop = "-10px";
        ui.create.div(".placeholder.slim", uiintro.content);
      } else {
        var skills = get.character(character, 3);
        for (i = 0; i < skills.length; i++) {
          if (lib.translate[skills[i] + "_info"]) {
            if (lib.translate[skills[i] + "_ab"]) {
              translation = lib.translate[skills[i] + "_ab"];
            } else {
              translation = get.translation(skills[i]);
              if (!lib.skill[skills[i]].nobracket) {
                translation = `【${translation.slice(0, 2)}】`;
              }
            }
            uiintro.add('<div><div class="skill">' + translation + "</div><div>" + get.skillInfoTranslation(skills[i], null, false) + "</div></div>");
            if (lib.translate[skills[i] + "_append"]) {
              uiintro._place_text = uiintro.add('<div class="text">' + lib.translate[skills[i] + "_append"] + "</div>");
            }
          }
        }
        var modepack = lib.characterPack["mode_" + get.mode()];
        if (lib.config.show_favourite && lib.character[node.link] && (!modepack || !modepack[node.link]) && (!simple || get.is.phoneLayout())) {
          var addFavourite = ui.create.div(".text.center.pointerdiv");
          addFavourite.link = node.link;
          addFavourite.style.marginBottom = "15px";
          addFavourite.style.marginRight = "15px";
          if (lib.config.favouriteCharacter.includes(node.link)) {
            addFavourite.innerHTML = "移除收藏";
          } else {
            addFavourite.innerHTML = "添加收藏";
          }
          addFavourite.listen(ui.click.favouriteCharacter);
          uiintro.add(addFavourite);
        } else {
          uiintro.add(ui.create.div(".placeholder.slim"));
        }
        if (!simple || get.is.phoneLayout()) {
          let viewInfo = ui.create.div(".text.center.pointerdiv");
          viewInfo.link = node.link;
          viewInfo.innerHTML = "查看资料";
          viewInfo.style.marginBottom = "15px";
          viewInfo.listen(function() {
            return ui.click.charactercard(this.link, node);
          });
          uiintro.add(viewInfo);
        }
        if ((lib.config.change_skin || lib.skin) && (!simple || get.is.phoneLayout())) {
          const nameskin = node.link;
          if (nameskin) {
            createButtons(nameskin, (src) => {
              if (src === "origin") node.setBackground(nameskin, "character");
              else node.style.backgroundImage = `url('${src}')`;
            });
          }
        }
      }
    } else if (node.classList.contains("equips") && ui.arena.classList.contains("selecting")) {
      (function() {
        uiintro.add("选择装备");
        uiintro.addSmall(
          Array.from(node.childNodes).filter((node2) => !node2.classList.contains("emptyequip") && !node2.classList.contains("feichu")),
          true
        );
        uiintro.clickintro = true;
        ui.control.hide();
        uiintro._onclose = function() {
          ui.control.show();
        };
        var confirmbutton;
        for (var i2 = 0; i2 < uiintro.buttons.length; i2++) {
          var button = uiintro.buttons[i2];
          button.classList.add("pointerdiv");
          if (button.link.classList.contains("selected")) {
            button.classList.add("selected");
          }
          button.listen(function(e) {
            ui.click.card.call(this.link, "popequip");
            ui.click.window.call(ui.window, e);
            if (this.link.classList.contains("selected")) {
              this.classList.add("selected");
            } else {
              this.classList.remove("selected");
            }
            if (ui.confirm && ui.confirm.str && ui.confirm.str.includes("o")) {
              confirmbutton.classList.remove("disabled");
            } else {
              confirmbutton.classList.add("disabled");
            }
          });
        }
        var buttoncontainer = uiintro.add(ui.create.div());
        buttoncontainer.style.display = "block";
        confirmbutton = ui.create.div(
          ".menubutton.large.pointerdiv",
          "确定",
          function() {
            if (ui.confirm && ui.confirm.str && ui.confirm.str.includes("o")) {
              uiintro._clickintro();
              ui.click.ok(ui.confirm.firstChild);
            }
          },
          buttoncontainer
        );
        confirmbutton.style.position = "relative";
        setTimeout(function() {
          if (ui.confirm && ui.confirm.str && ui.confirm.str.includes("o")) {
            confirmbutton.classList.remove("disabled");
          } else {
            confirmbutton.classList.add("disabled");
          }
        }, 300);
      })();
    } else if (node.classList.contains("identity") && node.dataset.career) {
      var career = node.dataset.career;
      uiintro.add(get.translation(career));
      uiintro.add('<div class="text center" style="padding-bottom:5px">' + lib.translate["_" + career + "_skill_info"] + "</div>");
    } else if (node.classList.contains("skillbar")) {
      if (node == ui.friendBar) {
        uiintro.add("友方怒气值");
        uiintro.add('<div class="text center" style="padding-bottom:5px">' + _status.friendRage + "/100</div>");
      } else if (node == ui.enemyBar) {
        uiintro.add("敌方怒气值");
        uiintro.add('<div class="text center" style="padding-bottom:5px">' + _status.enemyRage + "/100</div>");
      }
    } else if (node.parentNode == ui.historybar) {
      if (node.dead) {
        if (!node.source || node.source == node.player) {
          uiintro.add('<div class="text center">' + get.translation(node.player) + "阵亡</div>");
          uiintro.addSmall([node.player]);
        } else {
          uiintro.add('<div class="text center">' + get.translation(node.player) + "被" + get.translation(node.source) + "杀害</div>");
          uiintro.addSmall([node.source]);
        }
      }
      if (node.skill) {
        uiintro.add('<div class="text center">' + get.translation(node.skill) + "</div>");
        uiintro._place_text = uiintro.add('<div class="text" style="display:inline">' + get.translation(node.skill, "info") + "</div>");
      }
      if (node.targets && get.itemtype(node.targets) == "players") {
        uiintro.add('<div class="text center">目标</div>');
        uiintro.addSmall(node.targets);
      }
      if (node.players && node.players.length > 1) {
        uiintro.add('<div class="text center">使用者</div>');
        uiintro.addSmall(node.players);
      }
      if (node.cards && node.cards.length) {
        uiintro.add('<div class="text center">卡牌</div>');
        uiintro.addSmall(node.cards);
      }
      for (var i = 0; i < node.added.length; i++) {
        uiintro.add(node.added[i]);
      }
      if (node.added.length) {
        uiintro.add(ui.create.div(".placeholder.slim"));
      }
      if (uiintro.content.firstChild) {
        uiintro.content.firstChild.style.paddingTop = "3px";
      }
    } else if (node.classList.contains("nodeintro")) {
      if (node.nodeTitle) {
        uiintro.add(node.nodeTitle);
      }
      uiintro._place_text = uiintro.add('<div class="text">' + node.nodeContent + "</div>");
    }
    if (lib.config.touchscreen) {
      lib.setScroll(uiintro.contentContainer);
    }
    return uiintro;
  }
  linkintro(dialog, content, player) {
    dialog.content.firstChild.remove();
    dialog.add('<div class="text center">已横置</div>');
    var list = [];
    for (var i = 0; i < game.players.length; i++) {
      if (game.players[i].isLinked() && game.players[i].name && !game.players[i].name.startsWith("unknown")) {
        list.push(game.players[i]);
      }
    }
    if (list.length) {
      dialog.add(list, true, true);
    }
  }
  /**
   *
   * 弹出特殊名词的解释窗口
   * @param {string | Function} info 对应解释在lib.poptip的值
   * @param {string} poptip 此名词的对应id
   * @param {PointerEvent|TouchEvent} event 点击事件
   */
  poptipIntro(info, poptip, event) {
    const uiintro = ui.create.dialog("hidden", "notouchscroll");
    uiintro.style.zIndex = "21";
    uiintro.setAttribute("id", "poptip");
    if (typeof info == "string") {
      uiintro._place_text = uiintro.add(`<div class = "text">${info}</div>`);
    } else {
      info(uiintro, poptip);
    }
    uiintro.classList.add("popped");
    uiintro.classList.add("static");
    ui.window.appendChild(uiintro);
    if (lib.config.touchscreen) {
      lib.setScroll(uiintro.contentContainer);
    }
    lib.placePoppedDialog(uiintro, event);
    const layer = ui.create.div(".poplayer", ui.window);
    _status.poptip = [uiintro, layer];
    const clicklayer = function(e) {
      uiintro.delete();
      this.remove();
      delete _status.poptip;
      if (e?.stopPropagation) {
        e.stopPropagation();
      }
      if (uiintro._onclose) {
        uiintro._onclose();
      }
    };
    layer.addEventListener(lib.config.touchscreen ? "touchend" : "click", clicklayer);
    const clickintro = function(e) {
      layer.remove();
      this.delete();
      if (uiintro._onclose) {
        uiintro._onclose();
      }
    };
    if (uiintro.clickintro) {
      uiintro.listen(function() {
        _status.clicked = true;
      });
      uiintro._clickintro = clicklayer;
    } else if (!lib.config.touchscreen) {
      uiintro.addEventListener("mouseleave", clickintro);
      uiintro.addEventListener("click", clickintro);
    } else if (uiintro.touchclose) {
      uiintro.listen(clickintro);
    }
    uiintro._close = clicklayer;
    const adjust = function() {
      const margin = 8;
      uiintro.style.maxHeight = "none";
      uiintro.style.overflowY = "";
      if (uiintro._poptipOriginalTransform === void 0) {
        uiintro._poptipOriginalTransform = uiintro.style.transform || "";
      }
      const rect = uiintro.getBoundingClientRect();
      const top = rect.top;
      const naturalHeight = uiintro.scrollHeight;
      const winH = window.innerHeight;
      const availableBelow = winH - top - margin;
      const allowedFull = winH - margin * 2;
      if (naturalHeight <= availableBelow) {
        uiintro.style.transform = uiintro._poptipOriginalTransform || "";
        uiintro.style.maxHeight = "none";
        uiintro.style.overflowY = "";
        uiintro._poptipTranslate = 0;
        return;
      }
      const desiredTop = Math.max(margin, Math.min(top, winH - margin - naturalHeight));
      const lift = top - desiredTop;
      const baseTransform = uiintro._poptipOriginalTransform || "";
      uiintro._poptipTranslate = lift;
      uiintro.style.transform = baseTransform + ` translateY(${-lift}px)`;
      if (naturalHeight > allowedFull) {
        uiintro.style.maxHeight = allowedFull + "px";
        uiintro.style.overflowY = "auto";
      } else {
        uiintro.style.maxHeight = "none";
        uiintro.style.overflowY = "";
      }
    };
    if (uiintro._poptipAdjust) {
      window.removeEventListener("resize", uiintro._poptipAdjust);
      if (uiintro._poptipObserver) {
        uiintro._poptipObserver.disconnect();
      }
      if (uiintro._poptipRemoveObserver) {
        uiintro._poptipRemoveObserver.disconnect();
      }
    }
    uiintro._poptipAdjust = adjust;
    window.addEventListener("resize", adjust);
    const mo = new MutationObserver(adjust);
    mo.observe(uiintro, { childList: true, subtree: true, characterData: true });
    uiintro._poptipObserver = mo;
    const removeObserver = new MutationObserver((mutations) => {
      for (const m of mutations) {
        for (const node of m.removedNodes) {
          if (node === uiintro) {
            window.removeEventListener("resize", adjust);
            mo.disconnect();
            removeObserver.disconnect();
            return;
          }
        }
      }
    });
    removeObserver.observe(document.body, { childList: true, subtree: true });
    uiintro._poptipRemoveObserver = removeObserver;
    requestAnimationFrame(adjust);
    return uiintro;
  }
  groups() {
    return ["wei", "shu", "wu", "qun", "jin", "western", "key"];
  }
  selectGroup(name, type) {
    if (get.itemtype(name) == "player") {
      name = name.name || name.name1;
    }
    const info = get.character(name);
    if (info.skills?.length) {
      const groups = [];
      for (const skill of info.skills) {
        const skillInfo = get.info(skill);
        if (typeof skillInfo.initGroup === "string") {
          groups.add(skillInfo.initGroup);
        }
      }
      if (groups.length) {
        if (type === true) {
          return "double";
        }
        return groups;
      }
    }
    if (Array.isArray(info.doubleGroup) && info.doubleGroup.length) {
      if (type === true) {
        return "double";
      }
      return info.doubleGroup.slice(0);
    }
    if (lib.selectGroup.includes(info.group) && get.config("choose_group") && !info.hasHiddenSkill) {
      if (type === true) {
        return "kami";
      }
      return lib.group.filter((group) => !lib.selectGroup.includes(group));
    }
    if (type === true) {
      return "default";
    }
    return [info.group];
  }
  types() {
    var types = [];
    for (var i in lib.card) {
      if (lib.card[i].mode && lib.card[i].mode.includes(lib.config.mode) == false) {
        continue;
      }
      if (lib.card[i].forbid && lib.card[i].forbid.includes(lib.config.mode)) {
        continue;
      }
      if (lib.card[i].type) {
        if (lib.card[i].type == "delay") {
          types.add("trick");
        } else {
          types.add(lib.card[i].type);
        }
      }
    }
    return types;
  }
  links(buttons) {
    var links = [];
    for (var i = 0; i < buttons.length; i++) {
      if (buttons[i].link != void 0) {
        links.push(buttons[i].link);
      }
    }
    return links;
  }
  threaten(target, player, hp) {
    var threaten = 1;
    var skills = target.getSkills();
    if (!player && player !== false) {
      player = _status.event.player;
    }
    for (var i = 0; i < skills.length; i++) {
      var info = get.info(skills[i]);
      if (info && info.ai && info.ai.threaten) {
        if (typeof info.ai.threaten == "function" && player) {
          var tmp = info.ai.threaten(player, target);
          if (typeof tmp == "number") {
            threaten *= tmp;
          }
        } else if (typeof info.ai.threaten == "number") {
          threaten *= info.ai.threaten;
        }
      }
    }
    if (hp) {
      switch (target.hp) {
        case 0:
          threaten *= 1.5;
          break;
        case 1:
          threaten *= 1.2;
          break;
      }
      switch (target.countCards("h")) {
        case 0:
          threaten *= 1.5;
          break;
        case 1:
          threaten *= 1.2;
          break;
      }
    }
    return threaten;
  }
  condition(player) {
    var num = player.hp;
    if (num > 4) {
      num = 4 + Math.sqrt(num - 4);
    } else {
      if (player.isHealthy()) {
        if (player.hp == 3) {
          num += 0.5;
        } else if (player.hp < 3) {
          num++;
        }
      }
    }
    num += player.countCards("h") / 2;
    var es = player.getCards("e");
    for (var i = 0; i < es.length; i++) {
      var val = get.equipValueNumber(es[i]);
      if (val >= 7) {
        num += 0.8;
      }
      if (val >= 5) {
        num += 0.5;
      }
      if (val >= 3) {
        num += 0.2;
      }
    }
    return num;
  }
  attitude(from, to) {
    if (!from || !to) {
      return 0;
    }
    from = from._trueMe || from;
    arguments[0] = from;
    var att = CacheContext.requireCacheContext().get.rawAttitude.apply(this, arguments);
    if (from.isMad()) {
      att = -att;
    }
    if (to.isMad() && att > 0) {
      if (to.identity == "zhu") {
        att = 1;
      } else {
        att = 0;
      }
    }
    if (!_status.tempnofake) {
      _status.tempnofake = true;
      if (from.ai.modAttitudeFrom) {
        att = from.ai.modAttitudeFrom(from, to, att);
      }
      if (to.ai.modAttitudeTo) {
        att = to.ai.modAttitudeTo(from, to, att);
      }
      delete _status.tempnofake;
    }
    return att;
  }
  sgnAttitude() {
    return get.sgn(get.attitude.apply(this, arguments));
  }
  useful_raw(card, player) {
    if (get.position(card) == "j") {
      return -1;
    }
    if (get.position(card) == "e") {
      return get.equipValue(card);
    }
    if (card._modUseful) {
      return card._modUseful();
    }
    var i = 0;
    if (!player) {
      player = _status.event.player;
    }
    if (player) {
      if (_status.event.useCache) {
        i = game.callFuncUseStepCache(
          "player.getCardsInUseful",
          function(player2, position, cardname) {
            return player2.getCards(position, cardname);
          },
          [player, "h", card.name]
        ).indexOf(card);
      } else {
        i = player.getCards("h", card.name).indexOf(card);
      }
      if (i < 0) {
        i = 0;
      }
    }
    var aii = get.info(card).ai;
    var useful;
    if (aii && aii.useful) {
      useful = aii.useful;
    } else if (aii && aii.basic) {
      useful = aii.basic.useful;
    }
    var result;
    if (useful == void 0) {
      result = -1;
    } else if (typeof useful == "function") {
      result = useful(card, i);
    } else if (typeof useful == "number") {
      result = useful;
    } else if (i < useful.length) {
      result = useful[i];
    } else {
      result = useful[useful.length - 1];
    }
    result = game.checkMod(player, card, result, "aiUseful", player);
    return result;
  }
  useful(card, player) {
    if (_status.event.useCache) {
      return game.callFuncUseStepCache("get.useful_raw", get.useful_raw, [card, player]);
    }
    return get.useful_raw(card, player);
  }
  unuseful(card) {
    return -get.useful(card);
  }
  unuseful2(card) {
    return 10 - get.useful(card);
  }
  unuseful3(card) {
    if (card.name == "du") {
      return 20;
    }
    return 10 - get.useful(card);
  }
  value(card, player, method) {
    var result = 0;
    var value;
    if (Array.isArray(card)) {
      if (!card.length) {
        return 0;
      }
      value = 0;
      for (var i = 0; i < card.length; i++) {
        value += get.value(card[i], player, method);
      }
      return value / Math.sqrt(card.length);
    }
    if (card._modValue) {
      return card._modValue(player, method);
    }
    var aii = get.info(card).ai;
    if (aii && aii.value) {
      value = aii.value;
    } else if (aii && aii.basic) {
      value = aii.basic.value;
    }
    if (player == void 0 || get.itemtype(player) != "player") {
      player = _status.event.player;
    }
    var geti = function() {
      return player.getCardIndex("hs", card.name, card, 5);
    };
    if (typeof value == "function") {
      result = value(card, player, geti(), method);
    }
    if (typeof value == "number") {
      result = value;
    }
    if (Array.isArray(value)) {
      if (method == "raw") {
        result = value[0];
      }
      var num = geti();
      if (num < value.length) {
        result = value[Math.max(0, num)];
      } else {
        result = value[value.length - 1];
      }
    }
    result = game.checkMod(player, card, result, "aiValue", player);
    return result;
  }
  equipResult(player, target, name) {
    let card = name;
    if (typeof name === "string") {
      card = { name };
    } else {
      const itemtype = get.itemtype(card);
      if (itemtype !== "card" && itemtype !== "vcard") {
        card = get.card();
      }
    }
    let value1 = get.equipValue(card, target), value2 = 0;
    if (!target.canEquip(card)) {
      if (!target.canEquip(card, true)) {
        return 0;
      }
      let current = target.getVEquip(card);
      if (current && current != card) {
        value2 = get.equipValue(current, target);
        if (value2 > 0 && !target.needsToDiscard() && !get.tag(card, "valueswap")) {
          return 0;
        }
      }
    }
    return Math.max(0, value1 - value2) / 5;
  }
  equipValue(card, player) {
    player = player ?? get.owner(card) ?? get.player();
    if (get.itemtype(card) === "card") {
      card = player.getVCards("e").find((vcard) => vcard.cards?.includes(card)) ?? card;
    }
    var info = get.info(card, false);
    if (!info.ai) {
      return 0;
    }
    var value = info.ai.equipValue;
    if (value == void 0) {
      if (info.ai.basic && info.ai.basic.equipValue != void 0) {
        value = info.ai.basic.equipValue;
      } else {
        return 0;
      }
    }
    if (typeof value == "number") {
      return value;
    }
    if (typeof value == "function") {
      return value(card, player, null, "raw2");
    }
    return 0;
  }
  equipValueNumber(card) {
    var info = get.info(card);
    if (info.ai) {
      if (typeof info.ai.equipValue == "number") {
        return info.ai.equipValue;
      }
      if (info.ai.basic && typeof info.ai.basic.equipValue == "number") {
        return info.ai.basic.equipValue;
      }
    }
    return 0;
  }
  disvalue(card, player) {
    return -get.value(card, player);
  }
  disvalue2(card, player) {
    return -get.value(card, player, "raw");
  }
  skillthreaten(skill, player, target) {
    if (!lib.skill[skill]) {
      return 1;
    }
    if (!lib.skill[skill].ai) {
      return 1;
    }
    var threaten = lib.skill[skill].ai.threaten;
    if (typeof threaten == "number") {
      return threaten;
    }
    if (typeof threaten == "function") {
      player = player || _status.event.player;
      target = target || player;
      return threaten(player, target);
    }
    return 1;
  }
  cacheOrder(item) {
    let cache = CacheContext.requireCacheContext();
    return cache.get.order(item);
  }
  /**
   * @returns { number }
   */
  order(item, player = get.player() || game.me) {
    let cache = CacheContext.requireCacheContext();
    var info = get.info(item);
    if (!info) {
      return -1;
    }
    var aii = info.ai;
    var order;
    if (aii && aii.order) {
      order = aii.order;
    } else if (aii && aii.basic) {
      order = aii.basic.order;
    }
    if (order == void 0) {
      return -1;
    }
    var num = order;
    if (typeof order == "function") {
      num = order(item, player);
    }
    if (typeof item == "object" && player) {
      num = game.checkMod(player, item, num, "aiOrder", player);
    }
    return num;
  }
  result(item, skill) {
    var result;
    var info = get.info(item);
    if (info.ai) {
      result = get.copy(info.ai.result);
    }
    if (typeof result == "function") {
      result = result(item);
    }
    if (!result) {
      result = {};
    }
    if (skill) {
      var info2 = get.info(skill);
      if (info2.ai) {
        info2 = info2.ai.result;
        for (var i in info2) {
          result[i] = info2[i];
        }
      }
    }
    return result;
  }
  cacheEffectUse(target, card, player, player2, isLink) {
    let cache = CacheContext.requireCacheContext();
    return cache.get.effect_use(target, card, player, player2, isLink);
  }
  /**
   * 计算使用牌或技能时的AI效果分值。
   *
   * 与`effect`类似，但会优先读取`player_use`和`target_use`作为使用阶段的基础收益；
   * 随后叠加发动者和目标的技能修正、目标威胁度、血量、手牌数，以及自然伤害的连环传导收益。
   * 数值越高，表示该使用行为对评估立场越有利；数值越低，表示越不利。
   *
   * @param { Player } [target] - 被作用的目标；无目标牌可省略
   * @param { string | Card | VCard | CardBaseUIData } [card] - 要评估的牌、虚拟牌、技能名或可被当前事件推断的对象
   * @param { Player } [player] - 牌或技能的发动者；省略时取当前事件的玩家
   * @param { Player } [player2] - 评估立场；省略时以`player`立场评估
   * @param { boolean | Record<string, any> } [linking] - 是否正在计算连环传导，或传导计算时携带的上下文
   * @returns { number } 综合态度、技能和状态修正后的AI效果分值
   */
  effect_use(target, card, player, player2, linking) {
    const cache = CacheContext.requireCacheContext();
    const event = _status.event;
    let eventskill = null;
    if (player === void 0) {
      player = _status.event.player;
    }
    if (card && typeof card === "object" && "name" in card) {
      card = get.autoViewAs(card);
    }
    if (typeof card !== "string" && (typeof card !== "object" || !card.name)) {
      const skillinfo = get.info(event.skill);
      if (event.skill && skillinfo.viewAs === void 0) {
        card = _status.event.skill;
      } else {
        card = get.card();
        if (skillinfo && skillinfo.viewAs && card.name === skillinfo.viewAs.name) {
          eventskill = event.skill;
        }
      }
    }
    const cardInfo = get.info(card);
    if (typeof card === "object" && cardInfo && cardInfo.changeTarget) {
      const targets = [target];
      cardInfo.changeTarget(player, targets);
      let eff = 0;
      for (const currentTarget of targets) {
        eff += cache.get.effect(currentTarget, card, player, player2, linking);
      }
      return eff;
    }
    const result = get.result(card, eventskill);
    let result1 = result.player_use || result.player;
    let result2 = result.target_use || result.target;
    if (typeof result1 === "function") {
      result1 = result1(player, target, card, linking);
    }
    if (typeof result2 === "function") {
      result2 = result2(player, target, card, linking);
    }
    if (typeof result1 !== "number") {
      result1 = 0;
    }
    if (typeof result2 !== "number") {
      result2 = 0;
    }
    let temp1;
    let temp2;
    let temp3;
    let temp01 = 0;
    let temp02 = 0;
    let threaten = 1;
    const skills1 = player.getSkills().concat(lib.skill.global);
    game.expandSkills(skills1);
    let zerotarget = false;
    let zeroplayer = false;
    for (const skill of skills1) {
      const info = get.info(skill);
      if (!info) {
        throw new Error(`${skill}不存在的技能`);
      }
      temp1 = info.ai;
      if (temp1 && typeof temp1.effect === "object" && typeof temp1.effect.player_use === "function") {
        temp1 = cache.delegate(temp1.effect).player_use(card, player, target, result1, linking);
      } else if (temp1 && typeof temp1.effect === "object" && typeof temp1.effect.player === "function") {
        temp1 = cache.delegate(temp1.effect).player(card, player, target, result1, linking);
      } else {
        temp1 = void 0;
      }
      if (typeof temp1 === "object") {
        if (temp1.length === 2 || temp1.length === 4) {
          result1 *= temp1[0];
          temp01 += temp1[1];
        }
        if (temp1.length === 4) {
          result2 *= temp1[2];
          temp02 += temp1[3];
        }
      } else if (typeof temp1 === "number") {
        result1 *= temp1;
      } else if (temp1 === "zeroplayer") {
        zeroplayer = true;
      } else if (temp1 === "zerotarget") {
        zerotarget = true;
      } else if (temp1 === "zeroplayertarget") {
        zeroplayer = true;
        zerotarget = true;
      }
    }
    if (target) {
      const skills2 = target.getSkills().concat(lib.skill.global);
      game.expandSkills(skills2);
      for (const skill of skills2) {
        const info = get.info(skill);
        if (!info) {
          throw new Error(`${skill}不存在的技能`);
        }
        temp2 = info.ai;
        if (temp2 && temp2.threaten) {
          temp3 = temp2.threaten;
        } else {
          temp3 = void 0;
        }
        if (temp2 && typeof temp2.effect === "function") {
          if (!player.hasSkillTag("ignoreSkill", true, {
            card,
            target,
            skill,
            isLink: linking
          })) {
            temp2 = cache.delegate(temp2).effect(card, player, target, result2, linking);
          } else {
            temp2 = void 0;
          }
        } else if (temp2 && typeof temp2.effect === "object" && typeof temp2.effect.target_use === "function") {
          if (!player.hasSkillTag("ignoreSkill", true, {
            card,
            target,
            skill,
            isLink: linking
          })) {
            temp2 = cache.delegate(temp2.effect).target_use(card, player, target, result2, linking);
          } else {
            temp2 = void 0;
          }
        } else if (temp2 && typeof temp2.effect === "object" && typeof temp2.effect.target === "function") {
          if (!player.hasSkillTag("ignoreSkill", true, {
            card,
            target,
            skill,
            isLink: linking
          })) {
            temp2 = cache.delegate(temp2.effect).target(card, player, target, result2, linking);
          } else {
            temp2 = void 0;
          }
        } else {
          temp2 = void 0;
        }
        if (typeof temp2 === "object") {
          if (temp2.length === 2 || temp2.length === 4) {
            result2 *= temp2[0];
            temp02 += temp2[1];
          }
          if (temp2.length === 4) {
            result1 *= temp2[2];
            temp01 += temp2[3];
          }
        } else if (typeof temp2 === "number") {
          result2 *= temp2;
        } else if (temp2 === "zeroplayer") {
          zeroplayer = true;
        } else if (temp2 === "zerotarget") {
          zerotarget = true;
        } else if (temp2 === "zeroplayertarget") {
          zeroplayer = true;
          zerotarget = true;
        }
        if (typeof temp3 === "object") {
          temp3 = temp3.target;
        }
        if (typeof temp3 === "function") {
          temp3 = temp3(player, target);
        }
        if (typeof temp3 === "number") {
          threaten *= temp3;
        }
      }
      result2 += temp02;
      result1 += temp01;
      if (typeof card === "object" && !result.ignoreStatus) {
        if (cache.get.attitude(player, target) < 0) {
          result2 *= Math.sqrt(threaten);
        } else {
          result2 *= Math.sqrt(Math.sqrt(threaten));
        }
        if (target.hp === 1) {
          result2 *= 2.5;
        }
        if (target.hp === 2) {
          result2 *= 1.8;
        }
        const countTargetCards = target.countCards("h");
        if (countTargetCards === 0) {
          if (get.tag(card, "respondSha") || get.tag(card, "respondShan")) {
            result2 *= 1.7;
          } else {
            result2 *= 1.5;
          }
        } else if (countTargetCards === 1) {
          result2 *= 1.3;
        } else if (countTargetCards === 2) {
          result2 *= 1.1;
        } else if (countTargetCards >= 3) {
          result2 *= 0.5;
        }
        if (target.hp === 4) {
          result2 *= 0.9;
        } else if (target.hp === 5) {
          result2 *= 0.8;
        } else if (target.hp > 5) {
          result2 *= 0.6;
        }
      }
    } else {
      result2 += temp02;
      result1 += temp01;
      if (typeof card === "object" && !get.info(card)?.notarget) {
        console.warn("计算get.effect_use(", target, card, player, player2, linking, ")时缺少target参数");
      }
    }
    if (zeroplayer) {
      result1 = 0;
    }
    if (zerotarget) {
      result2 = 0;
    }
    let final = 0;
    if (player2) {
      final = result1 * cache.get.attitude(player2, player) + (target ? result2 * cache.get.attitude(player2, target) : 0);
    } else {
      final = result1 * cache.get.attitude(player, player) + (target ? result2 * cache.get.attitude(player, target) : 0);
    }
    if (!linking && target && !zerotarget && get.tag(card, "natureDamage")) {
      const info = get.info(card);
      if (!info || !info.ai || !info.ai.canLink) {
        if (target.isLinked()) {
          game.players.forEach((current) => {
            if (current !== target && current.isLinked()) {
              final += cache.get.effect(current, card, player, player2, { source: target });
            }
          });
        }
      } else {
        let canLink = info.ai.canLink(player, target, card);
        if (canLink) {
          if (typeof canLink !== "object") {
            canLink = {};
          }
          canLink.source = target;
          game.players.forEach((current) => {
            if (current !== target && current.isLinked()) {
              final += cache.get.effect(current, card, player, player2, canLink);
            }
          });
        }
      }
    }
    return final;
  }
  cacheEffect(target, card, player, player2, isLink) {
    let cache = CacheContext.requireCacheContext();
    return cache.get.effect(target, card, player, player2, isLink);
  }
  /**
   * 计算牌或技能对目标的AI效果分值。
   *
   * 该分值会以`player`或`player2`的立场，把牌本身的收益、发动者和目标的技能修正、
   * 目标威胁度、血量、手牌数，以及自然伤害的连环传导收益合并为一个最终数值。
   * 数值越高，表示该行为对评估立场越有利；数值越低，表示越不利。
   *
   * @param { Player } [target] - 被作用的目标；无目标牌可省略
   * @param { string | Card | VCard | CardBaseUIData } [card] - 要评估的牌、虚拟牌、技能名或可被推断为当前事件牌的对象
   * @param { Player } [player] - 牌或技能的发动者；省略时取当前事件的玩家
   * @param { Player } [player2] - 评估立场；省略时以`player`立场评估
   * @param { boolean | Record<string, any> } [linking] - 是否正在计算连环传导，或传导计算时携带的上下文
   * @returns { number } 综合态度、技能和状态修正后的AI效果分值
   */
  effect(target, card, player, player2, linking) {
    const cache = CacheContext.requireCacheContext();
    const event = _status.event;
    let eventskill = null;
    if (player === void 0) {
      player = _status.event.player;
    }
    if (card && typeof card === "object" && "name" in card) {
      card = get.autoViewAs(card);
    }
    if (typeof card !== "string" && (typeof card !== "object" || !card.name)) {
      const skillinfo = get.info(event.skill);
      if (event.skill && skillinfo.viewAs === void 0) {
        card = _status.event.skill;
      } else {
        card = get.card();
        if (skillinfo && skillinfo.viewAs && card.name === skillinfo.viewAs.name) {
          eventskill = event.skill;
        }
      }
    }
    const result = get.result(card, eventskill);
    let result1 = result.player;
    let result2 = result.target;
    if (typeof result1 === "function") {
      result1 = result1(player, target, card, linking);
    }
    if (typeof result2 === "function") {
      result2 = result2(player, target, card, linking);
    }
    if (typeof result1 !== "number") {
      result1 = 0;
    }
    if (typeof result2 !== "number") {
      result2 = 0;
    }
    let temp1;
    let temp2;
    let temp3;
    let temp01 = 0;
    let temp02 = 0;
    let threaten = 1;
    const skills1 = player.getSkills().concat(lib.skill.global);
    game.expandSkills(skills1);
    let zerotarget = false;
    let zeroplayer = false;
    for (const skill of skills1) {
      const info = get.info(skill);
      if (!info) {
        throw new Error(`${skill}不存在的技能`);
      }
      temp1 = info.ai;
      if (temp1 && typeof temp1.effect === "object" && typeof temp1.effect.player === "function") {
        temp1 = temp1.effect.player(card, player, target, result1, linking);
      } else {
        temp1 = void 0;
      }
      if (typeof temp1 === "object") {
        if (temp1.length === 2 || temp1.length === 4) {
          result1 *= temp1[0];
          temp01 += temp1[1];
        }
        if (temp1.length === 4) {
          result2 *= temp1[2];
          temp02 += temp1[3];
        }
      } else if (typeof temp1 === "number") {
        result1 *= temp1;
      } else if (temp1 === "zeroplayer") {
        zeroplayer = true;
      } else if (temp1 === "zerotarget") {
        zerotarget = true;
      } else if (temp1 === "zeroplayertarget") {
        zeroplayer = true;
        zerotarget = true;
      }
    }
    if (target) {
      const skills2 = target.getSkills().concat(lib.skill.global);
      game.expandSkills(skills2);
      for (const skill of skills2) {
        const info = get.info(skill);
        if (!info) {
          throw new Error(`${skill}不存在的技能`);
        }
        temp2 = info.ai;
        if (!temp2) {
          continue;
        }
        if (temp2.threaten) {
          temp3 = cache.delegate(temp2).threaten;
        } else {
          temp3 = void 0;
        }
        if (typeof temp2.effect === "object" && typeof temp2.effect.target === "function") {
          if (!player.hasSkillTag("ignoreSkill", true, {
            card,
            target,
            skill,
            isLink: linking
          })) {
            temp2 = cache.delegate(temp2.effect).target(card, player, target, result2, linking);
          } else {
            temp2 = void 0;
          }
        } else {
          temp2 = void 0;
        }
        if (typeof temp2 === "object") {
          if (temp2.length === 2 || temp2.length === 4) {
            result2 *= temp2[0];
            temp02 += temp2[1];
          }
          if (temp2.length === 4) {
            result1 *= temp2[2];
            temp01 += temp2[3];
          }
        } else if (typeof temp2 === "number") {
          result2 *= temp2;
        } else if (temp2 === "zeroplayer") {
          zeroplayer = true;
        } else if (temp2 === "zerotarget") {
          zerotarget = true;
        } else if (temp2 === "zeroplayertarget") {
          zeroplayer = true;
          zerotarget = true;
        }
        if (typeof temp3 === "function" && temp3(player, target) !== void 0) {
          threaten *= temp3(player, target);
        } else if (typeof temp3 === "object") {
          if (typeof temp3.target === "number") {
            threaten *= temp3;
          } else if (typeof temp3.target === "function" && temp3(player, target) !== void 0) {
            threaten *= temp3(player, target);
          }
        } else if (typeof temp3 === "number") {
          threaten *= temp3;
        }
      }
      result2 += temp02;
      result1 += temp01;
      if (typeof card === "object" && !result.ignoreStatus) {
        if (cache.get.attitude(player, target) < 0) {
          result2 *= Math.sqrt(threaten);
        } else {
          result2 *= Math.sqrt(Math.sqrt(threaten));
        }
        if (target.hp === 1) {
          result2 *= 3;
        }
        if (target.hp === 2) {
          result2 *= 1.8;
        }
        const targetCountCards = target.countCards("h");
        if (targetCountCards === 0) {
          if (get.tag(card, "respondSha") || get.tag(card, "respondShan")) {
            result2 *= 2.1;
          } else {
            result2 *= 1.5;
          }
        }
        if (targetCountCards === 1) {
          result2 *= 1.3;
        } else if (targetCountCards === 2) {
          result2 *= 1.1;
        } else if (targetCountCards > 3) {
          result2 *= 0.5;
        }
        if (target.hp === 4) {
          result2 *= 0.9;
        } else if (target.hp === 5) {
          result2 *= 0.8;
        } else if (target.hp > 5) {
          result2 *= 0.6;
        }
      }
    } else {
      result2 += temp02;
      result1 += temp01;
      if (typeof card === "object" && !get.info(card)?.notarget) {
        console.warn("计算get.effect(", target, card, player, player2, linking, ")时缺少target参数");
      }
    }
    if (zeroplayer) {
      result1 = 0;
    }
    if (zerotarget) {
      result2 = 0;
    }
    let final = 0;
    if (player2) {
      final = result1 * cache.get.attitude(player2, player) + (target ? result2 * cache.get.attitude(player2, target) : 0);
    } else {
      final = result1 * cache.get.attitude(player, player) + (target ? result2 * cache.get.attitude(player, target) : 0);
    }
    if (!linking && target && !zerotarget && get.tag(card, "natureDamage")) {
      const info = get.info(card);
      if (!info || !info.ai || !info.ai.canLink) {
        if (target.isLinked()) {
          game.players.forEach((current) => {
            if (current !== target && current.isLinked()) {
              final += cache.get.effect(current, card, player, player2, { source: target });
            }
          });
        }
      } else {
        let canLink = info.ai.canLink(player, target, card);
        if (canLink) {
          if (typeof canLink !== "object") {
            canLink = {};
          }
          canLink.source = target;
          game.players.forEach((current) => {
            if (current !== target && current.isLinked()) {
              final += cache.get.effect(current, card, player, player2, canLink);
            }
          });
        }
      }
    }
    return final;
  }
  damageEffect(target, player, viewer, nature) {
    if (get.itemtype(nature) == "natures") {
      var natures = get.natureList(nature);
      return natures.map((n) => get.damageEffect(target, player, viewer, n)).reduce((p, c) => p + c, 0) / (natures.length || 1);
    }
    if (!player) {
      player = target;
    }
    if (!viewer) {
      viewer = target;
    }
    var name = "damage";
    if (nature == "fire") {
      name = "firedamage";
    } else if (nature == "thunder") {
      name = "thunderdamage";
    } else if (nature == "ice") {
      name = "icedamage";
    }
    var eff = get.effect(target, { name }, player, viewer);
    if (eff > 0 && target.hujia > 0) {
      return eff / 1.3;
    }
    return eff;
  }
  /**
   * 获取动态变量的实际值。
   *
   * 当source为函数时，使用剩余参数执行该函数并返回结果；否则直接返回source。
   *
   * > 在我看到本体的用法时，我似乎理解了为什么有这种API
   * > 但还是很神金，而且命名也有问题
   *
   * @template T
   * @template { any[] } U
   * @param { T | ((...args: U) => T) } source 动态变量或用于计算动态变量的函数
   * @param { U } args 传给source函数的参数
   * @returns { T } source为函数时返回函数执行结果，否则返回source本身
   */
  dynamicVariable(source, ...args) {
    if (typeof source === "function") {
      return source(...args);
    }
    return source;
  }
  recoverEffect(target, player, viewer) {
    if (target.hp == target.maxHp) {
      return 0;
    }
    if (!player) {
      player = target;
    }
    if (!viewer) {
      viewer = target;
    }
    return get.effect(target, { name: "recover" }, player, viewer);
  }
  buttonValue(button) {
    const card = button.link;
    const player = get.owner(card) || _status.event.player;
    if (player.getCards("j").includes(card)) {
      const vcard = get.autoViewAs({ name: card.viewAs || card.name, cards: [card] }, [card]);
      return get.effect(player, vcard, player, player);
    }
    if (player.getCards("e").includes(card)) {
      const evalue = get.value(card, player);
      if (player.hasSkillTag("noe")) {
        return evalue / 1145141919810;
      }
      return evalue;
    }
    if (!player.getCards("h").includes(card) || player.hasSkillTag("noh")) {
      return 0.1;
    }
    if (!button.classList?.contains("blank")) {
      return get.value(card);
    }
    const nh = player.countCards("h");
    return 3 * Math.exp(-0.2 * nh) + Math.max(0, 4 - nh) * 0.5 + 0.1;
  }
  attitude2(to) {
    return get.attitude(_status.event.player, to);
  }
  /**
   * Get the number of a skill's item's length
   *
   * 获取一个转换技的转换项数
   * @param {string} skill 技能名
   * @param {Player} player
   * @returns {number}
   */
  zhuanhuanItemNum(skill, player) {
    if (!get.is.zhuanhuanji(skill, player)) {
      return 0;
    }
    const info = lib.skill[skill];
    if ("zhuanhuanLimit" in info) {
      const { zhuanhuanLimit } = info;
      if (typeof zhuanhuanLimit === "function") {
        return parseInt(zhuanhuanLimit(skill, player));
      }
      return parseInt(zhuanhuanLimit);
    }
    return 2;
  }
  // /**
  //  *
  //  * 根据id获取一个特殊名词的翻译
  //  * @param {string} id 特殊名词在lib.poptipMap的id
  //  * @returns {string}
  //  */
  // poptipName(id) {
  // 	return lib.poptip.getName(id);
  // }
  // /**
  //  *
  //  * 根据id获取一个特殊名词的解释
  //  * @param {string} id 特殊名词在lib.poptipMap的id
  //  * @returns {string}
  //  */
  // poptipInfo(id) {
  // 	return lib.poptip.getInfo(id);
  // }
  /**
   * @overload
   * @param {string} poptip 特殊名词的id/技能id/卡牌id
   * @returns {string}
   */
  /**
   * @overload
   * @param {object} poptip
   * @param {string} poptip.id 对应特殊名词id
   * @param {string} poptip.type 特殊名词的类型
   * @param {string} poptip.name 特殊名词
   * @param {string} [poptip.info] 对应解释
   * @param {string | ((dialog: Dialog, poptip: string) => Dialog)} [poptip.dialog] 自定义框
   * @returns {string}
   */
  /**
   * 生成一个超链接格式用于查看特殊名词的解释
   * @param {string | object} poptip
   * @returns {string}
   */
  poptip(poptip) {
    return lib.poptip.getElement(poptip);
  }
  /**
   * 获取角色原皮对应的图片路径
   * @param { string } name
   * @returns {string | null}
   */
  skinPath(name) {
    if (!name) {
      return null;
    }
    let src, ext = ".jpg", subfolder = "default";
    let dbimage = null, extimage = null, modeimage = null, nameinfo = get.character(name), gzbool = false;
    if (nameinfo.skinPath) {
      if (nameinfo.skinPath.startsWith("ext:")) {
        return nameinfo.skinPath.replace(/^ext:/, "extension/");
      }
      return nameinfo.skinPath;
    }
    const mode = get.mode();
    if (lib.characterPack[`mode_${mode}`] && lib.characterPack[`mode_${mode}`][name]) {
      if (mode === "guozhan") {
        if (name.startsWith("gz_shibing")) {
          name = name.slice(3, 11);
        } else {
          if (lib.config.mode_config.guozhan.guozhanSkin && nameinfo && nameinfo.hasSkinInGuozhan) {
            gzbool = true;
          }
          name = name.slice(3);
        }
      } else {
        modeimage = mode;
      }
    } else if (name.includes("::")) {
      name = name.split("::");
      modeimage = name[0];
      name = name[1];
    }
    let imgPrefixUrl;
    if (!modeimage && nameinfo) {
      if (nameinfo.img) {
        imgPrefixUrl = nameinfo.img;
      } else if (nameinfo.trashBin) {
        for (const value of nameinfo.trashBin) {
          if (value.startsWith("img:")) {
            imgPrefixUrl = value.slice(4);
            break;
          } else if (value.startsWith("ext:")) {
            extimage = value;
            break;
          } else if (value.startsWith("db:")) {
            dbimage = value;
            break;
          } else if (value.startsWith("mode:")) {
            modeimage = value.slice(5);
            break;
          } else if (value.startsWith("character:")) {
            name = value.slice(10);
            break;
          }
        }
      }
    }
    if (imgPrefixUrl) {
      src = imgPrefixUrl;
    } else if (extimage) {
      src = extimage.replace(/^ext:/, "extension/");
    } else if (dbimage) {
      src = dbimage.slice(3);
    } else if (modeimage) {
      src = `image/mode/${modeimage}/character/${name}${ext}`;
    } else {
      src = `image/character/${gzbool ? "gz_" : ""}${name}${ext}`;
    }
    return `${src.split("/").slice(0, -2).join("/")}/skin/${name}/`;
  }
  /**
   * 将URL转换成相对于无名杀根目录的路径
   *
   * ---
   *
   * 在无名杀正式过渡到http协议前，无名杀的路径在不同端拥有不同的情况:
   * - 网页端: 除了`db`外，没任何可能
   * - 电脑端(electron): 和`node.js`保持一致
   * - 手机端(cordova): 需要使用`cordova`的`cordova-plugin-file`插件实现，有较为严格的限制
   *
   * 故之前的路径API基本如下:
   * - 网页端完全不考虑
   * - 使用`lib.assetURL + <relative path>`的形式，其中`lib.assetURL`的值为:
   *   - 在网页端和电脑端为空字符串
   *   - 在手机端为无名杀包的`externalApplicationStorageDirectory`里（也就是`Android/data/<app-id>/`）
   *
   * 现在无名杀即将踏入http协议，也早已用上了ES Module，故活用`import.meta.url`来提供路径理应被重视，`URL`也理应成为路径的主要构成
   *
   * 然而由于之前的API混乱且针对多端有不同的情况，故需要提供函数，来方便提供调用旧API的情况
   *
   * @param {URL} url - 需要转换的URL对象
   * @param {boolean} [addAssetURL=false] - 是否需要在函数内加上`lib.assetURL`，
   * 默认为`false`，当为`true`时会在协议为`file`时增加`lib.assetURL`
   * @returns {string}
   *
   * @example
   * // 当前文件以"noname/get/index.js"举例
   * let parsedPath = get.relativePath(import.meta.url, true);
   * console.assert(parsedPath == `${lib.assetURL}noname/get/index.js`);
   */
  relativePath(url, addAssetURL = false) {
    let base = lib.path.relative(decodeURI(rootURL.pathname), decodeURI(url.pathname));
    if (addAssetURL && rootURL.protocol == "file:") {
      base = `${lib.assetURL}${base}`;
    }
    return base;
  }
  /**
   * 通过`FileReader`，将Blob转换成对应内容的[Data URL](https://developer.mozilla.org/zh-CN/docs/Web/HTTP/Basics_of_HTTP/Data_URLs)
   *
   * @async
   * @param {Blob} blob - 需要转换的内容
   * @returns {Promise<URL>} 对应Blob内容的
   *
   * @example
   * let text = "Hello, World!";
   * console.assert(btoa(text) === "SGVsbG8sIFdvcmxkIQ==");
   *
   * let blob = new Blob([text], { type: "text/plain" });
   * let url = await get.dataUrlAsync(blob);
   * console.assert(url.href === "data:text/plain;base64,SGVsbG8sIFdvcmxkIQ==");
   */
  dataUrlAsync(blob) {
    return new Promise((resolve, reject) => {
      let fileReader = new FileReader();
      fileReader.onload = resolve;
      fileReader.onerror = reject;
      fileReader.readAsDataURL(blob);
    }).then((event) => new URL(event.target.result));
  }
  /**
   * 通过`Get#blobFromUrl`读取data URL的内容，转换成Blob后返回生成的blob URL
   *
   * > 实际上所有的URL都能通过此方法读取
   *
   * 该方法具有缓存，同一data URL仅会返回同一blob URL
   *
   * 该方法相比`get.objectURL`，会保留文件的类型
   *
   * ---
   *
   * > 其实我不确定`get.objectURL`是否有实际意义上的需求，我也不确定`get.objectURL`不保留类型是否是刚需，但既然原先就存在，那么就不要动
   *
   * @async
   * @param {string | URL} dataUrl - 需要转换的data URL
   * @returns {Promise<URL>}
   */
  async objectUrlAsync(dataUrl) {
    let dataString = dataUrl instanceof URL ? dataUrl.href : dataUrl;
    const objectURLMap = lib.objectURL;
    if (objectURLMap.has(dataString)) {
      return new URL(objectURLMap.get(dataString));
    }
    let blob = await this.blobFromUrl(dataUrl);
    const objectURL = URL.createObjectURL(blob);
    objectURLMap.set(dataString, objectURL);
    return new URL(objectURL);
  }
  /**
   * 读取给定的URL，将其中的内容转换成Blob
   *
   * 在File协议下通过无名杀自带的文件处理函数读取内容，其他协议通过`fetch`读取内容
   *
   * @async
   * @param {string | URL} url - 需要读取的URL
   * @returns {Promise<Blob>}
   */
  blobFromUrl(url) {
    let link = url instanceof URL ? url : new URL(url);
    return link.protocol == "file:" ? game.promises.readFile(get.relativePath(link)).then((buffer) => new Blob([buffer])) : fetch(link).then((response) => response.blob());
  }
  /**
   *
   * @param {[majorVersion: number, minorVersion: number, patchVersion: number]} require 需求的版本号
   * @param {[majorVersion: number, minorVersion: number, patchVersion: number]} current 浏览器环境本身的版本号
   * @returns
   */
  checkVersion(require2, current) {
    if (current.length > require2.length) {
      current.length = require2.length;
    }
    let flag = false;
    for (let i = 0; i < current.length; ++i) {
      if (isNaN(current[i])) {
        flag = true;
        continue;
      }
      if (flag) {
        return false;
      }
      if (require2[i] > current[i]) {
        return false;
      }
      if (current[i] > require2[i]) {
        return true;
      }
    }
    return true;
  }
  /**
   * 获取当前内核版本信息
   *
   * 目前仅考虑`chrome`, `firefox`和`safari`三种浏览器的信息，其余均归于其他范畴
   *
   * > 其他后续或许会增加，但`IE`永无可能
   *
   * @returns {["firefox" | "chrome" | "safari" | "other", number, number, number]}
   */
  coreInfo() {
    if (typeof window.process != "undefined" && typeof window.process.versions == "object") {
      if (window.process.versions.chrome) {
        return parseVersion("chrome", window.process.versions.chrome);
      }
    }
    if (typeof navigator.userAgentData != "undefined") {
      const userAgentData = navigator.userAgentData;
      if (userAgentData.brands && userAgentData.brands.length) {
        const brand = userAgentData.brands.find(({ brand: brand2 }) => {
          let str = brand2.toLowerCase();
          return str.includes("chrome") || str.includes("chromium");
        });
        if (brand) {
          return ["chrome", parseInt(brand.version), 0, 0];
        }
      }
    }
    const regex = /(firefox|chrome|safari)\/(\d+(?:\.\d+)+)/;
    let result = userAgentLowerCase.match(regex);
    if (result == null) {
      return ["other", NaN, NaN, NaN];
    }
    if (result[1] !== "safari") {
      return parseVersion(result[1], result[2]);
    }
    if (/macintosh/.test(userAgentLowerCase)) {
      result = userAgentLowerCase.match(/version\/(\d+(?:\.\d+)+).*safari/);
      if (result == null) {
        return ["other", NaN, NaN, NaN];
      }
    } else {
      let safariRegex = /(?:iphone|ipad); cpu (?:iphone )?os (\d+(?:_\d+)+)/;
      result = userAgentLowerCase.match(safariRegex);
      if (result == null) {
        return ["other", NaN, NaN, NaN];
      }
    }
    return parseVersion("safari", result[1]);
    function parseVersion(coreName, versions) {
      const [major, minor, patch] = versions.split(".");
      const majorVersion = parseInt(major);
      if (Number.isNaN(majorVersion)) {
        return [coreName, NaN, NaN, NaN];
      }
      return [coreName, majorVersion, parseInt(minor) || 0, parseInt(patch) || 0];
    }
  }
}
function freezeSlot(obj, key) {
  const descriptor = Reflect.getOwnPropertyDescriptor(obj, key);
  if (!descriptor) {
    return;
  }
  descriptor.writable = false;
  descriptor.configurable = false;
  Reflect.defineProperty(obj, key, descriptor);
}
freezeSlot(Get.prototype, "isFunctionBody");
freezeSlot(Get.prototype, "pureFunctionStr");
freezeSlot(Get.prototype, "funcInfoOL");
freezeSlot(Get.prototype, "infoFuncOL");
addDict(dictionary);
let get = new Get();
let setGet = (instance) => {
  get = instance || new Get();
  if (lib.config.dev) {
    window.get = get;
  }
};
export {
  Get,
  Is,
  Promises,
  get,
  setGet
};
