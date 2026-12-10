# GitHub Pages 部署记录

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
