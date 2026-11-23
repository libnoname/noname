# lib.fs 接口指南

`lib.fs` 是《无名杀》的统一文件系统入口，用于取代各平台分散的 `game.readFile` / `game.writeFile` 等回调。各平台在 `/preload.js` 中安装适配器，核心代码和扩展统一调用 `lib.fs`。

## 一、能力档位

`lib.fs.supportMode` 为只读属性，取值如下：

| 档位 | 含义 | 计划接入端 |
| --- | --- | --- |
| `none` | 未安装 `lib.fs` 适配器，调用任何文件操作都会抛出 `NOT_SUPPORTED` 错误 | 核心默认实例；未提供 `/preload.js` 的旧入口与旧平台 |
| `basic` | 与旧版 `game.*` 文件管理能力一致，不支持 `open()` | 官方浏览器文件服务、Android、iOS |
| `full` | 在 `basic` 之上提供 `open()` 与文件句柄 | Electron |

> 上表第三列为各端计划支持的目标档位，不代表当前已可用：目前各平台尚未调用 `install()`，`lib.fs.supportMode` 均为 `"none"`。此时如果直接删掉 `game.*` 分支改调 `lib.fs`，只会触发 `NOT_SUPPORTED` 错误。

未安装适配器时，`lib.fs` 仍是 `FileSystem` 实例，`supportMode` 为 `"none"`。此时能否通过 `game.*` 读写文件取决于宿主是否已挂载对应回调（见「九、过渡期说明」）。

```js
if (lib.fs.supportMode === "none" && typeof game.readFile === "function") {
	// 使用 game.readFile 读取文件
}
```

## 二、方法

| 方法 | 来源 | 说明 |
| --- | --- | --- |
| `open(path, options?)` | 适配器（仅 `full`） | 打开文件句柄，见「五、打开与写入」 |
| `read(path)` | 适配器 | 读取整个文件，返回 `Uint8Array` |
| `write(path, data)` | 适配器 | 覆盖写入 `Uint8Array` |
| `stat(path)` | 适配器 | 查询单个路径，不存在时返回 `null` |
| `list(path)` | 适配器 | 列出目录条目 |
| `createDir(path, options?)` | 适配器 | 创建目录 |
| `remove(path, options?)` | 适配器 | 删除文件或目录 |
| `readText(path)` | 核心内置 | 调用 `read()` 后按 UTF-8 解码 |
| `writeText(path, text)` | 核心内置 | 按 UTF-8 编码后调用 `write()` |
| `exists(path)` | 核心内置 | `stat()` 不为 `null` |
| `isFile(path)` | 核心内置 | `stat()?.type === "file"` |
| `isDirectory(path)` | 核心内置 | `stat()?.type === "directory"` |

`stat()` 的结果包含 `type`（`"file" | "directory" | "other"`），以及可选的 `size`、`createdAt`、`modifiedAt`、`accessedAt`（可能为 `undefined`）。

`list()` 返回 `{ name, type }[]`，会原样返回目录中的所有实际条目，不会过滤以 `.` 或 `_` 开头的隐藏文件或目录（如 `.nomedia`、`_backup`）。

## 三、错误

档位检查和默认适配器会抛出 `FileSystemError` 来表示不支持的操作。适配器抛出的其他错误（包括已有的 `code`）会由核心原样抛出。扩展可以根据 `error.code` 处理不同错误；如果适配器未将平台原生错误映射为标准错误码，`error.code` 可能不存在或不在下表中：

```js
try {
	await lib.fs.read("extension/foo.json");
} catch (error) {
	if (error?.code === "NOT_FOUND") {
		// 文件不存在
	}
	throw error;
}
```

| 错误码 | 触发场景 |
| --- | --- |
| `NOT_SUPPORTED` | 当前档位不支持该操作：`none` 档的所有操作、`basic` 档的 `open()` |
| `NOT_FOUND` | 路径不存在；`write` / `writeText` 的父目录不存在 |
| `ALREADY_EXISTS` | `createNew` 打开已存在的文件 |
| `NOT_FILE` / `NOT_DIRECTORY` | 路径类型不符 |
| `PERMISSION_DENIED` | 无权限，或尝试删除仅存在于安装包内的只读资源（移动端） |
| `INVALID_PATH` | 绝对路径、解析后超出根目录范围、删除根目录 |
| `IO_ERROR` | 其余 I/O 失败 |

`FileSystemError` 携带 `code` 和 `path`，可通过 `cause` 获取平台原始错误，`message` 中包含可读的 `detail`。宿主可用 `fsBootstrap.createError()` 构造核心的错误实例，并用 `fsBootstrap.isError()` 判断实例类型。不要仅凭 `error.code` 就认为它是 `FileSystemError` 实例（其他错误也可能带有同名 `code`）。

## 四、路径

- 路径相对于**游戏实际加载资源的根目录**，各平台统一使用 `/`，不要使用反斜杠。
- `.` 表示根目录，可用于查询和列出根目录。
- 绝对路径、包含 `..` 等导致超出根目录的路径、删除根目录都会报 `INVALID_PATH`。
- `write` / `writeText` 只负责创建或覆盖文件，不会自动创建父目录；父目录不存在时报 `NOT_FOUND`。
- 需要创建多层目录时，显式调用 `createDir(path, { recursive: true })`。

以上路径规则只适用于 `lib.fs`。`game.*` 回调分两种情况，不要把两套路径习惯混用：

- **宿主原有实现**（Electron 的 Node 侧实现、浏览器文件服务后端、移动端原生桥）：路径规则由各平台自行决定，不适用上面的根目录与 `INVALID_PATH` 约定。
- **核心兼容层** `fsBootstrap.installLegacyFileSystemAPI(game, fileSystem)`：实际传给适配器的路径仍受该实例的根目录限制。兼容层会先检查文件/目录类型、拼接路径或自动创建父目录，并沿用旧回调的报错方式，因此错误码不一定与直接调用 `lib.fs` 一致。Electron 接入时应保留原有的 `ensureDirectory`，因为兼容层会把目录数组拼成一条路径，而不是分别创建多个目录。

## 五、打开与写入

`open()` 仅在 `full` 档可用。默认只读，需要写入时需显式声明：

| 选项 | 含义 |
| --- | --- |
| `read` | 允许 `readAll()`，默认开启 |
| `write` | 允许 `write()` / `truncate()` |
| `create` | 文件不存在时自动创建，不报 `NOT_FOUND` |
| `createNew` | 独占创建，文件已存在时报 `ALREADY_EXISTS` |
| `truncate` | 打开时清空内容 |
| `append` | 写入追加到末尾 |

句柄支持的方法：`readAll()`、`write(data)`、`stat()`、`truncate(size?)`、`close()`。

- 普通句柄每次 `write()` 都会替换全文；`append` 模式会追加到末尾。
- `readAll()` 每次从头读取。
- 句柄绑定打开时的文件：同路径文件被替换后，旧句柄仍指向打开时的原文件（或直接报错），不会影响替换后的新文件。
- 用完后调用 `close()`。

## 六、查询与目录

- `stat()` 仅在路径不存在时返回 `null`；遇到权限错误、I/O 错误等会直接抛出。
- `exists()` / `isFile()` / `isDirectory()` 内部调用 `stat()`，遇到上述错误时同样会直接抛出，不会吞掉错误返回 `false`。
- 文件大小与时间戳可能为空（`undefined`），不要依赖它们一定存在。
- `createDir(path, { recursive })` 与 `remove(path, { recursive })` 遵循 `recursive` 选项。

## 七、移动端的两层资源

Android 与 iOS 的资源分为**可写的用户层**与**只读的安装包层**。移动端适配器（`basic` 档）需要实现以下叠加规则——这是对适配器的要求，核心不参与合并：

- 读取时用户层副本优先，其次是安装包内的原始文件。
- 写入时，只要父目录在用户层或安装包层任一处存在即可（若只在安装包层存在，适配器会自动在用户层补建对应目录）；两层都不存在父目录时才报 `NOT_FOUND`。
- 删除只作用于用户层（递归删除目录同理）。删掉用户层的覆盖副本后，安装包内的原始文件会重新可见。
- 删除仅存在于安装包内的文件或目录时，报 `PERMISSION_DENIED`。

## 八、宿主接入

引擎先导入页面的 `/preload.js`，导入失败时才执行原有平台兼容分支。提供该模块的宿主须在其默认导出中完成平台初始化和适配器安装，并在返回前提供启动所需的旧回调。`boot()` 会调用 `game.checkFile` 检查配置文件。Electron 的 `BrowserWindow` preload（`app/preload.js`）负责窗口预加载，`fsBootstrap` 由核心传给页面 `/preload.js` 的默认导出。

下面的 `initializeHostPlatform` 代表宿主已有的平台初始化，包括挂载启动所需的旧回调。

```js
export default async function preload(context) {
	await initializeHostPlatform(context);

	// 资源根目录由宿主自行确定，即 lib.fs 路径解析的边界（不要使用 lib.assetURL）
	const adapter = createHostFileSystemAdapter({ root: resourceRoot });

	// basic 声明 "basic"；full 必须声明 "full" 并实现 open()
	context.fsBootstrap.install(adapter); // 返回 FileSystem，同时替换 lib.fs
}
```

`fsBootstrap` 提供：

- `install(adapter)`：安装并返回 `FileSystem`，最多成功一次。`supportMode` 只接受 `"basic"` 或 `"full"`，档位在安装时确定。缺少 `read` / `write` / `stat` / `list` / `createDir` / `remove` 中任一方法，或声明 `full` 而未实现 `open()`，会抛出 `TypeError`。校验失败或恢复原实例后可以重试。恢复也失败时，安装入口会保持锁定，并抛出原始安装错误。
- `installLegacyFileSystemAPI(game, fileSystem)`：核心 `legacy.ts` 里的同名安装器，参数与行为完全一致，供宿主覆盖旧版 `game.*` 回调。
- `createError(code, path, detail?, cause?)` 与 `isError(error)`：前者构造核心的 `FileSystemError`，后者判断传入值是否为该类的实例。
- `ErrorCode`：约定的错误码枚举，可传给 `createError()`；它只是错误码常量，不能替代 `FileSystemError` 类本身（判断错误实例请用 `isError()`）。

约定：

- 适配器只提供能力，不直接修改 `lib.fs`。
- `lib.fs` 安装与旧回调安装相互独立。宿主可以保留原有回调，或用 `fsBootstrap.installLegacyFileSystemAPI(game, fileSystem)` 提供兼容回调，并保留必要的平台定制行为。
- 适配器负责路径解析与根目录越界检查、平台错误到 `FileSystemErrorCode` 的映射、文件句柄的具体实现；核心负责档位检查、内置便捷方法以及 `FileSystemError` 错误类定义与实例校验。

## 九、过渡期说明

目前各平台尚未调用 `install()`，`lib.fs.supportMode` 一律为 `"none"`。旧版 `game.*` 回调仍由各平台的初始化流程提供。浏览器须先通过文件服务探测，`init/browser.js` 才会挂载旧回调。

后续计划接入 `lib.fs` 的平台与目标档位为：Electron（`full`），官方浏览器文件服务、Android、iOS（`basic`）；未接入的旧入口（如 Cordova）保持 `"none"`。

扩展可先判断 `supportMode`。档位为 `"none"` 时，只有宿主已挂载的 `game.*` 回调才可作为回退，调用 `lib.fs` 文件操作会收到 `NOT_SUPPORTED`。
