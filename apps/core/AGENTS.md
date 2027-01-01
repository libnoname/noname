# AGENTS.md (游戏核心开发规范)

## 模块边界

- 武将包位于 [character/](character/AGENTS.md)，卡牌属性及使用结算位于 [card/](card/AGENTS.md)，模式初始化、胜利条件和专属规则位于 [mode/](mode/AGENTS.md)。禁止在引擎层硬编码具体业务。
- `card/`、`character/`、`mode/` 与本体 `noname/` 相互独立：前三者只能通过 `"noname"` 入口访问本体（如 `import { lib, game, ui, get, ai, _status } from "noname"`），禁止通过相对路径或子路径导入 `noname/` 内部模块；`card/`、`character/`、`mode/` 之间禁止互相直接导入或访问；`noname/` 禁止直接导入或访问这三个目录。
- 既有代码中的跨模块引用属于待清理的存量问题，修改时禁止新增或效仿同类依赖，也不要在无关任务中顺手重构。
- `noname/` 下：`game/` 负责事件调度，`get/` 负责只读查询，`ui/` 负责界面交互，`ai/` 负责决策评估，`library/` 负责基础对象与数据注册。
- 内置扩展位于 `extension/`，须通过公开 API 接入，禁止直接修改引擎私有状态。

## 技能与事件调度

- 新增或重写技能的 `content` 必须采用 [Async Content](../../docs/async-guide.md)，显式声明 `async content(event, trigger, player)`；禁止新增 Step Content。
- 后续逻辑依赖子事件的返回值、结算后状态或执行顺序时，必须 `await`（例如先 `await player.draw(2)`，再读取摸牌后的手牌）。
- 调用 `event.insertAfter(...)`、`player.insertPhase(...)` 等调度方法时，不要在当前事件中盲目 `await`。
- Async Content 中禁止使用 `event.goto()` 或 `event.redo()` 改写控制流，循环应使用原生 `while` 或 `for`。
- 需要分段等待整个事件队列结算时，按 [Step 迁移指南](../../docs/step-to-async-guide.md) 使用 Array Content。

## Player 事件参数

- 支持对象参数的方法须使用具名对象传递上下文，禁止混用旧式不定长位置参数。
- 若方法要求首参数为位置参数，保留该参数并将后续配置放入第二个对象参数；允许保留明确支持的单数字简写（如 `draw(2)`）。
- 修改调用时须核对 [Player 事件参数规范](../../docs/player-event-object-parameters.md) 与 [类型声明](noname/library/element/Player/type.d.ts)。

## 模块作用域与联机序列化

- `lib`、`game`、`get`、`ui`、`ai`、`_status` 对应的类文件及模式补丁类文件（如 `mode/*/src/patch/`），顶层仅保留目标类和原有入口所需的单例导出。
- 上述文件禁止新增模块级辅助函数、变量或私有类；辅助逻辑应放入类的静态方法、实例方法或方法体内。
- 联机模式下序列化回调函数时会丢失模块闭包。因此，含回调的 `card`、`skill`、`dynamicTranslate` 等业务文件顶层仅允许导出目标对象或数组，禁止额外定义常量、变量或辅助函数；纯数据与翻译文件不受此限。

## 验证与交付

- `pnpm -F noname lint` 和 `pnpm -F noname lint:prettier` 仅覆盖 `noname/**`。修改 `character/`、`card/`、`mode/` 等业务代码时，须对改动文件执行 `pnpm eslint <路径>` 和 `pnpm prettier -c <路径>`。
- 类型检查执行 `pnpm -F noname build:types`，连同工作区依赖一并构建执行 `pnpm -F "noname..." build`。
- 测试资源包由根目录的 [scripts/generateTestPack.ts](../../scripts/generateTestPack.ts) 生成；版本更新日志记录在 [game/updateLog.md](game/updateLog.md)。
