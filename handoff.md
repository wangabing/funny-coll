# funny-coll 工作交接

## 2026-12-25 互动页面发布（进行中）

- 用户询问有无遗留问题，并要求无阻塞后提交 GitHub、上线。复核本机两个入口 HTTP 200，173 个文件与工作区一致，资源单测 2/2。当前核对待推送版本、正式站部署流程和验证范围。
- 已核对 GitHub main 与本地基线相同，待发布范围包含慢慢开、星尘画布、声音格子及现有[三入口目录](src/data/experiments.ts)，沿用本地已移除 Earth 的状态。生产 ZIP 和 3 个额外媒体不纳入提交。通过本机 libgit2 验证远端访问，下一步推送后跟进 [Pages 检查与发布](.github/workflows/pages.yml)。
- 首批代码 [150990e](https://github.com/wangabing/funny-coll/commit/150990e) 已推送，[工作流](https://github.com/wangabing/funny-coll/actions/runs/51745202170)已启动。用户补充要求把代码、资源全部提交并核实线上体验。复核发现三个本地可选媒体与已暂存的原始生产归档尚未推送，接着补齐，归档只保存在仓库。压缩包完整性和来源文档校验值一致。
- 已补入阴天环境音、地形图和掉头图标以及生产归档。重新构建 43 页，[一致性检查](scripts/verify-experiments.mjs)核对 Git 清单、工作区、构建和本机静态服务内容，三个目录分别为 18、155、194 个文件，全部一致。开发服务会重定向旧的空占位文件 `blank`，静态构建保留该文件。

## 2026-12-25 Silk 与 Song Maker 页面清理

- [星尘画布](public/replicas/silk/index.html)移除 Share、App Store、公告、社交与反馈外链。汉化绘制、颜色与对称、保存提示，移除移动端广告遮挡，保留全屏、撤销和本机画作预览。
- [声音格子](public/replicas/song-maker/index.html)汉化工具栏、设置、音色和弹窗，移除 About 及内容、第三方链接和统计。取消原站云端上传和地址改写，改为[本机导出 MIDI 与 WAV](public/replicas/song-maker/client/local.js)。已处理缺少 MIDI 支持时的未捕获异常。
- 修复 19 个 gzip 压缩的 SVG、弹窗路径和两种打击乐器图标匹配。初始 44 张独立 SVG 全部通过 XML 解析，移出 4 张无用推广图片后，40 张独立及 36 张内嵌 SVG 均可渲染。逐字节核对本机两个页面的 173 个静态文件，含 110 个音频采样。
- Node 24 类型检查零诊断，含[资源回归](tests/creative-assets.test.ts)在内的单测 22/22。根路径及 `/funny-coll/` 各构建 43 页，核对两个副本产物与源码一致。用临时 DOM、Canvas 和 Web Audio 环境检查绘制、镜像、PNG 预览、设置重开、九种音色、单音播放状态和两种导出文件的文件头与数据。
- [浏览器回归](tests/browser/experiments.spec.ts)已补充图片解码、设置、音色、下载和窄屏操作。桌面连接过期，后台 Chromium 仍遇到 SIGTRAP，WebKit 和 Firefox 也未启动成功。浏览器用例仅完成发现，实际排版、窄屏点击和下载仍待桌面会话复测。
- 本机服务保持运行，可试用[星尘画布](http://127.0.0.1:4321/silk/)及[声音格子](http://127.0.0.1:4321/song-maker/)。未上线。仅提交这两个页面、资源、测试和交接，保留原暂存的 ZIP 及 Earth、首页和其他既有修改。

## 2026-12-25 慢慢开中文界面

- 按用户要求将[开场页](public/replicas/slow-roads/index.html)和游戏动态界面同步为「慢慢开」「沉浸在无尽的驾驶中」「开始」，去掉作者图标、署名、许可、About 及其下方内容和驾驶中的捐赠入口。同步目录名称、封面、标签页、[中文样式](public/replicas/slow-roads/zh-CN.css)和清单，原作信息留在[来源记录](docs/slow-roads-evaluation.md)。
- 汉化驾驶提示、速度与距离、自动驾驶、场景、车辆、天气、游戏设置、操作设置、暂停、恢复、加载、错误和移动设备提示。保留键位、原有存档字段及单位偏好，复测切换为公里后刷新显示「公里/时」。原作移动端仍要求键盘。
- 根路径和子路径各构建 43 页，两轮[互动实验](tests/browser/experiments.spec.ts)和[驾驶测试](tests/browser/slow-roads.spec.ts)均 7/7 通过。Node 24 类型检查通过，单测 20/20。桌面 Chromium 从合集进入，验证 320px 开场、加速、暂停恢复、设置、返回和继续驾驶，补验季节、车型及模拟手机提示。驾驶回归用低画质，未逐项遍历所有外设和异常提示。
- [本地试玩](http://127.0.0.1:4321/slow-roads/)保持运行，未发布。提交只包含本次中文界面和对应测试，保留 ZIP 原暂存状态和其他实验的既有改动。

## 2026-12-25 Chromium 启动与 Slow Roads 驾驶复测

- 用户授权修复 Chromium 启动时的 SIGTRAP。空白页即可复现，Node 23、24 和沙箱外均一样。LLDB 定位到 macOS 电源通知注册，后台进程的系统服务连接已失效。用户从桌面终端启动相同的 Chromium 151.0.7922.34 后，WebGL2 可用。
- 新增[桌面启动脚本](scripts/playwright-desktop.mjs)、[本机连接选项](playwright.config.ts)和[复测说明](README.md#验证)。本轮使用临时启动脚本和项目连接选项完成回归，测试实例已关闭。后续在失去会话连接的后台进程里直接创建浏览器仍会失败，未改动 macOS 或用户 Chrome 设置。
- [驾驶测试](tests/browser/slow-roads.spec.ts)复现空纹理请求导致的 404，已让[贴图加载器](public/replicas/slow-roads/static/js/2.9bd6273f.chunk.js)保留空纹理并跳过无效请求。调整页面缩放、主区语义和键盘焦点顺序。开始页 axe 扫描通过，进入道路后 W 加速、P 暂停与恢复通过。
- Node 24 类型检查零诊断，单测 20/20。根路径和 `/funny-coll/` 各构建 43 页，[互动实验](tests/browser/experiments.spec.ts)和驾驶回归各轮 6/6。重启 4321 开发服务刷新缓存，直接重测 83 个媒体地址，无 HTTP 或脚本错误。保留 [试玩服务](http://127.0.0.1:4321/slow-roads/)。
- 无头浏览器首次进入触发低帧率提示，仅在隔离回归中采用低画质与已确认提示的设置。默认画质帧率、全部场景与[五个未匹配引用](docs/slow-roads-evaluation.md#资源体量)仍需分别核验。没有发布到正式站。
- 保留用户已暂存的 ZIP 和此前的其他页面改动。本次提交只纳入授权 ZIP 对应的 190 个运行文件，三个额外的同名资源保留于本机。SVG 按原字节保留换行。

## 2026-12-25 Slow Roads 本地接入

- 用户要求负责实现 Slow Roads 的原站功能和操作，使用 replica 流程，一比一接入小站，并关闭之前的试玩端口。4321 和 4322 旧服务已关闭并确认连接失败。
- 已接入 `public/replicas/slow-roads/` 的完整生产镜像，原始目录 190 个文件，解压后约 13.80 MiB，来源压缩包约 14.47 MB。另从两个公开兼容镜像补入 3 个同名可选资源，当前本地副本 193 个文件、约 13.9 MiB。入口标记为 `v1.1.4`。
- 已新增 `src/pages/slow-roads/index.astro`、Slow Roads 首页入口和原创目录封面。路由为 `/slow-roads/`，页面使用 iframe 承载本地同源生产 bundle，原有 Silk 和 Song Maker 路由保持不变。
- 已移除本地入口和游戏 bundle 中的原站外部 URL，隐藏捐赠和社群页脚，保留游戏本体、作者署名文字和本地 `localStorage` 设置逻辑。
- 验证结果：`pnpm check` 通过，107 个文件 0 errors、0 warnings、0 hints。根路径和 `SITE_BASE=/funny-coll/` 的 `pnpm build` 均通过，各生成 43 页。生产服务核对首页、Slow Roads 入口、两个 JavaScript bundle、CSS、OBJ、JPG、MP3 和字体均 HTTP 200。`git diff --check` 通过。
- 浏览器回归新增 Slow Roads 开始页、canvas 和窄屏用例。Playwright 5 个用例仍在 Chromium 启动阶段 SIGTRAP，未创建页面，无法形成交互通过或失败结论。
- 当前本地服务：`http://127.0.0.1:4321/`，Slow Roads 试玩地址为 `http://127.0.0.1:4321/slow-roads/`。服务保持运行供用户试玩。
- 已知缺口：当前本地 bundle 引用 185 个媒体文件，目录中有 180 个同名引用，5 个属于旧版本或可选引用。正式发布前用线下授权包核对资源哈希和完整性。当前浏览器环境无法启动 Chromium，未完成实际 3D 帧率和驾驶手感复测。

## 2026-12-25 Slow Roads 授权生产 ZIP 替换

- 用户已将正版授权生产 ZIP 放入 `resources/slowroads-main.zip`，本轮以该文件作为本地接入基线。ZIP SHA-256 为 `0ab99ff355dc0781b6992bc466526028b9b3825c0da6c117e1747cb648728eaa`。
- ZIP 解压包含 190 个文件，原始生产目录 14,472,879 字节，入口版本 `v1.1.4`。它与此前公开镜像的 bundle 和文件集合一致，仍有 8 个 bundle 引用未随 ZIP 提供。补入 3 个公开兼容镜像中可确认的同名可选资源后，本地副本为 193 个文件，剩余 5 个引用为 `arrow_up`、`clouds_01`、`controls_camera`、`handbrake` 和 `road_moon`。
- 已重新覆盖 `public/replicas/slow-roads/`，重新执行外部跳转清理和 3 个可选资源补入。没有用相似素材伪造剩余 5 个文件。
- 验证结果：`pnpm check` 通过，107 个文件 0 errors、0 warnings、0 hints。`SITE_BASE=/funny-coll/ pnpm build` 通过，生成 43 页。首页、`/slow-roads/` 和本地 Slow Roads bundle 返回 HTTP 200，`git diff --check` 通过。
- 替换授权 ZIP 后的 Playwright 5 个回归用例仍在 Chromium 启动阶段 SIGTRAP，未创建页面。这个结果没有产生新的页面功能结论。
- 当前本地服务继续运行在 `http://127.0.0.1:4321/slow-roads/`，供用户试玩。

## 2026-12-25 Slow Roads 资源缺口复查

- 用户要求再次补齐 `arrow_up.fdd3dd06.svg`、`clouds_01.e03e365b.webp`、`controls_camera.82fac4d7.svg`、`handbrake.9ce9ad46.svg` 和 `road_moon.c594cb0f.webp`，并索要完整生产包下载链接。
- 已查询公开 Slow Roads 镜像的文件树和文件历史。5 个同名文件在可用公开镜像中都没有找到，当前判断为旧 bundle 或可选路径引用。没有用相似素材冒充同版本文件。
- 已核对可下载的完整公开生产镜像 ZIP。直链为 `https://codeload.github.com/hackingschoolwebsites/slowroads/zip/refs/heads/main`，HTTP 200，下载大小 12,611,301 字节。解压后的生产目录为 190 个文件，约 13.80 MiB，入口版本 `v1.1.4`。
- 当前本地副本保留 3 个从其他公开兼容镜像补入的同名可选资源。正式授权包到手后只需按文件哈希替换并复测资源闭包。

## 2026-12-25 任务恢复

- 电脑重启后按交接记录恢复。当前工作区继续保留 Silk 与 Song Maker 原站副本修复，Earth 删除状态不变。
- 当前步骤：按用户要求启动本地开发服务，供用户试玩 Silk 和 Song Maker 两个页面。
- 本轮服务：开发服务已在 `http://127.0.0.1:4321/` 运行并保持开启。首页、`/silk/` 和 `/song-maker/` 均返回 HTTP 200。用户试玩期间不要回收服务。
- 已知检查点：`pnpm check`、根路径构建和 `/funny-coll/` 子路径构建此前通过。上次 Chromium、系统 Chrome 和 WebKit 都在启动阶段崩溃，未形成新的页面结论。
- 本轮结果：Playwright 已成功启动临时测试服务器，但内置 Chromium 启动后以 `SIGTRAP` 退出，4/4 用例均在页面打开前失败。错误仍属于当前浏览器运行环境，未形成页面断言结论。
- 继续复测：系统 Google Chrome 启动后以 `SIGABRT` 退出，4/4 用例仍在页面打开前失败。切换浏览器可执行文件没有绕过当前机器的浏览器启动故障。
- 构建资源核对：`SITE_BASE=/funny-coll/ pnpm build` 通过，生成 42 个页面。临时 HTTP 服务下 `/`、`/silk/`、`/song-maker/`、两个副本入口和 Silk CSS/JS/图片、Song Maker `Main.js`/播放图标/封面均返回 HTTP 200。误测的 `/replicas/silk/client/index.html` 返回 404，Silk 副本本身没有 `client/` 子目录，不影响实际引用路径。
- 无浏览器验证：`pnpm check` 通过，106 个文件 0 errors、0 warnings、0 hints。`pnpm build` 通过，生成 42 个静态页面。`git diff --check` 通过。Node v23.4.0 触发项目要求 Node 24 的 engine warning。
- 临时测试服务已由 Playwright 回收，当前无本轮新增页面代码改动。下一步：在浏览器可正常启动的环境重跑定向回归，再补真实桌面与移动设备体验。

## 2026-12-25 Slow Roads 复刻评估

- 用户要求评估并按原站一比一复刻 `https://slowroads.io/#A2-6dd9cd42@0`。已应用 `clone-website` 技能，未修改现有 Silk 与 Song Maker 页面。
- 原站入口请求被 Cloudflare challenge 拦截，不能据此声称完成原站视觉或交互验收。已读取公开作者主页，并分析公开 Slow Roads 镜像的生产目录和 bundle。
- 结论：核心应用是可静态托管的 Three.js/WebGL 程序化驾驶游戏，直接接入完整授权生产包可实现高保真复刻。当前镜像有 111 个生产文件、约 7.96 MiB，bundle 引用 185 个媒体文件但目录只有 104 个，缺失 81 个，不能作为正式发布包。
- 评估文档：[docs/slow-roads-evaluation.md](docs/slow-roads-evaluation.md)。其中记录了功能、资源体量、外部请求、性能风险、授权线索和接入步骤。
- 当前决定：先完成资源完整性与授权版本核对，再接入 `/slow-roads/` 独立全屏路由。用户已说明版权和版本问题线下处理，正式接入仍需完整生产包及其授权范围。
- 验证结果：`git diff --check` 待本轮结束前执行。现有本地开发服务继续保持在 `http://127.0.0.1:4321/`，供用户测试 Silk 和 Song Maker。

## 2026-12-24 Silk 与 Song Maker 子路径修复及复测状态

- 承接上一检查点，两个页面继续使用 `public/replicas/silk/` 和 `public/replicas/song-maker/` 的本地原站副本，Earth 保持删除状态。
- 修复 `public/replicas/song-maker/index.html` 的绝对 `<base href="/replicas/song-maker/client/">`，改为相对 `client/`。这样入口嵌在 `/funny-coll/replicas/song-maker/` 时，主脚本、乐器图片和音频采样都会从同一部署前缀加载。
- 验证结果：`pnpm check` 通过，0 errors、0 warnings、0 hints。根路径 `pnpm build` 与 `SITE_BASE=/funny-coll/ pnpm build` 均通过，各生成 42 页。`git diff --check` 通过。短时静态服务器 4415 核对两个入口及关键资源均 HTTP 200，已关闭且当前无本地监听。
- 浏览器复测实际状态：内置 Chromium 4 个用例均在启动阶段 SIGTRAP，系统 Chrome 复测在启动阶段 SIGABRT，WebKit 复测 Abort trap 6。三次都没有进入页面，属于当前机器的浏览器运行环境故障。此前同一副本在环境正常时已有 4/4 交互回归通过记录，不能把本次启动失败写成页面通过或页面失败。
- 环境提示：当前 Node 为 v23.4.0，项目 engines 要求 Node 24，因此命令会输出 engine warning，但类型检查和构建实际通过。
- 下一步：在可正常启动 Chromium 的环境重新执行 `PLAYWRIGHT_PORT=4412 pnpm test:browser tests/browser/experiments.spec.ts`，再补真实桌面与移动设备体验。不要保留预览监听。

## 2026-12-24 Silk 与 Song Maker 原站副本重做（已完成）

- 用户反馈上一轮三个互动页面全部失败，要求关闭 Earth，只复刻 Silk 和 Song Maker，并允许直接复制原站公开运行文件、专属素材和音乐。
- Earth 已从 `src/data/experiments.ts`、首页、页面路由、封面、互动样式和浏览器回归中删除。首页互动实验当前只保留 Silk 和 Song Maker。
- Silk 和 Song Maker 的公开 HTML、CSS、脚本、字体、图标、图片和音频采样已复制到 `public/replicas/silk/` 与 `public/replicas/song-maker/`。Astro 路由改为全屏承载本地副本。统计、Cookie、社交脚本和外部注入已从入口移除，Song Maker bundle 的绝对资源路径已改为本地路径。
- 验证结果：`pnpm check` 通过，0 errors、0 warnings、0 hints。`pnpm build` 通过，生成 42 页。`PLAYWRIGHT_PORT=4412 pnpm test:browser tests/browser/experiments.spec.ts` 通过 4/4，覆盖目录入口、Silk 绘制和 Controls、Song Maker 网格点击与 Play/Stop、320px 外层无溢出。桌面截图目检与原站参考截图对照通过。
- 当前无本地监听。内部验证使用过 4321 和 4412，均已关闭。原站副本已知差异是 Silk 保留了原始少量无障碍缺口，Song Maker 在无 Web MIDI 权限的自动化浏览器里会出现权限提示，这两项不影响主要绘制和音频流程。

## 2026-12-24 本地试玩服务（已关闭）

- 用户上一轮要求的本地试玩服务已在用户反馈后关闭。
- `/`、`/silk/`、`/earth/` 和 `/song-maker/` 的旧版本 HTTP 200 记录只保留为历史验收信息，Earth 已随后删除。

## 2026-12-24 三个互动实验再次重做（已完成）

- 用户要求删除 Zoomquilt，并指出 Silk、Earth、Song Maker 与原站差距明显。Zoomquilt 已从首页、实验数据、路由和封面中移除。
- Silk 已改为输入时绘制、带发光尾迹并随时间衰减，保留换色、2/4/6 轴对称、清空和 PNG 保存。Earth 已补齐球面遮挡、经纬线、洲陆与海洋标注、拖动旋转、滚轮和按钮缩放。Song Maker 已加入旋律、低音、鼓组、节拍器式播放头和卡农、小夜曲、歌剧序曲、清晨、街机示例。
- 采用 `replica-recon`、`replica-design`、`replica-build` 和 `replica-test` 的清洁室流程，只复刻互动机制，不复制原站代码、素材、音频或文案。Earth 使用确定性的本地演示风场，Song Maker 示例为简化可编辑网格。
- 为浏览器回归新增 `PLAYWRIGHT_PORT` 配置，避免固定端口冲突。最终 `pnpm check` 通过，0 errors、0 warnings、0 hints。`pnpm build` 通过，生成 43 页且不含 `/zoomquilt/`。`PLAYWRIGHT_PORT=4412 pnpm test:browser tests/browser/experiments.spec.ts` 通过 3/3，覆盖首页折叠与入口、三个核心互动、卡农替换、320px 窄屏和 axe WCAG 2A/2AA。桌面与手机截图目检通过，开发工具栏已从互动页隐藏。`git diff --check` 通过。
- 视觉验收使用过 4321 临时服务，4411 和 4412 只用于短时回归，现均已关闭且没有本地监听。未部署正式站，未做真实 iOS/Android 设备触控和扬声器试听。

## 2026-12-24 四个互动实验高保真重做（已完成）

- 用户明确指出上一版四个实验不可玩，要求停止预览服务并重新制作，核心体验必须接近 Zoomquilt、Silk、Earth 和 Chrome Music Lab Song Maker 原站。
- 已读取本文件和 `git status --short`。当前 4321、4325、4336 均无监听，预览服务保持关闭。
- 当前决定：保留四个独立路由和首页分类入口，重写四页的画布、动效、控制层和可玩性。Zoomquilt 改为持续自动缩放的递归画面，Silk 改为有尾迹的对称发光绘制，Earth 改为全屏球体与流线风场，Song Maker 改为旋律加鼓组的完整循环编曲器。
- 复刻边界：继续使用清洁室实现，不复制原站代码、素材、文案或第三方接口。Earth 首屏继续使用确定性的本地风场，页面会明确标示为本站演示。
- 已完成四页重写。Zoomquilt 使用八个原创场景的自动缩放画布，Silk 使用带尾迹的 4/6/8 轴对称发光绘制，Earth 使用带球面遮挡、经纬线、大气边缘和深度粒子的三维球体投影，Song Maker 使用 16×8 旋律加 16×3 鼓组，并加入清晨、街机、下雨、卡农、小夜曲、歌剧序曲示例。
- 验证结果：`pnpm check` 通过，0 errors、0 warnings、0 hints。`pnpm build` 通过，静态构建 44 页。最终 `pnpm test:browser tests/browser/experiments.spec.ts` 通过 3/3，覆盖四个实验核心操作、返回合集、卡农预设替换网格、320px 无水平溢出和 axe WCAG 2A/2AA。桌面截图目检确认主画布与控制层级正常，Silk 实际绘制和 Song Maker 卡农预设已复核。`git diff --check` 通过。
- 当前状态：4411 目检服务和 4321、4325、4336 均已关闭，没有本地预览监听。用户后续若要试玩，需要再次明确要求启动服务。
- 保留缺口：未做真实 iOS/Android 设备试听和触控手感验证。Earth 仍是本地演示风场，Song Maker 的经典乐章是简化、可编辑的网格示例，不是原曲音频或完整谱面。

## 2026-12-24 本地试用服务（进行中）

- 用户要求本地运行以试用新效果。已读取交接文件和 `git status --short`，未发现新的外部改动。
- Astro 开发服务已启动并保持运行，地址为 [http://localhost:4321/](http://localhost:4321/)。由于本项目脚本的参数转发方式，服务实际监听默认端口 4321。
- 已核对首页和四个互动实验路由均返回 HTTP 200。入口为 `/zoomquilt/`、`/silk/`、`/earth/` 和 `/song-maker/`。
- 本轮没有修改代码。服务应在用户试用期间保持运行，用户反馈后继续调整首页分类或四个实验的互动细节。

## 2026-12-24 首页分类与四个互动实验（已完成）

- 用户明确要求首页按类型分类，左侧提供导航，右侧使用可折叠分组，并要求四个有趣网站青出于蓝而胜于蓝。已采用 `replica-recon`、`replica-design`、`replica-build` 和 `replica-test` 的清洁室流程，复刻互动机制并重新创作本站内容、视觉和代码。
- 首页已重做为“左侧目录 + 右侧分组”结构。分组包括“先玩这些”“互动实验”“街机动作”“红白机”“角色扮演”“益智与休闲”。桌面使用左侧 sticky 导航，窄屏转为可横向浏览的分类带。前两组默认打开，其余组默认收起，均使用原生 `details`。
- 第一批四个互动项目已实现并接入首页。`/zoomquilt/` 为“无尽画室”，支持章节式深入、进度和重置。`/silk/` 为“星尘画布”，支持对称绘制、换色、清空和 PNG 下载。`/earth/` 为“风的地球”，支持本地生成风场、地点叙事、暂停继续和拖动旋转。`/song-maker/` 为“声音格子”，支持 16×8 编曲、Web Audio 播放头、停止、清空和速度调整。
- 已更新 [创意网站调研](docs/creative-sites-research.md)，明确四个纳入实现，Universal Paperclips、A Dark Room、The Evolution of Trust 暂缓理解，Patatap、Pointer Pointer、The Useless Web 本轮舍去。
- 已新增 replica 记录目录 [replica/creative-sites](replica/creative-sites/recon.md)，包含 recon、功能矩阵、设计组件、构建记录和验收计划。新增原创封面位于 `public/experiments/`。
- 已新增 `tests/browser/experiments.spec.ts`，覆盖首页导航、折叠、四个核心互动、返回合集、320px 窄屏和 axe WCAG 2A/2AA。为适配生产首页的折叠阅读视图，旧入口测试使用仅展开目录的 `tests/browser/catalog-fixtures.ts`。会故意制造 404、断网或 503 的测试没有套用全局错误扫描 fixture。
- 验证结果：`pnpm check` 通过，Astro 108 个文件零诊断。`pnpm build` 通过，静态构建 44 页。全站 Playwright 120 项中 80 项通过、40 项按既有发布配置跳过。首页定向回归 11/11 通过，互动实验回归 3/3 通过，四个实验窄屏无水平溢出且 axe 通过。`git diff --check` 通过。
- 未完成项：未部署正式站，未做真实 iOS/Android 设备触控和扬声器试听。Earth 第一批使用本地演示风场，未接入实时气象数据。上述选择是为了让第一版在静态 Pages 上稳定可用。
- 工作区当前未提交，改动包含首页、四个实验页、实验数据与样式、研究和 replica 文档、浏览器测试及交接文件。下一步可先让用户试玩四个入口，再根据实际兴趣决定是否深化声音、画布导出和风场叙事。

## 2026-12-23 创意网站候选调研（已完成）

- 用户明确小站长期目标是收集世界各地精美、有创意的小众网站，使用 skill 复刻并注入新的灵魂。本轮先寻找并分析 10 个适合复刻的站点。
- 已完成：按 `research` 技能查阅站点官方主页或官方项目页，筛选出 10 个具有清晰互动机制、可独立实现或有明确复刻边界的案例。研究代理返回了候选和一手链接，但未写入文件，已由本轮主流程整理为 [创意网站候选调研](docs/creative-sites-research.md)。
- 文档覆盖 Patatap、Zoomquilt、Pointer Pointer、Silk、Universal Paperclips、A Dark Room、Earth、The Useless Web、The Evolution of Trust 和 Chrome Music Lab Song Maker。每项包含核心机制、原创复刻方向、难度、版权或外部依赖风险和事实来源。
- 已补充面向小站的第一批、第二批和数据维护类优先级。推荐优先从 Silk 类型的生成画布、Patatap 类型的声音玩具、站内随机入口和互动文章开始。
- 验证结果：文档中候选数 10、事实来源数 10、优先级条目数 10，`git diff --check` 通过。未修改首页、游戏代码、发布配置或站内页面。本轮只有 `handoff.md` 和 `docs/creative-sites-research.md` 改动。
- 决定与边界：保留了需要外部数据或素材核验的 Earth、Pointer Pointer 等案例，但已降低优先级并记录依赖风险。未把第三方链接放入站内页面，来源链接只写入项目调研文档和本次回复。

## 2026-12-23 三款完整资源验收与正式部署

- 用户要求完成剩余工作，测试三款完整版并部署上线。
- GitHub Actions 已完成并成功部署 Pages：[run 51239546002](https://github.com/wangabing/funny-coll/actions/runs/51239546002)，提交为 `9a81e1d`。正式入口为 [日落骑士](https://fun.xiaozhan.info/ssriders/)、[Twinkle Star Sprites](https://fun.xiaozhan.info/twinspri/) 和 [荒野大镖客](https://fun.xiaozhan.info/gunsmoke/)。
- 线上资源路由核对通过：`/games/ssriders/ssridersebd.zip`、`/games/twinspri/twinspri.zip`、共用 `/games/mslug/neogeo.zip` 与 `/games/gunsmoke/gunsmoke.nes` 均可访问，三页 HTML 的自动加载配置和资源摘要与发布版本一致。
- 正式域名 Chromium 复测通过，桌面 1366×900 与 320×568 触屏各完成三款 3/3。六次均验证自动加载、投币或 START、开局、持续移动、射击、暂停恢复、返回合集，页面无脚本错误或 4xx/5xx 资源请求。
- 本轮流程已完成：本机构建实走三款原作的标题、开局、代表性首关或对局、双人输入、暂停恢复和返回，根路径与 `/funny-coll` 发布回归通过，`main` 已部署，正式域名复测通过。后续仅剩用户在自己的手机和网络环境中体验触控与音频差异。
- 交接摘要提交触发的 run `51242456296` 暴露了既有 Mir2 用例的随机时序问题，掉落物数量低于 4 时会提前跳过目标拾取断言。已将 `tests/browser/mir2.spec.ts` 改为等待目标掉落物消失，根路径定向复测 2/2 通过。修复提交 `26305d5` 的 [Pages run 51244510670](https://github.com/wangabing/funny-coll/actions/runs/51244510670) 已完成两个路径检查、构建和部署，全部成功。
- 最终部署后正式域名 Chromium 再次通过六流程，桌面 1366×900 与 320×568 触屏各 3/3，三款均完成自动加载、开局、移动、射击、暂停恢复和返回。正式页面与四个游戏资源路由均按预期提供。
- 资源发布副本和自动加载代码已在 `99ec3c3`。本轮不重新获取原作文件，沿用已校验并入库的三份发布资源。
- 已新增 `tests/browser/shooters-full.spec.ts`。本机生产预览中三款完整流程 3/3 通过，覆盖持续推进、射击、二号输入、暂停恢复和返回。Node 24 `pnpm check` 通过，单测 20/20，根路径 Chromium 77 项通过、40 项跳过，`/funny-coll` Chromium 77 项通过、40 项跳过。
- 子路径回归发现一个与本轮无关的 Mir2 掉落物时序断言偶发失败，已改为在掉落物仍存在时重试点击并等待数量减少，定向 2/2 和最终全套回归均通过。
- 构建提示已清理。Gun.Smoke 备用端点只在没有发布 `.nes` 时生成，正式资源存在时不再与静态文件冲突。
- 线上复测未覆盖真实 iOS/Android 设备和真实扬声器，当前结果基于 Chromium 桌面及触屏模拟。

## 2026-12-22 三款原作入库自动加载与可玩性验收

- 用户将三款资源放入 `resources/`，要求打开自动加载并测试可玩性与体验。已按[小游戏体验规范](.codex/skills/funny-coll-game-ux/SKILL.md)接入资源发现、版本校验、开局操作和复测脚本。
- `resources/21950_gun-smoke-usa.zip` 解出 Gun.Smoke 美版 `131088` 字节 `.nes`，校验通过。自动入口为 `/games/gunsmoke/gunsmoke.nes`，发布副本为 `public/games/gunsmoke/gunsmoke.nes`。
- `resources/twinspri.zip` 的 9 个 MVS 成员校验通过，发布副本为 `release-assets/twinspri/twinspri.zip`。继续复用已入库的 `release-assets/mslug/neogeo.zip` BIOS。
- 发现 `resources/ssridersebd.zip` 只有两个 EBD 程序文件和 `.nv`，单独不能启动。已取得并核对 FBNeo 父集 `ssriders.zip`，实现启动时合并父集共用文件。发布副本为包含 10 个必需成员的 `release-assets/ssriders/ssridersebd.zip`。
- 新增 `src/arcade/asset-bytes.ts` 处理 EBD 父集合并与稳定摘要，`src/nes/gun-smoke-asset.ts` 和 `src/pages/games/gunsmoke/gunsmoke.nes.ts` 处理 resources ZIP 解包及自动入口。`resources/` 仍作为本机输入，正式构建优先使用发布目录。
- 新增[原作复测脚本](scripts/verify-shooters.mjs)，桌面 1366×900 和触屏模拟 320×568 均通过三款的自动加载、投币或 START、移动、射击、暂停、恢复和返回。
- `pnpm check` 通过，Node 23 下用 `node --experimental-strip-types --test tests/*.test.ts` 验证单测 20/20。直接运行 `pnpm test` 因当前 Node 23 不识别 `.ts` 扩展而失败，项目要求 Node 24。
- 根路径和正确构建后的 `/funny-coll` Chromium 全站回归各 74 项通过、40 项条件跳过。三款射击浏览器回归 6/6 通过，根路径生产构建 40 页成功。
- 尚未部署正式站。完整原作首关、双人一局、手机真机和正式域名复测仍待补验。工作区原始 `resources/` 文件保持本机状态，发布副本已加入工作区但尚未提交。

## 2026-12-22 直接下载链接回复

- 用户明确要求直接可下载的文件链接。本轮将已核对为 HTTP 200 的三条 ZIP 直链直接发出。
- 《日落骑士》EBD 街机 ZIP：https://filesus3.retrogames.cc/rom/19/new/ssridersebd.zip，201076 字节。
- 《荒野大镖客》Gun.Smoke 美版 ZIP：https://files6.retrogames.cc/MndKa1p4bHI3NVZwbXBScENaVnNaaGxoMjJla2xkWFgwdGh4VzhZL29zT3RNcUttNjJkQWxVQ1ZVd1N2TVg4N1pUYS9RcTQ9/21950_gun-smoke-usa.zip，72180 字节，下载后需解压出 `.nes` 文件。
- 《Twinkle Star Sprites》Neo Geo MVS ZIP：https://filesus3.retrogames.cc/rom/19/new/twinspri.zip，9071838 字节，小站复用已有 `neogeo.zip` BIOS。
- 本轮未下载二进制、未改代码、未部署。用户放入资源后再核对实际校验值和原作首关。

## 2026-12-22 三款原作下载地址核查

- 用户要求自行下载三款原作。已核对三款的锁定版本和文件名。Vimm [Gun.Smoke 美版页面](https://vimm.net/vault/392)显示 128 KB、完整文件 CRC32 `FC48FC3C`，页面提示下载暂时离线。Vimm 的 Sunset Riders 结果只有 SNES/Genesis 版本，未命中街机 EBD。Vimm 的 Twinkle Star Sprites 结果是 Dreamcast、Saturn、WiiWare 和 PS2，未命中 Neo Geo MVS。
- 只读检查发现 Myrient 目录已显示“2026-03-31 关闭”，不能再作为下载地址。未找到可验证的日落骑士 EBD ZIP、Twinkle Star Sprites MVS ZIP 直链。已核对[FBNeo 驱动与成员 CRC](docs/classic-game-queue.md#射击游戏版本依据)，本轮只回复可核对的页面和缺口，不下载文件、不改代码。
- 后续从 Retrogames 嵌入页解析到三个直接文件 URL，并用 HEAD 核对均返回 200。日落骑士 EBD ZIP 为 201076 字节，Twinkle Star Sprites ZIP 为 9071838 字节，Gun.Smoke 美版 ZIP 为 72180 字节。链接和压缩大小已发给用户。Gun.Smoke 需要解压出 `.nes` 文件，Twinkle Star Sprites 沿用小站现有 Neo Geo BIOS。未下载二进制。

## 2026-12-22 三款射击游戏接入

- 用户确认先做[建议的三款](docs/classic-game-queue.md#经典射击与对战)。采用《日落骑士》双人合作街机 EBD、《荒野大镖客》NES 美版及《Twinkle Star Sprites》Neo Geo MVS。先排查现有游戏文件和播放器，再接入版本校验、开局指引与双人操作，按实际可用资源验收。之前的 8181 网络排查被中止，未作改动。
- 承接选型时对[资源指南](docs/game-resources.md)、上游和 Releases 的核查，再按文件名、卡带和 ZIP 成员 CRC 排查工程，未找到三份原作。已与 FBNeo 逐项核对[街机清单](src/arcade/archives.ts)的 10 和 9 个必需成员，现有 Neo Geo BIOS 预检通过，[美版卡带检查](src/nes/gunsmoke.ts)能拒绝其他游戏。接着接入页面与操作。
- 已接入[日落骑士](src/pages/ssriders/index.astro)、[荒野大镖客](src/pages/gunsmoke/index.astro)与 [Twinkle Star Sprites](src/pages/twinspri/index.astro)的本机选包、入库后自动加载、开局提示、二号键位和触屏直射。缺原作时提供独立标记的[原创练习](src/range/game.ts)，不计作原作开局。Node 24 类型检查 100 个文件零报错。接着补原创封面与双路径测试。
- 三张原创封面与根路径构建通过，Chromium [射击回归](tests/browser/shooters.spec.ts) 6/6 通过，已检查 320×568 触屏截图，练习能得分、暂停、继续和返回。接着验证完整计时结算、错误版本和全站回归。
- 含[射击单测](tests/shooters.test.ts)的 20 项单测全通过。验证合成清单内容检查、双人协作、平局、30 秒计时结束及重开。继续跑浏览器全套与发布配置。
- 根路径默认构建 40 页，全站 Chromium 74 项通过、40 项因配置条件跳过。接着核验 Pages 子路径及发布配置。
- Pages 子路径默认构建 40 页，Chromium 同样 74 项通过、40 项条件跳过。修正练习加载失败时的重试与二号改键提示，类型检查再次通过。接着按[发布配置](.github/workflows/pages.yml)验证。
- Pages 子路径在正式资源配置下的 44 项发布回归全部通过，三款新入口均按缺游戏文件检查。接着测试根路径发布构建。
- 根路径正式配置的 44 项发布检查全部通过。已启动本机预览，三页响应均为 200，地址见本机交接。[接入与复测说明](docs/shooters.md)已补齐。缺三款原作，受保护的游戏内容未从第三方复制，原作首关、对局与手机真机仍未验收。本次仅本地实现及提交，未部署。

## 2026-12-22 经典射击与对战选型

- 用户想了解适合小站的经典射击、对战游戏，特别提到牛仔。先对照[资源指南](docs/game-resources.md)、[已有候选](docs/classic-game-queue.md)和[首页目录](src/data/games.ts)，再核对版本、玩家模式与接入难点。本轮提供推荐。
- 已查首页 26 款、入库文件、仓库历史及 GitHub Releases，未找到候选原作。站内 FBNeo 内核含《日落骑士》双人版和《Twinkle Star Sprites》条目，[街机双人键位](src/arcade/cabinet.ts)仅给《雪人兄弟》启用。[红白机](src/nes/bindings.ts)已有双人按键，JSNES 3.1.0 提供光枪接口。接着查上游版本与玩法。
- [版本对照](https://www.hardcoregaming101.net/sunset-riders/)确认《日落骑士》世嘉 MD 版新增双人对决，街机 EBD 版适合合作。已核对内核条目和上游驱动，MD 美版的大小、CRC 与 No-Intro 一致。三款 NES 的无头摘要与 Nestopia 的板型记录匹配，准备将选型依据补入候选表。
- [六款推荐与验证目标](docs/classic-game-queue.md#经典射击与对战)已整理，优先建议《日落骑士》《荒野大镖客》和《Twinkle Star Sprites》。对战按本地双人评估。已检查五个卡带目录条目、三个 FBNeo 驱动标识和文档内部链接，差异格式检查通过。此次只做选型，尚未取得游戏文件、试玩或部署。后续优先区分《日落骑士》的 MD 对战与街机合作。

## 2026-12-22 《信徒》再写

- 用户补充“做自己的信徒，不要活在过去的框框里”。以《信徒》为题另拟本机稿，保留听歌、读《亵渎》的个人记忆，重点写人如何走出旧有的自我认识。先核对能落笔的近况，再校读全文。保留[已发稿](docs/writing/2026-12-22-xintu-yu-xiedu.md)和前次重写稿。
- 用户进一步明确“如今再听《信徒》：做自己的信徒，不要活在世俗定义的框框里”。采用这一句作题。已核对[旧游戏双人玩法](docs/classic-game-queue.md)和[近期随笔](docs/writing/README.md)，从世俗成败如何左右人对自身的判断展开。
- 新稿已另存。以“有主见”和“不听劝”两种评价开篇，把信任落在结果未知的那一天，串起罗格、陈涉、悟空和今天的生活。接下来校对细节与结尾。
- 已校读 47 段。核对[同伴举起动作](src/pages/chip-dale/index.astro)、最新题名、引句和段落。小站一节的自问是文学设想。正文保存于本机交接所列新稿，作品目录与[原发表页](https://zhuanlan.zhihu.com/p/2118662232510828554)未改动。

## 2026-12-22 重读《信徒》与《亵渎》

- 用户读过[发表稿](docs/writing/2026-12-22-xintu-yu-xiedu.md)后认为文章肤浅，几处经典引用也没能引起共鸣。正在对照最初的个人感受另写本机稿，保留题名和已发表版本，不改动知乎。
- 重写稿已在本机另存。删去假想考题，从仰望罗格的矛盾写到陈涉在田垄上怅恨的片刻。草稿位置见本机交接，接着校读，区分史文与设想。
- 本机重写稿已校读，共 37 段。田垄之后的另一种人生明确写为假设。已检查题名、引句和段落，核对原阅读稿和作品目录无差异。新稿仅供阅读，未替换[知乎原文](https://zhuanlan.zhihu.com/p/2118662232510828554)。

## 2026-12-22 知乎随笔《信徒》与《亵渎》

- 用户希望从 2003 年大一听《信徒》的记忆出发，写自己循规蹈矩却敬佩罗格敢于挑战神明的心情，并发表在知乎。先核对引文、整理第一人称随笔，再沿用已登录 Chrome 的发布流程，核对发表页并更新[作品目录](docs/writing/README.md)。
- [《信徒》歌词](https://music.163.com/#/song?id=189403)中两行与用户记忆一致。已打开空白知乎写作页。2003 年只标记听歌的时间，另写后来想起的小说，不推定当年已经读完。下一步整理正文。
- 用户指定题名为《信徒》与《亵渎》，弱化大一经历，突出个人感悟。撤下先前拟题，围绕“我信”里有几分自己的判断落笔。
- [随笔正文](docs/writing/2026-12-22-xintu-yu-xiedu.md)初稿完成，38 段，大一只出现一次。以假想的考题写“敢于反抗”与揣摩标准答案的矛盾。已对照[《悟空传》摘录](https://book.douban.com/subject/1003000/blockquotes)，陈胜的问句按《陈涉世家》通行文字。待校读、录入知乎并核对。
- 校读后定稿 41 段，知乎编辑器计 1420 字。标题、全文已逐段比对一致，无外链。下一步核对创作声明和送礼物选项，按用户要求发布。
- 11:01 知乎显示“发布成功”。在已登录的 Chrome 核验[发表页](https://zhuanlan.zhihu.com/p/2118662232510828554)，题名《信徒》与《亵渎》及 41 段正文全部与定稿一致，AI 辅助创作声明可见，发布时已核实关闭送礼物。接着收录作品目录。
- [作品目录](docs/writing/README.md)已收录第六篇随笔、知乎链接及后续图文和影像构想。已校验阅读稿与发表时的内容一致。本次只在知乎发表，未改动游戏站。

## 2026-12-21 三款原作入库、经典封面与发布

- 用户已将授权的三份游戏放入 resources，要求正式上线并更新经典封面。先核对载荷和版本，接入发布路径，采集实机标题画面并测试首页进入、操作、过关与双人，再部署并复核正式域名。
- 两张 FC 均为美版 Mapper 1，去头数据匹配[No-Intro 对照值](docs/classic-game-queue.md#第一批的版本核对)。街机 ZIP 完整，四个成员的大小和 CRC 全部匹配 FBNeo。保留 resources 原件，按站内发布目录入库，开始运行实测。
- [雪人兄弟](src/pages/snowbros/index.astro)通过本机 Chromium 和真实 FBNeo 自动进入标题页，两套键盘键位可投币、加入同屏、移动、跳跃和攻击。包裹并推出雪球后清场，已到 FLOOR 2。接着核对 FC 各模式与实机封面。
- [首页](src/data/games.ts)已在《俄罗斯方块》后加入三个入口，共 26 项。从本次原作标题画面制作了三张 896×504 无损 WebP 封面，保留像素和原始色彩。JSNES 验证松鼠双人开局、跳跃和搬举，炸弹人进入 AREA 1-1 和 VS MODE 并完成首轮。接着复测浏览器开局、画面与两条发布路径。
- [街机播放器](src/arcade/player.ts)处理内核请求屏幕常亮被拒的情况，其余异常仍会抛出。17 项单测、根路径和 /funny-coll 各 35 项发布检查通过，包括三份原作自动加载、下载内容校验和异常恢复。接着从首页用鼠标及触屏模拟复核实机画面。
- [实机复测脚本](scripts/verify-first-batch.mjs)由本机首页进入三款，首次观察到单人需确认角色以及炸弹人牢房剧情，已补入操作提示。修订后 1366×900 与 320×568 触屏模拟均进入首关，封面及原作字节一致，暂停和返回通过。已记录[版本与进度](docs/classic-game-queue.md#第一批的版本核对)，接着推送正式发布。
- [正式版本 2c523fc](https://github.com/wangabing/funny-coll/commit/2c523fc6c0698adacf07b5d822ee7c90db420bb4)已推送，三份游戏及封面均在提交内。resources 中的 ZIP 原件仍保留在本机，发布版入库一份。[Pages 工作流](https://github.com/wangabing/funny-coll/actions/runs/50800092930)已启动，等待部署后复查。
- 补测 JSNES 双人输入，《炸弹人 II》VS MODE 实走五胜，出现 WINNER PLAYER 2，选择 CONTINUE 后 READY 计分归零。《松鼠大战》已两人前进到机器狗与花盆一段。单人炸弹人首关出口与松鼠双人换区尚未验证。
- 首轮线上检查拦截首页排序，390×844 首屏只显示约两成《拳皇97》。把它调到三款新游戏之后，扩展[首屏检查](tests/browser/acceptance.spec.ts)同时要求五个入口完整可见，待本机复测再发布。
- 两种发布路径的首屏检查均已通过，原有的《拳皇97》入口与三款新作均完整显示，首页不会预载游戏包。再次推送并验证部署。
- 首页顺序修正已随 [2c66769](https://github.com/wangabing/funny-coll/commit/2c66769115ac8e93949ef45389f9be35cec46ed6) 推送，[GitHub Actions](https://github.com/wangabing/funny-coll/actions/runs/50801058431) 两条路径的检查均成功。待正式部署完成后核对源文件与线上内容。
- [正式部署成功](https://github.com/wangabing/funny-coll/actions/runs/50801058431)。从[首页](https://fun.xiaozhan.info/)进入[松鼠大战](https://fun.xiaozhan.info/chip-dale/)、[雪人兄弟](https://fun.xiaozhan.info/snowbros/)、[炸弹人 II](https://fun.xiaozhan.info/bomberman-2/)，桌面 1366×900、320×568 触屏模拟共六次自动启动、实机首关截图、按键、暂停及返回均通过。三份线上游戏与三张经典封面逐字节匹配入库版本。首页 26 项。未做手机真机验证。

## 2026-12-21 查询测试文件与候选地址

- 用户要求只列出地址，自行下载。已对照[浏览器测试](tests/browser/first-batch.spec.ts)及[测试卡生成器](src/nes/demo.ts)，测试用文件均为本机生成，无原作下载历史。接着仅核对候选地址及响应信息，不下载文件。
- GitHub 目录已核对两款 FC 美版和街机同名压缩包的路径与大小，三个下载入口均返回重定向，后续连接超时或重置。未获取二进制内容，未核实原作兼容性。本次仅回复地址，无下载或部署。

## 2026-12-21 本机原作文件核对

- 用户希望将三款游戏文件下载到工程目录并取得本机地址，由用户确认授权。工程中未找到三款对应文件，不能从第三方合集复制受保护的原作。没有下载、上传或部署。现有[版本核对资料](docs/classic-game-queue.md#第一批的版本核对)可用于核对机种与修订。

## 2026-12-21 第一批原作上线条件

- 用户询问如何做到从首页直接开玩。对照《魂斗罗》《恐龙快打》核实，现有自动加载已接通，但三款发布资源均缺，尚未加入[首页目录](src/data/games.ts)。原作素材可由用户一次性上传供整合，也可评估授权方正式提供的网页嵌入服务，目前未确认有此服务。不能代为复制第三方合集。按[各款验收目标](docs/classic-game-queue.md)逐款测开局、过关、双人和正式站首次访问。本次仅答疑，未重新部署。

## 2026-12-21 复核第一批游戏的交付状态

- 用户追问反复发布后仍不能直接试玩的原因。已核对[发布记录](https://github.com/wangabing/funny-coll/actions/runs/50788905818)及提交内容，三款原作均未入库，只有播放器和文件入口。无法代为复制第三方合集中的受保护原作。已明确三款均未交付，不再重复要求用户提供文件或重复部署同一结果。本次只更新交接，未改动线上站点。

## 2026-12-21 发布第一批自动加载功能

- 用户要求上线试玩。当前核对提交 4c48f12、远端 main 与发布资源，再按 Pages 流程发布并从正式域名复测。三款原作仍无入库文件，发布范围为播放器自动加载与回退，不将测试数据发布为游戏。
- 默认连接恢复后，main 从 dd938bb 快进至 [4c48f12](https://github.com/wangabing/funny-coll/commit/4c48f12a622933f2621da09cc533fb79f6f02bba)，[Pages 工作流](https://github.com/wangabing/funny-coll/actions/runs/50788905818)已启动。发布前桌面、320 px 触屏模拟均通过旧版文件入口测试，待部署后重测。
- 根路径和 /funny-coll 两条检查、构建产物检查及部署任务均成功。接下来从正式域名运行[浏览器复测](scripts/verify-first-batch.mjs)。
- 部署后从[小站](https://fun.xiaozhan.info/)在 Chromium 桌面 1366×900 和触屏模拟 320×568 复测通过。[松鼠大战](https://fun.xiaozhan.info/chip-dale/)与[炸弹人 II](https://fun.xiaozhan.info/bomberman-2/)能导入自制测试卡、显示画面和暂停，[雪人兄弟](https://fun.xiaozhan.info/snowbros/)能拦截缺件 ZIP，三页均可返回。首页保留 23 项，《俄罗斯方块》可开局。三款原作文件未随站发布，无法直接开局，原作关卡和双人未验，未做手机真机验证。

## 2026-12-21 第一批游戏打开页面自动加载

- 用户确认线下合约已处理，希望三款原作随站发布，打开页面直接启动。当前资源目录仍无对应的用户上传文件。先核对已有播放器和构建流程，为用户提供的资源接入按款自动加载和缺件回退，使用自制数据验证。不会从第三方合集复制受保护的文件。
- 两款 FC 已接入[可选启动卡带](src/nes/asset-config.ts)，按独立发布路径检查格式。[街机目录](src/arcade/asset-config.ts)可识别入库的初代 ZIP，沿用既有版本和缓存机制。Node 24 下类型检查无诊断、17 项单测全过、空资源构建成功。下一步验证有无随站文件时的浏览器行为。
- 用户要求由接入方下载、上传，明确不接受重复索要文件，已更新[项目规范](AGENTS.md#游戏资源与上线)。无预装文件时[三个浏览器用例](tests/browser/first-batch.spec.ts)均通过。隔离构建中两张自制测试卡自动加载和重试通过。合成的空数据 ZIP 自动下载成功，FBNeo 拒绝启动，原作启动检查如期失败，恢复操作测试通过。测试文件未发布。
- [复测脚本](scripts/verify-first-batch.mjs)已按入库状态分别检查自动启动与文件导入，本机桌面和触屏模拟通过。[接入记录](docs/classic-game-queue.md#第一批的文件试玩页)已补充。没有取得或上传这三款原作，正式站仍为原有文件入口，本轮仅本机提交技术改动。

## 2026-12-21 第一批经典游戏接入和上线

- 用户补充要求将资源分工写入规范，授权由用户处理，接入方主动查找仓库已有资料、网络和 GitHub 的可靠来源并负责落地。正核对资源指南、历史目录和公开发布记录，同步复测发布阻塞项。
- 用户要求实现[第一批](docs/classic-game-queue.md)《松鼠大战》《雪人兄弟》《炸弹人 II》并上线试玩。当前先检查游戏文件、两类播放器、线上版本和发布流程。项目现有资源目录尚未找到三款对应文件。
- 远端 main 和当前仓库均未发现对应游戏文件，正式站有 23 款。已向用户请求两份 FC 卡带和街机归档。先实现三个独立的本机文件试玩页，保留原合集，按 [FBNeo 驱动](https://github.com/finalburnneo/FBNeo/blob/master/src/burn/drv/pst90s/d_hyperpac.cpp)校验街机文件并接入第二套键位。
- [松鼠大战](src/pages/chip-dale/index.astro)、[炸弹人 II](src/pages/bomberman-2/index.astro)选择本机卡带，避免空请求。[雪人兄弟](src/pages/snowbros/index.astro)已接入 ZIP 目录检查、独立双人键位与原创雪景封面。首轮 Astro 检查无诊断，接着验证文件导入、双人输入和发布路径。
- [播放器回归](tests/browser/first-batch.spec.ts)在本机通过。17 项单测全过，模拟器相关测试 30 项通过、6 项按环境跳过，两种部署路径各 31 项发布测试通过。使用测试卡、合成 ZIP 与模拟键位接口，未验证原作关卡。[独立文件入口和待验项目](docs/classic-game-queue.md#第一批的文件试玩页)已整理，下一步推送并验证线上入口。
- 已将[播放器改动 5af7bcc](https://github.com/wangabing/funny-coll/commit/5af7bcc2d394fb8017f8618104760cdceec9a499)推送至 main，[Pages 发布任务](https://github.com/wangabing/funny-coll/actions/runs/50736684059)已启动，待检查正式域名下的桌面与窄屏页面。
- [部署复测脚本](scripts/verify-first-batch.mjs)已在本地预览通过。Chromium 桌面和 320 px 触屏模拟均完成文件选择、FC 测试卡渲染和暂停、街机缺件拦截、返回 23 款合集与《俄罗斯方块》开局。等待发布后在正式站复测。
- 首次发布在 /funny-coll 的[《传奇》桌面回归](tests/browser/mir2.spec.ts)中断。原测试在本地 4 次中有 2 次同样报错，点击被怪物遮挡的装备时又打了一只怪。等待地面露出或绕行仍有失败，最终只在测试中固定西荒原十只怪的初始位置，增加恰好击杀三只的检查，游戏代码未改。完整流程连续 4 次通过，准备重新发布。
- 已把用户负责授权、接入方主动找资源至上线的分工写入[项目规范](AGENTS.md#游戏资源与上线)与[资源指南](docs/game-resources.md)。已追溯指南旧版索引，查到两款 FC 名称的候选记录。仓库可达历史中只有此前五款 FC 文件，公开发布附件为空。接着核对公开版本目录和发行渠道。
- [第二次发布](https://github.com/wangabing/funny-coll/actions/runs/50738540217)对应提交 6feffbe。两条路径的检查均已成功，接着复核 Pages 产物与正式页面。已核对 Libretro 的日美版卡带数据摘要、FBNeo 四个成员的大小和 CRC，旧指南与同一提交的公开分支只有一份来源。
- Pages 构建、产物检查及部署均成功。[正式站复测](scripts/verify-first-batch.mjs)在 1366×900 与 320×568 触屏模拟下通过。三个文件入口均能返回，FC 测试卡渲染和暂停、街机缺件拦截、首页 23 项和《俄罗斯方块》开局通过。对仓库 17 个 ZIP 和 74 个大小相符的候选项核对，未匹配目标数据。[版本核对](docs/classic-game-queue.md#第一批的版本核对)已记录。待用户上传原作文件后验证关卡和双人，尚未实现原作随站启动，未做手机真机测试。

## 2026-12-21 《神鞭》与 AI 时代的生活

- 用户要求以儿时看电影《神鞭》的记忆、AI 引发的职业焦虑与人的生活意义为题，写一篇温馨治愈的随笔并发布到知乎。先整理正文，将记忆与个人感悟分开写，用辛弃疾《青玉案·元夕》的原句收束，再核对草稿、发表页和作品目录。
- [随笔正文](docs/writing/2026-12-21-shenbian.md)已写好，43 段。保留“辫剪了，神留着”的儿时记忆，将“真正的神通，是变通”写作今日感悟，用等人回家再下面的家常情景写生活的温度。下一步核对知乎编辑器并发表。
- 知乎草稿已保存。核对标题和 43 段正文与本地一致，没有外链，已选择 AI 辅助创作声明，送礼物关闭。下一步发布并核对结果。
- 知乎显示“发布成功”。11:17 的[发表页](https://zhuanlan.zhihu.com/p/2118303634656065352)在已登录 Chrome 中核对标题、43 段全文与声明，均与定稿一致。已将第五篇随笔和图文、视频构想补入[作品目录](docs/writing/README.md)，其他平台未发。

## 2026-12-21 经典游戏分批候选

- 用户认为上次三款小游戏偏简单，希望控制这类条目数量，将先前列出的经典游戏整理成表，今后逐步接入。本轮只排候选顺序，先核对播放器、资源和玩法验证条件，保留现有游戏。
- [候选表](docs/classic-game-queue.md)按三批整理 6 款 FC 和 4 款街机，建议从《松鼠大战》开始。已核对 FC 双手柄输入、街机一号玩家输入和内核中的四个英文名称。十款资源与实机兼容性均待验，本轮没有新增、删除或部署游戏。

## 2026-12-20 同步本机改动到 GitHub

- 用户要求把本机全部项目改动提交到 GitHub。当前核对 main 的 16 个本地提交和两份待提交的《传奇》文档，按仓库规则保留本机草稿、缓存和凭据，随后推送并检查远端状态。
- 已获取 [origin/main](https://github.com/wangabing/funny-coll/tree/main)，远端无独有提交，可正常快进。补齐[《传奇》方案复核](docs/legend-of-mir2.md)及[网页候选实测](docs/legend-of-mir2-web-options.md)，随已有游戏、测试、作品与项目文档一起推送。

## 2026-12-20 增补经典小游戏

- 用户希望给小站再引入几款经典、好玩、有回忆的游戏。先核对目录、可用资源与发布流程，选取能完整在浏览器运行的玩法，再落实首页入口、电脑和手机操作、开局提示、结算与重开，并按两条部署路径验证。
- 选定经典规则的[贪吃蛇](src/classics/snake.ts)、[扫雷](src/classics/minesweeper.ts)、[五子棋](src/classics/gomoku.ts)，独立实现，无需外部游戏包。Node 24 [规则测试](tests/classics.test.ts) 6/6，下一步制作游戏页面、封面及交互。
- 已接入[首页](src/data/games.ts)及三个独立游戏页，配套原创 SVG 封面、按键、音效和提示。[共用界面](src/components/ClassicGame.astro)及规则通过首轮类型检查、根路径构建与 17 项单测。下一步从首页实测三款游戏的操作和结算。
- 首轮浏览器测试发现焦点留在折叠提示、固定雷区首击自动获胜，修正测试输入和布局后按发布资源配置构建。[浏览器复测](tests/browser/classics.spec.ts)连同首页与发布检查在根路径、`/funny-coll` 各 40/40。320 px 触屏模拟三款均能游玩及返回。接着核对试玩地址和文档，不发布其他历史改动。
- [本轮交付与复测说明](docs/pocket-classics.md)已整理。最终本机预览确认合集共 23 款，三个入口、返回、封面及音效开关正常。未做手机真机验证，未推送或部署，本轮之前的本地提交及《传奇》文档另行保留。

## 2026-12-20 作品整理与知乎冬日随笔

- 用户要求整理已发表的知乎文章，为日后微信图文、视频号、抖音和小红书保留创作线索。往后以真实的感受、怀旧、善意与慰藉为主，避开商业推销和套路化表达。
- 当前先对照已发文章与原稿，再以用户给出的七行文字为底，写一篇有古人故事点睛的冬日随笔，按用户授权发布到知乎并核对。其他平台本轮只整理，不发布。
- 已对照三个知乎发表页，整理[作品目录与跨平台构想](docs/writing/README.md)，保留初稿与现行文字。《慢下来》已收录晚间修订稿，《拳皇97》阅读稿去掉测试文字和重复段。下一步完成新随笔与发表核对。
- 已写好[《听了好一会儿钟，竟忘了看是几点》](docs/writing/2026-12-20-winter-clock.md)。七行原句穿插在冬日听钟、午睡时轻轻关门、张岱雪夜遇人和窗前看叶子之间。下一步在知乎编辑器逐段核对后发布。
- 知乎草稿已逐段核对，标题和 41 段文字与阅读稿一致，正文无外链。已选择平台的 AI 辅助创作声明，送礼物保持关闭。待提交并复核发表页。
- 14:38 知乎显示“发布成功”。[发表页](https://zhuanlan.zhihu.com/p/2117991467289425486)在登录会话中核对标题及全部 41 段一致，平台声明可见。[目录](docs/writing/README.md)现收录四篇作品。未改线上旧文，未发布到其他平台。

## 2026-12-20 小站选游建议

- 用户希望减少新游戏调研反复遇到资源和兼容性障碍的情况。对照[现有条目](src/data/games.ts)、[红白机接入记录](docs/nes.md)和[《泡泡堂》实测](docs/crazy-arcade.md)，建议先用已有播放器验证完整单机或同屏版本，首轮限定半天，拿到实机可玩结果再决定是否接入。大型网游待有新交付物时重评。
- FC《炸弹人 II》仅为建议的首个候选。已核对本站有两套手柄键位和触控支持，尚未核实该作卡带、兼容性或实际对局。用户尚未决定立项，本轮仅讨论，未改游戏或部署。

## 2026-12-19 《泡泡堂》接入调研

- 用户要求调研《泡泡堂》技术与资源，授权由用户处理。[报告](docs/crazy-arcade.md)复盘《传奇》高级版缺图库的教训，分别核查版本、资源、完整对局与国服差异，已核对 Pages 双路径、单文件检查和播放器消息机制。
- [国服](docs/crazy-arcade.md#国服公开渠道) V339 标注 747 MB，需 Windows 和 DirectX，官网限制跨域嵌入。所查渠道未见官方 Web 包或云播放器。[第三方联机](docs/crazy-arcade.md#第三方联机候选实测)六人练习三次结算回房均显示“未知地图”。线上文件与固定提交不符，仓库只有一张地图、两个可选角色。[静态候选](docs/crazy-arcade.md#静态候选与其他项目)能断网同屏打完三局并重开，缺困泡救援。
- [复测脚本](scripts/verify-crazy-arcade.spec.ts)严格类型检查通过，Chromium 3/3，含 844×390 触屏模拟，联机明确告警地图缺陷。核对了 7 个提交标识、3 个网页摘要、资源统计和文档链接。建议先取得[官方 Web 或云测试入口](docs/crazy-arcade.md#原版方案需要的资源)，仅有 PC 包时先试单实例。未验证国服实机、第三方自部署、真人跨网或真机，未改站内页面、导入游戏或部署。

## 2026-12-19 知乎随笔《慢下来》

- 用户提供一段关于冬日午后、当下与回忆、互联网压平空间、人工智能催促奔跑的文字，要求扩充整理得更有意境和共鸣，并发布到知乎。
- 当前步骤是将原文整理成独立随笔，保留“身体慢下来、心静下来、脑空下来”的落点，不加入游戏推广、操作说明或硬广式收尾。
- 已授权沿用已登录 Chrome 的知乎代发流程。待完成新增随笔文档、编辑器排版、发布和文章页复核。
- 已新增 [《慢下来》知乎随笔](docs/zhihu-slow-down.md)，将原文扩写为 28 段，保留冬日阳光、三种时间、互联网压平空间和人工智能催促奔跑的核心意象。Chrome 草稿逐段核对并保存，未加入游戏推广或外链。
- 已发布[知乎文章](https://zhuanlan.zhihu.com/p/2117596822604605233)。已登录 Chrome 文章页复核标题、人工智能段落和结尾落点，文章页正常打开。

## 2026-12-19 知乎推广《仙剑奇侠传》

- 用户要求在知乎推广初代《仙剑奇侠传》，重点面向 80 后、90 后的青春记忆，增加游戏剧情和名场面，减少操作和推广内容，保持低 AI 感。
- 当前步骤是核对本站初代 DOS 版的剧情节点、已验证的页面入口和可用封面，随后写入知乎长文并沿用已授权的 Chrome 代发流程。
- 文章将重点写余杭客栈、仙灵岛、酒剑仙、苏州与林月如、彩依化蝶、锁妖塔、女娲神殿和拜月决战，避免未经版本核实的对白和剧情细节。
- 待完成：新增知乎文章草稿，完成配图、发布前逐段检查、知乎发布和文章页复核。
- 已新增 [《仙剑奇侠传》知乎稿](docs/pal-zhihu.md)，正文 50 段，覆盖余杭客栈、仙灵岛、酒剑仙、林月如、彩依、锁妖塔、苗疆与拜月结局。Chrome 草稿已填入并保存，封面与站内像素场景图上传成功，逐段、链接和图片检查通过。
- 已发布[知乎文章](https://zhuanlan.zhihu.com/p/2117569524337730483)。已登录 Chrome 文章页复核标题、彩依化蝶和锁妖塔等剧情文字、试玩链接及正文图片。知乎匿名 HTTP 访问是否可见仍未在本轮确认，文章页在已登录会话中正常打开。

## 2026-12-18 知乎推广《拳皇97》

- 用户要求为已发布的《拳皇97》制作第一篇知乎图文推广稿，主线是怀旧与经典再现，入口为 `https://fun.xiaozhan.info/kof97/`。
- 已核对本站《拳皇97》真实入口、默认操作、手机八向摇杆、画面设置和已有标题画面素材，资料来自 [街机接入记录](docs/kof97.md)、[页面配置](src/arcade/cabinet.ts) 和 `release-assets/kof97/classic-cover.jpg`。
- 已完成可直接发布的中文文章、配图位和后续游戏可复用的推广结构，见 [知乎图文稿](docs/kof97-zhihu.md)。文章按用户补充要求增加放学后街机厅、短暂离开现实压力和人工智能带来的生活加速感，正文把推广入口放在后段。
- 已通过 `git diff --check`、Markdown 内容复查和 `utm_source=zhihu` URL 参数检查。当前环境 DNS 无法解析正式域名，因此本轮未重新发起线上 HTTP 验证，沿用交接记录中既有的正式站上线和《拳皇97》线上首局验收结果。
- 用户补充要求情怀多些、推广味儿少些、AI 味儿少些。文章将采用自然叙事和个人回忆口吻，避免硬广式口号与未经验证的承诺。
- 本轮尝试启动本机预览生成选人、第一回合和手机操作截图，沙箱禁止回环地址连接，未能生成新的截图文件。文章已保留明确的配图位，发布时可从正式试玩页截取。待发布后记录知乎文章地址与渠道数据，未进行知乎账号发帖。

## 2026-12-18 知乎代发

- 用户明确授权在已登录的 Chrome 中打开 `https://zhuanlan.zhihu.com/write` 并直接发布《拳皇97》文章。已通过 Chrome AppleScript 将当前标签页切换到知乎写作页，页面标题为「知乎 - 知乎」。
- 系统审批拒绝了持久改写 Chrome 自动化偏好的操作。用户随后手动开启 Chrome 的 Apple Events JavaScript 开关，知乎编辑器操作恢复。本机排查细节留在本机交接。
- 排版已通过发布前逐段核对，共 11 段，试玩链接指向正式页。封面使用经典标题画面，正文使用从[实机验收图](replica/screens/2026-12-11-arcade-first-play.jpg)裁出的《拳皇97》对战画面。知乎编辑器确认草稿已保存。
- 已提交发布。已登录 Chrome 跳转正式文章页，复核标题、正文、586×440 对战图、封面元数据以及知乎外链跳转目标。命令行和独立未登录 Chrome 均收到 HTTP 403，匿名访客可见性暂未验证。后续按实际发帖时间复盘数据。[知乎文章](https://zhuanlan.zhihu.com/p/2117396744753373446)

## 最新检查点

- 2026-12-18 用户决定结束本轮《传奇》高还原候选调研。最终结论为技术链路可运行，但现成公开资源包缺少完整 Crystal 图库，无法直接达到 1:1 还原。本站保留现有轻量版，未接入临时候选，临时 Docker、Vite、资源和回退补丁均留在 `/private/tmp/funny-mir2-c2kaka-run`。

- 2026-12-18 复核并收尾前一轮结论。此前把“代码、后端、构建能跑”当成“玩家可以完整进入并游玩”，验收口径有误。使用 Retro `v0.1.0` 资源包后，隔离候选已通过 Chromium 注册、建法师、选角、进入比奇、红蓝生命/魔法、背包图标、服务器确认移动和 16 项首战检查，真实击杀鸡并收到 5 点经验。与技能导师交互后，浏览器技能页显示火球术、大火球、雷电术、抗拒火环、魔法盾五项，WebSocket 探针确认五项施法被服务端接受。[最新复测记录](docs/legend-of-mir2-web-options.md#2026-12-17-资源替代包实跑复测)
  - 当前缺完整 Crystal 图库。替代包没有 `MagIcon`，技能文字和施法逻辑存在但技能图标为空。`Prguse`、`Prguse2`、`Title` 和国服 UI 只含部分有效帧，登录/窗口按钮与完整 HUD 仍不完整。魔法盾返回状态位 `2147483648`，与探针期望的 `1048576` 不一致，需继续核对位映射。
  - 为验证链路，候选副本临时增加了缺失 UI 帧最近帧回退、按钮命中尺寸回退、比奇小地图缺失帧别名，并把 P0 出生点固定到鸡刷新点。上述改动仅在 `/private/tmp/funny-mir2-c2kaka-run`，没有复制到本站源码。本站工作区仍只包含文档改动，当前生产入口不变。

- 2026-12-17 用户要求纠正《传奇》可行性判断，明确高还原候选缺哪些文件和实际可玩程度。当前对照固定版本资源清单及相关发布包，核查登录、地图与战斗素材的可取得性。以实际浏览器进图为验收节点。
  - 原导入清单 68 个文件、319,967,641 字节，本机已有 570 张地图分块，原始图集下载遇 HTTP 403。已从 GitHub API 完整取得并校验 Retro `v0.1.0` 资源 ZIP，向临时候选导入 17,947 个文件，保留现有地图和数据库，开始浏览器实测。[替代包发布页](https://github.com/suyinglei66/openmir2-retro/releases/tag/v0.1.0)

- 2026-12-17 用户报告上次提供的《传奇》本机试玩地址无法访问。确认 `5173` 无监听后重新启动独立的 Vite 后台进程，并在启动命令退出后复查监听和 HTTP 200。Chromium 打开候选页面后仍在登录前报经典 HUD 和登录图集缺失，补齐资源后需复验建角与战斗。小站已有的轻量版在 `4483` 返回 HTTP 200，Chromium 从游戏页点「开始游戏」和「新建角色」，进入普通版 1 级战士。两处预览留在本机供试玩。[候选试跑记录](docs/legend-of-mir2-web-options.md#c2kakamir2-本机试跑)

- 2026-12-16 用户要求继续试跑最可行的《传奇》网页路线。采用 `c2kaka/mir2` 固定提交 `8687d2c` 和自带 OpenMir2 后端建立本机基线。前端、引擎和 WebSocket 网关构建通过。MySQL 首次初始化时引擎提前启动，待数据库就绪后重启引擎，选角与游戏后端健康检查通过。`npm run build` 和 `npm run test:web` 通过，前端回归 32 项全通过。[候选方案](docs/legend-of-mir2-web-options.md#c2kakamir2-本机试跑)
  - `http://127.0.0.1:5173/play.html` 页面已确认原版网页壳包含红蓝血球、经验条、物品快捷栏、技能栏、背包、角色、任务、交易和行会窗口。`import-map-assets.py` 已生成地图分块，但第一份 Crystal 图库下载返回 HTTP 403，浏览器实机回归停在 HUD/登录素材加载。当前只改了调研文档和交接记录，未把外部项目或资源复制进本站，Docker 与 Vite 临时服务仍在本机运行供后续检查。[导入流程](https://github.com/c2kaka/mir2/blob/8687d2c817bc38d8c4f309e1861af9352ed28aaf/docs/delivery.md)

- 2026-12-16 用户指定继续调研 `Suprcode/Crystal`。已核对本机保存的官方仓库 README、客户端和服务端项目文件、网络源码、Release 元数据、Crystal.Database README 与源码树。Crystal 是 `net8.0-windows7.0`、x64、WinForms、SlimDX、NAudio、WebView2 的 Windows 客户端，客户端通过 `TcpClient` 连接服务端；服务端游戏库为纯 `net8.0`，现成入口仍是 WinForms。它适合规则、地图、WIL/Lib 解码、动作、技能和协议参考，不是可直接放入 GitHub Pages 的网页包。已补充 Crystal 专项技术评估和三条移植路线。[Crystal 专项](docs/legend-of-mir2-web-options.md#crystal-专项技术评估)
  - `v2023.05.19.00` Release ZIP 为 21,658,719 字节，Crystal.Database 需要先启动 Server.exe 生成配置再替换数据库。当前回合外网 DNS 仍无法重新下载或启动 Crystal，结论来自已保存的一手源码和元数据快照。没有改游戏代码、资源或部署，下一步若继续验证，应在 Windows 环境跑通登录、建角、比奇首战、魔法盾、装备窗口和存档，再评估网页客户端接入。

- 2026-12-16 用户要求暂不考虑授权，继续从互联网和 GitHub 寻找可直接运行的《传奇》版本并评估移植到小站。已完成公开一手页面、README、Compose、源码树和 Release 元数据对照，发现 `c2kaka/mir2` 是现有候选中内容最完整的浏览器项目。其自述包含 Vite/PixiJS 网页客户端、OpenMir2、MySQL、.NET WebSocket 网关、570 张地图目录、三职业、魔法盾、装备、技能、交易、行会和任务。它需要独立服务端和数据库，不是可直接放进 GitHub Pages 的静态包。`jootm2` 是单端口 Java/Netty/SQLite 方案，`ytc9527/mir2-web-game` 仍是唯一有本机断网战斗与刷新续玩记录的纯静态候选。[网页项目调研](docs/legend-of-mir2-web-options.md)
  - 当前回合外网 DNS 无法重新访问 GitHub，未对新候选做现场启动。建议下一步先取得固定版本 `c2kaka/mir2`，在本机跑通 P0，再决定是否将其作为独立游戏服务部署，暂不改现有轻量试玩。仅新增调研文档和交接记录，未改游戏代码、资源或部署。

- 2026-12-16 已完成《传奇》网页项目调研文档，覆盖 `ytc9527/mir2-web-game`、`fq393/mir2-web`、`c2kaka/mir2`、`Suprcode/Crystal`、`DwBeta/OpenMir2`、`openmir2-retro`、`jootm2`、`haoxu-dev/mir2-mobile` 和官方云游戏入口。文档记录入口、运行依赖、前后端、Release 或在线 Demo 核验状态、许可与素材限制，以及迁移到 Astro/GitHub Pages 的成本。[网页候选调研](docs/legend-of-mir2-web-options.md)
  - 2026-12-16 当前回合外网 DNS 无法解析，未重新下载或现场复测 GitHub/Release/Demo。文档明确区分已保存的一手来源记录、此前本机 Chromium 对 `ytc9527` 的断网续玩实测和本轮无法重新验证的项目。只新增调研文档与本交接记录，没有改游戏代码、资源或部署。`git status --short` 显示本轮新增 `docs/legend-of-mir2-web-options.md`，另有上一轮未提交的 `docs/legend-of-mir2.md` 修改；未提交。下一步将摘要交给主代理，由主代理决定是否继续联网复核或保留当前轻量试玩。

- 2026-12-16 开始调研可直接运行的《传奇 / Legend of Mir 2》网页项目，重点核查 fq393/mir2-web、ytc9527/mir2-web-game、c2kaka/mir2、Crystal/OpenMir2 及其他 WebGL/Cocos/WebAssembly 候选。当前步骤是读取一手仓库 README、构建脚本、Release/在线 Demo 与依赖，随后把入口、运行方式、前后端、构建产物和 Astro/GitHub Pages 迁移成本写入 [网页候选调研](docs/legend-of-mir2-web-options.md)。只改文档，不改游戏代码，不提交；网络不可达或事实无法验证时记录限制。

- 2026-12-16 用户认为自主开发高还原单机网页版成本过高。已据此调整决定，保留当前轻量试玩作为短时刷怪体验，不启动 Cocos 重制、完整资源导入或在线服务端开发。只有在出现可直接运行且授权清晰的完整网页客户端与服务端包时，才重新评估高还原接入。[成本取舍](docs/legend-of-mir2.md#成本取舍)
  - 本轮没有改游戏代码、资源或部署，只补充评估和交接记录。当前工作区仍保留上一轮文档改动，下一步按轻量试玩维护范围处理用户反馈。

- 2026-12-16 用户试玩《传奇》后指出与网游 1:1 还原仍有差距，重点是法师技能、装备图标和红蓝分离状态。已复核现有代码和资源，确认当前静态候选只有 8 张世界图集、1 张 HUD 图，三职业各两项技能，适合验证入口与单机流程，不适合作为高还原基线。已补充高还原资源候选和实现方案。推荐锁定同一份已授权 1.76 数据快照，优先做 Cocos 2D Web 客户端加本地单机规则的法师纵向切片，再评估接 Crystal 或 OpenMir2 的在线服务端。[高还原资源与实现方案](docs/legend-of-mir2.md#高还原资源与实现方案复核) · [当前资源](public/games/mir2/assets) · [当前技能定义](public/games/mir2/game.mjs)
  - 本轮只更新评估文档和交接记录，没有改游戏代码、资源或部署。文档链接与工作区状态已检查，下一步是按同一版本资源核验地图、动作、技能特效、装备图标和音效，再决定是否启动高还原切片实现。

- 用户同意开始实现《传奇》网页单机版。当前先把已验证的静态候选接入项目，做普通版和超级版、角色续玩及比奇到兽人古墓的流程，验收桌面和触屏。[玩法评估](docs/legend-of-mir2.md)
  - 网页单机引擎、两档掉落、背包和独立本地存档已接入合集，静态构建生成游戏入口。首次浏览器验收发现共用 iframe 阻止建档表单，已为该游戏补充表单权限，接着验证玩家路线。[游戏入口](src/pages/mir2/index.astro) · [结算配置](public/games/mir2/rules.mjs)
  - 已修正地图找 NPC 时的路径和鼠标焦点问题。桌面 Chromium 从合集完整走过三只野怪、拾取穿戴、药店购买、古墓首领和刷新读回。390×844 Chromium 触屏走过超级版首战并从该模式独立读回。经验与掉落边界单测通过，进入双路径回归。[浏览器验收](tests/browser/mir2.spec.ts)
  - 用户第 9 项要求普通版 1 级，超级版新建角色 40 级且技能全满。建档配置已更新，超级版套用 40 级属性及每职业已实现技能的 5 级上限。正式双路径复验包含新档和续玩。[模式配置](public/games/mir2/rules.mjs)
  - 根路径和 Pages 子路径构建与各 6 项 Chromium 检查通过，类型检查无诊断，11 项单测通过。普通版首段走通，超级版触屏模拟验证 40 级、两项技能 5 级、首战和刷新读回。资源目录约 11.17 MB，预览端口 4411 和 4483 已释放。当前为本地试玩交付，手机真机待验。[实现与实测](docs/legend-of-mir2.md#小站单机试玩实现)

- 用户第 8 项询问《传奇》的出装备概率、装备稀有度和刷怪经验能否分别调节，以及能否提供普通版与超级版。已在评估报告记入共用网页资源、建档选择、本地存档和两套试调数值。两档按每次符合条件的击杀算概率，稀有装备计入总出装概率。实际掉落和成长节奏待原型验证。[普通版与超级版](docs/legend-of-mir2.md#普通版与超级版)

- 用户第 5 项补充询问《传奇》网页版单机是否适合小站、如何刷怪、与网游的体验差别，以及后端、SQLite 和现有部署的边界。在已有 1.76 评估与首战实测的基础上，核对能复用的刷新规则并补充单机玩法、差异和适合的首发范围。[既有评估](docs/legend-of-mir2.md)
  - 报告已补齐按地图配置刷新区、普通怪延时回补、首领重打、掉落与续玩，以及战斗、竞争、交易和社交的差别。建议首段为比奇至古墓的单人刷装，IndexedDB 保存进度，Pages 可部署。若增加跨设备同步，可另设 API 和持久盘 SQLite。已对照候选源码核实野外计时和进洞生成，普通怪回补、首领重打和真机仍待原型实测。文档与部署配置检查通过，本轮完成评估。[刷怪规则与部署评估](docs/legend-of-mir2.md#单机怎么玩怪从哪里来)
  - 按用户补充要求对照实现难度和资源体积。单职业原型估 3–5 个开发日，通过后比奇至古墓试玩再需约 2–4 周。已核对 HTML 14,661,519 字节、本机 gzip 10,776,752 字节和 Cocos 仓库素材 176,541,192 字节，首访 10–25 MB 是设计目标。完整网页资源、手机峰值内存及实际请求量待选版后测量。[资源大小](docs/legend-of-mir2.md#资源大小与发布) · [实现难度](docs/legend-of-mir2.md#实现难度与工作量)

- 用户决定暂缓《天之痕》《轩辕剑叁》《秦殇》上线，等小站有更成熟的接入方案后再评估。已归档版本与包体、各作本机实测节点、游戏及 Wine 配置的复现步骤，以及恢复验证的起点。经典 RPG 目录已同步暂缓状态。[Windows 三作归档](docs/windows-classic-rpg.md) · [经典 RPG 目录](docs/classic-rpg-games.md#第-20-项接入与验收)
  - 用户第 7 项询问可供后续接入借鉴的经验与教训。已在接入指南补充原生 Windows 对照、逐项复现兼容性、玩家流程验收和首访成本四项做法。包体、DVD 镜像摘要和首访响应量来自原有样本和日志。本轮完成文档归档，三作保持暂缓。[接入经验与教训](docs/game-integration.md#windows-原作试验的经验与教训)

- 用户确认暂缓《轩辕剑叁》，要求按建议验证《天之痕》和《秦殇》，并报告三款包体。首先复核完整归档与光盘编目大小，定位《天之痕》角色数据库路径，再做《秦殇》的桌面兼容性试验。公开接入以开局、首战、刷新读档的结果为依据。[上轮实测](docs/windows-classic-rpg.md#网络资源实查与原作初测)
  - 已核对《天之痕》v2.03 完整 ZIP 为 1,497,605,851 字节，《秦殇》v1.30 原整理包为 1,233,393,103 字节，完整影音试验 ZIP 为 1,223,300,999 字节。《轩辕剑叁》台湾纪念 DVD 原盘镜像为 3,039,821,824 字节。继续验证《天之痕》的安装路径和《秦殇》的原程序备份组合。[秦殇双包](docs/prince-of-qin.md#首次验证与公开接入) · [DVD 编目](http://redump.org/disc/100052/)
  - 《秦殇》用完整影音、随包主程序及依赖备份、WebGL 32 位色复测，窗口打开后继续等待 33 秒仍为黑屏。《天之痕》安装路径副本的 305 个文件中只有 `Env.dat` 的 CRC 改变，正在走标题菜单至开场。用户再次确认暂停《轩辕剑叁》，集中处理前两作。[秦殇复测](docs/prince-of-qin.md#完整影音与原程序对照)
  - 《天之痕》在 Chromium 点「開始遊戲」后已通过原先报错的位置，进入带「起、承、轉、結」的标题页并初始化立体声音频。下一步点「起」走开场。[原始错误与资源](docs/windows-classic-rpg.md#网络资源实查与原作初测)
  - 《天之痕》在「起」按确认后进入影片处理并崩溃，换设影片盘符和 Wine `subst` 的对照仍复现，正在跟踪文件访问。《秦殇》完整影音加随包 cnc-ddraw 的第二轮对照仍为黑屏。[秦殇复测](docs/prince-of-qin.md#完整影音与原程序对照)
  - 《天之痕》进入命名和读档界面，部分中文乱码。跟踪确认命名后尝试读取 `E:\swd3e\Video\op.BIK`，盘符未挂载导致打开失败。已准备 Wine E 盘映射复测。[包体与复测](docs/windows-classic-rpg.md#包体与本机兼容性复测)
  - 《天之痕》在测试环境补齐 E 盘后播放原版开场，设置繁中区域并加入本机字体后显示可读的陈辅对白。后续需用可再发布字体验证，当前在伏魔山开局继续走首段剧情。[本机兼容性复测](docs/windows-classic-rpg.md#包体与本机兼容性复测)
  - 本轮最远走到陈辅在伏魔山林间要求陈靖仇跟上。首战与刷新读档待验，《秦殇》还需原生 Windows 对照，均待通过验证后接入公开站。当前无须用户提供资源。两项预览 4478、4479 已关闭，复查无监听。[天之痕复测](docs/windows-classic-rpg.md#包体与本机兼容性复测) · [秦殇复测](docs/prince-of-qin.md#完整影音与原程序对照)

- 用户询问三款 Windows RPG 是否值得接入、部署和玩家使用成本是否超过收益，以及目前需要提供什么。现有证据支持先不做三款公开发布。优先验证《天之痕》的角色数据库和首段剧情，《秦殇》保留一次面向怀旧需求的桌面兼容性试验，《轩辕剑叁》等共用环境跑通再评估取得安装件。当前无须用户提供安装包、CDN 账号或购买游戏。至少跑通开局、首战与刷新读档后，再决定是否承担大包托管和移动端适配。[三作实测](docs/windows-classic-rpg.md#网络资源实查与原作初测)

- 2026-12-15 用户第 4 项要求评估《传奇》单机版接入小站，并明确后端、存档、SQLite 和现有部署。以《热血传奇》1.76「重装在线」为怀旧基准。报告建议先做比奇至兽人古墓的浏览器单机试玩，现有 Pages 可部署，IndexedDB 保存本机进度。浏览器 SQLite WASM 可作为选项，跨设备云存档可用另行部署的 API 与持久盘 SQLite，保留原服务端则还需要游戏引擎与网关。[评估报告](docs/legend-of-mir2.md)
  - Chromium 已在断网且从本机提供静态 HTML 的条件下完成选角、古墓首战和刷新续玩。恢复职业、38 经验、击杀数和金币，位置回比奇出生点。已核对正式站 GitHub HTTPS 响应，本机 SQLite WAL 跨进程读回、事务回滚与完整性检查通过。完成评估，原作资源、手机真机、浏览器 SQLite 与云端 API 待后续原型验证。

- 2026-12-15 用户询问 Codex 客户端为何未出现 GPT‑6.3。本机 CLI 与 npm、GitHub 最新正式版一致，官方更新日志确认 GPT‑6.3 Astra 于 12 月 11 日开始分批开放。已核对默认配置与缓存，当前服务商的账号权限待确认。详细环境记录见 `handoff.local.md`。[CLI 发布](https://github.com/openai/codex/releases/tag/rust-v0.177.4) · [官方更新日志](https://help.openai.com/en/articles/6825453-chatgpt-release-notes)

- 用户要求研究并实施单文件超过 50 MB 的 CDN 托管与本地选包方案。当前核对各播放器入口、已发布资源体积及可用托管配置，之后实现一个门槛和网络、本地同版验收。[接入模板](docs/game-integration.md)
  - 已核对站内现行资源，最大单文件是 PvZ `main.pak`，低于门槛。DOS、仙剑和街机播放器已接入 CDN 配置、进度、校验缓存、本地 ZIP 和下载链接。50.1–50.6 MB 的三份原作测试 ZIP 均通过 Chromium 跨域启动、重访缓存、下载和本地启动。当前项目暂无已配置的生产 CDN 或可发的大游戏包。[配置与复测](docs/game-integration.md#超过-50-mb-的游戏资源)
  - 类型检查及 9 项单测、根路径 56 项与 Pages 子路径 28 项浏览器检查通过。通过构造 50,000,001 字节的临时文件验证 Pages 大文件检查。复测发现 Chrome 普通 HTTP 缓存可重复请求，改用已有同类的 Cache Storage。修正下载失败用例在导航前拦截，并确认预览 4411 已释放。[复测脚本](scripts/verify-cdn-archives.mjs) · [CDN 缓存](src/game/cdn-archive.ts)

- 用户将游戏资源托管和本地下载提示统一为单文件超过 50 MB，要求按一条规则重新评估。建议大文件由 CDN 提供，玩家可直接开始或下载资源包留在本地，下次选择该文件游玩。同版本的 CDN 包和本地包走同一个播放器及存档。沿用浏览器常规缓存即可，Windows 大包仍需验证读取内存和游戏开局。本轮完成方案评估。[现有本地导入](src/pal/browser.ts) · [Windows 实测](docs/windows-classic-rpg.md#网络资源实查与原作初测)

- 用户提出 50 MB 以上的游戏资源用国内 CDN 下载并缓存，100 MB 以上提供本地选包，要求评估。正在核对小站现有加载流程、浏览器大文件读写、国内 CDN 免费额度及对两款 Windows 大包的实际影响。[原作试测与体积](docs/windows-classic-rpg.md#网络资源实查与原作初测)
  - 建议 50 MB 按单文件判断托管位置，100 MB 按首次启动仍需下载的总量提示，提供「下载并游玩」及「选择本地 ZIP」。同一资源版本的网络与本地入口校验摘要并共用独立存档。已核对街机缓存、仙剑文件导入和 Boxedwine 整包读入，超大包仍需验证按需读盘、设备内存及首局兼容性。七牛 Kodo 免费额度包含存储和回源，公开 HTTPS 边缘下行须按候选服务核价和测速。仅完成评估，待确定供应商和试验包再实施。[缓存入口](src/arcade/browser.ts) · [本地导入](src/pal/browser.ts) · [七牛计费](https://www.qiniu.com/prices/kodo)

- 用户确认手头没有安装包，要求通过互联网及 GitHub 搜索三款 Windows RPG 的原作资源。继续按已定版本核查发行档案、镜像校验、公开下载可达性，优先验证《秦殇》简中原版。取得样本后先保留在本机验收。[Windows 版本与运行时基线](docs/windows-classic-rpg.md)
  - 《秦殇》已完整取得简中 v1.30 社区整理包，3,568 个 ZIP 条目通过 CRC。目标软件署名说明日期为 2004-04-05，第三波简中双碟条目已定位，附件待取。两份本机 Boxedwine 应用 ZIP 均验证完整性，继续测试扶苏开局和原作存读。[秦殇样本与校验](docs/prince-of-qin.md#简中原盘与可下载样本)
  - 《天之痕》GitHub v2.03 整理包已完整下载，SHA-256 与 Release 一致，314 个 ZIP 条目校验通过。实测浏览器显示繁中标题菜单，点击「開始遊戲」出现角色数据库初始化错误。《秦殇》用 16 位和 32 位色深及 GDI 模式对照，暂均停在黑屏。《轩辕剑叁》公开下载页的镜像暂未取得游戏文件，官方 DVD DLC 随本体获取。[三作资源与初测](docs/windows-classic-rpg.md)
  - 接入前仍需《天之痕》通过角色数据库初始化、《秦殇》显示主菜单并走完扶苏开局，以及取得《轩辕剑叁》安装资源。两个已取得的完整游戏 ZIP 均超过现有 Pages 站点上限。临时监听 4478 已关闭。[原作初测](docs/windows-classic-rpg.md#网络资源实查与原作初测)

- 2026-12-15 用户要求沉淀此前接入经验，并依次调研、测试、接入《天之痕》《轩辕剑叁》《秦殇》。当前先整理有实测依据的验收流程，并从《天之痕》核对可取得的中文原作安装资源与静态站浏览器运行环境。遇到需要用户提供的资源即沟通。[已有三作调研](docs/classic-rpg-games.md#第-20-项接入与验收)
  - 已把 DOS 与 SFC 实测沉淀到接入模板，并从 README 链接。用户特别期待《秦殇》，以原作简体中文、扶苏开场、即时战斗和续玩为验收目标。已查本机项目资源、下载目录和 Steam 常见安装目录，暂未找到三款可用安装目录。继续确认正式发行与运行时。[经典游戏接入与验收](docs/game-integration.md#经典游戏接入与验收)
  - 已核对三作的 Windows 发行和 Steam 试玩情况，向用户请求已有安装目录、安装包或光盘镜像路径。Boxedwine 26R2 构建 14 与 Wine 11.0 Web 文件系统已完整取得并验摘要。Chromium 同源子路径已显示 SkiFree 示例，正在验 DirectDraw 和 D3D8。[三作专项调研](docs/windows-classic-rpg.md)
  - DirectDraw 对照《帝国时代》到主菜单。D3D8 对照《马克思·佩恩》打开启动器并启用 WebGL，点 Play 后取证仍为黑屏。4478 预览已关闭，等待用户给出三款 Windows 原作文件的路径后继续实测与接入。[浏览器实测](docs/windows-classic-rpg.md#单线程浏览器实测)

- 2026-12-15 用户要求列出原定 8 款经典 RPG 中尚未接入的游戏。对照合集目录和部署记录，已上线 5 款，剩余顺序为《轩辕剑叁外传：天之痕》《轩辕剑叁：云和山的彼端》《秦殇》。三款均待取得可启动的 Windows 原作资源并验证浏览器运行。[原顺序与待办](docs/classic-rpg-games.md#第-20-项接入与验收)

- 用户要求测试《时空之轮》《最终幻想 VI》的汉化卡带，通过后替换正式站日版并部署。先核对上一轮找到的汉化来源，验收中文开场、首战、刷新读档及日版存档迁移，然后复测发布产物和正式入口。[两作版本基线](docs/classic-rpg-games.md#第-20-项接入与验收)
  - 已核对目录样本原始文件名和 ROM 摘要。可取得的 **Goldegg 简中 Beta** 与 **勇者汉化组 v1.1 简中** 进入本机试玩。九尾猫大字版的公开视频可查，尚未找到可核验的对应补丁。[时空之轮样本](https://yikm.cc/fcgame/25279/) · [最终幻想 VI 样本](https://yikm.cc/fcgame/25285/)
  - 本机两作简中开场对白均可读。《最终幻想 VI》从雪城首战走到矿洞，战斗边缘出现细条纹。《时空之轮》从屋内对白走到原野，第一槽保存后已刷新读回。复现加载下一页时 IDBFS 删除已保存文件，修复卸载时序并通过两作存档导入、刷新后逐字节对比。接着回归发布构建与正式站。[简中接入记录](docs/classic-rpg-games.md#sfc-简中剧情版)
  - 最终构建根路径 56 项浏览器回归、9 项单测和类型检查通过。Pages 子路径两款存档专项通过。同一子路径的正式资源预检 26 项通过，待 GitHub Actions 复测最终提交和正式站摘要。[浏览器测试](tests/browser/classic-rpg.spec.ts) · [线上复测脚本](scripts/verify-classic-rpg.mjs)
  - `ce9676e` 已推送 `main`，Pages 任务正在运行。完成后从正式合集启动两款并复查 ZIP 摘要。[发布任务](https://github.com/wangabing/funny-coll/actions/runs/49325127904)
  - 首次 CI 的金庸 DOS 重试用例未稳定拦截首轮下载，部署跳过。测试改为在错误提示出现前持续模拟 HTTP 503，再解除拦截验证用户重试。[失败检查](https://github.com/wangabing/funny-coll/actions/runs/49325127904/job/151778761554)
  - `97660b5` 已部署，根路径、Pages 子路径和发布产物检查通过。从正式合集触屏启动两款简中剧情版并返回，线上 ZIP 摘要与入库包一致。已复查本机临时预览无监听。[部署验收](replica/deploy.md#两款-sfc-简中剧情版上线)

- 2026-12-14 用户明确确认两款游戏版权已处理，授权测试通过后推送 `main` 部署。核对本地提交 `1dfbfb1` 与干净工作区，沿用已通过的双路径测试和发布产物验收。接着跟进 Pages，部署完成后复核正式入口与两个游戏包摘要。[两作验收](docs/xuanyuan-dos.md#社区修订版接入)
  - `1dfbfb1` 推送成功。GitHub Actions 正在运行根路径和 Pages 子路径检查，完成后复核正式站。[发布任务](https://github.com/wangabing/funny-coll/actions/runs/49220397977)
  - `1dfbfb1` 已部署。390×844 Chromium 从正式合集触屏启动两款原作并返回合集，两个线上 ZIP 的 SHA-256 与入库文件一致。已复查本机预览端口均无监听。正式站发布的是繁中 DOS 社区修订版，黄金纪念版安装件与真机验收仍待补。[部署复核](replica/deploy.md#2026-12-14-枫之舞与轩辕剑贰上线)

- 2026-12-14 用户确认采用《黄金纪念版》与现有社区修订包，并要求有更好的选择时沟通。首选寻找黄金版原始安装文件，同步用已跑通的修订包接入和验收。先统一 DOS 播放器并验证各作的新档、首战和刷新读档。临时服务随验收关闭。[版本与样本](docs/xuanyuan-dos.md)
  - 两款社区修订包已接入本地合集及共用 DOS 播放器，两条游戏页为 `/wind-dance/` 和 `/xuan-yuan-2/`。枫之舞用包内基线替换个人姓名与杂货铺旧档，390×844 Chromium 新档显示辅子彻。已复核两份 ZIP 和类型检查，继续走序章和存档。核查的黄金版档案入口尚未取得安装文件。[共用播放器](src/dos/browser.ts)
  - 实走两作从新档到自由移动、原作写入第一槽、刷新并从标题读回，再从原野进入战斗。《枫之舞》读回洛阳城郊码头，《轩辕剑贰》读回海岸并执行一轮攻击。根路径和 Pages 子路径各 56 项浏览器回归通过，单测 9 项，类型检查无诊断。用带版本标识的社区修订包首发，黄金纪念版待取得后另做兼容验收。[实测与发布摘要](docs/xuanyuan-dos.md#社区修订版接入)
  - 本地 Pages 发布配置 24 项产物回归通过，两项临时验收监听均已关闭。自动审批拒绝了推送 `main` 并触发正式站发布的命令，理由是此次尚需用户明确授权推送默认分支。已准备本地交付，待确认正式发布。[发布复测脚本](scripts/verify-classic-rpg.mjs)

- 2026-12-14 用户询问《枫之舞》《轩辕剑贰》正式游戏包的可选项与推荐。首选 1998 年繁中 DOS《黄金纪念版》的两套安装目录，取不到时核验 Steam 再发行的 DOS 数据。现有修订包已通过本机开场验证，可作赶进度的候选，待完整试玩和存读验证。未经修订的早期归档会停在着色验证。本轮核对已有实测和资料，正式选版待定。[版本与实测](docs/xuanyuan-dos.md#可用版本与启动链)

- 2026-12-14 用户确认关闭另一项目的本机预览，已停止并复查该端口与小站预览端口均无监听。本机进程及端口记录见 `handoff.local.md`。

- 2026-12-14 用户要求简要说明《枫之舞》《轩辕剑贰》的上线缺口，并清理本机网站服务。发布前需确定并验证正式游戏包，把两款接入合集，复测首战、刷新读档和手机操作。小站 8 个本机服务均已关闭，自动重启旧预览的 macOS 后台任务已卸载，复查端口均无监听。此后临时验收结束即停止本轮预览服务。[两款上线条件](docs/xuanyuan-dos.md#接入设计)

- 2026-12-14 用户要求优先探索《枫之舞》和《轩辕剑贰》的实现方式。先核对原 DOS 包启动链、着色验证资料和再发行版，找到可用候选后用本站 DOSBox 内核验证开局及存档，再记录接入方案。[上轮版本与验证](docs/classic-rpg-games.md#第-20-项接入与验收)
  - 台湾 DOS 存档资料记载两作 1998 年黄金纪念版取消着色验证。Steam《枫之舞》公共配置确认一个 DOS 启动器与主 depot，二代公开接口本次只返回展示元数据。现有二代 DOS 样本的 `RPG.EXE` 直启已显示原版标题与菜单，枫之舞同法暂为黑屏并有 PCM 数据。继续验证实际新档和版本候选。
  - 用社区档案记载的修订方法准备两份本机对照包，保留各游戏的完整 DOS 启动程序。现有内核从新档通过命名与过场，《枫之舞》到大梁城枫树下田衍对白，《轩辕剑贰》到船上江如红对白。两份原 ZIP 已核对 SHA-256 对应上轮摘要。继续核对输入、发行样本和存档文件结构。
  - 已完成两款专项探索。390×844 Chromium 实测开场、触屏及同源预览，均为 320×200 并采到非零 PCM。首次启动有 DOS 文件差分，真实进度的存读和首战仍待验。枫之舞样本含自定义姓名与旧档。正式接入优先取黄金纪念版安装目录并锁定档案，当前为本机原型。[专项结果](docs/xuanyuan-dos.md) · [同源预览脚本](scripts/preview-xuanyuan-dos.mjs)

- 2026-12-13 用户第 20 项要求按调研顺序把 8 款经典 RPG 接入有趣小站。依次为《枫之舞》《轩辕剑贰》《金庸群侠传》《时空之轮》《最终幻想 VI》《天之痕》《轩辕剑叁》《秦殇》。先验证《枫之舞》的原作 DOS 浏览器启动、输入和存档，沿用小站游戏体验技能及正式发布流程，再处理其余版本。[调研顺序](docs/classic-rpg-games.md)
  - js-dos 8.5.4 发行摘要通过。Chromium 实际运行前三份 DOS 包。《枫之舞》《轩辕剑贰》进入原版着色验证，找到发行商说明书并继续定位验证图或可直接开局的发行版。《金庸群侠传》已进入原版标题。两份日版超任原卡已取得并与 No-Intro 核对一致，待接入和实玩。[版本与现状](docs/classic-rpg-games.md)
  - 《金庸群侠传》本站版在 390×844 Chromium 经触屏完成注音命名、属性确认，进入开局竹屋。《时空之轮》《最终幻想 VI》均已用日版原卡进入新游戏，前者通过战斗模式及命名，后者进入魔大戦序章。根路径已有 51 项浏览器回归通过。正在补同源发布检查、游戏存档及子路径复测。[DOS 播放器](src/dos/browser.ts) · [Snes9x 接入](src/arcade/player.ts)
  - `46a133f` 已推送 `main`。Pages 子路径 54 项 Chromium 与 22 项发布产物回归通过，根路径新增 3 项通过，复测脚本在本机核对三个游戏包摘要及合集开始、返回入口。待 Pages 部署结果和正式站复核。《枫之舞》《轩辕剑贰》待匹配的原版验证图或可启动发行件，Windows 三款待安装数据及浏览器原型。[八款状态](docs/classic-rpg-games.md#第-20-项接入与验收)
  - `46a133f` 已上线。390×844 Chromium 从正式合集触屏进入并启动三款游戏。两张 SFC 原卡通过播放器的版本摘要校验，金庸 DOS 发布包另做 SHA-256 校验。存档导出已测两张 SFC，真实进度的完整存读与真机待续验。项目记录保留 8 款原顺序，先发第 3–5 款，五款的资源条件见调研表。[部署验收](replica/deploy.md#2026-12-13-三款经典-rpg) · [发布任务](https://github.com/wangabing/funny-coll/actions/runs/49097511106)

- 2026-12-13 用户第 18 项要求两款游戏改用《恐龙快打》的返回箭头，第 19 项要求表格调研类似《仙剑奇侠传》的经典 RPG 资源及移植方案。当前先排查 `5270509` 正式站的启动超时，再复用街机的图标样式。RPG 调研同步核对权威版本来源及浏览器内核。[首版发布](https://github.com/wangabing/funny-coll/actions/runs/49084401724)
  - 已复现正式站首访的启动点击竞态，游戏页脚本返回前按钮可被点击且未启动。现在脚本完成绑定后才启用按钮。两款游戏与《恐龙快打》共用 44 px 返回箭头。PvZ 增加原作包下载百分比和游戏内保存说明，已按原校验字节重新暂存两份 CRLF 属性文件。[播放器](src/components/FrameGamePlayer.astro) · [返回图标](src/components/GameBackLink.astro)
  - 更新版根路径 4 项浏览器回归通过，包含延迟脚本、返回合集、手机宽度适配、全屏和下载失败重试。WebKit 环境在创建浏览器页面时因 `PushAPIEnabled` 协议不匹配退出，真机 Safari 待验。接下来发布更新并验证正式站。
  - [经典 RPG 资源与方案表](docs/classic-rpg-games.md)已完成 8 款。三份 DOS ZIP 的 SHA-256 和解包 CRC 通过，建议先验证《枫之舞》的 js-dos 原程序路线，再复用于《轩辕剑贰》和《金庸群侠传》。保留《时空之轮》现有 Snes9x 路线及 Windows 原作验证。调研样本的浏览器实玩待验。
  - `9b5816d` 已上线。390×844 Chromium 从正式合集用触屏进入两款游戏并启动，分别到小鸟主菜单与 PvZ 标题，再点 44×44 px 箭头回合集。PvZ 同版实测选择「Menu → Main Menu → Leave」后 IndexedDB 写入局内存档，刷新后读回 1-1 并显示「Continue Game?」。Safari、Android 真机及长章节待验。[部署验收](replica/deploy.md#2026-12-13-愤怒的小鸟与植物大战僵尸上线) · [发布任务](https://github.com/wangabing/funny-coll/actions/runs/49086303288)

- 2026-12-13 用户确认按调研建议接入《愤怒的小鸟》Chrome 网页版及《植物大战僵尸》PC GOTY。在同源游戏页复用站内入口、触屏操作和开局提示。当前固定《愤怒的小鸟》所需资源，并查找 PvZ-Portable 可用的原版 GOTY 数据，随后验证双路径开局、音画和存档。[调研选版](docs/angry-birds-pvz.md)
  - Chrome 快照已提取游戏资源及 GWT 引擎。PvZ 已取得 `main.pak` 和 `properties/`，Windows 原程序版本元数据为英文 GOTY `1.2.0.1073`，与 PvZ-Portable 推荐版匹配。站内播放器将直接加载这套资源。
  - 已接入合集、原作画面封面及共用全屏、静音、重试、开局提示。390×844 Chromium 已用触屏在小鸟第一关拉弓，击倒绿猪并计分。PvZ 已用同一尺寸创建原作玩家档案，走到 1-1 铺草坪动画。根路径 50 项浏览器回归及 9 项单测通过，正在核对 Pages 子路径、种植、声音和存档。[接入记录](docs/angry-birds-pvz.md#站内实现)
  - Pages 子路径 3 项回归通过，类型检查零诊断。触屏小鸟首关 29,710 分结算，刷新保留星级与关卡解锁。PvZ 触屏种下首株豌豆射手，刷新读回玩家档案，静音前后采样符合预期。下一步提交并复查正式页面。[实测与资料](docs/angry-birds-pvz.md#站内实现)

- 2026-12-13 用户第 17 条要求调研初代《愤怒的小鸟》《植物大战僵尸》的资源和移植到小站的方案。当前并行核对原作、历史网页版、掌机版本与社区重实现，检查可在 GitHub Pages 部署的运行时及真正在浏览器可玩的候选，随后形成可执行的移植方案。
  - YIKM 的《植物大战僵尸(英)》条目为 Nintendo DS，ZIP 的 SHA-256 与目录一致，卡带代码 `BWBE`。抽查三个同名《愤怒的小鸟》Java 包，清单分别标为 mob.ua、Zed／novchik 和 Vendor／StuntCat，均不能作为 Rovio 原版来源。另找到 Chrome 版社区镜像与 PvZ-Portable 的公开 WASM 发行，正在做同源静态启动验证。
  - [资源与接入评估](docs/angry-birds-pvz.md)已完成。阻断第三方请求的同源子路径原型中，《愤怒的小鸟》Chrome 版首关三星 32,390 分。推荐优先接入该快照，清理旧网页依赖，补真机拖拽、音画和存档验收。
  - 《植物大战僵尸》以 PC GOTY 数据加 PvZ-Portable 0.3.2 为首选。已到数据导入页，待取得实际 `main.pak` 和 `properties/`，改同源加载后验证首关、音频和读档。DS 英文版在 EmulatorJS 到冒险菜单，PopCap Flash 在 Ruffle 到标题，均保留为独立版本候选。两款仅完成调研和浏览器原型验证，站内接入待开工。[实测与待验](docs/angry-birds-pvz.md#chromium-实测)

- 2026-12-13 用户第 15 条要求接入《双截龙2》，参照 YIKM 并验收内核、性能、画质、还原度、操作及音效。已核对 FC 日版、美版、欧版与街机条目，选用 FC 日版《双截龙2：复仇》条目 `fcgame-3202`。现在校验原卡并测试 JSNES 首关，随后接入共用 NES 播放器和 Pages。
  - 用户补充共用工具栏左侧放静音与按键设置，右侧只留小、中、大和全屏。窄屏沿用 44 px 点击区，左侧与右侧两组各自靠左、靠右，给卡带状态单独一行。日版卡带与参考 SHA-256 一致，Mapper 4，JSNES 已进入标题、人数选择和日文过场，继续验证首关输入。
  - 已在首关蓝色卷帘门前复测移动、出招与 A+B 跳跃，攻略补上 START 跳过日文剧情。390×844 Chromium 本地实测 60.03 帧/秒、音频峰值 0.310，根路径 15 项 NES 测试与 9 项单测通过，类型检查零诊断。待 Pages 子路径结果和上线复核。[原版与复测](docs/nes.md#双截龙2)
  - Pages 子路径 15 项 NES 测试通过。工具栏分组通过桌面及 320×568、390×844、664×390 布局回归。两项准备同批部署。
  - `c3ff2a4` 已推送，Pages 正在运行。接下来核对正式卡带摘要、首关触屏组合输入、音画采样及工具栏左右分组。[发布任务](https://github.com/wangabing/funny-coll/actions/runs/49076166242)
  - `c3ff2a4` 已上线。正式站从合集触屏进入双截龙2，卡带返回 HTTP 200 且摘要匹配。320×568 实测首关 A+B 与释放，原生帧为 256×240。桌面左五右四同排，窄屏左右分组各一排。390×844 Chromium 在线采样 8.41 秒为 60.14 帧/秒，音频峰值 0.244。全关卡、双人和真机扬声器待验。[部署验收](replica/deploy.md)

- 2026-12-13 用户询问换卡、暂停和重置为何在上排，希望工具按钮全部同排。上次分行是为了保留窄屏按钮的 44 px 宽度。本轮将九个按钮放到手柄上方一排，窄屏等宽收缩并保持 44 px 高度，接着验证布局和操作。
  - 九个按钮的横向顺序与等宽尺寸通过桌面、320×568 竖屏与 664×390 横屏回归。9 项单测、双路径各 14 项 NES 浏览器测试通过，类型检查零诊断。下一步发布和线上触屏复验。[组件](src/components/NesConsole.astro) · [NES 回归](tests/browser/nes.spec.ts)
  - 用户确认手机适配优先，并交由设计决定。九键同排版已推送为 `4ca1b55`。最终方案按工具栏实际宽度排版，空间够时九键同排，窄屏保持 44×44 px，画面与设置六键靠手柄同行，换卡、暂停、重置与卡带状态同行。当前实施并替换前一版。
  - 最终布局已通过桌面、320×568、390×844 和 664×390 回归。9 项单测及两种部署路径各 14 项 NES 浏览器测试通过，类型检查零诊断。准备推送至 Pages，再复核正式页。
  - `4ca1b55` 的同排版本已完成发布。最终自适应版本 `cbc8ccf` 已推送，Pages 正在构建，待验证线上桌面与窄屏的布局切换。[最终版发布任务](https://github.com/wangabing/funny-coll/actions/runs/49073048883)
  - `cbc8ccf` 已上线。正式站用 Chromium 验证四款游戏在桌面九键同排、320×568 竖屏按两行分组并保持 44×44 px。确认大画面下手柄完整可见，魂斗罗和马里奥实测选卡弹窗、暂停/继续、重置、全屏、静音和按键设置。[部署记录](replica/deploy.md)

- 2026-12-13 用户要求把小、中、大、全屏与静音、按键设置移到画面下方同一排。当前调整共用 NES 工具栏，随后验收手机窄屏、横屏和正式站。
  - 六个按钮已移到手柄上方同一排，窄屏用图标显示按键设置，换卡、暂停与重置和卡带状态同排。桌面、320×568 竖屏及 664×390 横屏均通过对齐、44 px 点击范围和手柄完整可见检查。类型检查零诊断，9 项单测与双路径各 14 项 NES 浏览器测试通过，准备发布。[共用组件](src/components/NesConsole.astro) · [回归](tests/browser/nes.spec.ts)
  - `fdb9ad6` 已推送并触发 Pages。待正式站确认四个共用入口的工具栏及操作。[发布任务](https://github.com/wangabing/funny-coll/actions/runs/49070408640)
  - Pages 部署成功。320×568 Chromium 触屏模拟复核魂斗罗、马里奥、坦克大战和冒险岛的六键同排及大画面。魂斗罗和马里奥另实测全屏进退、开关声音、改键弹窗打开和关闭。[部署验收](replica/deploy.md)

- 2026-12-13 用户第 13 条要求评估魂斗罗和马里奥的模拟器按键设置、大小档位的布置。第 14 条要求参照 YIKM 加入坦克大战、超级大金刚、合金弹头和冒险岛，验证内核、性能、画面、原作还原度、操作及音效。当前读取共用播放器并核对参考站目录，按既有 Pages 流程交付。
  - 确认 FC 日版坦克大战 `4275` 与冒险岛 `3175`、SFC 日版超级大金刚 `24863`、Neo Geo 合金弹头初代 `5319`，下载件的四个 SHA-256 均与参考目录一致。共用 NES 界面将画面档位和全屏相邻、按键设置放在手柄上沿。双 FC 沿用 JSNES，合金弹头沿用 FBNeo，SFC 接入匹配当前播放器版本的 Snes9x。
  - 四款入口及首屏封面已经接入。固定构建中，超级大金刚实走选档、单人模式、两个地图层级，进入香蕉丛林并跑跳。合金弹头实测投币、开始、射击跳过操作教学，进入第一任务。已按实玩更新两页提示，下一步做四款音画采样和双路径回归。
  - 坦克大战灰色「STAGE 1」起初误判为停滞。用 FCEUmm 交叉验证同一画面后，在 JSNES 实测第二次 START 可开始交战，A/B 可发出开炮声。沿用 JSNES 并补两次 START 的提示及回归。新增目录条目排在已有条目后，保留手机首屏的拳皇入口。
  - 根路径 46 项浏览器回归、9 项单测通过，类型检查零诊断。390×844 Chromium 开局采样中，坦克大战 60.05 帧/秒、冒险岛 60.00 帧/秒，均采到非零音频。Pages 子路径、其余音画和正式资源回归进行中。[接入与实玩记录](docs/classic-console.md)
  - Pages 子路径 46 项浏览器回归和 16 项正式资源回归通过。390×844 Chromium 采样结果补齐，超级大金刚 59.95 帧/秒、合金弹头 60.03 帧/秒，音频波形峰值分别为 0.200 和 0.387。现在提交、发布，随后复测正式站。[采样脚本](scripts/measure-classics.mjs)
  - 提交 `9ba27a0` 已推送。Pages 正在运行，待验正式站资源、首关和两排工具的位置。[发布任务](https://github.com/wangabing/funny-coll/actions/runs/49065965835)
  - Pages 双路径、正式构建和部署均成功。四款游戏资源、Neo Geo BIOS 和 Snes9x WASM 与入库内容逐字节一致。320×568 正式站复测新封面完整载入、魂斗罗与马里奥的大画面和改键位置通过。坦克大战、冒险岛线上音画已通过，继续采集超级大金刚及合金弹头。[正式合集](https://fun.xiaozhan.info/)
  - 线上 390×844 Chromium 开局约 8–9 秒测得坦克大战 60.05、冒险岛 60.01、超级大金刚 59.98、合金弹头 60.00 帧/秒，四款均检测到音频输出。逐关及手机真机仍待验。[部署验收](replica/deploy.md)

- 2026-12-13 用户要求逐次记录改动、决策、需求和任务，优化《魂斗罗》的黑白机外观与按钮设置、去掉「切回信号场」，并参照 yikm.cc 接入《超级马里奥》。当前核对模拟器、参考站和原作样本，随后实施并验证内核、性能、画质、还原度、操作和音效。
  - 参考站 FC 目录确认是初代 Super Mario Bros.，条目 `fcgame-3501`。两款游戏复用 JSNES 3.1.0，机壳采用灰白与黑色的家用 NES 风格，保留暗红动作键。魂斗罗加载失败提供重试和手动选卡。马里奥参考样本仅用于本机验收，公开入口支持自备卡带。接着实现共用播放器与双人键位设置。
  - 用户第 12 条确认接入游戏的版权已处理，开发与正式站使用相同资源，延续为项目规则。马里奥样本 SHA-256 与参考目录一致，改为入库并自动加载。仙剑已有可运行的 DOS 数据和标题封面，同步纳入正式构建。当前补齐机身样式和两路径验收，随后发布。[仓库指引](AGENTS.md#站内页面)
  - 共用 NES 播放器已实现双人改键和保存、八向触屏、三档画面、全屏、重新加载与手动选卡，移除信号场切换和自动回退。首轮通过真实魂斗罗首关、多指操作、换卡重试和改键，修正大画面短屏高度及仙剑运行画布断言。类型检查零诊断，单测 9 项通过，正在跑全量根路径、Pages 子路径和实际帧率、音频验收。[NES 接入与复测](docs/nes.md) · [仙剑接入](docs/pal.md)
  - 真卡带回归已确认马里奥原作标题和 1-1 加速、跳跃。390×844 Chromium 的 8 秒采样实测 60.11 帧/秒，帧间隔 P95 为 17.6 毫秒，374 段 PCM，未观察到超过 2 毫秒的排程间隙。定位 320×568 大档下键被底边裁掉 0.375 px，继续收紧短屏高度预算并复测。[采样脚本](scripts/measure-nes.mjs)
  - 根路径全量浏览器回归 41 项通过，18 项依配置跳过。320×568 大档控件完整可按，仙剑加载正式 DOS 包并启动成功。核对恐龙快打和三国志 II 本机与正式 ZIP 的 SHA-256 一致。Pages 子路径及正式资源回归执行中，随后核对线上试玩。
  - Pages 子路径 41 项回归及 12 项正式资源检查通过。提交 `abed564` 已推送到既有 GitHub 仓库，Pages 正在运行。接下来核对线上卡带、三款游戏的开局和性能数据。[发布任务](https://github.com/wangabing/funny-coll/actions/runs/49059200976)
  - `abed564` 已上线。双路径检查、正式产物验收和部署均成功。390×844 Chromium 从正式合集进入马里奥 1-1 并用双指右移跳跃、进入魂斗罗丛林并打开和关闭按键设置、进入仙剑 DOS 开场。两款 NES 卡带和仙剑 DOS 包与入库文件摘要一致。马里奥线上 8 秒实测 60.12 帧/秒，P95 帧间隔 18.7 毫秒，375 段 PCM 未见超过 2 毫秒的排程间隙。马里奥后续关卡和真机触屏、扬声器听感待验。[部署验收](replica/deploy.md)

- 2026-12-12 用户希望《仙剑》的提示可随剧情变化，也接受可查询的静态攻略。正在核对 SDLPAL 的进度读取方式与原作情节，沿用本机预览和站内导航。
  - 已从本机 DOS 原作捕获 SDLPAL 剧情脚本回调，无需重编 WASM。页面用脚本文件摘要识别已核对的数据，另提供 12 章站内搜索。正在复测新档连续切换提示。[攻略与标记](src/pal/guide.ts)
  - DOS 新档实走确认卧房、二楼客商和李大娘交代找醉道士三处提示按剧情更新。根路径浏览器 37 项、Pages 子路径仙剑 3 项、单测 9 项通过，类型检查零诊断。其余提示按脚本核对，待逐段实走。新版在本机试玩。[使用及复测](docs/pal.md)

- 2026-12-12 用户认可《仙剑》的客栈开局提示，要求纳入小站专用技能，并换上更好辨认的经典封面。当前定位站内技能目录、核对封面画面来源和首页、启动页入口，沿用本机预览范围。
  - 用户补充站内页面仅在明确指定时放第三方网站链接。[仓库指引](AGENTS.md#站内页面)已记录，仙剑页面的存档说明只保留存档、下载和恢复操作。[试玩页实现](src/pages/pal/index.astro)
  - 已新增[小站游戏体验技能](.codex/skills/funny-coll-game-ux/SKILL.md)，记录实玩定位卡点、用场景地标指路和按提示复验。技能的 YAML 和引用通过本地校验。首页与启动页换用 DOS 原版开场的群山、飞鹤和书法标题，桌面及 320、390 px Chromium 核对两处显示及存档操作。类型检查零诊断，默认产物 10 个 HTML 页面无第三方导航链接。经典图用于本机预览。[封面和试玩说明](docs/pal.md)

- 2026-12-12 用户要求修复本机《拳皇97》即玩回退，并优化初代《仙剑》的界面、改键和客栈开局引导，供后续 PC 游戏复用。按本机预览交付。已定位 4337 缺少拳皇资源配置，4336 和正式站页面均有资源路径。正在补默认开发回归，并从新游戏验证客栈出口。
  - 默认开发服务现在可读取已入库的街机发布资源。新增实际 ROM 与 BIOS 的回归，修复前停在「等待本机文件」，修复后进入「运行中」且投币可用。4337 已恢复自动加载入口。接着完成仙剑界面和出店验证。[配置与复测](docs/kof97.md)
  - 仙剑已复用 [PC 播放器](src/components/PcGamePlayer.astro) 和[控制逻辑](src/pc/controls.ts)，实现改键、持久化、触控镜像、平滑和全屏。从新游戏走出卧房，触发二楼剧情、经楼梯抵达一楼，从李大娘领取门口交谈任务。已补开局提示，接着复查范围和版面。
  - 根路径和 Pages 子路径各 36 项浏览器回归通过，单测 9 项，类型检查零诊断。4337 同时提供新版仙剑和恢复自动加载的拳皇。从新档实测与门口醉道士交谈，另用后续原作存档验证其他地图和改键进入引擎、全屏进出。原作脚本核对出门买虾的前置剧情，连续实走仍待补。本地提交完成后待用户复玩。[接入与复测](docs/pal.md)

- 2026-12-12 用户同意从初代《仙剑奇侠传》开始，接入有趣小站。先核对 SDLPAL 发行包的加载、输入、存档接口和本机原作样本，再实现站内试玩并验证两种部署路径。[先前评估](docs/classic-chinese-pc-preservation.md)
  - 已核对发行标签及 ZIP 的 SHA-256，集成固定版本的 WebAssembly 播放器和首页入口。导入 ZIP 在浏览器处理，DOS 与 98 柔情篇分开存档。下一步跑双路径构建与实际启动验收。[试玩页实现](src/pages/pal/index.astro)
  - DOS 本机样本已进入客栈开场。类型检查零诊断，单测 9 项通过。根路径和 Pages 子路径各 35 项浏览器回归通过。发布构建不带本机样本，仍在验证实际存档和刷新读回。[ZIP 回归](tests/browser/pal.spec.ts)
  - 390×844 Chromium 已验证触屏短按、客栈移动与系统菜单、第一槽写入与 ZIP 导出。刷新后通过标题读回，恢复画面与存档时逐像素一致。提供本机试玩，发布构建提供自备 ZIP 入口。本轮完成本地验收，首战、98 柔情篇原作、音频和手机真机待验。[接入与复测](docs/pal.md)

- 2026-12-12 用户要求调研国产经典单机已有的保存、整理、收集与再造项目，并交付评估报告。以《秦殇》同代中文 PC 单机为主要样本，当前核查档案目录、正式再发行和可运行的重实现，评估有趣小站的接入候选。
  - 已核实 Redump 的《秦殇》地区版原盘记录、Steam 初代《仙剑》的两个原作版本、中文 DOS 合集和多项开源重实现。SDLPAL 的公开发行有 Emscripten 构建，kys-cpp 的当前源码提供按需资源与浏览器存档。继续核查各项目的授权与浏览器入口，并以实际能交付的能力排序。
  - SDLPAL 发行包 SHA-256 与上游一致。本机 Chromium 验证 WASM HTTP 200、播放器和浏览器本地文件系统就绪、ZIP 选择及缺数据提示，无未捕获异常。原作尚未导入。评估报告已起草，正在复核档案实例及引用。[评估报告](docs/classic-chinese-pc-preservation.md)
  - [评估报告](docs/classic-chinese-pc-preservation.md)已完成，覆盖收藏目录、原盘校验、机构馆藏、官方合集与重实现。复核《秦殇》9 张原盘条目及繁中两个版本的收藏记录、初代《仙剑》双版本发行和《轩辕剑叁》1999 DVD 版 DLC。若推进站内试玩，先验证初代《仙剑》首战与存档，再验证 kys-cpp 的按需资源与存档。《秦殇》保留 Windows 兼容专项，原作游玩及公开分发仍待按版本验证。

- 2026-12-12 用户要求撤下《准点进站》和 Patatap 推荐。合集收录用户精选、可在本站内玩的游戏。清理首页条目、游戏路由和专属统计，停用相应推广稿。双路径构建产物均已移除该页面和封面，首页未见两项入口。类型检查零诊断，单测 9 项、根路径浏览器 6 项、Pages 子路径模拟统计 5 项通过。当前提交并发布。[任务清单](docs/tasks.md#模板验收后的内容试验)
  - `3cbb432` 已上线。GitHub Pages 双路径检查、正式构建与部署成功。正式首页仅有五个站内游戏入口，俄罗斯方块触屏开局通过，另外四款页面均为 HTTP 200。撤下的游戏页及封面均为 HTTP 404。旧推广视频和文案已在本机停用归档。[部署](https://github.com/wangabing/funny-coll/actions/runs/48933077163) · [正式首页](https://fun.xiaozhan.info/?v=3cbb432)

- 2026-12-12 用户要求调研《秦殇》资源并判断能否在本站自动装载原作。当前核查正式发行版本、公开网页与模拟器候选、分发范围和本站接入条件，完成后给出可行性结论。
  - Steam 已找到中英文两个 Windows 条目。已核对本站为 Astro 静态站，JSNES 和 FBNeo 播放器均无 Windows 执行环境。BoxedWine 官方确认提供浏览器方案，GitHub Docs 已核实 Pages 体积及带宽限制。接着复核游戏系统要求、在线试玩搜索结果和针对原作的兼容证据。
  - 已读取 GOG 英文商品页和目标软件沿革。2002 年中文试玩档案标注 231 MB、DirectX 8 和 RGB565。BoxedWine 26R2 上游说明确认 Web 构建支持至 Direct3D 9.0c，可作为首个兼容测试候选。Play CLASSIC games 与 BoxedWine 的游戏搜索均未返回原作。下一步汇总资源可得性、发布条件和首关验收步骤。
  - [《秦殇》资源与接入评估](docs/prince-of-qin.md)已完成。Steam 两个版本详情经商店镜像返回 HTTP 200，GOG 商品及协议 API 均已核实，中文历史试玩的下载入口已关闭。当前缺少已验证的网页运行结果和公开分发许可，暂不进入发布。若启动原版验证，先用 GOG 离线版与包含 Direct3D 支持的 Boxedwine 26R2 源码在本机跑到可控制扶苏、战斗和读档，再核定中文样本及首屏传输量。

- 2026-12-12 用户提出用接入模板丰富合集，再制作推广视频和文案，发布到知乎、小红书、抖音和视频号并收集反馈。当时先接入了原创单指短局和一个精选互动网页，接入完局、重玩和外链事件。站内内容通过验证后用实际画面剪辑推广素材，按渠道保留来源数据。[内容试验](docs/tasks.md#模板验收后的内容试验)
  - 新增《准点进站》和 Patatap 推荐。类型检查零诊断、9 项单测通过，新增短局与外链浏览器用例通过；对照测试还发现首页排序改变和测试构建向真实统计发送请求，已调整键盘用例，下一步分开跑默认和模拟统计用例。外站 Chromium 访问 HTTP 200。
  - 根路径浏览器回归 36 项通过，Pages 子路径正式资源和新增试玩 13 项通过，模拟 Umami 5 项通过。实测 Patatap 触屏出现图形变化。已录制《准点进站》实况，输出 23.17 秒、1080×1920 成片与封面，四平台文案和反馈表已留在本机。下一步提交新内容并复核正式站。[当时的接入记录](https://github.com/wangabing/funny-coll/blob/423ae3be0c489ebf714db9e49afda969b214c487/docs/station.md) · [渠道事件](docs/analytics.md#内容与渠道)
  - 首发提交 `423ae3b` 已上线，正式站完成得分、结算、重开和跳转原站，知乎验证样本的 6 类事件均获 Umami HTTP 200。发现首屏统计脚本加载前跳转可能漏记到访，正在对跨页补记做回归。[首发流水线](https://github.com/wangabing/funny-coll/actions/runs/48930483148)
  - 模拟 Umami 回归 6 项通过，包括首页拦截统计、进入游戏后补发到访。四个平台创作者入口已检查，本会话缺少已授权的创作者登录状态。素材齐备，发帖和首轮反馈数据待账号访问。[内容任务](docs/tasks.md#模板验收后的内容试验)
  - 补记修复 `b1a0de9` 已上线，双路径检查、产物构建和部署成功。正式首页首次拦截统计脚本后点进游戏页，Umami 收到带抖音来源的到访、就绪和开局，均为 HTTP 200。首轮反馈从实际发帖起计，验收流量发生于发帖前。两类真机确认仍待补。[部署](https://github.com/wangabing/funny-coll/actions/runs/48931503989) · [统计口径](docs/analytics.md#内容与渠道)

- 2026-12-12 用户线上试玩后反馈目前体验可以，未提具体可复现问题。07 已完成线上验收，09 随后续缺陷反馈处理。下一阶段建议先做 13 的原创单指短局，再做 14 的精选互动网页，两项有实际试玩数据后做 15 的内容复盘。首个交付是可从首页进入、单手玩完并立即重开的 30–60 秒原型。当时记录了拟议方向。[内容试验](docs/tasks.md#模板验收后的内容试验)

- 2026-12-11 补齐任务交付物的 Git 归档。提交范围包括项目评估、任务清单、接入模板、真机验收、性能基线、复测脚本及交接与部署记录。[仓库指引](AGENTS.md#提交)加入暂存后核对步骤，[忽略规则](.gitignore)覆盖本机草稿和 IDE 配置。原始数据位置和运营草稿记录在本机交接。已核对暂存文档的 199 处仓库链接，复测脚本语法通过，类型检查零诊断，单测 9/9。

- 2026-12-11 核对用户问到的提交范围。`6fae16d` 发布时只提交了启动代码、回归用例和维护说明，待归档的交付物包含任务 07 的性能记录、复测脚本和验收更新。

- 2026-12-11 用户授权提交并发布任务 07，在正式站共同试玩。当前步骤是以已通过的双路径回归为预检，核对本次提交范围，推进 `main` 的 GitHub Pages 发布，再验证新版游戏首局、加载重试与重访。[任务 07](docs/tasks.md#07-缩短街机冷启动)
  - 已建立提交 `6fae16d`，包含街机提前初始化、对应回归和《拳皇97》维护说明，共七个文件。预检为类型检查零诊断、单测 9/9、双路径各 34 项默认和各 10 项正式资源回归。下一步推送并等待 Pages。
  - `6fae16d` 已推送到 `main`，[GitHub Pages 运行](https://github.com/wangabing/funny-coll/actions/runs/48761017269)正在执行。通过后核对正式站 `emulator.js?v=2` 并试玩。
  - 正式流水线的根路径和 Pages 子路径检查均成功，正在构建待上传产物。
  - Actions 的两组检查、正式产物构建和部署全部成功。已从线上下载新版 `emulator.js?v=2` 并对照 `6fae16d` 的 SHA-256，完全一致。正式首页 HTTP 200，《拳皇97》首次进入运行状态，首局、缓存和重试复验进行中。[正式试玩](https://fun.xiaozhan.info/kof97/?v=6fae16d)
  - 任务 07 线上验证通过。390×844 Chromium 从首页用触屏进入拳皇97 第一回合和恐龙快打屋顶首关。《拳皇97》未限速单组首访 10.37 秒、重访 4.88 秒，重访无 ROM、BIOS 或内核请求。《恐龙快打》《三国志 II》首次进入各只请求自身 ZIP。阻断《恐龙快打》ZIP 时确认内核先就绪，失败后同页重试成功。用户可进行线上真机试玩。[部署记录](replica/deploy.md#2026-12-11-街机-rom-下载期间初始化内核)

- 2026-12-11 用户要求继续 07。以 `1ff4c87` 和上轮配对样本为基线，当前步骤是复跑冷启动并确认传输与内核初始化的时间，再对可行改动做交替复测和浏览器验收。[任务 07](docs/tasks.md#07-缩短街机冷启动)
  - 用根路径发布产物按 8 Mbps、120 ms 复现。《恐龙快打》19.08 秒、《拳皇97》45.52 秒，后者 ZIP 传完后仍需约 5 秒启动。正式站内核响应使用 gzip，压缩后 8,275,503 字节，原始 7z 体积为 8,272,960 字节。下一步验证 ROM 下载未结束时提前完成 WASM 初始化。
  - [发布回归](tests/browser/arcade.spec.ts)暂缓《恐龙快打》ZIP 时，基线 15 秒内始终未初始化，候选已初始化且恢复下载后进入运行。候选让播放器在 ZIP 下载期间初始化已校验的内核，通过缓存版本参数加载带启动等待的 EmulatorJS。开始双版本各三组交替测量。
  - 两款游戏各三组交替计时完成。《拳皇97》就绪中位数 46.10 → 42.30 秒，缩短 8.2%，三组均提速。《恐龙快打》18.73 → 18.68 秒，差值在本组波动范围内。两个版本首页均为 588,696 字节。接着验证首局、重试和双路径回归。[对照表](docs/performance-baseline.md#rom-下载期间初始化-fbneo)
  - Chromium 模拟触屏从首页开局，截图确认恐龙快打屋顶首关和拳皇97 第一回合。类型检查零诊断，单测 9/9，根路径和 Pages 子路径各 34 项默认回归、各 10 项正式资源回归通过。正式资源测试覆盖首页零街机请求、已初始化内核后的 ZIP 失败重试和缓存复用。
  - [任务 07](docs/tasks.md#07-缩短街机冷启动)已勾选本地验收。应用改动在工作区，正式站仍为 `1ff4c87`。发布后按同一口径复查实际站点加载与重访。

- 2026-12-11 死机后核对恢复点。本地 `main` 与本地记录的 `origin/main` 均为 `1ff4c87`，应用代码已提交，任务清单、性能记录、接入文档和[测量脚本](scripts/measure-startup.mjs)仍在工作区。用 Node 24.19.0 复跑类型检查零诊断、单测 9/9，测量脚本语法检查通过，[本机试玩](http://127.0.0.1:4336/)返回 HTTP 200。
  - 07 从[已有三组对照](docs/performance-baseline.md#内核提前准备和资源复用)继续。已核对六组街机前后样本与记录一致。拳皇97 现有 ROM、BIOS 和内核合计 38,878,035 字节，下一步按原条件比较首访的下载与初始化耗时，验证候选改动后复测两款街机、首局和重试。本轮完成恢复核查，尚未启动新的浏览器计时。

- 2026-12-11 用户确认[真机试玩](docs/mobile-playtest.md)五款游戏在 iPhone Safari 和 Android Chrome 共 10 项通过，任务 01 已勾选，本轮未报告 09 待修问题。依用户授权完成两次 Pages 发布及 Umami 观察。02、06、08、11、12 已验收，07 拳皇97 冷启动仍待优化。[当前任务](docs/tasks.md#当前开工状态)
  - 类型检查零诊断，单测 9 项通过。新版 `ff41f94` 的 [Pages 发布](https://github.com/wangabing/funny-coll/actions/runs/48745510416)成功。正式站新版首页 HTTP 200，方块开局、恐龙快打尝试与三国志 II 失败后重试验证通过，四类 Umami 事件均返回 HTTP 200，已勾选 06。
  - 旧版正式站同一 Chromium 上下文重访《拳皇97》时 ROM 与 FBNeo 内核实际重传约 37.04 MB，切换两款 CPS-1 街机分别重传内核约 8.28 MB。缓存改动通过双路径默认 34 项及含资源发布 9 项，覆盖旧版本替换与跨游戏复用。
  - 五款[首局计时](docs/performance-baseline.md#从首页点击到可操控首局)共 30 个有效样本和截图。拳皇97 剔除了未显示血条的两张截图并补测。优化版截图复核恐龙快打首关和拳皇97 第一回合。
  - `1ff4c87` 的 [Pages 发布](https://github.com/wangabing/funny-coll/actions/runs/48749134343)成功并完成 08 线上验收。拳皇97 首次 21.52 秒，重访 11.75 秒且 ROM、BIOS、内核均无网络请求。切换两款 CPS-1 街机均复用共享内核。三组冷启动交替测量中恐龙快打中位 20.89 → 19.69 秒，拳皇97 未验证提速，07 继续优化。[测量结果](docs/performance-baseline.md#内核提前准备和资源复用)
  - 11 与 12 已完成。以 `1ff4c87` 干净检出复现现有游戏，并临时接入原生条目，核对首页、封面、键盘与触屏开局。双路径浏览器发布及演练各 12 项通过，演练条目保留于临时检出。[接入模板及演练](docs/game-integration.md#接入演练)

- 2026-12-11 核对剩余任务的阻塞和分工。01 需要 iPhone Safari 与 Android Chrome 真机结果，本机 4336 只监听回环地址，手机试玩需可从手机访问的预览或正式版本。02 首局计时、07 冷启动、08 缓存可先由我推进。已读取正式站《拳皇97》ZIP 的 HTTP 200、ETag 与 `max-age=600`，实际重访传输待测。06 待新版上线核对真实事件，报表若需要站长登录再由用户协助。09 按真机复现修复，11–12 在结果齐全后定稿并演练。[任务列表](docs/tasks.md#当前开工状态)

- 2026-12-11 按用户要求核对[未完成任务](docs/tasks.md#当前开工状态)。本阶段尚有 01、02、06、07、08、09、11、12 共 8 项。13–15 是模板验收后的 3 项内容试验。03、04、05、10 已通过本地验收，随本地版本待发布。

- 2026-12-11 [新版试玩首页](http://127.0.0.1:4336/)已由本机 launchd 任务 `local.funny-coll.preview-4336` 后台运行。390×844 Chromium 实测新版首页，《恐龙快打》《三国志 II》《拳皇97》均自动启动并显示开局提示。按用户要求关闭本项目 4327、4328、4329、4334、4335 的旧服务，复查五个端口均无监听。待用户本机试玩。

- 2026-12-11 复核用户问到的阶段收获。390×844 手机截图中，首页由完整展示两款变为五款卡片均可见。三款街机共用开局提示、启动反馈和重试，五款共用统计口径与发布检查。[接入样例](docs/game-integration.md)待定稿和演练。已有[改动前性能基线](docs/performance-baseline.md)，实际提速、真机体验和线上统计仍待验证。此次复核为讨论，改动仍待发布。

- 2026-12-11 [开工任务](docs/tasks.md#当前开工状态)推进到本地验收。03 手机首页、04 开局引导、05 失败重试、10 发布资源校验通过，代码在工作区待发布。01 已准备[真机记录表](docs/mobile-playtest.md)，待 iPhone 与 Android 实测。11 已准备[接入样例草案](docs/game-integration.md)，待性能与体验结果齐全后定稿。类型检查零诊断、单测 9/9。
  - [本地性能基线](docs/performance-baseline.md)已记录五款冷启动与重访共 30 次的就绪、传输量及街机加载分段。首局计时与正式站缓存待补测。
  - 根路径与项目子路径默认浏览器回归各 34 项通过，含真实资源的发布检查各 8 项通过。单独移除恐龙快打封面和 ZIP 时均被拦截，报错包含游戏及文件名。[发布和回退步骤](replica/deploy.md#上传前产物校验)
  - 双路径模拟配置的统计用例各 4 项通过，真实 Umami 事件需上线后核对。街机最后一次回归双路径各 10 项通过，模拟断网后选择实际本机 ZIP 能启动，随后提交无效 ZIP 时原游戏仍可操作。[统计口径](docs/analytics.md#加载与开局)
  - 三款实际街机资源均从首页经投币、开始及选人进入首关或第一回合，桌面键盘、390 px Chromium 模拟触屏各通过一次。

- 2026-12-11 已在[任务列表](docs/tasks.md#当前开工状态)标记 15 项开工状态并核对编号与标题。02 性能基线、10 发布校验可优先并行，03–06 可开工。01 可先准备，实测需两类手机真机。07–09 等测量或真机问题记录，11 可先整理样例，12 及内容试验按原依赖推进。任务实施待启动。

- 2026-12-11 从中断中恢复，已按用户确定的方向更新[网站评估](docs/site-review.md)和[任务列表](docs/tasks.md)。用现有五款精选游戏打磨性能、易用性和可靠性，验收后固化接入模板。12 项建设任务和 3 项后续内容试验均待执行。
  - 建议先做 [01 真机基线](docs/tasks.md#01-真机试玩基线)、[02 性能基线](docs/tasks.md#02-性能测量基线)和[10 发布校验](docs/tasks.md#10-发布资源校验)。真机结果和可比较的多次测量仍待补齐。
  - 接着推进 [03 首页发现](docs/tasks.md#03-手机首页发现)、[04 开局引导](docs/tasks.md#04-街机首次开局引导)、[05 加载重试](docs/tasks.md#05-加载反馈与失败重试)、[06 试玩统计](docs/tasks.md#06-试玩与加载统计)，按基线交付 [07 冷启动](docs/tasks.md#07-缩短街机冷启动)、[08 重复访问](docs/tasks.md#08-优化重复访问)和[09 真机问题](docs/tasks.md#09-修复真机操控与恢复问题)。
  - 以 [11 接入模板](docs/tasks.md#11-游戏接入模板)和[12 模板演练](docs/tasks.md#12-接入模板演练)收尾。下一批游戏的选题和接入见[后续内容任务](docs/tasks.md#模板验收后的内容试验)。
  - 评估沿用中断前的正式站 Chromium 手机单次抽测。已核对街机启动顺序、拳皇97 三个主要资源的字节数和 Pages 的构建、测试与上传顺序，补充了[各游戏的模板验收重点](docs/site-review.md#五款游戏如何验证模板)。两份文档与本检查点共 43 处本地链接及锚点通过，15 项均有交付物和验收条件。五款真机首局、重复访问与可比较的多次性能测量待执行。

- [正式站首页](https://fun.xiaozhan.info/?v=1a2a178)已恢复《三国志 II》金色标题图和《恐龙快打》屋顶首关截图。两张线上图片与本机试玩原图逐字节一致。双路径各 3 项街机发布测试通过，线上桌面与 390 px 手机模拟验证首页渲染，两款手机加载页封面及自动启动均通过。[GitHub `1a2a178`](https://github.com/wangabing/funny-coll/commit/1a2a178) · [Pages 发布](https://github.com/wangabing/funny-coll/actions/runs/48569816314)

- [三国志 II](https://fun.xiaozhan.info/wofa/?v=ffc15de)和[恐龙快打](https://fun.xiaozhan.info/dino/?v=ffc15de)已上线点开即玩。用户确认公开分发的两份原版 ZIP 随 [GitHub main `ffc15de`](https://github.com/wangabing/funny-coll/commit/ffc15de)发布，线上与原件逐字节一致。类型检查、9 项单测和双路径各 3 项街机自动启动测试通过，[Pages 发布](https://github.com/wangabing/funny-coll/actions/runs/48531238485)成功。390 px Chromium 手机模拟从首页直接点开、触屏投币选人，两款均截图确认进入首关。正式站用原创封面，真机与屏幕常亮待验。[部署记录](replica/deploy.md)

- [三国志 II](https://fun.xiaozhan.info/wofa/?v=8572fdf)与[恐龙快打](https://fun.xiaozhan.info/dino/?v=8572fdf)已随 [GitHub main `8572fdf`](https://github.com/wangabing/funny-coll/commit/8572fdf)上线。从正式站首页进入后选取相应本机 ZIP，390 px Chromium 模拟均触屏投币、选将并进入首关，网络记录无 ZIP 请求。类型检查零诊断、单测 9/9、双路径 Chromium 各 32 项通过。[Actions](https://github.com/wangabing/funny-coll/actions/runs/48528286192) 两组检查、制品构建和部署全部成功。两份原版 ZIP 与实机封面发布授权待确认，手机真机和屏幕常亮待验。详见[部署记录](replica/deploy.md)。

- IDE 重启后已恢复[本机试玩首页](http://127.0.0.1:4335/)。Astro 后台服务监听 4335，[三国志 II](http://127.0.0.1:4335/wofa/)和[恐龙快打](http://127.0.0.1:4335/dino/)均从首页自动加载。《三国志 II》桌面键盘选择张飞、手机模拟触屏选择关羽，均截图确认进入首关。横屏双指、改键保存、摇杆换边及全屏复验通过。两份 ZIP 完整性通过、类型检查零诊断、单测 9/9。待用户试玩和手机真机体验，目前为本机预览。

- 三国志 II 本机验收完成。[同一首页](http://127.0.0.1:4335/)可自动启动[三国志 II](http://127.0.0.1:4335/wofa/)和[恐龙快打](http://127.0.0.1:4335/dino/)。新游戏采用 Capcom CPS-1 亚洲原版（Asia 921005）与原版标题封面，`wofa.zip` 的 15 项大小和 CRC 匹配 FBNeo。桌面验证选将，手机模拟用触屏确认选将后进入首关，横屏双指斜向加攻击和释放、改键保存、摇杆换边、画面切换及全屏通过。类型检查与单测 9 项通过，两个路径 Chromium 各 32 项通过，另验证统计及配置构建资源。默认构建已还原，待真机流畅度与公开发布。[接入说明](docs/wofa.md)

- 恐龙快打本机验收完成。[点击即玩](http://127.0.0.1:4335/dino/)从首页自动加载 FBNeo 的 CPS-1 World 930201 原版，16 个必要条目大小和 CRC 匹配官方驱动。实机屋顶封面与 ZIP 位于 Git 忽略的 `.local-assets/dino/`。桌面和手机模拟均进入首关，320 px 无横向溢出，390 px 竖屏及 844×390 横屏操作可见，双指斜向加攻击与取消释放、CRT 和全屏通过。类型检查及单测 9 项通过，两个路径的默认 Chromium 回归各 32 项通过，配置后的拳皇97实机及统计用例另 2 项通过。配置构建输出与本机两份资源逐字节一致。待手机真机体验与公开发布。[接入说明](docs/dino.md)
- 用户已确认线上统计生效。本轮说明 GitHub 工作流中的默认 Website ID、共用布局，以及浏览器加载脚本的顺序。仓库 Actions 变量可覆盖默认 ID。[访问统计配置](docs/analytics.md)
- 「有趣小站」访问统计已正式启用。`18c9177` 的 [Pages 发布](https://github.com/wangabing/funny-coll/actions/runs/48504092336)成功。Chromium 从正式首页进入俄罗斯方块，两次上报均携带正确的站点 ID 和页面路径，Umami 网关均返回 HTTP 200，游戏实测可开局和得分。类型检查、9 项单测、31 项浏览器回归及两种路径各 2 项统计用例通过。站长可在 [Umami 站点列表](https://cloud.umami.is/analytics/us/websites)查看报表。[接入说明](docs/analytics.md)
- 页面访问统计已接入 [Umami Cloud 配置](docs/analytics.md)。类型检查、默认构建浏览器回归 31 项和单测 9 项通过。启用模拟站点 ID 时，根路径及 Pages 子路径的两项统计用例均通过，覆盖首页与各游戏页，以及统计请求挂起和拦截后的开局与得分。正式站待配置站点 ID 并发布，届时核对后台实收数据。
- 小站当前方向是「有趣儿网站集合」。先从世界各地收集好玩、解压、有创意的网页，保持首页干净清晰，兼顾手机体验。候选亲自试玩，保留原作者和原站入口，适合站内复刻的项目可独立实现。下一步可从现有街机之外挑选少量互动网页丰富合集。
- 现阶段优先建设合集与打磨体验。运营草稿和托管与广告咨询留在本机交接。
- 拳皇97已上线：[正式试玩](https://fun.xiaozhan.info/kof97/?v=098def4)、[成功的 Actions](https://github.com/wangabing/funny-coll/actions/runs/48256730931)。经典封面和两份 ZIP 与发布文件逐字节一致。`098def4` 改为下载进度和 30 秒停滞超时；390 px Chromium 限速实测约 60 秒自动启动 Neo Geo MVS 原版，触屏工具按钮及暂停恢复通过。未改 DNS；本机需求与来源文档未提交，手机真机手感待用户体验。详见[部署记录](replica/deploy.md)。
- 拳皇97上线预检完成、等确认发布范围：类型检查、单测 9/9、根路径与 Pages 子路径构建及 Chromium 各 29/29 通过；正式站首页 200，`/kof97/` 尚为 404。默认产物不含两份 ZIP 或经典封面，私有文档未跟踪。用户要求线上试玩，需确认《拳皇97》三项资源可公开提供，或同意先上线自备文件版；未提交、推送或部署。[预检记录](replica/deploy.md)
- 拳皇97经典封面完成：[本机首页](http://127.0.0.1:4334/)和[试玩页](http://127.0.0.1:4334/kof97/)改用 SNK 官方街机标题截图（火焰和原版标志）。桌面 1366 px 与手机 320 px 均确认两页加载同一张图；类型检查、Pages 子路径构建和入口浏览器回归通过。本机图片未入仓库或构建产物；未部署。出处和配置见[接入记录](docs/kof97.md)。
- 拳皇97体验优化完成：[本机点击即玩](http://127.0.0.1:4334/kof97/)、[控制和画面说明](docs/kof97.md)。原创封面、独立街机台、八向触屏、可保存改键与左右手布局，原始像素/平滑/CRT。真实样本复验桌面及 390 px 手机模拟的自动加载、投币、暂停与画面，类型检查、单测 9/9、两条路径构建和 Chromium 各 29/29 通过。手机真机、实际扬声器和持续帧率待验证；未发布。
- 拳皇97本机样本验收完成：[仅本机试玩](http://127.0.0.1:4334/kof97/)。仓库外保留通过 CRC 的最小组合，路径、来源和 SHA-256 记录在不跟踪的本机文档。真实 FBNeo 加载 NGM-2320，两份 ZIP HTTP 200；Chromium 实测投币、选人、首回合 KO 和下一回合。未测试真机触控或扬声器，未提交、推送或部署。
- 拳皇97下载源扩查完成：发现三个 GitHub 仓库同时列出两份 ZIP，六个原始文件端点的 HEAD 都返回 200；仅核实目录、类型和大小，未下载完整文件或实测。本机研究文档按用户要求由 Git 忽略，未暂存、提交或推送；公开资料和站点保持不变。
- 拳皇97打开即玩（代码完成、资源待补）：[来源核查](docs/kof97-sources.md)确认 FC_ROMS 没有目标街机 ROM/BIOS，官方渠道未找到可独立获取及公开分发的两份 ZIP。[配置说明](docs/kof97.md)、[新版封面](public/games/kof97/cover.svg)已更新。类型检查、单测 9/9、根路径与 Pages 子路径 Chromium 各 27/27；合成 ZIP 冒烟验证显式打包、开发配置不外带和缺失回退。未接入真实样本或部署；下一步用用户提供的兼容 ROM/BIOS 实测对局后确认发布资源。
- 拳皇97（本机入口完成）：[本机页面](http://127.0.0.1:4329/kof97/)、[街机接入记录](docs/kof97.md)。类型检查、单测 9/9、根路径与 Pages 子路径构建和 Chromium 各 25/25 通过。真实 FBNeo WASM 能拒绝目录结构正确但内容无效的样本，测试确认无上传或第三方请求。待提供 `kof97.zip` 与 `neogeo.zip` 完成实机验收；未部署或配置自动加载。
- 魂斗罗触屏八向已上线：[手机试玩](https://fun.xiaozhan.info/contra/?v=7d9e511)，发布提交 `7d9e511`。[Actions](https://github.com/wangabing/funny-coll/actions/runs/48221876123) 的双路径检查、制品与部署全部成功；线上 Chromium 手机模拟验证首关、按住 B 时从右滑到右上、以及松手释放。两条路径的本地浏览器测试各 22/22、单测 9/9，类型检查与构建通过。待用户在 iOS/Android 真机确认手感，详见[部署记录](replica/deploy.md)。
- 第一阶段已收尾（2026-12-09）：[阶段成果](docs/phase-1.md)记录正式入口、发布基线 `4f8a94b`、测试与待办。第二阶段未启动；本轮只更新文档，未重新构建或部署。
- 《魂斗罗》已公开上线：[正式游戏](https://fun.xiaozhan.info/contra/)。用户确认仅本游戏美版卡带及封面许可已另行处理，`bb0d634` 接入资源，`4f8a94b` 稳定首关回归。两组 CI、制品上传与部署在 [Actions](https://github.com/wangabing/funny-coll/actions/runs/48046816757) 全部通过；线上封面和卡带 HTTP 200 且与原件相同，Chromium 从首页进入自动加载并实测首关，390 px 首页卡片未溢出。保留原创回退和本机文件选择；`docs/prompt.md` 未提交，线上返回 404。
- Pages 已上线：[正式站](https://fun.xiaozhan.info/)，[成功运行](https://github.com/wangabing/funny-coll/actions/runs/48042850835)的两组检查、制品上传和部署全部通过。`82ed2e7` 拆分上传和部署并升级官方动作；`6841549` 修复偶发轻触丢失，本地根路径重复测试 80/80、单测 8/8、类型检查及构建通过。线上 HTTPS 首页和两个游戏页面 HTTP 200，Chromium 实测俄罗斯方块可开局，红白机原创卡带画面有输入响应。
- 域名：`fun.xiaozhan.info` 的 CNAME 指向 `wangabing.github.io`。曾因未开启 Pages 导致 `configure-pages` 失败，后续绑定和 HTTPS 已在成功部署后验证。未更改 DNS。
- 本机恢复完成：`docs/prompt.md` 已从私有备份恢复，Git 内容摘要与归档前的提交一致，文件仍被忽略且未被跟踪。本机与正式站现使用相同的静态卡带入口，开发不再依赖专用本机端点。
- 公开仓库清理：原始记录与 16 张第三方参考图已在仓库外私有备份，图像逐字节确认后从工作树移除。公开文档已脱敏，公开入口标为「红白机模拟器 · 自备卡带」，本机预览不变。已验证本仓库以后使用 GitHub 隐私邮箱。类型检查、单测 8/8、双路径构建和双路径 Chromium 各 19/19 均通过；复验了配置卡带的本机预览。
- 推送恢复：HTTPS 推送鉴权失败，改用已通过 GitHub 验证的现有 SSH 密钥。仅本仓库的 `origin` 已改为 SSH，普通推送成功。未重写历史。
- 首页命名与实机封面已完成：[本机首页](http://127.0.0.1:4329/)及子页用「俄罗斯方块」「魂斗罗」，分类为「经典小游戏」「街机动作」。本机封面是美版丛林第一关实机截图，保存在[卡带旁](README.md)；公开构建仍用原创插画。实际 Chromium 1366/320 px 验证了封面和两跳转，类型检查、根路径浏览器 19/19、启用本机卡带环境变量的静态构建通过，构建产物没有截图或本机端点。未部署。
- 首页封面 14 已完成：[落格](public/tetris-cover.svg)和[红白机](public/nes-cover.svg)两张原创 16:9 封面已接入[合集](http://127.0.0.1:4329/)；[条目清单](src/data/games.ts)要求每个游戏配置封面。实际开发地址的[桌面](replica/design/screens/catalog-covers-desktop.png)和[手机](replica/design/screens/catalog-covers-mobile.png)截图已复核；Astro 类型检查、两种构建、根路径 Chromium 19/19、Pages 前缀封面 1/1 通过，未改游戏或卡带，未部署。后续新增条目时按[组件约定](replica/design/components.md)提供独立封面。
- 红白机 11–13：[本机预览](http://127.0.0.1:4329/contra/)与正式站均自动载入指定卡带。界面有三档尺寸、全屏、实体按键反馈及本机文件选择，见 [README](README.md)。
- [引擎兼容矩阵](replica/contra/engine-matrix.md)：美版继续 JSNES 3.1.0，日版 Mapper 23、欧版 PAL 优先实测 Nestopia UE，FCEUmm 备选、Mesen CE 做桌面对照；三份卡带摘要匹配上游。未安装候选内核或测试 WASM 性能。下一步验证真机输入和扬声器、首关完整流程及日/欧候选；商用卡带未核实分发授权，不随公开站发布。
- [资源指南](docs/game-resources.md)包含发行商目录、版本校验和开源模拟器测试工具。
- 开发新小游戏时先查[资源指南](docs/game-resources.md)，按候选目录、在线对照、版本校验和模拟器测试选用资源。
- 「红白机」已完成最小可玩版：[本地试玩](http://127.0.0.1:4328/contra/)、[架构](replica/contra/architecture.md)、[构建记录](replica/contra/build-log.md)。JSNES 3.1.0 已用原创卡带验证 256×240 画面、双人键盘、触屏、暂停、重置和 PCM；可在本机载入 `.nes`，不上传或随站分发原作。
- [卡带使用范围](replica/contra/rom-source.md)、[兼容性调研](replica/contra/recon.md)与[功能矩阵](replica/contra/features.csv)区分公开功能和实测边界。
- 当前工作：《落格》掌机外观与按键反馈已优化。实体键座与键帽分层、按键有下沉行程、增加内凹 LCD 和机壳细节；规则和键位不变。
- 当前阶段：`/replica-test` 本地 Chromium 验收完成，基线提交 `5c388a0`。上一轮开发地址因 Vite 预打包返回 504 导致无法启动，已修复；另修复键鼠焦点、未初始化状态和短屏布局，并按用户反馈向原版掌机布局靠近。
- 本地试玩：[合集](http://127.0.0.1:4328/) / [落格](http://127.0.0.1:4328/tetris/)。已验证保持开发服务运行时构建、刷新仍能玩；不要用旧的 4327 地址。
- 下一步：正式站已上线；真机 Safari/Android、触屏手感和扬声器仍待验。测试命令见 [验收计划](replica/test-plan.md)。
- 长期要求：使用独立实现及原创或明确授权素材；不带入第三方标志、联系方式、推广或独立下载链接。
- 边界：正式站点为 `https://fun.xiaozhan.info/`，本项目不管理其他站点或域名。

## 工作记录

| 日期 | 阶段 | 成果与验证 |
| --- | --- | --- |
| 2026-12-10 | 三国志 II | [本机试玩](http://127.0.0.1:4335/wofa/)及[配置说明](docs/wofa.md)。亚洲原版自动加载、金色标题封面与首关触屏通过。 |
| 2026-12-10 | 恐龙快打 | [本机试玩](http://127.0.0.1:4335/dino/)与[配置说明](docs/dino.md)。World 930201 自动加载、实机封面、手机横竖屏和双指控制已验收。两条路径 Chromium 回归各 32 项通过。 |
| 2026-12-09 | 拳皇97体验优化 | [控制台](src/arcade/controls.ts)、[验收](tests/browser/arcade.spec.ts)；真实样本验证桌面和手机模拟视口，双路径 Chromium 各 29/29。 |
| 2026-12-09 | 拳皇97本机样本 | 5 个候选的 Git blob 和 ZIP 完整性通过，按 FBNeo 必需成员和体积择优；[仅本机试玩](http://127.0.0.1:4334/kof97/)用真实 MVS 样本验证至首回合 KO 和下一回合。 |
| 2026-12-09 | 拳皇97自动加载与封面 | [接入说明](docs/kof97.md)；同源自动加载、失败回退和新版封面通过双路径 Chromium 各 27/27，真实内容待验证。 |
| 2026-12-09 | 拳皇97本机接入 | [接入记录](docs/kof97.md)、[浏览器回归](tests/browser/arcade.spec.ts)；桌面和 320 px 手机首屏截图已检查，双路径 Chromium 各 25/25。没有真实 ROM/BIOS，未验证对局或发布。 |
| 2026-12-09 | 八向触控上线 | [部署记录](replica/deploy.md)；八向触控、双拇指组合与释放已通过正式站 Chromium 模拟，真机待验。 |
| 2026-12-09 | 第一阶段收尾 | [阶段成果](docs/phase-1.md)汇总两款游戏首发、双路径 CI 与线上验收；真机体验待补验。 |
| 2026-12-08 | 调研 | [报告](replica/recon.md)、[功能矩阵](replica/features.csv)。桌面和手机触屏模拟试玩；确认桌面暂停后刷新恢复、堆顶后重开。 |
| 2026-12-08 | 架构 | [架构文档](replica/architecture.md)。Astro + TypeScript 静态输出、GitHub Actions → Pages，无后端；用第三方 `tetris-toolkit@0.1.0`，已用发行包验证开局、移动、硬降、消行、续玩和重开。 |
| 2026-12-08 | 交接 | 用户要求每轮成果和任务写入文件，以便中断后恢复。已写入 [仓库指引](AGENTS.md)；今后每轮和每个关键检查点更新本文件。 |
| 2026-12-08 | 设计 | [组件规范](replica/design/components.md)、[设计变量](replica/design/tokens.json)、[本地组件预览](replica/design/index.html)。36 组对比度检查无 AA 失败；Playwright 验证桌面和两个手机尺寸的布局、触控、状态切换及键盘焦点。预览不运行方块规则，不发布。 |
| 2026-12-08 | 构建 | [构建记录](replica/build-log.md)、[功能矩阵](replica/features.csv)、[生产截图](replica/clone-screens/)。键盘/触屏完整游玩与续玩已验收；规则单测及桌面、手机 Chromium 测试通过。 |
| 2026-12-08 | 验收与修复 | [验收计划](replica/test-plan.md)、[问题与证据](replica/bugs.md)、[新版截图](replica/clone-screens/S01-mobile.png)。两条构建路径各 12/12，5 个规则用例通过；本机 WebKit 驱动在打开页面前出错，未代替真机验收。 |
| 2026-12-08 | 掌机 UI 打磨 | [桌面截图](replica/clone-screens/S01.png)、[手机截图](replica/clone-screens/S01-mobile.png)。根路径 Chromium 13/13、规则用例 5/5；新增键帽行程、释放和固定命中区域回归。实际试玩地址完成触屏开局和落块验证。 |
| 2026-12-08 | 魂斗罗调研 | [独立调研目录](replica/contra/)：4 个界面状态、7 条流程，另抽样 FC、街机、GBA、DOS、Flash。手机模拟见标题、关卡、工具菜单和三空槽；参考截图不发布。本轮无应用代码、部署或 DNS 变更。 |
| 2026-12-08 | NES 最小可玩版 | [构建记录](replica/contra/build-log.md)。单测 8/8、根路径浏览器 16/16、Pages 前缀 NES 3/3；另验证实际试玩 URL。未部署。 |
| 2026-12-08 | 卡带来源 | [来源核查](replica/contra/rom-source.md)。正式发行的北美 NES 版已确认；未找到官方独立 ROM 下载。本次仅核查资料和默认加载路径，未改播放器。 |
| 2026-12-08 | 兼容性 | [版本与使用范围](replica/contra/rom-source.md)和[引擎矩阵](replica/contra/engine-matrix.md)记录 NES 地区、Mapper 和时序差异。 |
| 2026-12-08 | 补充资源 | [资源指南](docs/game-resources.md)汇总公开的版本资料、测试工具与素材许可入口。 |
| 2026-12-08 | 资源指南 | 将通用链接、版本核对和实际试玩验收步骤汇总到 [docs/game-resources.md](docs/game-resources.md)，README 提供入口；《魂斗罗》具体样本记录仍在独立文档。 |
| 2026-12-08 | 恢复与复核 | 恢复完成并核对[资源指南](docs/game-resources.md)。旧 UI 改动曾撤回，重建通过、既有 NES Chromium 测试 3/3。 |
| 2026-12-08 | 红白机试玩 | [构建记录](replica/contra/build-log.md)、[引擎兼容矩阵](replica/contra/engine-matrix.md)。按用户确认的 11–13 需求完成窗口及按键、仅本机自动加载和按卡带版本选型；公开构建未引入卡带或新内核。 |
| 2026-12-08 | 首页封面 | [封面与布局约定](replica/design/components.md)、[浏览器回归](tests/browser/acceptance.spec.ts)。两张原创封面在 1366 px 和 390 px 开发预览正确渲染，320 px 防溢出及 Pages 前缀加载通过。 |
| 2026-12-08 | 首页文案与实机封面 | [条目清单](src/data/games.ts)、[本机配置](README.md)。替换公开名称与分类，本机显示丛林首关实机画面，静态构建继续使用原创图。 |
| 2026-12-08 | 公开内容清理 | [项目说明](README.md)、[兼容性与使用范围](replica/contra/rom-source.md)。移出内部资料与参考图，核对两种构建和浏览器回归；未来提交身份已本地设置，远端历史未改。 |

可共享的交接摘要随相关任务提交。本机证据路径记录在本机的 `handoff.local.md`。
