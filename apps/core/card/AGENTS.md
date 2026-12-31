# AGENTS.md (卡牌包开发规范)

## 文件组织

- 修改前先查看目标卡牌包的入口与现有结构；当前卡牌包通常为导出 `export const type = "card"` 与默认对象（`@type { importCardConfig }`）的模块，包含 `card`、`skill`、`translate`、`list` 等配置。
- 若存在拆分后的卡牌包子目录，仅允许引用该卡牌包自身的内部文件。

## 依赖边界

- 访问本体仅允许通过 `"noname"` 入口导入，禁止直接引用 `noname/` 内部模块（既有历史引用视为待清理存量，禁止新增或效仿）。
- 禁止直接导入或访问 `character/`、`mode/` 目录下的文件。卡牌配置中的 `mode` 等元数据字段仍按既有方式声明，不得改为跨目录文件引用。

## 技能定义与迁移

- 卡牌包可包含装备技、全局技等技能定义，须按 [技能格式规范](../../../docs/lib-skill-format.md) 编写。触发技可按需用 `cost` 与 `content` 拆分费用和效果，`cost` 并非必填。
- 修改现有技能时，优先在变更范围内将其旧版 `content` 迁移为 Async Content，并遵循 [Step 迁移指南](../../../docs/step-to-async-guide.md)。
- 将 `direct` 技能迁移为 `cost` 写法时，查阅 [direct 迁移指南](../../../docs/direct-to-cost-guide.md)。

## 结算验证

- 修复卡牌效果或卡牌技能问题时，须按原始复现场景逐项核对触发时机、目标合法性、费用支付、子事件顺序与最终结算结果。
