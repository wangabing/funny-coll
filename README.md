# funny-coll
有趣网站合集

首个游戏：[落格](/tetris/)。

## 本地开发

使用 Node.js 24 和 pnpm 9：

```sh
pnpm install --frozen-lockfile
pnpm dev
```

合集入口为 `/`，游戏位于 `/tetris/`。桌面用方向键、空格、P（暂停）、R（重玩）和 S（音效）；手机直接操作屏幕按键。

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
