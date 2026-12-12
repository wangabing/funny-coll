# 小站访问统计

Umami Cloud 的站长后台提供整站或按页面筛选的指标。首页路径是 `/`，游戏页分别是 `/station/`、`/tetris/`、`/contra/`、`/kof97/`、`/dino/` 和 `/wofa/`。使用共用布局的新页面会自动纳入统计。

| 指标 | 含义 |
| --- | --- |
| PV | 页面浏览次数。同一人多次打开或刷新页面会累计。 |
| UV | 所选时段的独立访客估算值。跨设备访问可能分别计数。 |
| Visits | 访问会话数。一次访问可以包含多个页面浏览。 |
| 来源、设备 | 查看用户从哪里进入，以及手机和桌面等设备的访问占比。 |

统计脚本在页面加载后异步启动，URL 查询参数和锚点从页面路径中排除，浏览器开启「请勿跟踪」或 Global Privacy Control 时跳过。游戏内嵌播放器独立运行，本站的用户操作、本机卡带和存档均保留在原来的游戏流程。统计会受到脚本拦截和访客提前离开的影响，适合观察趋势。[Umami 跟踪配置](https://umami.is/docs/tracker-configuration)

## 正式站配置

Pages 正式构建默认使用「有趣小站」的公开 Website ID。在 Umami 的站点列表打开报表，按页面路径查看首页和各游戏页的访问数据。[Umami 站点列表](https://cloud.umami.is/analytics/us/websites)

需要更换统计站点时，在 GitHub 仓库 **Settings → Secrets and variables → Actions → Variables** 设置 `PUBLIC_UMAMI_WEBSITE_ID` 为新 ID，再运行 **Check and publish Pages**。设置为 `off` 后重新部署可停用统计。[Umami 接入说明](https://umami.is/docs/collect-data)

开发环境、未配置站点 ID 的构建、其他域名以及街机游戏的内嵌播放器均跳过统计。

## 加载与开局

| 事件 | 口径 |
| --- | --- |
| `game_ready` | 方块完成初始化、NES 控制可用或街机已运行并开放控制。 |
| `game_load_error` | 本次页面访问的首个加载失败，记录失败阶段。 |
| `game_start` | 方块从待机或结算进入一局，或《准点进站》开始首局。 |
| `game_start_attempt` | NES 输入 START 或街机开始键，表示尝试开局。 |

事件附游戏标识。加载事件的 `load_ms` 从游戏页导航开始计时，基线测量另记录从首页点击开始的时间。模拟器事件按情况记录 `source`，其中 `bundled` 为站内资源，`local` 为浏览器本机选择，`demo` 为 NES 回退卡带。仅发送来源类别。

每个事件名在一次页面访问中至多发送一次，暂停、继续或重复按键沿用该访问的记录。加载失败后重试成功可以同时出现失败和就绪。统计脚本异步到达后发送已记录事件，保留原有的域名、DNT 和 GPC 行为。

按游戏路径的 PV 作为就绪率和开局率的分母，设备维度使用 Umami 的设备筛选。方块查看确认开局，模拟器查看尝试开局。需要定位就绪后的开局步骤时，可另用就绪次数作为参考分母，选择相同时间、路径和设备范围。

## 内容与渠道

`game_complete` 表示《准点进站》完成一局，`game_replay` 表示结算后点击再玩一次。两者各在一次页面访问中至多发送一次。完局率以开始事件数为分母，重玩率以完局事件数为分母。`curated_open` 记录精选原站入口的点击，附 `entry` 标识。

推广链接可用 `utm_source=zhihu`、`xiaohongshu`、`douyin` 或 `wechat_channels`。只有列出的来源值进入 `campaign` 字段。带来源的落地页记录 `campaign_visit`，同一标签页后续访问沿用该来源。统计脚本尚未加载时，到访事件保留到同一标签页的下一次站内导航。报表对比渠道时使用相同观察时段。确认实际发帖时间和计数后，与完局、重玩、评论反馈一起复盘。
