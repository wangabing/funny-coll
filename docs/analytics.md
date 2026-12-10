# 小站访问统计

Umami Cloud 的站长后台提供整站或按页面筛选的指标。首页路径是 `/`，游戏页分别是 `/tetris/`、`/contra/`、`/kof97/`、`/dino/` 和 `/wofa/`。使用共用布局的新页面会自动纳入统计。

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
