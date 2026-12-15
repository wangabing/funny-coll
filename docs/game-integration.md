# 游戏接入模板

从现有游戏挑一个最接近的接入样例。各自的引擎与游戏规则留在游戏页。首页通过统一目录关联名称、分类、封面和路由。

| 游戏类型 | 对照样例 | 特有验收 |
| --- | --- | --- |
| 原生轻量游戏 | 方块的会话与页面 | 页面可开局、结算和重开，存档恢复后可以继续。 |
| NES 卡带 | 魂斗罗的播放器与卡带配置 | 正式卡带加载正确，触屏可以同时按方向与动作，失败可回退。 |
| CPS-1 街机 | 恐龙快打、三国志 II | 单 ZIP 校验通过，两个条目的标题、封面、选人和按键偏好各自正确。 |
| Neo Geo 街机 | 拳皇97 | ROM 与 BIOS 均校验通过，投币、开始和选队能够进入第一回合。 |
| DOS 角色扮演 | 枫之舞、轩辕剑贰、金庸群侠传 | 验证原作启动链、首次可控场景、首战及原档刷新读回。 |
| SFC 角色扮演 | 时空之轮、最终幻想 VI | 核对剧情和菜单语言、原作存档、卡带更新后能否继续旧档。 |

1. 给条目在[目录](../src/data/games.ts)配置标识、名称、分类、封面，并建立与标识一致的游戏路由。可对照[合集页](../src/pages/index.astro)和[方块路由](../src/pages/tetris/index.astro)。
2. 检查游戏与封面的来源、版本和使用范围。NES 参考[魂斗罗页面](../src/pages/contra/index.astro)。街机按[恐龙快打](dino.md)、[三国志 II](wofa.md)与[拳皇97](kof97.md)的步骤配置本机预览与正式构建资源。
3. 复用相应控制和加载逻辑。街机对照[控制台](../src/components/ArcadeCabinet.astro)、[游戏配置](../src/arcade/cabinet.ts)及[归档配置](../src/arcade/archives.ts)。检查就绪后能走到可控首局，确认键盘、触屏、声音及失败恢复。
4. 按[统计口径](analytics.md)记录就绪、加载失败和开局。可直接确认对局状态的游戏报告开局，模拟器的开始键记录尝试。
5. 按[真机试玩表](mobile-playtest.md)检查两个平台，记录首局、双指触控和恢复。按[测量步骤](performance-baseline.md#复测步骤)保存冷启动、重访和首局结果。分别在 `SITE_BASE=/` 与 `SITE_BASE=/funny-coll` 运行 `pnpm build` 和 `pnpm test:browser`。启用正式资源时运行 `pnpm test:browser --grep 'published '`。上线前对照[发布记录](../replica/deploy.md)核对待上传产物，发布后核对实际资源与统计事件。

正式街机 ZIP 和共享内核由构建生成内容版本。重访可复用相同版本的资源。内容变化时，首次访问下载并校验新版本，覆盖同一路径的缓存。验收时对照同款重访、切换街机及更换版本的网络请求。

## 经典游戏接入与验收

1. **固定版本和资源。** 核对原作、再发行或社区修订的语言、修订号、启动文件、工作目录和依赖。记录游戏包及运行时的 SHA-256、体积和来源。仓库记录来源，游戏页标注版本与实测语言。开发、验收和发布使用同一份资源。以实际样本区分中文剧情、菜单和角色名称的覆盖。[SFC 汉化选版](classic-rpg-games.md#sfc-简中剧情版)
2. **先在浏览器走通原作。** DOS 程序沿用原启动器、批处理和目录。Windows 游戏先用实际程序验证位数、DirectDraw 或 Direct3D、中文字体、动画与鼠标。依次记录标题、新档、首次自由移动、任务对话和首战。只有标题或画布时，记录实际到达的位置。使用短时同源预览，并在验收结束时关闭监听。[DOS 启动链与试玩](xuanyuan-dos.md)
3. **实走一轮保存和读档。** 用新档完成一段可辨识的进度，从原作菜单存到一槽，刷新后从标题读回，核对角色、地点与进度。另测导出、导入及错误提示。更换卡带时检查原文件名和游戏版本对存档寻址的影响。发布包中检查槽位和角色名，清理测试者留下的进度并核对原作新档所需文件。[DOS 初始档](xuanyuan-dos.md#社区修订版接入) · [SFC 刷新存档回归](../tests/browser/classic-rpg.spec.ts)
4. **复用小站的操作和反馈。** 沿用合集返回、全屏、静音、按键和加载进度。控件完成事件绑定后启用开始键。从合集进入新档，用实际画面里的地标、角色和按钮名称编写开局提示。检查键盘、触屏、窄屏、横屏与失败重试。测试下载重试时保持模拟错误到界面显示失败，再解除拦截。[共用 PC 播放器](../src/components/PcGamePlayer.astro) · [小站游戏体验技能](../.codex/skills/funny-coll-game-ux/SKILL.md)
5. **预检双路径并复核正式站。** 构建根路径及 Pages 子路径，用实际资源跑浏览器验收。测首次下载和重访，较大的 Windows 运行时再检查峰值内存、构建产物总量和首局等待。部署后以正式合集为入口走一次触屏进入、启动和返回，并核对线上 ZIP 与入库 SHA-256。浏览器模拟和真机分别记结果。[正式站复测脚本](../scripts/verify-classic-rpg.mjs) · [部署验收](../replica/deploy.md)

## 各类型的文件入口

- 原生玩法从[方块页面](../src/pages/tetris/index.astro)、[浏览器入口](../src/game/browser.ts)和[会话](../src/game/session.ts)查阅页面、输入及恢复的边界。新条目使用自己的存档键。
- NES 从[魂斗罗页面](../src/pages/contra/index.astro)及[NES 浏览器验收](../tests/browser/nes.spec.ts)确认卡带装载和触控路径。台式机和手机均检查所用版本与首关画面。
- 街机按[游戏配置](../src/arcade/cabinet.ts)和[归档配置](../src/arcade/archives.ts)增加机型、键位、ROM 与 BIOS 规则。按[恐龙快打页面](../src/pages/dino/index.astro)和[播放器页面](../src/pages/dino/player.astro)建立两个路由。如条目上线自动加载，在[发布工作流](../.github/workflows/pages.yml)配置资源目录，并在[发布资源用例](../tests/browser/release.spec.ts)和[街机回归](../tests/browser/arcade.spec.ts)覆盖该条目。
- DOS 复用游戏配置、PC 播放器及原档管理。SFC 配置卡带、动作键与 SRAM 存档，复用超任内核。[DOS 配置](../src/dos/games.ts) · [DOS 浏览器入口](../src/dos/browser.ts) · [SFC 归档](../src/arcade/archives.ts) · [SFC 浏览器入口](../src/arcade/player.ts)

## 超过 50 MB 的游戏资源

按单文件的字节数判断，超过 50,000,000 字节的游戏资源由 CDN 提供。Pages 构建检查 `games/` 中的单文件大小。DOS、仙剑和共用街机播放器读到 CDN 配置后显示资源大小、下载链接和本地选包入口。点击开始才下载游戏包。经过 SHA-256 校验的网络资源写入浏览器缓存，缓存不可用时可直接运行或选本地包。线上包和本地包进入同一个游戏与存档流程。

1. 把验收过的游戏 ZIP 上传到 CDN，使用包含版本号或摘要的固定 HTTPS URL。为站点域名开启 CORS，使用 `Content-Type: application/zip` 和 `Content-Disposition: attachment`，这样玩家点下载可以直接保存。以实际 URL 验证下载、CORS 和国内网络表现。国内节点的域名备案和 HTTPS 出网额度以服务商条款为准。[七牛对象存储计费](https://www.qiniu.com/prices/kodo) · [CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS)
2. 在 GitHub Actions 仓库变量 `GAME_CDN_ARCHIVES` 中登记资源，键为原始的站内相对路径，值包含 URL、字节数与 SHA-256。大 ZIP 放在 CDN，不放入 `public/games/`。街机 CDN ZIP 会从发布路由中移除，BIOS 和内核继续由小站提供。Windows 原程序接入时先用实际游戏验证播放器的读取与启动能力。[发布配置](../.github/workflows/pages.yml) · [Windows 原作实测](windows-classic-rpg.md#网络资源实查与原作初测)

```json
{
  "games/jinyong/dos.zip": {
    "url": "https://cdn.example.com/jinyong/v1/dos.zip",
    "bytes": 50595288,
    "sha256": "填写实际文件的64位小写SHA-256"
  }
}
```

运行 `node scripts/verify-cdn-archives.mjs` 可在 Chromium 对照三个播放器的跨域加载、重访缓存、保存 ZIP 和本地启动。脚本用原版资源和测试填充构建大于 50 MB 的 ZIP，结束时关闭本机服务。真实 CDN 提供商与 Windows 大包另做上线验收。[浏览器复测脚本](../scripts/verify-cdn-archives.mjs)

## 接入演练

在提交 `1ff4c87` 的干净检出中安装锁定依赖，临时增加一个原生条目。复用了项目已有封面，创建独立路由，在首页目录登记后，从首页分别用键盘和触屏打开页并启动，确认进入对局状态。两种路径的检查还覆盖五款现有游戏和街机版本缓存。演练条目只存在于临时检出。

锁定依赖安装耗时 17.9 秒。根路径与项目子路径构建分别耗时 2.14 秒和 2.13 秒，浏览器检查分别耗时 58.5 秒和 56.9 秒，两种路径各 12 项通过。演练时发现 SVG 封面的固有宽度取决于文件本身，测试改为核对资源路径和成功解码。

五款游戏在 iPhone Safari 和 Android Chrome 均通过用户真机确认。发布版本的缓存复用与冷启动对比已记录，其中《拳皇97》的冷启动仍有优化空间。[真机结果](mobile-playtest.md) · [性能对比](performance-baseline.md#内核提前准备和资源复用)
