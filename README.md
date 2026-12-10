# funny-coll
有趣网站合集

现有项目包括[俄罗斯方块](/tetris/)、[魂斗罗（美版）](/contra/)、[拳皇97](/kof97/)、[恐龙快打](/dino/)和[三国志 II](/wofa/)。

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

打开 `/dino/` 可玩《恐龙快打》CPS-1 街机原版（World 930201）。将 `dino.zip` 放在 `.local-assets/dino/` 后，本机开发页面从首页进入便会自动加载。键盘用方向键移动，`X` 攻击、`Z` 跳跃，`V` 投币、`Enter` 开始。手机用八向摇杆和攻击、跳跃键。[恐龙快打接入说明](docs/dino.md)

打开 `/wofa/` 可玩《三国志 II》CPS-1 亚洲原版（Asia 921005）。本机开发页面从 `.local-assets/wofa/` 自动读取完整的 `wofa.zip` 和实机封面。键位与《恐龙快打》相同，各游戏的改键和画面偏好分别保存。[三国志 II 接入说明](docs/wofa.md)

正式站这两款游戏会自动下载原版 ZIP 并启动。下载失败时，可在页面选择本机的 `dino.zip` 或 `wofa.zip`，然后点「启动」。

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
