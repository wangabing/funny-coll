# 拳皇97 · 来源核查

核查日期：2026-12-09。目标是本站 [FBNeo 播放器](kof97.md)所用的 Neo Geo MVS 原版 `kof97`（NGM-2320），不是 AES 家用版、FC 仿制版或官方移植软件的安装包。

## 旧 FC 合集

按本项目初始提交 `9e33b29` 的来源记录，通过 GitHub Git Trees API 核对 `FC_ROMS` 的固定提交 `ec4aa00`。递归结果未截断，共 3,489 个目录及文件条目。游戏文件为 1,933 个 `.nes` 和 264 个 `.fds`；唯一的 `.rom` 是 Nestopia 附带的 Famicom Disk System `disksys.rom`（8,192 字节）。目录既没有 ZIP，也没有 `kof97`、`King of Fighters`、`拳皇`、`Neo Geo`、`NGM-2320` 或 `232-p1` 名称命中。该提交没有本站所需的 Neo Geo 游戏集或 BIOS，按常见名称也未发现同名 FC 仿制版。本次只读取目录元数据，未下载游戏或 BIOS。

## 官方发行

| 发行 | 核查结果 |
| --- | --- |
| [HAMSTER 的 ACA NEOGEO（Switch）](https://www.nintendo.com/us/store/products/aca-neogeo-the-king-of-fighters-97-switch/) · [SNK 的 ACA NEOGEO 移动版](https://www.snk-corp.co.jp/us/games/acaneogeo/kof97/) | 官方街机复刻成品，面向相应设备安装游玩；商品页不提供独立的 `kof97.zip` 或 `neogeo.zip`。 |
| [SNK 的 GLOBAL MATCH](https://www.snk-corp.co.jp/us/games/kof97gm/) · [Steam](https://store.steampowered.com/app/702120/THE_KING_OF_FIGHTERS_97_GLOBAL_MATCH/) | 面向 PS4、PS Vita 和 Windows 的数字发行，新增联网对战和画廊等内容；Steam 上是付费的完整 Windows 游戏。未发现商品页提供原版 ROM 或 BIOS。 |
| [GOG 的 GLOBAL MATCH](https://www.gog.com/en/game/the_king_of_fighters_97_global_match) | Windows 数字版，标明 DRM-free、游玩无需激活或联网，并保留 SNK 版权。是官方 PC 安装版候选，但未购买检查，商品页也未说明安装包里有可直接用于 FBNeo 的原版游戏集和 BIOS。DRM-free 不等于可公开分发。 |

## 兼容性与发布

- [FBNeo 的 KOF97 驱动](https://github.com/finalburnneo/FBNeo/blob/6e8f5f608ed70e963f5884dddf12955a4ee2e688/src/burn/drv/neogeo/d_neogeo.cpp#L6220)列出 MVS `kof97` 的 13 个游戏条目。其中 `232-p1.p1` 为 1,048,576 字节，CRC32 `7db81ad9`；AES `kof97h` 则是 `232-pg1.p1`，CRC32 `5c2400b7`。[默认 MVS BIOS](https://github.com/finalburnneo/FBNeo/blob/6e8f5f608ed70e963f5884dddf12955a4ee2e688/src/burn/drv/neogeo/d_neogeo.cpp#L1659)的 `sp-s3.sp1` 为 131,072 字节，CRC32 `91b64be3`；其余必要 BIOS 文件见[街机接入记录](kof97.md)。校验的是解压后条目，不是 ZIP 文件本身；校验匹配不能证明授权。
- 在已核查的官方渠道中，未找到公开供应这两份独立文件、承诺可从商用安装包提取兼容文件，或允许随第三方网站再分发的说明。[Steam 订户协议](https://store.steampowered.com/subscriber_agreement/)一般将使用限于个人、非商用范围，另有许可或适用法律规定的例外。已有合法取得且允许作本地验证的样本时，可先核对上游的完整条目清单，再在播放器验证投币、选人和开局。公开自动加载前，游戏、BIOS 和封面应分别确认网站分发权；本次未验证真实样本。
