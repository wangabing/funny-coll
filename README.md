# funny-coll
有趣网站合集

现有项目：[俄罗斯方块](/tetris/)、[魂斗罗（美版）](/contra/)和[拳皇97](/kof97/)。

开发新条目前可查阅[小游戏资源指南](docs/game-resources.md)。

## 本地开发

使用 Node.js 24 和 pnpm 9：

```sh
pnpm install --frozen-lockfile
pnpm dev
```

合集入口为 `/`，游戏位于 `/tetris/`。桌面用方向键、空格、P（暂停）、R（重玩）和 S（音效）；手机直接操作屏幕按键。

打开 `/contra/` 会自动加载《魂斗罗》美版，等游戏标题出现后按 Enter 或 START。加载失败时回退到原创卡带「信号场」；文件夹按钮仍可在浏览器读取自备的 NTSC `.nes` 文件。右上方可切换三档画面尺寸。桌面 P1 用方向键、Z（A）、X（B）、Enter（Start）和 Shift（Select）；P2 用 WASD、F、G、E、Q。手机用虚拟手柄。

正式站打开 `/kof97/` 会自动加载《拳皇97》MVS 原版（NGM-2320）。默认本机开发构建也可手动选择 FBNeo 兼容的 `kof97.zip` 和 `neogeo.zip`，再点「启动」。压缩包不需要解压，手动选择的文件由浏览器在本机读取。自动加载配置、版本范围及验证方法见[街机接入记录](docs/kof97.md)。

## 验证

```sh
pnpm check
pnpm test
pnpm build
pnpm exec playwright install chromium
pnpm test:browser
```

两次构建与浏览器检查可以分别设置 `SITE_BASE=/` 和 `SITE_BASE=/funny-coll`，验证自定义域及 GitHub Pages 项目路径。对同一轮构建与浏览器检查使用相同的值。

首页和内容页的访问指标及 Umami Cloud 开启方法见[访问统计](docs/analytics.md)。

## 发布

在 GitHub 仓库的 **Settings → Pages** 将发布源设为 **GitHub Actions**。工作流会检查两种路径并在 `main` 上发布 `dist/`。配置 Custom domain `fun.xiaozhan.info` 后，在 DNS 将 `fun` 的 CNAME 指向 `wangabing.github.io`；证书就绪后开启 **Enforce HTTPS**。不更改根域或其他子域名。

本站的网页和播放器为独立实现，与参考项目或游戏发行商无隶属关系。随站提供的游戏卡带和封面不属于项目代码的 MIT 许可。运行依赖和图标许可见发布产物中的 `third-party-notices.txt`。进度见 [handoff.md](handoff.md)。
