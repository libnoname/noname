# lib.fs 接口指南

`lib.fs` 是《无名杀》的统一文件系统入口，用于提供跨平台、基于 `Promise` 的文件与目录操作接口。各宿主在页面 `/preload.js` 中安装适配器，核心代码与扩展统一调用 `lib.fs`；旧版 `game.*` / `game.promises.*` 文件回调由核心兼容层基于 `lib.fs` 统一提供。

相关源码与 TypeScript 类型定义位于 [`apps/core/noname/library/fs/`](../apps/core/noname/library/fs/index.ts)。

## 一、能力档位

`lib.fs.supportMode` 为只读属性，用于标识当前运行环境提供的能力档位：

| 档位 | 含义 | 当前适用环境 |
| --- | --- | --- |
| `"none"` | 未安装文件系统适配器或当前运行环境不提供文件能力；调用任何文件操作都会抛出 `NOT_SUPPORTED` | 核心默认实例、无文件能力或未安装适配器的环境 |
| `"basic"` | 提供基础文件与目录读写管理能力，不支持 `open()` | 官方浏览器文件服务（`@noname/fs`）、Android、iOS、旧宿主逆向兼容层 |
| `"full"` | 在 `basic` 之上提供 `open()` 与文件句柄 | Electron |

未安装适配器时，`lib.fs` 仍是 `FileSystem` 实例，但 `supportMode` 为 `"none"`。扩展如需在无适配器环境下做降级处理，可先检查 `lib.fs.supportMode`：

```js
if (lib.fs.supportMode === "none") {
	// 当前环境不可使用 lib.fs
} else if (lib.fs.supportMode === "full") {
	// 可使用 lib.fs.open() 获取文件句柄
}
```

## 二、方法

| 方法 | 来源 | 签名与说明 |
| --- | --- | --- |
| `open(path, options?)` | 适配器（仅 `full`） | `Promise<FileHandle>`，打开文件句柄，见「五、打开与写入」 |
| `read(path)` | 适配器 | `Promise<Uint8Array>`，读取整个文件 |
| `write(path, data)` | 适配器 | `Promise<void>`，覆盖写入 `Uint8Array` |
| `stat(path)` | 适配器 | `Promise<FileInfo \| null>`，查询单个路径信息，不存在时返回 `null` |
| `list(path)` | 适配器 | `Promise<DirEntry[]>`，列出目录中的直接条目 |
| `createDir(path, options?)` | 适配器 | `Promise<void>`，创建目录 |
| `remove(path, options?)` | 适配器 | `Promise<void>`，删除文件或目录 |
| `readText(path)` | 核心内置 | `Promise<string>`，调用 `read()` 后按 UTF-8 解码（自动去除 UTF-8 BOM） |
| `writeText(path, text)` | 核心内置 | `Promise<void>`，按 UTF-8 编码后调用 `write()` |
| `exists(path)` | 核心内置 | `Promise<boolean>`，等价于 `(await stat(path)) !== null` |
| `isFile(path)` | 核心内置 | `Promise<boolean>`，等价于 `(await stat(path))?.type === "file"` |
| `isDirectory(path)` | 核心内置 | `Promise<boolean>`，等价于 `(await stat(path))?.type === "directory"` |

数据结构定义见 [`types.ts`](../apps/core/noname/library/fs/types.ts)：

- `FileInfo`：`{ type: "file" | "directory" | "other"; size?: number; createdAt?: Date; modifiedAt?: Date; accessedAt?: Date }`，其中 `size` 与三个时间戳均为可选字段。
- `DirEntry`：`{ name: string; type: "file" | "directory" | "other" }`。
- `list()` 会原样返回目录中的所有实际条目，**不会过滤**以 `.` 或 `_` 开头的隐藏文件或目录（如 `.nomedia`、`_backup`）。这与旧版 `game.getFileList()` 的默认行为不同（见「八、旧版 `game.*` 兼容与行为变动」）。

## 三、错误

核心档位检查、默认适配器以及各官方宿主适配器都会抛出 `FileSystemError`（定义于 [`errors.ts`](../apps/core/noname/library/fs/errors.ts)）。扩展可根据 `error.code` 分支处理：

```js
try {
	const text = await lib.fs.readText("extension/demo/config.json");
	return JSON.parse(text);
} catch (error) {
	if (error?.code === "NOT_FOUND") {
		return {};
	}
	throw error;
}
```

标准错误码（`FileSystemErrorCode`）：

| 错误码 | 典型触发场景 |
| --- | --- |
| `NOT_SUPPORTED` | 当前档位不支持该操作：`none` 档的所有操作、`basic` 档的 `open()` |
| `NOT_FOUND` | 目标路径不存在；`write()` / `writeText()` 的父目录不存在；未传 `create` / `createNew` 时 `open()` 打开不存在的文件 |
| `ALREADY_EXISTS` | `open()` 传入 `createNew: true` 但同名文件或链接已存在；`createDir()` 目标已存在（非递归）或同名文件已存在 |
| `NOT_FILE` | 期望文件但目标是目录或其他类型 |
| `NOT_DIRECTORY` | 期望目录（如 `list()`）但目标是文件，或路径中间段为文件 |
| `PERMISSION_DENIED` | 权限不足，或尝试删除仅存在于移动端安装包内的只读资源 |
| `INVALID_PATH` | 非法路径（如绝对路径、包含反斜杠或空字节、词法归约后越出根目录、无法解析的循环链接），或试图删除受保护的根目录 |
| `IO_ERROR` | 其余 I/O 失败（例如非递归删除非空目录） |

`FileSystemError` 继承自 `Error`，包含只读属性 `code` 与 `path`，可通过 `cause` 访问平台原始错误，`message` 包含可读的 `detail`。宿主应通过 `fsBootstrap.createError()` 构造核心的错误实例，并用 `fsBootstrap.isError()` 判断实例类型；不要仅凭 `error.code` 就断定错误一定是 `FileSystemError` 实例。

## 四、路径

- 路径始终相对于**游戏实际加载资源的根目录**，统一使用 `/` 作为分隔符，不要使用反斜杠 `\`。
- `.`（或空路径在部分归约后等价根目录）表示根目录，可用于查询与列出根目录。
- 路径中的 `.` 与 `..` 先按词法归约，再由宿主解析链接。例如，`link/../config.json` 始终访问资源根下的 `config.json`。归约后越出根目录、传入绝对路径（如 `/a/b`、`C:/a`）或包含 `\`、`\0` 时，抛出 `INVALID_PATH`。
- `write()` / `writeText()` 只负责创建或覆盖文件，**不会自动创建父目录**；父目录不存在时抛出 `NOT_FOUND`。
- 需要确保多层目录存在时，显式调用 `await lib.fs.createDir(dir, { recursive: true })`。

```js
await lib.fs.createDir("extension/demo/cache", { recursive: true });
await lib.fs.writeText("extension/demo/cache/state.json", JSON.stringify({ ready: true }));
```

## 五、打开与写入

`open(path, options?)` 仅在 `full` 档可用（`basic` 档调用会抛出 `NOT_SUPPORTED`）。默认以只读方式打开已有文件，需要写入、创建或截断时应显式传入 `OpenOptions`：

| 选项 | 类型 | 说明 |
| --- | --- | --- |
| `read` | `boolean` | 允许 `readAll()`，默认开启 |
| `write` | `boolean` | 允许 `write()` / `truncate()` |
| `create` | `boolean` | 文件不存在时自动创建，不报 `NOT_FOUND` |
| `createNew` | `boolean` | 独占创建，文件或链接（含悬空链接）已占用该路径时报 `ALREADY_EXISTS` |
| `truncate` | `boolean` | 打开时清空文件内容 |
| `append` | `boolean` | 写入追加到文件末尾 |

返回的文件句柄 `FileHandle`（见 [`handle.ts`](../apps/core/noname/library/fs/handle.ts)）提供以下方法：`readAll()`、`write(data)`、`stat()`、`truncate(size?)`、`close()`。

行为约定：

- 普通可写句柄每次 `write()` 会替换全文；`append` 模式下的 `write()` 追加到末尾。
- `readAll()` 每次从文件头读取完整内容。
- 句柄绑定打开时的文件对象：若同路径文件随后被替换，旧句柄仍只作用于打开时的原文件（或明确报错），不会影响替换后的新文件。
- 使用完毕后应调用 `await handle.close()` 释放句柄（建议放在 `finally` 中）。

```js
const handle = await lib.fs.open("extension/demo/log.txt", {
	write: true,
	create: true,
	append: true,
});
try {
	await handle.write(new TextEncoder().encode("ready\n"));
} finally {
	await handle.close();
}
```

## 六、查询与目录

- `stat()` 仅在路径确认不存在时返回 `null`；遇到权限错误、非法路径或 I/O 错误时会直接抛出异常。
- `exists()`、`isFile()`、`isDirectory()` 基于 `stat()` 实现，遇到上述错误时同样直接抛出，**不会**吞掉错误返回 `false`。
- `FileInfo` 中的 `size`、`createdAt`、`modifiedAt`、`accessedAt` 在部分平台（如 Android）上可能为 `undefined`，调用方不应假设这些字段一定存在。
- `createDir(path, { recursive })` 与 `remove(path, { recursive })` 遵循 `recursive` 选项：
	- 未传 `recursive: true` 时，`createDir()` 要求父目录已存在且目标尚不存在；`remove()` 删除非空目录会抛出 `IO_ERROR`。
	- 传入 `recursive: true` 时，`createDir()` 会逐级补齐缺失父目录（已存在同名目录时幂等成功）；`remove()` 会递归删除目录及其内容。

### 符号链接

Electron、官方浏览器文件服务和 iOS 支持用户放置的符号链接，目标可位于资源根内或根外，访问受操作系统权限约束。Android 的 SAF 行为见下一节，旧宿主的行为取决于其文件接口。

- `stat()` 返回目标的类型和宿主提供的元数据，`list()` 也按目标区分文件和目录。悬空链接的 `stat()` 返回 `null`，读取时报 `NOT_FOUND`。无法解析的循环链接在直接查询或跟随读写时报 `INVALID_PATH`。`list()` 保留这两类链接并标为 `other`，权限和其他 I/O 错误仍会抛出。
- `write()` 和允许创建的 `open()` 可沿悬空链接创建目标文件，目标的父目录必须存在，原链接会保留。可通过有效的目录链接创建子目录，递归创建已存在的目录链接也会成功。
- `remove()` 可以沿父目录链接删除子条目。末级是链接时（包括悬空或循环链接），无论是否递归，都只删除链接。通过别名删除实际资源根目录，或递归删除其真实祖先目录，会报 `INVALID_PATH`。指向资源根的末级链接本身可以删除。

## 七、移动端的两层资源

Android 与 iOS 端的资源由**可写的用户层**与**只读的安装包层**叠加组成。两层合并由移动端适配器（`basic` 档）负责，核心不参与合并：

- **读取与查询**：用户层副本优先，其次是安装包内的原始资源；列举目录时会合并两层条目。
- **写入**：只要父目录在用户层或安装包层任一处存在即满足写入前提（若仅存在于安装包层，适配器会在用户层自动补建对应目录）；仅当两层都不存在父目录时才报 `NOT_FOUND`。
- **删除**：删除（含递归删除目录）只作用于用户层。删掉用户层的覆盖副本后，安装包内的原始文件会重新可见。
- **只读保护**：尝试删除仅存在于安装包内的文件或目录时，抛出 `PERMISSION_DENIED`。

- **iOS 符号链接**：用户层的悬空链接也会遮挡安装包内的同名资源。此时直接查询当作不存在，父目录列表仍列出该链接（`other`）。删除链接后，安装包资源重新可见。通过用户层链接访问安装包资源时，安装包仍然只读。
- **Android SAF**：条目的类型、可访问范围和删除行为由所选存储目录的文档提供者与授权决定。SAF 不提供统一的 POSIX 链接识别或目标解析能力，因此无法保证末级链接只删除自身等行为。首次启动需授权存储目录，取消授权时不会安装文件适配器。

## 八、旧版 `game.*` 兼容与行为变动

新代码与新扩展应优先使用 `lib.fs`。旧版 10 个 `game.*` 文件回调与对应的 `game.promises.*` 包装均作为兼容层完整保留（未移除、未标记弃用），四端官方宿主现已统一通过 `fsBootstrap.installLegacyFileSystemAPI()` 将其委托到 `lib.fs`。

### 1. 旧版方法与 `lib.fs` 映射对照

| 旧版 `game.*` 方法 | 底层 `lib.fs` 调用 | 与直接调用 `lib.fs` 的关键差异 |
| --- | --- | --- |
| `game.checkFile(fileName, cb?, onerror?)` | `stat(fileName)` | 回调返回 `-1`（不存在）、`1`（文件）、`0`（非文件） |
| `game.checkDir(dir, cb?, onerror?)` | `stat(dir)` | 回调返回 `-1`（不存在）、`1`（目录）、`0`（非目录） |
| `game.readFile(fileName, cb?, onerror?)` | `read(fileName)` | 默认转为精确 `ArrayBuffer`（Electron 转为 `Buffer`） |
| `game.readFileAsText(fileName, cb?, onerror?)` | `readText(fileName)` | UTF-8 解码，自动去除 UTF-8 BOM |
| `game.writeFile(data, path, name, cb?)` | `createDir(parent, { recursive: true })` → `write(...)` | 接受 `string \| Blob \| ArrayBuffer \| ArrayBufferView`；自动创建最终文件的父目录（含嵌套 `name`） |
| `game.removeFile(fileName, cb?, onerror?)` | `stat(fileName)` → `remove(fileName)` | 先校验存在且为文件（否则报 `NOT_FOUND` / `NOT_FILE`）；有 `cb` 时成败均走 `cb`，无 `cb` 时失败走 `onerror` |
| `game.getFileList(dir, cb?, onerror?)` | `list(dir)` | 拆分为 `(folders, files)`，忽略 `"other"` 类型；默认过滤 `.` 与 `_` 开头项 |
| `game.ensureDirectory(list, cb?, file?, onerror?)` | `createDir(..., { recursive: true })` | `cb` 可省略或传 `null`；`onerror` 默认为 `console.error`；数组参数解释见下方平台差异 |
| `game.createDir(dir, ok?, err?)` | `createDir(dir, { recursive: true })` | 总是递归创建 |
| `game.removeDir(dir, ok?, err?)` | `stat(dir)` → `remove(dir, { recursive: true })` | 先校验存在且为目录（否则报 `NOT_FOUND` / `NOT_DIRECTORY`）；总是递归删除 |

`game.promises.*` 继续逐项包装上述 `game.*` 回调，行为随之同步生效。

在支持符号链接的宿主中，`game.getFileList()` 和 `game.checkFile()` / `game.checkDir()` 可识别目标类型。有效链接通过旧删除接口的类型校验后，删除的仍是链接本身。悬空和循环链接无法通过该校验，可用 `lib.fs.remove()` 清理。

### 2. 统一迁移后的行为变动

与各宿主过去各自维护的独立旧实现相比，统一走 `installLegacyFileSystemAPI` 后有以下行为变化：

- **`game.getFileList` 默认过滤 `.` 与 `_` 开头项**：所有官方宿主现统一过滤名称以 `.` 或 `_` 开头的文件夹与文件。若确实需要读取隐藏条目（如 `.nomedia`、`_backup`），请改用 `lib.fs.list()`。
- **错误对象统一为 `FileSystemError`**：各回调的错误参数统一传递带 `code`、`path`、`cause` 的 `FileSystemError`，不再复刻旧平台各自的错误类型或消息文本。
- **路径规则统一严格化**：旧 `game.*` 回调同样受 `lib.fs` 路径契约约束（相对资源根目录、归约 `.` 与 `..`、拒绝绝对路径与越根）。
- **`game.readFileAsText` 统一去除 UTF-8 BOM**：所有宿主一致使用 UTF-8 解码并剥离 BOM，不再保留部分旧实现原样返回 BOM 的行为。
- **`game.writeFile` 统一自动创建嵌套父目录**：即使 `name` 中包含子路径（如 `path = "extension"`、`name = "demo/sub/a.txt"`），所有宿主都会先递归创建最终父目录再写入。
- **回调异常隔离与去重**：成功回调自身抛出的异常不再被转交给错误回调；`game.removeFile` 在传入 `callback` 时失败只触发 `callback(error)`，不再同时触发 `onerror`。

### 3. 保留的四端历史差异

为兼顾既有扩展兼容性，兼容层通过 `LegacyFileSystemCompatibility` 仅在 **Electron** 保留了三项历史行为差异（其余三端均使用默认值）：

| 行为项 | 默认值（浏览器 / Android / iOS） | Electron |
| --- | --- | --- |
| `game.readFile` 返回值类型 | 精确 `ArrayBuffer` | Node `Buffer` |
| `game.ensureDirectory` 数组参数 | 按单条路径的分段拼接（`"segments"`），`file = true` 时移除末段 | 按多条独立路径逐条创建（`"paths"`），`file = true` 时对每条移除末段 |
| `game.getFileList` 未传 `onerror` 时出错 | 静默消费错误 | 重新抛出错误 |

## 九、宿主接入

核心启动入口（[`apps/core/noname/entry.ts`](../apps/core/noname/entry.ts)）会先动态导入页面根路径的 `/preload.js`，仅在导入失败时回退到 `init/` 兼容分支。提供 `/preload.js` 的宿主应在其默认导出函数中完成平台初始化、安装 `lib.fs` 适配器，并在返回前准备好启动所需的旧版 `game.*` 回调（`boot()` 会调用 `game.checkFile` 等接口）。

### 旧宿主逆向兼容（backport）

`init/node.js`、`init/cordova.js`、`init/browser.js` 会在各自的旧版文件接口挂载完成后，调用 `installLegacyFileSystemBackport(lib, game, fsBootstrap)`（实现及类型见 [`backport.ts`](../apps/core/noname/library/fs/backport.ts)），将旧回调包装为 `basic` 档文件系统：

- **安装时机与条件**：`fsBootstrap` 由 entry 传入，安装须在旧初始化函数返回前完成（Node、Cordova 端位于 `ui.updateUpdate()` 之前）。仅当 `lib.fs.supportMode` 仍为 `"none"`，且 `game.readFile`、`game.writeFile`、`game.checkFile`、`game.checkDir`、`game.getFileList`、`game.createDir`、`game.removeFile`、`game.removeDir` 均已安装时执行。
- **跳过与不覆盖**：官方浏览器文件服务（`@noname/fs`）的 `/preload.js` 在核心资源探测失败时会直接抛出初始化异常；纯静态浏览器环境回退至 `init/browser.js` 时，探测失败会提前返回并以 `"none"` 档位只读启动；旧接口不齐备时保留 `"none"`；已安装的新适配器不会被替换。由于 entry 不再统一补装，独立的 `/preload.js` 须自行完成文件系统安装。

此时调用方向为 **`lib.fs → game.* → 旧宿主`**，不会再次安装正向兼容层。该包装层使用精确字节范围进行读写，提供 Promise 便捷方法与 `FileSystemError` 错误封装；路径会先做归约并拒绝绝对路径、反斜杠、空字节、越根及删除根目录，同时在写入前检查父目录，非递归创建目录前检查目标及父目录。

受限于旧接口能提供的信息，backport 模式下存在以下行为边界：

- **`stat()` 信息有限**：仅返回 `type`；旧接口将“不存在”与部分“不可读”情况都报告为 `-1`，此时统一返回 `null`，无法恢复原始权限错误。
- **`list()` 过滤保留**：沿用旧宿主的条目过滤行为（如旧 Node 隐藏 `.`、`_` 开头项），无法补回已被旧接口过滤的条目。
- **目录删除限制**：删除目录必须显式传 `{ recursive: true }`；非递归删除目录返回 `NOT_SUPPORTED`，不会通过不完整的目录列表判断是否为空。
- **符号链接能力取决于旧宿主**：路径校验只能做词法归约，查询、跟随及删除链接的行为由旧接口决定。
- **错误码映射**：能识别的 Node / Cordova 错误码会映射为统一错误码，其余旧错误（包括文本错误）统一映射为 `IO_ERROR`，原始值保存在 `cause`。

### 新宿主安装示例

> Electron 的 `BrowserWindow` 窗口预加载脚本（`app/preload.ts`）与页面动态导入的 `/preload.js` 是两个独立入口，宿主须分别交付。

```js
export default async function preload({ game, fsBootstrap }) {
	// 1. 完成宿主平台初始化，并构造实现 FileSystemAdapter / FullFileSystemAdapter 的适配器实例
	const adapter = new HostFileSystemAdapter({
		root: resourceRoot, // 宿主确定的资源根目录，不要使用 lib.assetURL
		fsBootstrap,
	});

	// 2. 安装适配器，返回新的 FileSystem 实例并替换 lib.fs
	const fileSystem = fsBootstrap.install(adapter);

	// 3. 按需通过核心兼容层挂载旧版 game.* 回调
	fsBootstrap.installLegacyFileSystemAPI(game, fileSystem);
}
```

### 1. `fsBootstrap` 提供的能力

核心通过 `context.fsBootstrap`（[`bootstrap.ts`](../apps/core/noname/library/fs/bootstrap.ts)）向宿主暴露以下成员：

- `install(adapter)`：安装适配器并返回新的 `FileSystem` 实例，同时替换 `lib.fs`。
	- `adapter.supportMode` 只接受 `"basic"` 或 `"full"`（不能传入 `"none"`）。
	- 必须实现 `read`、`write`、`stat`、`list`、`createDir`、`remove` 六个方法；声明 `"full"` 时还必须实现 `open`。缺失任一方法或档位非法会抛出 `TypeError`。
	- 最多成功安装一次（重复调用抛出错误）。若安装中途校验或写入失败且成功回滚旧实例，允许重试；若回滚本身也失败，安装入口会被永久锁定。
- `installLegacyFileSystemAPI(game, fileSystem, compatibility?)`：基于已安装的 `FileSystem` 挂载旧版 10 个 `game.*` 回调。
- `createError(code, path, detail?, cause?)`：构造核心的 `FileSystemError` 实例。
- `isError(error)`：判断 `error` 是否为核心的 `FileSystemError` 实例。
- `ErrorCode`：`FileSystemErrorCode` 枚举常量，可传给 `createError()`（仅作错误码常量，判断实例请用 `isError()`）。

### 2. `LegacyFileSystemCompatibility` 可选参数

`installLegacyFileSystemAPI` 第三个参数用于声明需要保留的宿主历史差异；如无特殊历史兼容需求，直接省略即可：

| 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `convertReadResult` | `(data: Uint8Array) => ArrayBuffer \| ArrayBufferView` | 转为精确 `ArrayBuffer` | 自定义 `game.readFile` 回调数据类型（如 Electron 转为 `Buffer`） |
| `filterHiddenEntries` | `boolean` | `true` | `game.getFileList` 是否过滤 `.` 与 `_` 开头的条目 |
| `rethrowFileListError` | `boolean` | `false` | `game.getFileList` 未传 `onerror`（`undefined`）时是否重新抛出错误 |
| `ensureDirectoryArrayMode` | `"segments" \| "paths"` | `"segments"` | `game.ensureDirectory` 传入数组时，按单路径分段拼接或按多路径逐条创建 |

### 3. 职责边界约定

- 适配器只提供底层文件能力，不直接修改 `lib.fs`。
- 适配器负责逻辑路径校验、符号链接解析、根目录删除保护、平台错误到 `FileSystemErrorCode` 的映射、移动端两层资源叠加以及 `full` 档的文件句柄实现。
- 核心负责档位检查、`readText`/`writeText`/`exists`/`isFile`/`isDirectory` 内置便捷方法、`FileSystemError` 类定义与实例校验，以及旧版 `game.*` 兼容层实现。
