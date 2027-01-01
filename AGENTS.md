# AGENTS.md

《无名杀》是基于 HTML5、JavaScript 和 TypeScript 的跨平台卡牌游戏，仓库采用 pnpm workspace 管理。

## 按目录读取规范

开始任务前，按目标路径从根目录到目标目录依次阅读所有匹配的规范。子目录继承上级规则，发生冲突时以更具体的规则为准；跨模块任务须覆盖所有涉及的模块。

| 目标目录 | 必读规范 |
| --- | --- |
| `apps/core/` | [游戏核心](apps/core/AGENTS.md) |
| `apps/core/card/` | [卡牌包](apps/core/card/AGENTS.md) |
| `apps/core/character/` | [武将包](apps/core/character/AGENTS.md) |
| `apps/core/mode/` | [模式](apps/core/mode/AGENTS.md) |
| `packages/fs/` | [本地文件服务](packages/fs/AGENTS.md) |
| `packages/server/` | [联机服务](packages/server/AGENTS.md) |

## 环境与架构

- 使用 pnpm >= 9，Node.js `^22.18.0 || ^24.11.0 || >=26.0.0`。
- 浏览器端兼容 Chromium >= 91 和 Safari >= 16.4；桌面端支持 Windows、Linux（x64）及 macOS（x64、arm64）；移动端支持 Android 和 iOS。
- 游戏业务归属 `apps/core/`；`apps/electron/` 和 `apps/mobile/` 仅负责宿主容器与原生能力桥接。
- 网络传输、文件系统抽象和动态编译等通用能力放在 `packages/`，禁止在业务模块中重复实现。
- 新增子项目须放在 `apps/` 或 `packages/` 下并确保被 `pnpm-workspace.yaml` 覆盖，在 `package.json` 中声明 `"type": "module"` 且提供 `lint` 脚本，同时继承根目录 `tsconfig.json`。

## 开发与交付

- 修改前先阅读目标实现与直接调用方；修复问题须定位根因，不做无关的代码、注释或格式改动。
- 遵循根目录 ESLint、Prettier 和 EditorConfig 配置；JS、TS、Vue 文件使用 UTF-8、LF、Tab 缩进并保留分号。
- 新增公共 API 或复杂事件方法时，使用 JSDoc 说明用途、参数类型与返回值；注释应聚焦设计原因或时序约束。
- 设计说明与迁移指南放在 `docs/`；修改公共 API 或事件签名时，须同步更新相关文档和 TypeScript 类型定义。
- `feat` 与 `fix` 不得混在同一提交、分支或 PR 中。PR 标题遵循 [CONTRIBUTING.md](CONTRIBUTING.md) 的 Conventional Commits 规范。

## 验证

- 在仓库根目录按变更范围执行：全仓规范检查 `pnpm lint`，全量构建 `pnpm build`，本地联调 `pnpm dev`。
- 桌面端构建执行 `pnpm -F @noname/electron build`；移动端需先执行 `pnpm build` 生成 `dist/`，再执行 `pnpm -F @noname/mobile sync`。
- 以运行时端到端验证为主，禁止新增单元测试项目或用例；修复缺陷时按真实复现场景设计最小验证路径。
- 不对文档执行格式检查。
