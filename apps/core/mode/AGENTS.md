# AGENTS.md (模式开发规范)

## 文件组织

- 修改前先查看目标模式的入口与现有结构（如单文件模式 `identity.js` 或多文件模式 `guozhan/index.js`）。入口须导出 `export const type = "mode"` 与默认对象（`@type { importModeConfig }`），集中管理模式初始化、胜利条件、专属规则以及模式自带的武将、卡牌、技能、翻译与补丁。
- 多文件模式（如 `guozhan/`）允许在其自身目录内拆分 `src/character/`、`src/card/`、`src/skill/`、`src/translate/`、`src/patch/` 等子模块并相互引用。
- 涉及模式专属武将的语音或皮肤时，分别查阅 [语音指南](../../../docs/audio-guide.md) 和 [皮肤指南](../../../docs/skin-guide.md)。

## 依赖边界

- 访问本体仅允许通过 `"noname"` 入口导入，禁止直接引用 `noname/` 内部模块（既有历史引用视为待清理存量，禁止新增或效仿）。
- 禁止直接导入或访问顶层 `card/`、`character/` 目录或其他模式的文件；模式自身目录内的配套子模块除外。

## 技能定义与迁移

- 模式可定义专属技能（含模式内武将、卡牌技能），须按 [技能格式规范](../../../docs/lib-skill-format.md) 编写。触发技可按需用 `cost` 与 `content` 拆分费用和效果，`cost` 并非必填。
- 修改现有技能时，优先在变更范围内将其旧版 `content` 迁移为 Async Content，并遵循 [Step 迁移指南](../../../docs/step-to-async-guide.md)。
- 将 `direct` 技能迁移为 `cost` 写法时，查阅 [direct 迁移指南](../../../docs/direct-to-cost-guide.md)。

## 结算验证

- 修复模式规则、专属武将或卡牌技能问题时，须按原始复现场景逐项核对模式初始化、触发时机、费用支付、子事件顺序、胜负判定与最终结算结果。
