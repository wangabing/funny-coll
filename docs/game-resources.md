# 小游戏资源指南

开发新条目前先区分两种目标：在本机验证原版卡带，或重做一个可公开发布的网页小游戏。两者可以使用同一份试玩参考，但文件来源与发布授权要分别核查。

## 找游戏

| 资源 | 推荐用法 |
| --- | --- |
| [KONAMI 经典游戏合集](https://www.konami.com/games/50th/ac/contra/jp/ja/) | 从发行商的正式目录确认游戏名、机种与地区。同名条目可能是 FC 家用版或街机版。 |
| [js13kGames](https://js13kgames.com/) | 为非模拟器项目找体量小、浏览器即玩的玩法参考。试玩可访问不代表源码、音乐和图像可复用，按作品分别核对。 |

## 查版本

| 资源 | 推荐用法 |
| --- | --- |
| 发行商目录，例如 [KONAMI《魂斗罗》合集](https://www.konami.com/games/50th/ac/contra/jp/ja/) | 先确认官方发行名称、机种和地区，例如 NES 北美家用版与街机原版是两个条目。官方商品页不是独立 ROM 下载入口。 |
| [No-Intro DAT-o-MATIC](https://datomatic.no-intro.org/) · [Libretro 收录的 NES DAT](https://github.com/libretro/libretro-database/blob/master/metadat/no-intro/Nintendo%20-%20Nintendo%20Entertainment%20System.dat) | 用卡带数据的 SHA-1 匹配地区及修订；带 iNES 头与无头数据各自对照对应条目。目录只有版本和校验资料，不是授权凭证。 |

常查字段：机种、地区、修订、Mapper、NTSC/PAL，以及计算摘要时是否去掉头部。Mapper 是否支持、时序是否正确，还要看现用模拟器版本和实测。

## 测模拟器

| 资源 | 推荐用法 |
| --- | --- |
| [nes-test-roms](https://github.com/christopherpow/nes-test-roms) | 按问题选测试卡带，分别复核 CPU 指令、PPU、APU、时序和 Mapper；结合每项说明判断结果。 |
| [SingleStepTests NES6502](https://github.com/SingleStepTests/65x02/tree/main/nes6502) | 调试 CPU 实现时对照单条指令执行前后的寄存器和内存；不是可直接在网页播放器里加载的卡带。 |
| [240p Test Suite Mini](https://github.com/pinobatch/240p-test-mini) | 使用项目的 NES 版测试图检查画面边界和缩放。项目声明 GPL-2.0-or-later；若分发测试程序，先核对相应义务。 |
| [Mesen CE](https://github.com/nesdev-org/MesenCE) · [JSNES](https://github.com/bfirsh/jsnes) | 同一卡带可在桌面 Mesen CE 对照，再回到本站 JSNES 检查兼容性。桌面帧率、声音和输入表现不能代替浏览器或手机真机验收。 |

本站用 [JSNES 驱动红白机播放器](../replica/contra/architecture.md)，键盘和触屏共用输入映射。测试卡带通过后，仍需用目标游戏完成标题、开局和代表性关卡，并检查实际输入与音画。

## 重做网页小游戏

- [Phaser 官方示例](https://phaser.io/oss/examples)：需要精灵动画、场景或物理时，先用相关示例验证，再决定引擎。简单规则游戏可沿用[《落格》架构](../replica/architecture.md)，把规则、渲染和输入分开。
- [OpenGameArt 授权说明](https://opengameart.org/content/faq)：找原创项目可用的像素图、音效和音乐。按作品页核对许可、作者及署名要求，优先找明确标为 CC0 的素材，避免把搜索结果或预览图视为可用素材。

## 接入前核对

1. **锁定目标。** 记下参考试玩 URL、游戏名、机种、地区和修订，以及希望保留的玩法、按键和音画表现。
2. **记录来源。** 有 ROM 时记录仓库与固定提交、文件名、SHA-1 匹配项、Mapper 和时序。素材则记录作者、来源 URL、许可和署名要求。
3. **验证真实流程。** 在实际试玩地址完成开局、移动和一个代表性关卡或回合，再测桌面键盘、手机触屏和音频。分别记录测试卡带、目标游戏、手机模拟与真机的结果。
4. **分开验证和发布。** 本地研究文件保存在仓库外，不放进 `public/`、`dist/` 或 Git。线上只发布项目原创或有明确发布授权的内容；固定提交与校验值不能代替授权。
