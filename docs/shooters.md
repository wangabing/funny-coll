# 经典射击的三款播放器

首页将尚未入库的游戏标为「原作需本机文件」。本地选择的文件只在浏览器中读取。构建时按下表查找随站资源，找到对应版本后自动启动，下载失败时可重试或选择本机文件。缺件时不发送原作下载请求。

| 页面 | 发布文件 | 接入目标与待验收内容 |
| --- | --- | --- |
| [日落骑士](../src/pages/ssriders/index.astro) | `release-assets/ssriders/ssridersebd.zip` | 街机 2P EBD，完整非拆分包，包含 10 个必需文件。分别投币、选人、双人射击和跳跃，击败首领。MD 对战版未接入。 |
| [荒野大镖客](../src/pages/gunsmoke/index.astro) | `public/games/gunsmoke/gunsmoke.nes` | Gun.Smoke 美版 131088 字节。按 [UNROM 和无头数据](../src/nes/gunsmoke.ts)校验。单人验证左右斜射、直射、通缉令和首领。 |
| [Twinkle Star Sprites](../src/pages/twinspri/index.astro) | `release-assets/twinspri/twinspri.zip` | MVS，9 个必需文件。默认复用《合金弹头》已入库的 `neogeo.zip`，可改选本地 BIOS。双人完成一局、确认胜负与重开。 |

[版本来源](classic-game-queue.md#射击游戏版本依据) · [街机成员、大小和 CRC32](../src/arcade/archives.ts) · [双人键位](../src/arcade/cabinet.ts)

## 可直接玩的原创练习

缺少原作时，可点「玩原创练习」使用同一组按键。三张插画封面、练习的图案和声音为独立制作。练习单局 30 秒，结束后按开始重开。练习不会上报原作就绪或开局。街机的一号用方向键、X 和 Z，二号用 WASD、G 和 F，按二号射击即可加入。触屏操作一号。

| 练习 | 操作 |
| --- | --- |
| 落日靶场 | X 射击、Z 跳跃，双人打中高低靶后合计得分。 |
| 三向靶场 | 方向键移动，X 左射、Z 右射，两键同按或触屏点「直射」。 |
| 双星竞速 | 双方各守一侧，X 射击、Z 散射，比较命中数。 |

## 复测

在 Node 24 下运行 `pnpm check` 和 `pnpm test`。使用同一 `SITE_BASE` 依次运行 `pnpm build` 和 `pnpm test:browser tests/browser/shooters.spec.ts`，分别覆盖根路径与 `/funny-coll`。[单测](../tests/shooters.test.ts)检查版本拦截、射击方向和练习结算。[浏览器用例](../tests/browser/shooters.spec.ts)从首页进入，在桌面与 320 像素触屏模拟中检查本机选包、练习命中、暂停及返回。已有随站包时改查原作启动。

当前三款原作文件均未入库，以上原作关卡和对局未实测。原作上线前仍需记录实际文件的 SHA-256，按[接入与验收](game-integration.md)核对提示、双人、真机与正式站文件。
