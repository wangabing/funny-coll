# funny-coll
有趣网站合集

现有项目包括[俄罗斯方块](/tetris/)、[魂斗罗（美版）](/contra/)、[超级马里奥](/mario/)、[拳皇97](/kof97/)、[恐龙快打](/dino/)、[三国志 II](/wofa/)和[仙剑奇侠传](/pal/)。

开发新条目前可查阅[小游戏资源指南](docs/game-resources.md)和[游戏接入与验收](docs/game-integration.md)。

## 本地开发

使用 Node.js 24 和 pnpm 9：

```sh
pnpm install --frozen-lockfile
pnpm dev
```

合集入口为 `/`，游戏位于 `/tetris/`。桌面用方向键、空格、P（暂停）、R（重玩）和 S（音效）；手机直接操作屏幕按键。

《魂斗罗》和《超级马里奥》从合集进入后自动读取原版卡带。标题出现后用 Enter 或 START 开局。默认方向键移动，Z 对应 A，X 对应 B，Shift 对应 SELECT。手机直接用虚拟手柄，桌面可在「按键设置」配置两组键位。音符图标打开原作声音。[NES 原作与复测](docs/nes.md)

合集也提供《坦克大战》《冒险岛》《超级大金刚》和《合金弹头》的原作入口，覆盖 FC、SFC 和 Neo Geo。各游戏的版本与开局复测见[四款经典游戏接入记录](docs/classic-console.md)。

《双截龙2》采用 FC 日版，标题页选择人数后用 START 确认，A 和 B 分别朝右、朝左出招。 [版本与开局复测](docs/nes.md#双截龙2)

街机游戏使用 FBNeo，默认开发服务和正式站均有已入库的 ROM。下载失败时可以选择兼容的本机 ZIP。[拳皇97](docs/kof97.md) · [恐龙快打](docs/dino.md) · [三国志 II](docs/wofa.md)

《仙剑奇侠传》自动准备 DOS 原版，进入后点「开始游戏」即可。仍可导入 DOS 或 98 柔情篇的自备 ZIP。[仙剑接入说明](docs/pal.md)

## 验证

```sh
pnpm check
pnpm test
pnpm build
pnpm exec playwright install chromium
pnpm test:browser
```

两次构建与浏览器检查可以分别设置 `SITE_BASE=/` 和 `SITE_BASE=/funny-coll`，验证自定义域及 GitHub Pages 项目路径。对同一轮构建与浏览器检查使用相同的值。

若 macOS 后台任务在创建空白页前遇到 `SIGTRAP` 和电源通知注册错误，可从已登录的桌面终端进入本项目，运行 `pnpm browser:desktop`。在后台会话的项目目录里执行它打印的命令，可在末尾追加 `tests/browser/slow-roads.spec.ts`。仅在桌面终端也能正常启动 Chromium 时适用。

该命令启动独立的 Chromium，仅监听本机随机端口。连接文件只对当前用户可读，属于临时凭据，请勿分享。按 Ctrl+C 或等待 15 分钟即可关闭。平常直接使用 `pnpm test:browser`，无需启动这个实例。

首页和内容页的访问指标及 Umami Cloud 开启方法见[访问统计](docs/analytics.md)。

## 发布

在 GitHub 仓库的 **Settings → Pages** 将发布源设为 **GitHub Actions**。工作流会检查两种路径并在 `main` 上发布 `dist/`。配置 Custom domain `fun.xiaozhan.info` 后，在 DNS 将 `fun` 的 CNAME 指向 `wangabing.github.io`；证书就绪后开启 **Enforce HTTPS**。不更改根域或其他子域名。

本站的网页和播放器为独立实现，与参考项目或游戏发行商无隶属关系。随站提供的游戏卡带和封面不属于项目代码的 MIT 许可。运行依赖和图标许可见发布产物中的 `third-party-notices.txt`。进度见 [handoff.md](handoff.md)。
