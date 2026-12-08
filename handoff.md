# funny-coll 工作交接

## 最新检查点

- 当前阶段：`/replica-build` 已完成两页本地实现；首发必做 12/13，实际 Pages 发布待完成。详见[构建记录](replica/build-log.md)。
- 本地试玩：[合集](http://127.0.0.1:4327/) / [落格](http://127.0.0.1:4327/tetris/)。重启后用 `pnpm dev` 重新启动。
- 下一步：`/replica-test` 做真机 Safari/Android 和音效验收，之后配置 Pages 与 `fun` 的 DNS。软件测试用 Node.js 24；本地命令及发布步骤见 [README](README.md)。
- 长期要求：完整盘点并重建参考站的公开页面及功能，排除原网站联系方式、收款信息和推广等对方资料。按 clean-room 流程使用原创界面，不复制源码或未授权素材。
- 边界：只开发本站。正式 URL 为 `https://fun.xiaozhan.info/` 和 `/tetris/`；根域、`www`、`tool`、`lab` 不在本仓库范围。未推送发布或修改 DNS。

## 工作记录

| 日期 | 阶段 | 成果与验证 |
| --- | --- | --- |
| 2026-12-08 | 调研 | [报告](replica/recon.md)、[功能矩阵](replica/features.csv)、[参考截图](replica/screens/)。桌面和手机触屏模拟试玩；确认桌面暂停后刷新恢复、堆顶后重开。矩阵含 13 项首发必做，截图不发布。 |
| 2026-12-08 | 架构 | [架构文档](replica/architecture.md)。Astro + TypeScript 静态输出、GitHub Actions → Pages，无后端；用第三方 `tetris-toolkit@0.1.0`，已用发行包验证开局、移动、硬降、消行、续玩和重开。 |
| 2026-12-08 | 交接 | 用户要求每轮成果和任务写入文件，以便中断后恢复。已写入 [仓库指引](AGENTS.md)；今后每轮和每个关键检查点更新本文件。 |
| 2026-12-08 | 设计 | [组件规范](replica/design/components.md)、[设计变量](replica/design/tokens.json)、[本地组件预览](replica/design/index.html)。36 组对比度检查无 AA 失败；Playwright 验证桌面和两个手机尺寸的布局、触控、状态切换及键盘焦点。预览不运行方块规则，不发布。 |
| 2026-12-08 | 构建 | [构建记录](replica/build-log.md)、[功能矩阵](replica/features.csv)、[生产截图](replica/clone-screens/)。键盘/触屏完整游玩与续玩已验收；规则单测及桌面、手机 Chromium 测试通过。 |

本文件保存在工作区；它不会自动提交或异地备份。重新进入任务时先看本节和工作树，再打开相应成果文件。
