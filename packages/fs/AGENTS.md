# AGENTS.md (本地文件服务开发规范)

## 入口与接口

- `src/entry.ts` 负责解析命令行参数，`src/index.ts` 提供 `createApp`、默认配置、Fastify 路由和静态资源服务。
- 修改启动参数时，须同步核对根目录 [开发脚本](../../scripts/dev.ts) 与 [package.json](../../package.json) 中的 `serve` 命令。
- 修改文件接口时，须核对 [浏览器端调用方](../../apps/core/noname/init/browser.js) 的请求方法、参数及 `JsonResult` 响应字段。

## 文件访问边界

- 文件操作以配置的 `dirname` 为根目录，所有请求传入的文件路径都必须经过统一的 `ensureSafe` 校验。
- 修改路径判断时须保留目录分隔符边界，禁止将同前缀的同级目录误判为根目录的子目录。

## 验证与构建

- 规范检查执行 `pnpm -F @noname/fs lint`，模块构建执行 `pnpm -F @noname/fs build`。
- 修改打包配置时，须同步核对 ESM、CJS 入口以及 `build.ts` 中的独立可执行文件构建流程。
