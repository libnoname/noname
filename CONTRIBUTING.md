# 贡献指南

感谢你参与无名杀的开发。在开始贡献前，请先阅读本指南；更通用的 Git 与 Pull Request 操作可参考[现有 Wiki 规范](https://github.com/libnoname/noname/wiki/%E3%80%8A%E6%97%A0%E5%90%8D%E6%9D%80%E3%80%8B%E9%A1%B9%E7%9B%AE-Pull-Request-%E6%8F%90%E4%BA%A4%E8%A7%84%E8%8C%83)。

## 贡献流程

1. 从最新的 `main` 分支创建工作分支。
2. 让每个分支和 Pull Request 只处理一个明确的主题，避免夹带无关的重构、格式化或清理。
3. 完成修改后运行必要的检查，并通过实际使用路径验证行为。
4. 向 `main` 分支提交 Pull Request，说明变更内容和验证方式。
5. 耐心等待审查，及时回应问题；根据审查意见修改后，应重新执行相关检查。

如果变更有对应的功能请求、错误报告或讨论，建议先创建或查找相关 issue，并在 Pull Request 中使用 `Closes #123`、`Fixes #123` 或普通链接进行关联。issue 用于记录需求背景、问题原因和讨论过程；Pull Request 应重点说明最终改了什么。

## 环境与架构

- 使用 pnpm >= 9。核心引擎支持 Node.js `^20.19.0 || >=22.12.0`，桌面端和移动端开发要求 Node.js >= 22.12.0。
- 浏览器端兼容 Chromium >= 91 和 Safari >= 16.4；桌面端支持 Windows、Linux（x64）及 macOS（x64、arm64）；移动端支持 Android 和 iOS。
- 游戏业务归属 `apps/core/`；`apps/electron/` 和 `apps/mobile/` 仅负责宿主容器与原生能力桥接。
- 网络传输、文件系统抽象和动态编译等通用能力放在 `packages/`，不要在业务模块中重复实现。
- 新增子项目须放在 `apps/` 或 `packages/` 下并确保被 `pnpm-workspace.yaml` 覆盖，在 `package.json` 中声明 `"type": "module"` 且提供 `lint` 脚本，同时继承根目录 `tsconfig.json`。

## 变更范围

一个 Pull Request 应保持单一目的。尤其是：

- `feat` 与 `fix` 不得混在同一提交、分支或 Pull Request 中。
- 实现功能时发现的独立问题，应另开 `fix` Pull Request 处理。
- 修复问题须定位根因，不要顺手修改与当前目标无关的代码、注释或格式。
- 与主要变更直接相关的文档可以随对应 Pull Request 一并提交，不视为混合 `feat` 与 `fix`。

## 编码规范

- 遵循根目录 ESLint、Prettier 和 EditorConfig 配置；JS、TS、Vue 文件使用 UTF-8、LF、Tab 缩进并保留分号。
- 修改前先阅读目标实现与直接调用方。
- 新增公共 API 或复杂事件方法时，使用 JSDoc 说明用途、参数类型与返回值；注释应聚焦设计原因或时序约束，不要重复代码本身。
- 设计说明与迁移指南放在 `docs/`；修改公共 API 或事件签名时，须同步更新相关文档和 TypeScript 类型定义。
- 涉及核心模块边界与联机序列化时：
  - 内置扩展位于 `apps/core/extension/`，须通过公开 API 接入，禁止直接修改引擎私有状态；禁止在引擎层硬编码具体业务。
  - `lib`、`game`、`get`、`ui`、`ai`、`_status` 对应的类文件及模式补丁类文件（如 `mode/*/src/patch/`），顶层仅保留目标类和原有入口所需的单例导出，禁止新增模块级辅助函数、变量或私有类。
  - 联机模式下序列化回调函数时会丢失模块闭包。因此，含回调的 `card`、`skill`、`dynamicTranslate` 等业务文件顶层仅允许导出目标对象或数组，禁止额外定义常量、变量或辅助函数；纯数据与翻译文件不受此限。
- 涉及子包服务时：
  - `@noname/fs`：所有请求传入的文件路径都须经过统一的 `ensureSafe` 校验，保留目录分隔符边界；修改启动参数时同步核对 `scripts/dev.ts` 与根目录 `package.json` 的 `serve` 命令，修改接口时核对 `apps/core/noname/init/browser.js`。
  - `@noname/server`：状态由各服务实例独立维护，关闭连接或停止服务时完整清理定时器与关联状态；修改消息协议时核对 `apps/core/noname/library/index.js`，并保留转发消息和关闭成员连接时对目标连接所属房主的校验。

### 编写武将

修改前先查看目标武将包的入口与现有分工，确认武将、技能、翻译及资源的注册方式。采用多文件拆分的武将包，武将定义放在 `character.js`，技能逻辑放在 `skill.js`，静态翻译与动态描述分别放在 `translate.js` 和 `dynamicTranslate.js`。涉及语音或皮肤时，可分别查阅 [语音指南](./docs/audio-guide.md) 和 [皮肤指南](./docs/skin-guide.md)。

新增或重写技能的 `content` 时，必须使用 `Async Content`，显式声明 `event`、`trigger` 和 `player` 参数：

```js
async content(event, trigger, player) {
	await player.draw(2);
}
```

编写技能时请注意：

- 禁止新增 `Step Content`。修改现有技能时，优先在变更范围内将其旧版 `content` 迁移为 `Async Content`。
- 后续逻辑依赖子事件的返回值、结算后状态或执行顺序时，必须 `await`（例如先 `await player.draw(2)`，再读取摸牌后的手牌）。
- 调用 `event.insertAfter(...)`、`player.insertPhase(...)` 等调度方法时，不要在当前事件中盲目 `await`。
- `Async Content` 中禁止使用 `event.goto()` 或 `event.redo()` 改写控制流，循环应使用原生 `while` 或 `for`。
- 需要分段等待整个事件队列结算时，按迁移指南使用 `Array Content`。
- 触发技可按需用 `cost` 与 `content` 拆分费用和效果，`cost` 并非必填。

相关写法请阅读：

- [Async 章节](./docs/async-guide.md)
- [lib.skill 格式速查](./docs/lib-skill-format.md)
- [Step 迁移指南](./docs/step-to-async-guide.md)
- [direct 迁移指南](./docs/direct-to-cost-guide.md)

调用支持对象参数的 `Player` 事件方法时，必须使用具名对象参数，禁止混用旧式不定长位置参数：

```js
await player.gain({
	cards,
	source,
	animate: "giveAuto",
});
```

`draw(2)`、`damage(2)`、`recover(1)`、`loseMaxHp(1)` 和 `gainMaxHp(1)` 等文档明确支持的单数字简写可以继续使用。若方法要求首参数为位置参数，保留该参数并将后续配置放入第二个对象参数，具体以类型声明和文档为准：

- [Player 事件的对象参数](./docs/player-event-object-parameters.md)
- [从不定参数迁移到对象参数](./docs/player-event-object-parameters-migration.md)
- [Player 类型声明](./apps/core/noname/library/element/Player/type.d.ts)

## Pull Request 标题

Pull Request 标题必须遵循 [Conventional Commits](https://www.conventionalcommits.org/zh-hans/)：

```text
<type>: <内容>
<type>(<scope>): <内容>
```

`scope` 可选，用于说明受影响的模块。当前允许的 `type` 与仓库检查配置保持一致：

| 类型       | 用途                             |
| ---------- | -------------------------------- |
| `build`    | 构建系统或依赖相关变更           |
| `feat`     | 新增功能或内容                   |
| `fix`      | 修复错误                         |
| `docs`     | 仅修改文档                       |
| `style`    | 不影响逻辑的格式调整             |
| `refactor` | 不新增功能、不修复错误的代码重构 |
| `perf`     | 性能优化                         |
| `test`     | 新增或修改测试                   |
| `chore`    | 日常维护                         |
| `ci`       | 持续集成配置或脚本变更           |
| `revert`   | 撤销已有变更                     |

标题应简洁说明变更内容，不要把需求背景或问题原因写进标题。例如：

```text
feat(character): 添加武将张三及其技能
fix(card): 修复装备牌结算次数错误
docs: 补充对象参数迁移说明
```

Pull Request 中的单个 commit 不作额外的格式强制要求，但提交信息应清晰、有意义。

## Pull Request 说明

Pull Request 描述建议至少包含：

- **变更内容**：列出实际新增、修改或删除的内容。
- **验证方式**：说明执行过的命令和手动验证场景。
- **关联 issue**：如有，使用 issue 编号或链接关联。

需求动机、问题原因和方案讨论应优先记录在 issue 中，避免在 Pull Request 中重复大段背景说明。涉及界面变化时，建议提供截图或录屏。

## 提交前检查

在仓库根目录按变更范围执行检查与构建：

- 全仓规范检查：`pnpm lint`；全量构建：`pnpm build`；本地联调：`pnpm dev`。
- 核心引擎：`pnpm -F noname lint` 和 `pnpm -F noname lint:prettier` 仅覆盖 `noname/**`。修改 `apps/core/character/`、`apps/core/card/`、`apps/core/mode/` 等业务代码时，须对改动文件执行 `pnpm eslint <路径>` 和 `pnpm prettier -c <路径>`。类型检查执行 `pnpm -F noname build:types`，连同工作区依赖一并构建执行 `pnpm -F "noname..." build`。
- 桌面端构建：`pnpm -F @noname/electron build`；移动端同步须先执行 `pnpm build` 生成 `dist/`，再执行 `pnpm -F @noname/mobile sync`。
- 子包检查与构建：`pnpm -F @noname/fs lint` / `build`、`pnpm -F @noname/server lint` / `build`。
- 不对文档执行格式检查。

验证以运行时端到端验证为主，禁止新增单元测试项目或用例。修复缺陷时应按真实复现场景设计最小验证路径；修复技能问题时，须逐项核对触发时机、费用支付、子事件顺序与最终结算结果。

提交 Pull Request 前确认：

- [ ] 分支基于最新的 `main`，变更中没有无关内容。
- [ ] Pull Request 标题符合 Conventional Commits。
- [ ] `feat` 与 `fix` 未混在同一提交、分支或 Pull Request 中。
- [ ] 新增或重写的技能 `content` 使用了 `Async Content`，修改现有技能时已在变更范围内优先迁移旧版 `content`。
- [ ] 武将代码中的 `Player` 事件调用遵循对象参数规范。
- [ ] 修改公共 API 或事件签名时，已同步更新相关文档和 TypeScript 类型定义。
- [ ] 已运行与改动范围匹配的检查命令（修改 `character/`、`card/`、`mode/` 等业务文件时已单独检查改动文件），并完成运行时端到端验证。
- [ ] 已在描述中写明变更内容和验证方式，并在存在相关 issue 时完成关联。
