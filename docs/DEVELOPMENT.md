# Go Arena 开发手册

适用版本为本地试玩版 0.1.0，核对日期为 2026-12-17。移动端项目位于 `C:\101weiqi-261217\tsumegolab-mobile`。线上 TsumegoLab 网站由相邻的题库工厂项目维护，两个项目的数据库和发布流程独立。

**换机前先检查 Git 状态。** 本文编写时，移动端仓库的 HEAD 为 `fc913e2`，该提交只有 README 和忽略规则。应用代码、原生工程和文档仍在本地工作区。换机前先确认目标提交包含源码、锁文件、测试和工程配置，另行准备题库快照。仅克隆该提交无法运行游戏。

## 1. 在 Windows 上启动

已验证环境为 Node.js 22.17、npm 10.9、Python 3.13 和 Edge。测试与全库校验用到了 Node 内置的 `node:sqlite`。下文命令均在移动端仓库根目录的 PowerShell 中运行。

### 已经导入题库的电脑

```powershell
Set-Location C:\101weiqi-261217\tsumegolab-mobile
git status --short --branch
npm.cmd start
```

打开 [本地游戏](http://127.0.0.1:5173/)。如果已有服务在运行，直接访问即可。使用 Ctrl+C 停止当前终端启动的服务。

### 首次安装或新工作区

```powershell
node --version
python --version
Test-Path .\package-lock.json
Test-Path ..\tsumego-factory\data\tsumego.db
npm.cmd ci
npm.cmd run seed
npm.cmd start
```

两个路径应当都存在。若工厂数据库在其他目录，用 `python scripts/seed.py "D:\backup\tsumego.db"` 替代默认导入命令，并把示例路径换为实际位置。导入脚本只读工厂库，向 Wrangler 的本地模拟库写入题目。开发机无须 GitHub 或 Cloudflare 令牌即可使用已有题库进行本地对局。

首次导入前不要在目标模拟库创建游客。脚本发现 `players` 已有数据会停止，防止重新编号后旧记录关联到错误的题。已有存档时直接启动。需要验证另一批题时，在独立工作目录建立新的模拟库，保留原目录和原存档。

### 分别调试前后端

| 服务 | 命令 | 用途 |
| --- | --- | --- |
| Worker | `npm.cmd run api` | Wrangler 本地模式，API 使用 8787 端口 |
| Web | `npm.cmd run dev` | Vite 使用 5173 端口，代理 `/api` 到本机 Worker |

分开运行时使用两个终端，无需同时运行 `npm.cmd start`。[启动脚本](../scripts/dev.mjs)会向 `POST /api/play` 发送无凭据请求，收到 401 后再启动前端。直接在地址栏打开接口会发出 GET，无法验证 POST 处理流程。

## 2. 代码从哪里读

| 要修改的功能 | 入口 | 注意事项 |
| --- | --- | --- |
| 大厅、对局、复盘、个人中心 | [src/main.tsx](../src/main.tsx)、[src/style.css](../src/style.css) | 请求由 `request` 统一发出，页面根据返回的快照渲染 |
| 棋盘与手势 | [src/Goban.tsx](../src/Goban.tsx) | Canvas 绘制棋盘，支持时由 PixiJS 渲染。落点换算和画面使用同一裁剪框 |
| 落子、提子、禁着和答案分支 | [shared/board.ts](../shared/board.ts) | `play` 检查合法性，`decide` 沿答案树前进，`best` 选择复盘主线 |
| AI、定级、升级和奖励 | [shared/game.ts](../shared/game.ts)、[shared/glicko.ts](../shared/glicko.ts) | 优先修改共享规则和测试，避免页面自行计算奖励 |
| 开局、抽题、服务端判题和存档 | [worker/index.ts](../worker/index.ts)、[schema.sql](../schema.sql) | 数据库绑定为 `DB`，本地配置见 [wrangler.toml](../wrangler.toml) |
| 五语言 | [src/lang.ts](../src/lang.ts) | 文本顺序为简中、繁中、英语、日语、韩语。新增键要逐一检查小屏换行 |
| 教学、离线复习 | [Tutorial.tsx](../src/Tutorial.tsx)、[Notebook.tsx](../src/Notebook.tsx)、[studyStore.ts](../src/studyStore.ts) | 浏览器使用本地存储，原生使用 SQLite，最多保留最近 100 道已复盘题的主线 |
| 题库导入与全库验证 | [scripts/seed.py](../scripts/seed.py)、[tests/check-library.ts](../tests/check-library.ts) | 两者读取工厂快照。校验脚本不会检查本地玩家档案 |

设计意图见[产品草案](GAME_DESIGN.md)、[技术与界面](TECH_AND_UI.md)、[成长规则](PROGRESSION.md)。操作路径见[试玩手册](PLAYTEST.md)。[成长模拟器](../prototype/progression.html)使用独立模拟数据，不调用游戏接口。

## 3. 一次对局的数据流

1. 浏览器首次访问生成匿名凭据并保存在当前站点的 `localStorage.arenaKey`。Worker 以凭据的 SHA-256 摘要定位玩家。切换浏览器、域名或端口可能进入另一个存档。不要记录或共享凭据原文。
2. 前端发送 `load` 取得 `profile`、`rev`、服务端时间 `time` 和当前局 `current`。如果有未结束的比赛，刷新后恢复原截止时间。
3. `start` 选择模式，服务端确定题目难度、时间和对手。AI 模拟的是另一个解题者的得分进度。棋盘上白棋的应手由题目答案树决定。两者互不控制。
4. `move` 携带两字母坐标。Worker 校验落子并返回下一盘面，或完成本题后抽取下一题。客户端只拿到可见局面和已走手顺。完整答案树留在服务端。
5. 题目结束时，`rate` 只对有实际落子、首次遇到且属于定级或 AI 挑战的题更新评分。纯跳过不计分，已经落子再跳过会按未解出处理。题目首次下发即写入已见记录。
6. 完成全部题目、主动退出，或下一次请求发现超时时，`finish` 结算。服务端在 D1 批次中保存比赛与玩家新版本。提前答完时，AI 得分按整局时间表结算。
7. 赛后 `replay` 返回指定题的正解主线和玩家手顺。客户端走完主线后发送 `review`。有效 AI 比赛的首次每日复盘可获得任务奖励。

## 4. Worker 接口速查

所有操作使用 `POST /api/play`，请求头包含 `Content-Type: application/json` 和 `Authorization: Bearer <本地游客凭据>`。除 `load` 外，所有请求都要带最近一次快照的整数 `rev`。历史列表和复盘响应不提供新版本号。

| action | 其他请求参数 | 结果 |
| --- | --- | --- |
| `load` | 无 | 新建或恢复游客快照 |
| `start` | `mode`，按需传 `bot`、`rank` | 开始 `ai`、`place`、`practice` 或 `exam` |
| `move` | `coord`，如 `"nd"` | 在 19 路棋盘落子，横纵坐标各为 a 至 s |
| `pass` | 无 | 跳过当前题，不代表围棋中的停着 |
| `quit` | 无 | 退出当前局，不发完赛奖励，已产生的评分保留 |
| `history` | 无 | 最近 20 场比赛的摘要 |
| `replay`、`review` | `i` 为从 0 开始的题序，`match` 可指定历史比赛 ID | 读取正解和本人手顺，或登记复盘 |
| `buy` | `i` 为从 0 开始的商品编号 | 由服务端核对余额、扣款和装备 |

**最小联调示例**会在本地创建一个独立游客，不修改浏览器当前玩家。只在完成首次导入后执行。

```powershell
$uri = 'http://127.0.0.1:8787/api/play'
$headers = @{ Authorization = "Bearer $([guid]::NewGuid())" }
$state = Invoke-RestMethod -Method Post -Uri $uri -Headers $headers -ContentType 'application/json' -Body '{"action":"load"}'
$payload = @{ action = 'start'; mode = 'practice'; rev = $state.rev } | ConvertTo-Json
$state = Invoke-RestMethod -Method Post -Uri $uri -Headers $headers -ContentType 'application/json' -Body $payload
$state.current | Select-Object mode, index, count, r, cat
```

| 响应 | 排查方法 |
| --- | --- |
| 400 `illegal` | 检查占位、气、打劫和坐标映射 |
| 400 `locked` | 检查是否已有进行中的对局、是否满足定级或晋级条件 |
| 400 `empty` | 检查目标等级的未见题数量，尤其是 7D |
| 401 `invalid` | 检查游客请求头。启动探针产生的单次 401 属于预期 |
| 409 `stale` | 用 `load` 重读存档，核对动作是否已生效。不要盲目重发扣款或结算 |
| 500 `server` | 查看 Worker 终端，检查 D1 绑定、表结构和本地快照 |

## 5. D1 数据与规则边界

| 表 | 内容 | 修改时应保留的约束 |
| --- | --- | --- |
| `puzzles` | 工厂题号、棋形指纹、等级索引、题型、初始局面和答案树 | 棋形唯一。题号关联历史手顺，不能直接重排 |
| `players` | 游客摘要、版本、总星数、JSON 存档 | 更新前核对 `rev`。扩展存档结构时为老玩家补默认值 |
| `seen` | 玩家与已见题号 | 联合主键防止重复计入首次评分 |
| `matches` | 比赛 ID、玩家、结束时间和赛果摘要 | 比赛 ID 唯一，历史读取限制为当前玩家 |

导入器选择已发布的 19 路黑先题，要求根节点至少有一条正解，以 `collected_rank` 映射等级。15K 到 1K 对应索引 0 至 14，1D 到 7D 对应 15 至 21。当前快照含 30,510 题，7D 只有 27 题。正式授权状态需另行核对，导入器目前不按授权字段过滤。

| 项目 | 当前实现 |
| --- | --- |
| AI 挑战 | 90 秒 10 题，至少 3 题实际落子且正常结束才计有效比赛。每天前 10 场发基础经验和金币 |
| 定级 | 10 题 5 分钟，起点索引可选 0、5、10、15。前 30 道有效新题用于校准 |
| 晋级 | 依据认证等级和动态评分开放。具体门槛由 `exam` 和 `ready` 决定。失败后需再完成 10 道计分新题 |
| 自由练习 | 10 题，最长 1 小时，不更新棋力。首次展示仍占用未见题 |
| 成长 | XP、动态棋力、认证等级、每位 AI 最佳星数分别保存。任务按 UTC 零点和周一刷新 |

## 6. 验证与交付

| 命令 | 检查范围 |
| --- | --- |
| `npm.cmd test` | 成长、星级、评级、围棋规则、晋级、超时与版本冲突，使用内存测试库 |
| `npm.cmd run verify:library` | 回放工厂数据的正解主线，检查裁剪范围。自定义路径可追加 `-- "D:\backup\tsumego.db"` |
| `python tests/local_smoke.py` | 需要本地 Worker 和默认路径下的工厂库，创建测试游客，跑定级、AI、自由练习、跳题和重复复盘 |
| `npm.cmd run build` | TypeScript 类型检查和 Vite 构建，产物在 `dist/` |
| `npm.cmd run mobile` | 重新构建并同步 Android、iOS 工程资源和插件，不生成签名安装包 |

0.1.0 本地验证基线为 7 项自动化测试通过，30,510 道题正解主线共 182,090 手，超出裁剪框 0 手。该结果验证判题器能执行题库主线，不能替代棋理解答审核。浏览器回归还要覆盖五种语言、按住拖动选点、刷新恢复、复盘入本和跨日任务。

原生工程 ID 为 `com.tsumegolab.arena`。同步前将 `VITE_API_URL` 指向设备能访问的测试 Worker HTTPS 地址，末尾不带斜线。该变量会进入客户端资源，只能放公开地址。真机的 `127.0.0.1` 指向设备自身。Android 还需 JDK、Android SDK 和原生构建验证，iOS 还需 macOS、Xcode、CocoaPods 与签名配置。

## 7. 下一轮开发优先级

1. **版本交接**。核对 Git 待提交清单，保留锁文件、原生工程和测试，排除令牌、签名文件、题库、模拟库及个人档案。换机后从全新目录验证安装和首次导入。
2. **题库与存档**。为题包、每场比赛和玩家状态增加版本号与迁移测试。7D 晋级需要 20 道未见题，现有题量无法保证第二次完整挑战，需补题或调整经验证的认证方案。
3. **服务端**。用独立测试 D1 替换本地占位绑定，建立正式身份、账号恢复、请求限流与奖励校验。当前游客凭据与客户端复盘通知仅适合本地试玩。
4. **设备验证**。先在 Android 真机检查触控、后台恢复和 SQLite，再在 iOS 验证相同路径。上线前复核题目授权和隐私说明。线上网站的 D1 不作为游戏调试库。
