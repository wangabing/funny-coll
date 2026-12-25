# 创意实验设计约定

这轮以原站副本的真实布局和交互为基线。Astro 外层只负责路由承载，Silk 和 Song Maker 的内部组件由各自本地副本控制。

## 首页

- 桌面为左侧固定目录，内容区在右侧。
- 中小屏变成可横向浏览的分类带。
- 互动实验分组包含两个入口，使用原生 `details` 和 `summary` 折叠。

## Silk 副本

- 黑色全屏 Canvas 由原始 Silk 脚本绘制。
- 初始状态保留中心生成画、标题和提示文字。
- 完成第一笔后显示左侧 New、Share、Fullscreen、Save Picture、Controls、Undo。
- Controls 打开原始颜色盘、旋转对称、Mirror across center 和 Spiral towards center。
- 右侧保留 About 和原始作品说明，下载缩略图在绘制后出现。

## Song Maker 副本

- 上方是整屏旋律 Canvas，下方是鼓组 Canvas。
- 顶部保留返回、移动工具、Song Maker 标题、Restart 和 About。
- 底部保留 Play、Marimba、Electronic、Tempo、Mic、Settings、Undo 和 Save。
- 音频由本地复制的原始采样文件提供，构建脚本通过本地 base 路径加载。

## 本地副本边界

- 运行文件位于 `public/replicas/silk/` 和 `public/replicas/song-maker/`。
- 入口移除了统计、Cookie 和社交脚本注入，避免本地试玩访问第三方服务。
- Earth 的样式、页面和交互已删除，不再属于本轮组件系统。
