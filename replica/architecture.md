# 架构：funny-coll 与首发方块游戏

输入：[调研报告](recon.md)、[功能矩阵](features.csv)。

范围：合集首页 P01 和单人游戏 S01；桌面、手机使用同一个网页。只发布 `fun.xiaozhan.info`，不管理根域、`www`、`tool` 或 `lab`。

## 技术栈

| 层 | 选择 | 理由 |
| --- | --- | --- |
| 站点 | Astro 静态输出 + TypeScript | 构建为目录式 HTML；首页不加载游戏脚本，每个项目可直接访问，新增条目不需要服务端路由。 |
| 界面 | Astro 模板、CSS、游戏页浏览器脚本 | 棋盘是固定 10×20 的 2D 网格，无摄像机、滚屏或物理场景。复用固定的 DOM 棋盘单元；HUD 和按键使用原生 HTML，不依赖 React、Phaser 或 Canvas。 |
| 游戏规则 | 固定 `tetris-toolkit@0.1.0`（MIT），只经游戏适配层调用 | 第三方无界面 TypeScript 库处理重力、旋转、碰撞、锁定、消行、出块和序列化。浏览器构建使用 ESM；打包时保留许可证声明。 |
| 工具与测试 | Node.js 24 LTS、pnpm 锁文件、Astro 类型检查、Node.js 内置测试运行器、Playwright | 固定 CI 与本地版本；单测用固定种子和可控时钟，浏览器测试针对实际静态产物。 |
| 数据与服务 | 合集条目随代码构建；续玩与偏好用浏览器本地存储 | 零数据库、账号、后台任务和第三方运行时服务。 |
| 发布 | GitHub Actions → GitHub Pages | 测试通过后只上传 `dist/`，不需要长期运行的服务器。 |

游戏库验证：在临时目录直接运行 npm 发行包，验证了 ESM 导入、立即开局、平移、硬降、预置棋盘消一行、暂停后 JSON 恢复、继续、堆顶与重开。版本较早，固定依赖并补契约测试；暂未验证浏览器打包或真机上的手感。

**规则取舍：**首发只开放 Marathon 单人模式，显示一个后继块，不开放换块、联机或排位。按用户要求完整覆盖公开玩法，规则适配层采用原作者公布的 `100/300/700/1500` 消行奖励和每 20 行升一级，方块运动和碰撞继续由规则库负责。未获验证的额外细节见[构建记录](build-log.md)。

## 页面与接口

公网只有两个页面入口，均为匿名静态 GET。F01–F08 是同一页内的本地动作，不发请求。无 Webhook 或定时任务。

| 方法 / 正式路径 | 谁可访 | 输入 | 输出 | 流程 |
| --- | --- | --- | --- | --- |
| `GET /` | 所有访客 | 无 | `dist/index.html`，展示项目并指向游戏 | F09 |
| `GET /tetris/` | 所有访客 | 无 | `dist/tetris/index.html`、独立游戏脚本与样式；游戏内有返回合集链接 | F01–F09 |

由 `src/pages/index.astro` 和 `src/pages/tetris/index.astro` 生成。合集只读一个小型 `src/data/games.ts` 条目列表。新增项目时增加一个路由及其条目，检查 slug 唯一、链接目标存在；不为首个游戏提前引入插件系统。暂停、结束、重开不另设 URL，未知路径由 Pages 返回 404，不用 SPA 回退。

## 游戏与浏览器状态

规则适配层独占引擎实例，向渲染输出棋盘、活动块、下一块、分数、行数、级别和页面阶段。引擎内部高度为 40，仅渲染底部 20 个可见行；活动块按同一偏移裁剪。UI 只读输出，按需更新变化的格子和数值；不读取规则库私有状态或反向修改棋盘。一局从待机到游戏中，可暂停/继续，堆顶后保留上轮结果供查看。主动重玩回待机，下一次主键才开局。

| 本地动作 | 输入 | 合同及流程 |
| --- | --- | --- |
| `startOrDrop` | 空格、触屏主键 | 待机或结束时开局；对局时硬降。一次按压只触发一次，不用长按跳过结算。F01、F02、F06 |
| `left/right/softDrop` | 左右下箭头、对应虚拟按键 | 统一按下/释放事件；由引擎控制连发，忽略键盘自动重复。真机验证短按软降也能下移，不能只支持长按。F02 |
| `rotate` | 上箭头、虚拟旋转键 | 顺时针旋转；每次按压一次。F02 |
| `togglePause` / `reset` | P / R、各自的虚拟按键 | 暂停不推进模拟；重玩丢弃当前局。F03、F07 |
| `resumeSaved` / `setStartOptions` / `toggleSound` | 恢复入口、待机设置、S 或音效按钮 | 建议项；存档恢复、开局参数和声音不进入规则循环。F04、F05、F08 |

游戏只在前台未暂停时由 `requestAnimationFrame` 驱动 `tick(deltaMs)`，限制单帧补时；暂停/隐藏时冻结驱动，恢复时清空时间基准，禁止补算后台时间。已验证规则库会忽略消行动画中的 `pause`，因此暂停由会话层统一冻结时钟，不能仅调用引擎的暂停接口。手动暂停不会因标签页重新可见而解除。

输入层负责虚拟键的指针捕获、冲突按键优先级和释放；`pointerup`、`pointercancel`、失去捕获、窗口失焦、页面隐藏或离开游戏时均释放。有限范围阻止方向键和主键滚动，不拦截链接、表单控件或浏览器快捷键。消行动画期间释放可能被引擎忽略，须在回到可输入状态时与当前按键集合对齐。对重玩/卸载清理旧实例的调度和监听。

### 数据模型

服务器表数 **0**，无 SQL 迁移或服务端访问规则。浏览器本地存储仅由同源页面访问；不含身份信息，不上传，也不跨设备同步。不同游戏使用独立键。

| 对象 | 位置与结构 | 约束 |
| --- | --- | --- |
| `DemoEntry` | 构建期：`slug`、`title`、`category`；从 slug 派生路由 | 唯一 slug，静态只读。 |
| `Round` / `Piece` | 游戏库运行时：棋盘、活动块、队列、分数、行数、级别、时序 | 规则库是唯一权威；浏览器界面只读投影。 |
| `LocalState` | 建议项，`localStorage["funny-coll:tetris"]`：`version`、`bestScore`、`lastScore`、`soundEnabled`、`startingRows`、`startingLevel`、可空 `roundSnapshot` | 一份带版本的存档和偏好；快照内容来自引擎公开的序列化 API，适配层清除长按等瞬时输入。 |

只在对局发生有效变化时节制写入，暂停、切后台和离页时尽力保存最新快照，不逐帧写入。读取时检查版本、字段和棋盘/方块，恢复后先停在暂停态，由访客主动继续；新局、重玩或结束时不能复活上一局。禁用存储、容量不足、无效或旧版本存档时退回内存和新局。多标签页不做同步，后写入的有效快照覆盖旧快照。

## 发布与验收

1. 在 PR 检查安装锁文件、类型、规则契约测试与构建；以生产产物跑浏览器冒烟测试。向 `main` 合并后，在相同检查通过时用 `actions/configure-pages`、`actions/upload-pages-artifact` 和 `actions/deploy-pages` 发布到 `github-pages` 环境。构建只读仓库，部署任务才持有 `pages: write` / `id-token: write`，部署串行。
2. 在仓库 **Settings → Pages** 选择 **GitHub Actions**。未绑定域名时，`site` 为 `https://wangabing.github.io`，`base` 为 `/funny-coll`；绑定后，`site` 为 `https://fun.xiaozhan.info` 且无项目路径前缀。用 Pages 配置提供的站点 URL 和路径驱动构建，开发默认根路径；导航和静态资源按同一 base 生成，CI 覆盖根路径与项目前缀两种模式。
3. 仅在实际发布阶段配置仓库的 Custom domain：`fun.xiaozhan.info`，然后在 DNS 添加 `fun CNAME wangabing.github.io`（无仓库名、无路径）。Actions 出版不依赖 `public/CNAME` 文件。证书可用后开启 **Enforce HTTPS**，重新构建并验证 HTTPS、`/`、`/tetris/` 直达和刷新，以及游戏资源无 404。不得修改其他主机名的记录。
4. 规则测试覆盖碰撞边界、固定种子消行、堆顶和结束重开。浏览器覆盖首页进出、桌面与触屏开局、暂停及释放后的移动停止；上线前实测窄屏 iOS Safari 和 Android Chrome 的双手操作、页面滚动、屏幕高度变化。只有项目产出的自有图标、预览和音效可进入 `dist/`；调研截图和文档不发布。

## 实现顺序

| 阶段 | 页面 / 路由 | 完成条件 |
| --- | --- | --- |
| A. 最小可玩流程 | P01 `/`、S01 `/tetris/`；无数据库 | 首页入口与返回，固定棋盘、下一块、键盘和触屏均可开局并完成移动/落下/结束/重开；静态构建产出两个真实 HTML 入口。 |
| B. 首发必做与发布准备 | P01、S01；同两条路由 | 补齐暂停、重玩、HUD、窄屏布局、输入取消、构建和 Actions 部署；对照 13 项必做逐项验收，核验 Pages HTTPS 与深链接。 |
| C. 建议项 | S01；同一路由，浏览器存储 | 切后台冻结、长按手感、版本化续玩、最高分保留、难度与原创音效。原版精确规则对齐单独评估；不修改表格来掩盖差异。 |
| D. 后续优化 | 按具体反馈决定；不预建额外页面 | 可选时钟、多语言、外围按键，或按后续调研重新排序。 |

首要风险：窄屏的短按/长按与异常释放；冻结后恢复、消行动画和存档的一致性；Pages 两种路径模式下的资源和深链接。下一步：`/replica-design`，先定合集的原创视觉与掌机控制布局，再开工阶段 A。

参考：[Astro GitHub Pages 发布指南](https://docs.astro.build/en/guides/deploy/github/)、[GitHub Pages 自定义域名](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)、[tetris-toolkit 包与说明](https://www.npmjs.com/package/tetris-toolkit/v/0.1.0)。
