# 恐龙快打

`/dino/` 使用项目现有的 EmulatorJS 4.2.3 与 FBNeo，在 4:3 街机画面中运行 Capcom 原版（World 930201）。原始帧为 384×224。参考站用来对照入口与操作，游戏页的内核与配置资源通过本站加载。[参考试玩](https://www.yikm.net/play?id=5334) · [FBNeo 驱动](https://github.com/finalburnneo/FBNeo/blob/master/src/burn/drv/capcom/d_cps1.cpp)

## 本机试玩

将 `dino.zip` 与可选的 `classic-cover.jpg` 放在 `.local-assets/dino/`。直接运行开发服务，或用 `DINO_LOCAL_ASSET_DIR` 指定其他目录。单个原版 ZIP 即可启动。缺少自动加载配置，或下载失败时，页面提供本机文件选择。

```sh
pnpm dev --host 127.0.0.1 --port 4335
```

首页和加载画面共用 16:9 封面，本机当前使用首关屋顶的实机截图。正式构建按 `DINO_PUBLISH_ASSET_DIR` 读取配置，开发资源目录由 Git 忽略。

## 操作

- 方向键或八向摇杆移动，`X` 攻击、`Z` 跳跃，`V` 投币、`Enter` 开始。手机的攻击和跳跃独立于摇杆，可边移动边出招。
- 齿轮菜单可改键、恢复默认、交换摇杆位置、调整音量和切换原始像素、平滑、CRT。偏好保存在当前浏览器。工具栏提供暂停、重启、声音和全屏。

在桌面及手机模拟视口验证了自动加载、投币、选人和首关。390 px 竖屏及 844×390 横屏的操作区均完整显示，横屏通过双指输入和释放检查，320 px 视口无横向溢出。真机触感和持续帧率待实测。
