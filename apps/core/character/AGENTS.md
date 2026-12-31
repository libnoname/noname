# AGENTS.md (武将包开发规范)

## 文件组织

- 修改前先查看目标武将包的入口与现有分工，确认武将、技能、翻译及资源的注册方式。
- 采用多文件拆分的武将包，武将定义放在 `character.js`，技能逻辑放在 `skill.js`，静态翻译与动态描述分别放在 `translate.js` 和 `dynamicTranslate.js`。
- 涉及语音或皮肤时，分别查阅 [语音指南](../../../docs/audio-guide.md) 和 [皮肤指南](../../../docs/skin-guide.md)。

## 依赖边界

- 访问本体仅允许通过 `"noname"` 入口导入，禁止直接引用 `noname/` 内部模块（既有历史引用视为待清理存量，禁止新增或效仿）。
- 禁止直接导入或访问顶层 `card/`、`mode/` 目录下的文件；武将包自身目录内的配套文件（如包内 `card.js`）除外。

## 技能定义与迁移

- 按 [技能格式规范](../../../docs/lib-skill-format.md) 定义技能。触发技可按需用 `cost` 与 `content` 拆分费用和效果，`cost` 并非必填。
- 修改现有技能时，优先在变更范围内将其旧版 `content` 迁移为 Async Content，并遵循 [Step 迁移指南](../../../docs/step-to-async-guide.md)。
- 将 `direct` 技能迁移为 `cost` 写法时，查阅 [direct 迁移指南](../../../docs/direct-to-cost-guide.md)。

## 结算验证

- 修复技能问题时，须按原始复现场景逐项核对触发时机、费用支付、子事件顺序与最终结算结果。
