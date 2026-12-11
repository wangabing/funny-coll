# 游戏接入模板

从现有五款游戏挑一个最接近的接入样例。各自的引擎与游戏规则留在游戏页。首页通过统一目录关联名称、分类、封面和路由。

| 游戏类型 | 对照样例 | 特有验收 |
| --- | --- | --- |
| 原生轻量游戏 | 方块的会话与页面 | 页面可开局、结算和重开，存档恢复后可以继续。 |
| NES 卡带 | 魂斗罗的播放器与卡带配置 | 正式卡带加载正确，触屏可以同时按方向与动作，失败可回退。 |
| CPS-1 街机 | 恐龙快打、三国志 II | 单 ZIP 校验通过，两个条目的标题、封面、选人和按键偏好各自正确。 |
| Neo Geo 街机 | 拳皇97 | ROM 与 BIOS 均校验通过，投币、开始和选队能够进入第一回合。 |

1. 给条目在[目录](../src/data/games.ts)配置标识、名称、分类、封面，并建立与标识一致的游戏路由。可对照[合集页](../src/pages/index.astro)和[方块路由](../src/pages/tetris/index.astro)。
2. 检查游戏与封面的来源、版本和使用范围。NES 参考[魂斗罗页面](../src/pages/contra/index.astro)。街机按[恐龙快打](dino.md)、[三国志 II](wofa.md)与[拳皇97](kof97.md)的步骤配置本机预览与正式构建资源。
3. 复用相应控制和加载逻辑。街机对照[控制台](../src/components/ArcadeCabinet.astro)、[游戏配置](../src/arcade/cabinet.ts)及[归档配置](../src/arcade/archives.ts)。检查就绪后能走到可控首局，确认键盘、触屏、声音及失败恢复。
4. 按[统计口径](analytics.md)记录就绪、加载失败和开局。可直接确认对局状态的游戏报告开局，模拟器的开始键记录尝试。
5. 按[真机试玩表](mobile-playtest.md)检查两个平台，记录首局、双指触控和恢复。按[测量步骤](performance-baseline.md#复测步骤)保存冷启动、重访和首局结果。分别在 `SITE_BASE=/` 与 `SITE_BASE=/funny-coll` 运行 `pnpm build` 和 `pnpm test:browser`。启用正式资源时运行 `pnpm test:browser --grep 'published '`。上线前对照[发布记录](../replica/deploy.md)核对待上传产物，发布后核对实际资源与统计事件。

正式街机 ZIP 和共享内核由构建生成内容版本。重访可复用相同版本的资源。内容变化时，首次访问下载并校验新版本，覆盖同一路径的缓存。验收时对照同款重访、切换街机及更换版本的网络请求。

## 各类型的文件入口

- 原生玩法从[方块页面](../src/pages/tetris/index.astro)、[浏览器入口](../src/game/browser.ts)和[会话](../src/game/session.ts)查阅页面、输入及恢复的边界。新条目使用自己的存档键。
- NES 从[魂斗罗页面](../src/pages/contra/index.astro)及[NES 浏览器验收](../tests/browser/nes.spec.ts)确认卡带装载和触控路径。台式机和手机均检查所用版本与首关画面。
- 街机按[游戏配置](../src/arcade/cabinet.ts)和[归档配置](../src/arcade/archives.ts)增加机型、键位、ROM 与 BIOS 规则。按[恐龙快打页面](../src/pages/dino/index.astro)和[播放器页面](../src/pages/dino/player.astro)建立两个路由。如条目上线自动加载，在[发布工作流](../.github/workflows/pages.yml)配置资源目录，并在[发布资源用例](../tests/browser/release.spec.ts)和[街机回归](../tests/browser/arcade.spec.ts)覆盖该条目。

## 接入演练

在提交 `1ff4c87` 的干净检出中安装锁定依赖，临时增加一个原生条目。复用了项目已有封面，创建独立路由，在首页目录登记后，从首页分别用键盘和触屏打开页并启动，确认进入对局状态。两种路径的检查还覆盖五款现有游戏和街机版本缓存。演练条目只存在于临时检出。

锁定依赖安装耗时 17.9 秒。根路径与项目子路径构建分别耗时 2.14 秒和 2.13 秒，浏览器检查分别耗时 58.5 秒和 56.9 秒，两种路径各 12 项通过。演练时发现 SVG 封面的固有宽度取决于文件本身，测试改为核对资源路径和成功解码。

五款游戏在 iPhone Safari 和 Android Chrome 均通过用户真机确认。发布版本的缓存复用与冷启动对比已记录，其中《拳皇97》的冷启动仍有优化空间。[真机结果](mobile-playtest.md) · [性能对比](performance-baseline.md#内核提前准备和资源复用)
