# funny-coll
有趣网站合集

现有项目：[俄罗斯方块](/tetris/)与[魂斗罗](/contra/)。

开发新条目前可查阅[小游戏资源指南](docs/game-resources.md)。

## 本地开发

使用 Node.js 24 和 pnpm 9：

```sh
pnpm install --frozen-lockfile
pnpm dev
```

合集入口为 `/`，游戏位于 `/tetris/`。桌面用方向键、空格、P（暂停）、R（重玩）和 S（音效）；手机直接操作屏幕按键。

红白机 `/contra/` 默认运行内置原创卡带「信号场」；文件夹按钮可在浏览器选择本机 NTSC `.nes` 文件。右上方可切换三档画面尺寸，偏好保存在本机。桌面 P1 用方向键、Z（A）、X（B）、Enter（Start）和 Shift（Select）；P2 用 WASD、F、G、E、Q。手机用虚拟手柄。

要在本机开发预览中自动启动已核对的《魂斗罗》美版，可指定仓库外的卡带路径：

```sh
CONTRA_DEV_ROM="$HOME/Documents/game/funny-coll-nes.wJDhCy/Contra (USA).nes" \
  pnpm dev --ignore-lock --host 127.0.0.1 --port 4329
```

打开 <http://127.0.0.1:4329/contra/>，等游戏标题出现后按 Enter 或 START。卡带旁的 `contra-cover.png` 可作为本机首页封面；缺少截图时保留原创插画。这两个本机入口和文件都不进入静态构建。卡带文件缺失或摘要不符时回退到「信号场」。见[引擎兼容矩阵](replica/contra/engine-matrix.md)。

## 验证

```sh
pnpm check
pnpm test
pnpm build
pnpm exec playwright install chromium
pnpm test:browser
```

两次构建与浏览器检查可以分别设置 `SITE_BASE=/` 和 `SITE_BASE=/funny-coll`，验证自定义域及 GitHub Pages 项目路径。对同一轮构建与浏览器检查使用相同的值。

## 发布

在 GitHub 仓库的 **Settings → Pages** 将发布源设为 **GitHub Actions**。工作流会检查两种路径并在 `main` 上发布 `dist/`。配置 Custom domain `fun.xiaozhan.info` 后，在 DNS 将 `fun` 的 CNAME 指向 `wangabing.github.io`；证书就绪后开启 **Enforce HTTPS**。不更改根域或其他子域名。

原版 [react-tetris](https://chvin.github.io/react-tetris/) 仅作功能参考。设计与参考截图不进入发布产物；运行依赖和图标许可见发布产物中的 `third-party-notices.txt`。进度见 [handoff.md](handoff.md)。
