# 第一阶段收尾：小游戏合集首发

收尾日期：2026-12-09。正式站：[fun.xiaozhan.info](https://fun.xiaozhan.info/)。发布基线：[`4f8a94b`](https://github.com/wangabing/funny-coll/commit/4f8a94b01a2fb8941e57054415c6cea0eb0b8bd2)。

## 已交付

| 入口 | 成果 |
| --- | --- |
| [合集首页](https://fun.xiaozhan.info/) | 两个游戏可直接进入，桌面并排、手机单列。俄罗斯方块使用原创棋盘封面；魂斗罗使用美版首关实机封面。 |
| [俄罗斯方块](https://fun.xiaozhan.info/tetris/) | 键盘和触屏操控，支持暂停、重玩、本机续玩、纪录和难度设置。 |
| [魂斗罗（美版）](https://fun.xiaozhan.info/contra/) | 点击后自动加载卡带，按 Enter 或 START 开局。支持键盘与触屏、三档画面大小、全屏和本机换卡带；自动加载失败时回退到原创演示。 |

Astro 静态构建由 [GitHub Actions](../.github/workflows/pages.yml) 发布到 GitHub Pages，无需应用后台。默认路径和 `/funny-coll/` 项目路径均有浏览器检查。发布只包含本阶段指定的游戏素材；原始需求和其余调研素材不进入构建。

## 验收与证据

- 本地：类型检查及两种静态构建通过，单测 8/8，两种路径的 Chromium 回归各 21/21；调整后的首关用例额外重复通过 3/3。
- CI：[首发成功运行](https://github.com/wangabing/funny-coll/actions/runs/48046816757)的两组检查、制品上传和部署均成功。
- 正式站：HTTPS 下实测俄罗斯方块可开局、魂斗罗自动加载并进入丛林第一关；封面与卡带均返回 HTTP 200，且与发布原件逐字节相同。390 px 首页卡片未溢出；仅本机保留的 `docs/prompt.md` 在线上返回 404。

## 后续待办

真机 iOS Safari 和 Android Chrome 的触屏、全屏及扬声器体验仍待验。魂斗罗的完整关卡、双人和存档功能不列为首发已验收；日版和欧版仍按[引擎兼容矩阵](../replica/contra/engine-matrix.md)评估。没有启动第二阶段改动。

后续从 [交接记录](../handoff.md)、[开发与发布说明](../README.md) 和[小游戏资源指南](game-resources.md)接续。
