# 《魂斗罗（美版）》卡带来源核查

日期：2026-12-08。目标是重现 YIKM 条目 4137 的北美版 NES 对局，不再以原创测试卡带启动成功代替原作验收。

| 核查项 | 结论与证据 |
| --- | --- |
| 本站默认内容 | 公开构建的[播放器](../../src/nes/player.ts)默认加载自制卡带「信号场」，不含原作。用户可在浏览器选择自己的文件；本机开发预览另可按 [README](../../README.md) 指定已核对的美版并自动启动。 |
| 原站 | [YIKM 试玩页](https://www.yikm.net/play?id=4137)公开提供在线游玩。在[已观察的界面](recon.md)未找到公开提供的独立 `.nes` 下载或导出入口，也未找到权利人的再分发许可；未检查游戏文件或请求链。 |
| 官方版本 | [KONAMI 官方合集详情](https://www.konami.com/games/50th/ac/contra/jp/ja/)将 `CONTRA` 标为 NES 北美家用移植版，区别于街机原版。[Steam](https://store.steampowered.com/app/1018020/Contra_Anniversary_Collection/)和 [Nintendo](https://www.nintendo.com/us/store/products/contra-anniversary-collection-switch/)的发行商品页均列 `Contra (NA)` 和 `Contra (Arcade)`，但未提供独立 `.nes` 下载或说明可以导出。 |
| GitHub | 使用[官方仓库搜索 API](https://docs.github.com/en/rest/search/search#search-repositories)按仓库名称与描述查询 `"Contra Anniversary Collection" KONAMI` 和 `"Contra" NES KONAMI authorized`，两个查询均返回 0 项。仅说明本次未找到可核实的官方独立发布，不等于 GitHub 没有相关文件。未下载或检查来源不明的 ROM。 |

**下一次验收：**先在浏览器选择已合法取得的北美 NES/NTSC 卡带文件，不要求传文件或加入仓库。看到原作标题并能实际进入第一关后，再比对按键、持续帧节奏、画面和音频。与参考站完全相同的发行修订尚未确认。若加载失败，记录页面提示、设备、浏览器和版本信息；本地试玩和网页公开分发分别处理。

## 本地下载与验证

2026-12-08 从第三方 [FC_ROMS 固定提交](https://github.com/zdg-kinlon/FC_ROMS/tree/ec4aa000413488c3d95f6aeb69adcfd57adb6b7d/ROM)选取七个文件，保存到本机临时目录 `/tmp/funny-coll-nes.wJDhCy`，未进入 Git、网站静态目录或发布包。查询时该仓库 147 Star、36 Fork；无法核实单文件下载次数，也未核实分发授权。

七个文件的 iNES 头与 [Libretro 收录的 No-Intro](https://github.com/libretro/libretro-database/blob/master/metadat/no-intro/Nintendo%20-%20Nintendo%20Entertainment%20System.dat) 的规范头不同；以下 SHA-1 均指去掉 16 字节 iNES 头后的卡带数据，并与目录对应的 `.unh` 项匹配。

| 本地文件 | 无头数据 SHA-1 | 当前播放器核验 |
| --- | --- | --- |
| `Contra (USA).nes` | `979494e7869ac7ab4815fdbd1dc99f893f713fbf` | 浏览器加载，确认原版标题与 `STAGE 1 JUNGLE` 开场；音画和整关仍待验。 |
| `Contra (Japan).nes` | `be9dd65be8db897978dd34533dd3a037784a8ee9` | JSNES 3.1.0 不支持 Mapper 23。 |
| `Probotector (Europe).nes` | `999aca2dfdbdcc164ddab12282290247f4ce21e1` | 内核能出图，但欧版 PAL 时序未验；旧 iNES 头未标 PAL。 |
| `Super C (USA).nes` | `b630af147818fa61a1b45551f35c4fb4bc1357aa` | 内核连续输出 220 帧。 |
| `Super Mario Bros. (World).nes` | `facee9c577a5262dbe33ac4930bb0b58c8c037f7` | 内核连续输出 220 帧。 |
| `Battle City (Japan).nes` | `65185a71dbbc4c2be3cdb80182b10f761d75e848` | 内核连续输出 220 帧。 |
| `Rockman 2 (Japan).nes` | `3e9dc769e1b63e73834786ec7fe9ede7e706c72f` | 内核连续输出 220 帧。 |

用户已将卡带另存到 `~/Documents/game/funny-coll-nes.wJDhCy`；当前开发预览使用其中的美版，移动后重新核对无头 SHA-1 一致。复验仍用固定来源和上述摘要，不要把本地文件纳入发布产物。其余版本的帧输出仅为冒烟检查，不代表实际对局或玩法已经验收。

通用资源和新游戏验收步骤见[小游戏资源指南](../../docs/game-resources.md)。
