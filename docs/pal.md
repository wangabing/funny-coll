# 仙剑奇侠传接入

从合集进入 [仙剑奇侠传](../src/pages/pal/index.astro)。把同一版安装目录中的 MKF、M.MSG、WORD.DAT 等数据打成 ZIP，在浏览器选择后点「开始游戏」。文件名大小写均可，游戏数据可以直接放在 ZIP 根目录，也可以放在同一个子目录。ZIP 上限 192 MiB，解压的游戏数据上限 320 MiB。资源在浏览器解压，无上传接口。[原作发行](https://store.steampowered.com/app/1546570/)

## 操控与存档

- 方向键移动，Enter 或空格确认，Esc 打开菜单。触屏可用方向、菜单和确认。游戏内「系统」→「存档」后，可从标题画面继续。
- 顶栏「设置」可以改键、切换原始像素或平滑、交换触屏方向键和动作键的位置。偏好随浏览器保留，也可恢复默认。读完开场对话后，从卧房红色屏风的缺口进入走廊，沿走廊往左触发二楼剧情。走木楼梯到大堂，找李大娘领取门口交谈任务。
- 最近成功导入的 ZIP 保存在当前站点的 IndexedDB。游戏内存档写入后由引擎同步至浏览器。DOS 与 Windows 版使用独立的存档目录。「下载存档」导出当前版本的 RPG 存档 ZIP。恢复时把 RPG 文件放回同版资源目录后重新打包，已有同槽存档优先。
- 浏览器存储不可用时可以游玩，离开前可下载存档。站点或端口变化会使用相应浏览器来源自己的存储。

## 主线攻略

游戏页的「主线攻略」收录从余杭客栈到拜月决战的 12 章路线提示。可按地点、人物、道具搜索，多个关键词用空格隔开。攻略文本参照本机 DOS 原作脚本和对白整理，沿用已实走的客栈路线。

已核对的 DOS 版用 `SSS.MKF` 的 SHA-256 识别剧情脚本。通过 SDLPAL 的 `LogLevel=1` 和 `Module.print` 读取指定剧情节点，触发后显示一条下一步提示，可点「查看本章」展开对应攻略。搜索状态由玩家控制。读档后遇到下一个已标记事件才会显示提示，其他资源版本可手动查阅。[章节与匹配表](../src/pal/guide.ts) · [SDLPAL 日志源码](https://github.com/sdlpal/sdlpal/blob/366bc366cbfa0b34c66b0c19171ab05d1643adfd/script.c)

用 DOS 新档实走，提示依次更新为从卧房出去、等客商对话后下楼、找门口的醉道士。之后的节点根据原作脚本整理，待逐段实走确认。

## 本机预览和发布

开发服务器在 `.local-assets/pal/pal.zip` 存在时提供本机试玩样本。建议用 `pnpm dev --host 127.0.0.1`，打开 `/pal/` 后点「开始游戏」。本机首页和试玩页优先使用 `.local-assets/pal/classic-cover.webp`，取自 DOS 版群山、飞鹤和书法标题的开场画面。两项本机资源均由 Git 忽略。生产构建使用引擎、原创封面与自备资源入口。

引擎资源位于 [public/pal/v3.0.2025.0616](../public/pal/v3.0.2025.0616/)。JS、WASM 和映射文件来自原样发布包，其 SHA-256 为 `aeae550aabe13c8d6fe1386ec7b802ef1ecb3952ffaeb854690149a8e0c80814`。源码标签指向 `366bc366cbfa0b34c66b0c19171ab05d1643adfd`，上游构建使用 Emscripten 4.0.7 和固定的 SDL 源码子模块。 [发布包](https://github.com/sdlpal/sdlpal/releases/tag/v3.0.2025.0616) · [固定版本源码](https://github.com/sdlpal/sdlpal/tree/366bc366cbfa0b34c66b0c19171ab05d1643adfd) · [上游构建](https://github.com/sdlpal/sdlpal/blob/366bc366cbfa0b34c66b0c19171ab05d1643adfd/.github/workflows/emscripten.yml) · [许可证](../public/pal/v3.0.2025.0616/LICENSE)

## 复测

分别设置 `SITE_BASE=/` 和 `SITE_BASE=/funny-coll`，运行 `pnpm build` 和 `pnpm test:browser --grep 'PAL '`。[自动化验收](../tests/browser/pal.spec.ts)覆盖首页入口、同源 WASM、ZIP 导入、键位与画面设置、手机尺寸的主线攻略搜索和存档提示。可检查 `dist/games/pal/` 中的封面资源，并确认构建没有 `preview.zip`。

本机 DOS 样本在 390×844 Chromium 触屏模拟下通过客栈开场、角色移动与菜单。测试写入第一槽并导出 183,488 字节的 `1.rpg`，刷新后从标题画面读档，恢复的客栈画面和角色位置与保存时逐像素一致。首战、98 柔情篇原作、音频和手机真机待验证。

新版从 DOS 新游戏实走卧房、二楼走廊、大堂和门口，读到了李大娘交代的任务和醉道士对话。另载入原作后续存档核对其他地图。出客栈买虾的前置步骤已查到原作对白，尚未在同一新档里连续走完全段。

## 复用 PC 播放器

新游戏可以使用 [PcGamePlayer](../src/components/PcGamePlayer.astro)，传入标题、封面、画面尺寸及控件配置。用 [mountPcControls](../src/pc/controls.ts) 接收逻辑按键，使用该游戏独立的偏好键。扩展游戏专用提示时填写 `guide` 插槽。[SDLPAL 适配](../src/pal/browser.ts)示范了如何把按键映射到引擎、启动后启用控制和导出存档。不同引擎可以接入其自己的启动及存档接口。
