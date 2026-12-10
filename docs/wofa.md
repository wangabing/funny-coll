# 三国志 II

`/wofa/` 通过同源 FBNeo 运行 Capcom 1992 年的 CPS-1 亚洲原版（Asia 921005）。画面按街机 4:3 比例显示，原始帧为 384×224。本机试玩的首页和加载页共用实机片头的金色「三國誌 II」封面。[FBNeo 驱动](https://github.com/finalburnneo/FBNeo/blob/master/src/burn/drv/capcom/d_cps1.cpp)

## 本机试玩

把完整的 `wofa.zip` 和可选的 `classic-cover.jpg` 放入 `.local-assets/wofa/`，启动开发服务器后从首页进入即可自动加载。也可以使用 `WOFA_LOCAL_ASSET_DIR` 指定目录，或在页面手动选择 ZIP。完整 ZIP 包含亚洲版程序和共用图像、声音在内的 15 个条目。正式构建通过 `WOFA_PUBLISH_ASSET_DIR` 配置资源。

## 操作

标题出现后，按 `V` 投币、`Enter` 开始。过场结束后用方向选人，按攻击确认。游戏中用方向键或八向摇杆移动，`X` 攻击、`Z` 跳跃。齿轮菜单支持改键、摇杆换边、音量、原始像素、平滑和 CRT。设置存储在当前浏览器，工具栏提供暂停、重启和全屏。

本机 Chromium 已验证从首页启动，触屏投币、选将并进入第一关，横屏双指输入、松手释放以及刷新后恢复键位也通过。实际手机帧率待验证。
