# 创意实验构建记录

| 页面 | 日期 | 状态 | 结果 |
| --- | --- | --- | --- |
| C01 首页目录 | 2026-12-24 | 完成 | 左侧分类导航、右侧折叠分组和两个互动实验入口已保留。 |
| C02 Silk | 2026-12-24 | 原站副本完成 | 复制原始 HTML、CSS、Canvas 脚本、字体和图片到 `public/replicas/silk/`，本地绘制和控制栏已验证。 |
| C03 Song Maker | 2026-12-24 | 原站副本完成 | 复制原始入口、构建脚本、图标、乐器图和音频采样到 `public/replicas/song-maker/`，本地网格点击和播放已验证。 |
| C04 Slow Roads | 2026-12-25 | 本地生产副本接入 | 接入约 13.9 MiB 本地生产目录和独立 `/slow-roads/` 路由，移除原站外部跳转，WebGL 驾驶回归通过。 |
| Earth | 2026-12-24 | 已删除 | 已从实验数据、首页、页面、封面、样式和浏览器回归中移除。 |

本轮不再把自制 Canvas 或自制编曲 UI 当作原站复刻。两个 Astro 路由仅承载本地副本，让原始页面自己的布局、事件和音频逻辑运行在本地。

验证结果是 `pnpm check` 0 errors、0 warnings、0 hints，`SITE_BASE=/funny-coll/ pnpm build` 生成 43 页。用户授权 ZIP 已替换到本地副本，Slow Roads 的入口和本地同源路径返回 200。桌面会话恢复后，两种部署路径均通过 6 项回归。

已知差异是原站 Silk 自带少量缺少 alt 和 label 的无障碍问题，Song Maker 在没有 Web MIDI 权限的自动化浏览器里会输出权限提示。两者都不影响画布绘制和音频播放流程。

本次交接复测补充了 `Song Maker` 入口的相对 `<base>` 路径，解决 `SITE_BASE=/funny-coll/` 部署时副本内部资源仍指向域名根部的问题。根路径和 `/funny-coll/` 子路径构建均通过，静态服务器核对两个入口及关键脚本、音频和图标均为 HTTP 200。Chromium 已经通过桌面终端启动并复测。系统 Chrome 和 WebKit 未复测。
