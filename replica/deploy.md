# GitHub Pages 部署记录

## 两款 SFC 简中剧情版上线

- `ce9676e` 替换两款 SFC 日版，并修复模拟器刷新丢失 SRAM 的问题。`97660b5` 稳定金庸 DOS 重试用例后，CI 的根路径、Pages 子路径和发布产物检查均通过，Pages 已部署。[发布任务](https://github.com/wangabing/funny-coll/actions/runs/49326543295)
- 390×844 Chromium 在线上从合集触屏打开两款简中剧情版，均启动至游戏画布并可返回合集。两份线上 ZIP 的 SHA-256 与入库版本一致。两款刷新后的 SRAM 字节对比通过，《时空之轮》游戏内第一槽已读回同一原野位置。本机临时预览服务已关闭。[来源与实测](../docs/classic-rpg-games.md#sfc-简中剧情版) · [线上复测](../scripts/verify-classic-rpg.mjs)

## 2026-12-14 枫之舞与轩辕剑贰上线

- 用户明确授权推送 `main` 后，`1dfbfb1` 发布两款繁中 DOS 社区修订版。CI 根路径和 Pages 子路径检查、正式构建以及部署均成功。发布前本地双路径各 56 项浏览器回归，9 项单测和 24 项发布产物回归通过。[发布任务](https://github.com/wangabing/funny-coll/actions/runs/49220397977)
- 390×844 Chromium 从正式合集触屏进入两款游戏，启动到原作画布，再返回合集。线上两个 ZIP 的 SHA-256 与入库文件逐一匹配。本地实玩已走到两款新档的首个原野战斗，并用原作第一槽保存及刷新读回。真机和黄金纪念版安装件待补。复查本轮临时预览服务已关闭。[枫之舞](https://fun.xiaozhan.info/wind-dance/) · [轩辕剑贰](https://fun.xiaozhan.info/xuan-yuan-2/) · [接入验收](../docs/xuanyuan-dos.md#社区修订版接入)

## 2026-12-13 三款经典 RPG

- `46a133f` 已发布《金庸群侠传》繁中 DOS 版、《时空之轮》和《最终幻想 VI》SFC 日版。子路径 54 项 Chromium 回归及 22 项正式产物测试通过，根路径 51 项浏览器回归与新增 3 项专项回归通过，类型检查无诊断、单测 9 项通过。两套路径的 CI、正式构建与部署均成功。[发布任务](https://github.com/wangabing/funny-coll/actions/runs/49097511106)
- 390×844 Chromium 从正式合集触屏进入三款游戏，均进入运行状态及画布。三个发布 ZIP 的完整 HTTP 响应摘要与入库文件相同。单次完整脚本曾因本机连接中断退出，分请求复核通过。原作长流程、真实进度刷新读回和真机待验。[正式合集](https://fun.xiaozhan.info/) · [接入验收](../docs/classic-rpg-games.md#第-20-项接入与验收) · [线上复测脚本](../scripts/verify-classic-rpg.mjs)

## 2026-12-13 愤怒的小鸟与植物大战僵尸上线

- `5270509` 上线两款原作。正式站从合集首访时复现模块脚本下载完成前点「开始游戏」无响应。`9b5816d` 在事件就绪后开放启动，加入 PvZ 下载进度及两款游戏共用的返回箭头。两次 Pages 发布均通过。 [首版发布](https://github.com/wangabing/funny-coll/actions/runs/49084401724) · [更新发布](https://github.com/wangabing/funny-coll/actions/runs/49086303288)
- 更新版 390×844 Chromium 触屏模拟从正式合集进入两款游戏，分别启动至 840×480 的小鸟主菜单及 800×600 的 PvZ 标题。两页左上角均按 44×44 px 验收，点箭头返回合集成功。实际小关、音频和存档的逐步结果见接入记录。 [接入实测](../docs/angry-birds-pvz.md#站内实现) · [正式合集](https://fun.xiaozhan.info/)

## 2026-12-13 双截龙2与 NES 工具栏分组上线

- `c3ff2a4` 已部署，两条路径各 15 项 NES 浏览器验收、9 项单测通过。正式站卡带 HTTP 200，SHA-256 与入库文件一致。[发布任务](https://github.com/wangabing/funny-coll/actions/runs/49076166242)
- 从正式合集进入双截龙2，320×568 Chromium 触屏模拟进入首关，并复测 A+B 和释放。256×240 画布通过，桌面及窄屏工具栏验证左侧操作、右侧画面。390×844 在线采样 8.41 秒为 60.14 帧/秒，Web Audio 峰值 0.244。[开局与复测](../docs/nes.md#双截龙2)

## 2026-12-13 NES 工具栏适配可用宽度

- `cbc8ccf` 已部署。桌面九键同排，窄屏按两行分组并保持 44×44 px。两条路径各 14 项 NES 浏览器回归和 9 项单测通过。[发布任务](https://github.com/wangabing/funny-coll/actions/runs/49073048883)
- 四款 NES 游戏正式页的桌面及 320×568 触屏布局通过。魂斗罗和马里奥实测选卡弹窗、暂停/继续、重置、全屏、静音和按键设置。

## 2026-12-13 NES 设置按钮改为同排

- `fdb9ad6` 已部署。9 项单测通过，两条路径各 14 项 NES 浏览器测试通过。正式站 320×568 触屏模拟验证四款 NES 游戏的六键同排和大画面，魂斗罗、马里奥还通过全屏、静音和按键设置操作。[发布任务](https://github.com/wangabing/funny-coll/actions/runs/49070408640)

## 2026-12-13 四款经典游戏与 NES 工具布局上线

- `9ba27a0` 通过 Pages 双路径检查、正式构建和部署。预检 9 项单测、双路径各 46 项浏览器回归及 16 项发布资源检查通过。[发布任务](https://github.com/wangabing/funny-coll/actions/runs/49065965835)
- 正式合集四个新增入口和封面通过。320×568 触屏视口验证魂斗罗、超级马里奥的画面档位、手柄完整可见和改键弹窗。四份游戏、Neo Geo BIOS 及 Snes9x WASM 与入库文件逐字节一致。[正式合集](https://fun.xiaozhan.info/)
- 正式站 390×844 Chromium 在开局采样约 8–9 秒，坦克大战 60.05、冒险岛 60.01、超级大金刚 59.98、合金弹头 60.00 帧/秒，四款 Web Audio 均有非零波形。[接入与复测](../docs/classic-console.md)

## 2026-12-13 超级马里奥、魂斗罗与仙剑 DOS 上线

- `abed564` 通过两种路径检查、正式产物构建和 Pages 部署。部署预检中根路径和 `/funny-coll/` 各 41 项浏览器回归通过，子路径配置正式资源后 12 项发布检查通过。[发布任务](https://github.com/wangabing/funny-coll/actions/runs/49059200976)
- 390×844 Chromium 从合集进入马里奥 1-1，用双指组合右移与跳跃，经 START 进入魂斗罗丛林并检查按键设置，进入仙剑的 DOS 开场。两个 NES 卡带及仙剑 DOS ZIP 均返回 HTTP 200，内容与入库文件一致。[正式合集](https://fun.xiaozhan.info/)
- 马里奥 1-1 在 Chromium 151 采样 8 秒，提交 481 帧，60.12 帧/秒，P95 帧间隔 18.7 毫秒。375 段 PCM 的绝对峰值为 0.2693，采样中没有大于 2 毫秒的排程间隙。[复测脚本](../scripts/measure-nes.mjs)

## 2026-12-12 原创短局与精选网页上线

- [提交 `423ae3b`](https://github.com/wangabing/funny-coll/commit/423ae3b)已通过双路径检查、正式产物构建和 Pages 部署。Chromium 模拟手机从首页进入《准点进站》，得分、结算、重玩和打开 Patatap 原站通过。Umami 收到知乎验收样本的带来源事件。[首发流水线](https://github.com/wangabing/funny-coll/actions/runs/48930483148)

## 2026-12-11 街机 ROM 下载期间初始化内核

- [提交 `6fae16d`](https://github.com/wangabing/funny-coll/commit/6fae16d)已部署，[Pages 两组检查、产物构建和部署](https://github.com/wangabing/funny-coll/actions/runs/48761017269)全部成功。预检通过类型检查、9 项单测，两条路径各 34 项默认回归和各 10 项正式资源回归。[限速对照](../docs/performance-baseline.md#rom-下载期间初始化-fbneo)
- 正式首页 HTTPS 200，`emulator.js?v=2` 与提交的 SHA-256 一致。390×844 Chromium 模拟触屏由首页进入《拳皇97》第一回合与《恐龙快打》屋顶首关。《三国志 II》自动启动。阻断《恐龙快打》ZIP 时确认内核先就绪，下载失败后同页重试成功。首页无街机资源请求，重访与跨游戏内核复用通过。[正式试玩](https://fun.xiaozhan.info/?v=6fae16d) · [性能记录](../docs/performance-baseline.md#rom-下载期间初始化-fbneo)

## 2026-12-11 街机资源缓存与内核提前准备上线

- [提交 `1ff4c87`](https://github.com/wangabing/funny-coll/commit/1ff4c87) 已部署，[Pages 构建及发布](https://github.com/wangabing/funny-coll/actions/runs/48749134343)成功。两条路径默认 34 项和含资源发布 9 项通过。
- Chromium 正式站复测《拳皇97》重访时 ROM、BIOS、内核均复用，切换到两款 CPS-1 街机时各自仅请求游戏 ZIP。旧版本缓存替换已在两条部署路径验证。[性能记录](../docs/performance-baseline.md#内核提前准备和资源复用)

## 2026-12-11 手机首页、开局引导与统计上线

- [提交 `ff41f94`](https://github.com/wangabing/funny-coll/commit/ff41f94) 已部署。[Pages 构建、发布及验收](https://github.com/wangabing/funny-coll/actions/runs/48745510416)成功。
- Chromium 手机视口复测新版首页、方块开局、恐龙快打自动启动与开局尝试、三国志 II 模拟下载失败和网页内重试成功。Umami 的就绪、失败、确认开局、尝试开局请求均返回 HTTP 200。

## 上传前产物校验

Pages 工作流会检查根路径与 `/funny-coll/` 下的正式配置。部署任务构建完成后，在上传前用同一份 `dist/` 执行发布用例。用例校验五个目录链接和封面、直接访问游戏页、正式卡带和街机 ZIP，然后加载游戏确认可用。

部署成功后，从线上首页的五张卡片分别进入游戏，核对封面、启动和可操作首局，并检查新版统计事件。发现错误时记录部署提交和受影响路径。确认上一笔正常部署的提交，再撤回出错提交或重新部署该正常提交的构建。发布完成后再次核对首页封面、受影响游戏和 HTTPS。

## 2026-12-10 恢复两款街机实机封面

- [提交 `1a2a178`](https://github.com/wangabing/funny-coll/commit/1a2a178)补齐上次发布时留在本机的两张原图。《三国志 II》使用金色标题图，《恐龙快打》使用屋顶首关截图。线上文件与本机原图逐字节一致。
- 两种构建路径各通过 3 项街机测试。[Pages 发布](https://github.com/wangabing/funny-coll/actions/runs/48569816314)成功。线上桌面和 390 px 手机模拟验证首页图片，手机模拟另确认两款加载页使用同一张图并自动启动。[正式站首页](https://fun.xiaozhan.info/?v=1a2a178)

## 2026-12-10 恐龙快打与三国志 II 自动加载

- 用户确认可公开分发两份原版 ZIP。[提交 `ffc15de`](https://github.com/wangabing/funny-coll/commit/ffc15de)将它们放入 `release-assets` 供 Pages 构建使用。正式站使用原创文字封面，下载失败时可手动选择 ZIP。
- 类型检查、9 项单测和双路径各 3 项街机自动启动测试通过。[Pages 发布](https://github.com/wangabing/funny-coll/actions/runs/48531238485)成功。线上两份 ZIP 和发布源逐字节一致。
- 390 px Chromium 手机模拟从首页点开两款游戏，自动加载后使用触屏投币和选人，截屏确认首关。真机触屏手感及屏幕常亮待验。[三国志 II](https://fun.xiaozhan.info/wofa/?v=ffc15de) · [恐龙快打](https://fun.xiaozhan.info/dino/?v=ffc15de)

## 2026-12-10 恐龙快打与三国志 II 上线

- [GitHub 提交 `8572fdf`](https://github.com/wangabing/funny-coll/commit/8572fdf)已推送到 `main`。[Actions](https://github.com/wangabing/funny-coll/actions/runs/48528286192) 两组检查、制品构建、Pages 部署均成功。
- 类型检查零诊断，单测 9/9。站点根路径和 `/funny-coll/` 均构建成功，默认 Chromium 各 32 项通过、3 项按配置跳过。CI 另通过配置发布资源的《拳皇97》开局测试。
- 两个页面均 HTTPS 200。390 px Chromium 手机模拟从首页进入，选取本机 ZIP 后触屏投币并进入首关，截图确认《三国志 II》关羽和《恐龙快打》Jack。浏览器无 ZIP 请求。无头 Chromium 拒绝屏幕常亮权限，真机表现待验。[三国志 II](https://fun.xiaozhan.info/wofa/?v=8572fdf) · [恐龙快打](https://fun.xiaozhan.info/dino/?v=8572fdf)
- 公开页面采用原创文字封面。原版自动加载需确认相应 ZIP 的公开发布范围，实机封面有独立配置。[资源指南](../docs/game-resources.md)

## 2026-12-09：拳皇97正式上线

- [正式试玩](https://fun.xiaozhan.info/kof97/?v=098def4)使用 SNK 经典封面，自动加载 MVS 原版与 BIOS。三项线上资源和发布源逐字节比对一致，未更改 DNS。
- `8eea337` 首次发布被魂斗罗旧尺寸用例中跨帧像素比较挡住。`78c6f88` 固定该测试时钟，本地重复 16/16，[重新发布](https://github.com/wangabing/funny-coll/actions/runs/48254975648)成功。
- `098def4` 改为显示下载进度并在停滞时才超时。[两种路径、构建及部署](https://github.com/wangabing/funny-coll/actions/runs/48256730931)均成功。正式站 390×844 Chromium 触屏模拟、限速约 900 KiB/s，实测约 60 秒自动启动，验证触屏投币和开始控件、暂停恢复及无横向溢出。真机手感待验。

## 2026-12-09：拳皇97上线预检

- 已确认发布范围：Neo Geo MVS 游戏 ZIP、BIOS ZIP 和 SNK 经典标题图。正式构建从 `release-assets/kof97` 打包；根路径与 `/funny-coll/` 的真实资源冒烟各 1/1，验证首页封面及点击后自动启动；三项产物与源文件逐字节相同。
- 类型检查与单测 9/9 通过。根路径和 `/funny-coll/` 均成功构建，Chromium 各 29/29。默认构建不含游戏 ZIP、BIOS 或本机经典封面，两份本机文档均未被 Git 跟踪。
- 远端 `main` 仍为 `7d9e511`，正式首页 HTTPS 200，`/kof97/` 返回 404。本轮未提交、推送、部署或更改 DNS。
- 自备文件版可使用现有静态产物；完整点击即玩还需确认游戏 ZIP、BIOS 和经典封面可公开发布，再配置发布资源。此前《魂斗罗》的许可确认不覆盖本次新增资源。

## 2026-12-09：魂斗罗八向触控

- 发布提交：`7d9e511`；[Actions 运行](https://github.com/wangabing/funny-coll/actions/runs/48221876123)的两组检查、制品构建与部署全部成功。
- 发布范围：[方向映射](../src/nes/dpad.ts)、NES 播放器、控制区界面及测试。未改卡带、线上域名、工作流或桌面键位；没有提交本机需求文档。
- 发布前：根路径与 `/funny-coll/` 构建通过，两种路径 Chromium 各 22/22，单测 9/9，类型检查通过。
- 正式站：[魂斗罗](https://fun.xiaozhan.info/contra/?v=7d9e511) HTTPS 200。390×844 Chromium 触屏模拟进入丛林首关，验证按住 B 时从右滑到右上，松手后全部按键释放，无页面异常。
- 待验：iOS 与 Android 真机的斜向切换和双拇指组合手感。
