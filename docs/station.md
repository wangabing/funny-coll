# 准点进站与精选互动网页

《准点进站》是一款 45 秒的原创单指游戏。首页进入后点开始，车头接近黄色停车线时点停车。每列车可以尝试一次，越接近停车线得分越高。后半局车速增加。结算后可立即重开，本机最佳成绩在浏览器保存，切到后台时暂停。桌面支持使用 Tab 在控件间移动并用 Enter 或空格操作。

从[目录](../src/data/games.ts)进[游戏页](../src/pages/station/index.astro)，配套[浏览器逻辑](../src/station/browser.ts)和[原创封面](../public/games/station/cover.png)。按[接入模板](game-integration.md)在两种站点路径验证，手机从首页进入，单指完成一局、再玩一次，刷新核对最佳成绩。浏览器回归可运行 `pnpm test:browser tests/browser/station.spec.ts`。

首页精选推荐 Patatap。触屏或键盘触发图形和声音，作品含闪烁画面，推荐卡内注明作者 Jono Brandel 与 Lullatone。体验在新标签页打开，原页面保留。[条目](../src/data/featured.ts) · [Patatap](https://patatap.com/)
