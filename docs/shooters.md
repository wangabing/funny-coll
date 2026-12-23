# 经典射击的三款播放器

三款原作已放入发布目录。玩家从首页进入后会自动校验并启动，下载失败时可重试或选择本机文件。浏览器仍支持从 `resources/` 对应的本机文件生成预览，缺件时不发送原作下载请求。

| 页面 | 发布文件 | 接入目标与待验收内容 |
| --- | --- | --- |
| [日落骑士](../src/pages/ssriders/index.astro) | `release-assets/ssriders/ssridersebd.zip` | 街机 2P EBD，合并父集后包含 10 个必需文件。浏览器实测投币、开始、移动、射击、跳跃和返回。MD 对战版未接入。 |
| [荒野大镖客](../src/pages/gunsmoke/index.astro) | `public/games/gunsmoke/gunsmoke.nes` | Gun.Smoke 美版 131088 字节。按 [UNROM 和无头数据](../src/nes/gunsmoke.ts)校验。浏览器实测 START、移动、射击、暂停和返回。 |
| [Twinkle Star Sprites](../src/pages/twinspri/index.astro) | `release-assets/twinspri/twinspri.zip` | MVS，9 个必需文件。默认复用《合金弹头》已入库的 `neogeo.zip`。浏览器实测投币、开始、移动、射击和返回。 |

## 已入库版本

| 发布文件 | 字节数 | SHA-256 |
| --- | ---: | --- |
| `release-assets/ssriders/ssridersebd.zip` | 2320974 | `7a99a7757c9638f6929b6d07b2031efb40180075bee24d4c930f3831d308ac2f` |
| `public/games/gunsmoke/gunsmoke.nes` | 131088 | `4ad9629a2bacc158a7f50975869c7dfe533567ae399a5bdc5df2240286df259f` |
| `release-assets/twinspri/twinspri.zip` | 9071838 | `f9e5bbddd2882d544f177982c34c7a00440a450a4d2f6de947f8485ffe184ce1` |

《日落骑士》原始 EBD ZIP 只有两个变体程序文件，FBNeo 还需要父集共用文件。发布 ZIP 由本机 EBD 文件和已核对的 `ssriders.zip` 父集按驱动清单合成，浏览器收到的是完整 10 文件包。

[版本来源](classic-game-queue.md#射击游戏版本依据) · [街机成员、大小和 CRC32](../src/arcade/archives.ts) · [双人键位](../src/arcade/cabinet.ts)

## 可直接玩的原创练习

缺少原作时，可点「玩原创练习」使用同一组按键。三张插画封面、练习的图案和声音为独立制作。练习单局 30 秒，结束后按开始重开。练习不会上报原作就绪或开局。街机的一号用方向键、X 和 Z，二号用 WASD、G 和 F，按二号射击即可加入。触屏操作一号。

| 练习 | 操作 |
| --- | --- |
| 落日靶场 | X 射击、Z 跳跃，双人打中高低靶后合计得分。 |
| 三向靶场 | 方向键移动，X 左射、Z 右射，两键同按或触屏点「直射」。 |
| 双星竞速 | 双方各守一侧，X 射击、Z 散射，比较命中数。 |

## 复测

在 Node 24 下运行 `pnpm check`、`pnpm test` 和 `pnpm build`。浏览器回归使用 `pnpm test:browser tests/browser/shooters.spec.ts tests/browser/shooters-full.spec.ts`，覆盖根路径与 `/funny-coll` 的自动加载、触屏命中、原作推进、二号输入、暂停及返回。[单测](../tests/shooters.test.ts)检查版本拦截、射击方向和练习结算。[浏览器用例](../tests/browser/shooters.spec.ts)检查三款入口与练习回退。[完整原作流程](../tests/browser/shooters-full.spec.ts)检查三款原作的代表性持续对局。[原作复测脚本](../scripts/verify-shooters.mjs)从首页走投币、开始、移动、射击、暂停和返回，支持桌面及 320 像素触屏模拟。

三款均已完成浏览器自动加载和代表性可控流程。完整首关、双人一局、手机真机和正式站部署仍需分别补验，不能把当前浏览器模拟当作真机结果。
