# 小站经典游戏候选表

2026-12-21。保留[贪吃蛇、扫雷和五子棋](pocket-classics.md)，近期优先挑有多关推进、同屏配合或反复挑战价值的作品。以下为建议验证顺序，每次先试一款。第一批已入库，后续七款仍待验证。

| 顺序 | 批次 | 游戏 | 平台 | 值得重玩的地方 | 预计接入难度 | 首次试玩要走到哪里 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 一 | 松鼠大战 | FC | 搬箱、投掷、合作过关 | 较低 | 跳上平台，搬箱打敌，双人走过首段并换区 |
| 2 | 一 | 雪人兄弟 | 街机 | 滚雪球连锁清场，逐层挑战 | 中 | 投币开局，推雪球清场并进入下一层 |
| 3 | 一 | 炸弹人 II | FC | 单人破墙找出口，双人算时机封路 | 较低 | 单人过首关，双人打到胜负并重开 |
| 4 | 二 | 赤色要塞 | FC | 驾车突围、救人、火力升级 | 较低 | 救出俘虏、送到直升机并完成首关 |
| 5 | 二 | 热血足球 | FC | 组队、传球与必杀射门 | 中 | 选定具体版本，开赛、进球、踢完一场 |
| 6 | 二 | 泡泡龙 | 街机 | 借墙反弹、切断支撑、整片消除 | 中 | 用街机初代解一局，再试手机微调角度 |
| 7 | 二 | 淘金者 | FC | 挖坑诱敌，规划收金与逃生路线 | 较低 | 挖坑、收齐金块，爬梯进入下一关 |
| 8 | 三 | 三国战纪 | 街机 | 选将、连招、道具和分支路线 | 较高 | 核对 PGM 版本与系统文件，过首个首领并续关 |
| 9 | 三 | 西游释厄传 | 街机 | 角色配合、蓄气、法宝和合击 | 较高 | 核对 PGM 版本，试蓄气出招、用法宝和双人合击 |
| 10 | 三 | 影子传说 | FC | 树梢纵跃、空中追击 | 较低 | 穿过树林，核对触屏跳跃与攻击的手感 |

## 第一批的文件试玩页

2026-12-21。三款均使用用户提供的授权文件，从[首页](../src/data/games.ts)打开便自动加载。首页共 26 款，封面从这三个版本的原作标题画面截取，按 16:9 排版，保留像素和配色。下载失败时仍能重试或从本机导入。

| 入口 | 版本 | 实测进度 |
| --- | --- | --- |
| [松鼠大战](https://fun.xiaozhan.info/chip-dale/) | 初代美版 FC | 单人选角、进入第一关，双人移动、跳跃和搬举 |
| [雪人兄弟](https://fun.xiaozhan.info/snowbros/) | 初代 FBNeo 街机 | 两人投币开局、推雪球、清场进入 FLOOR 2 |
| [炸弹人 II](https://fun.xiaozhan.info/bomberman-2/) | 美版 FC | 普通模式进入 AREA 1-1 和放弹，VS 模式达到五胜，显示 WINNER PLAYER 2，选择 CONTINUE 后重开 |

[浏览器回归](../tests/browser/first-batch.spec.ts)检查入库字节、真实启动、渲染和下载损坏时的恢复。模拟内核仅用于核对按键分发。Node 24 下运行 `node scripts/verify-first-batch.mjs` [复测正式站](../scripts/verify-first-batch.mjs)，也可传入带尾斜杠的预览地址。桌面与窄屏触控分别从首页进入，逐字节核对封面和游戏，检查 FC 首关特征、暂停和返回。设置 `PLAYTEST_DIR` 可在本机保留画面。触屏为浏览器模拟。

## 第一批的版本核对

三份发布文件与用户放入 resources 的文件逐字节一致。以下是完整文件 SHA-256。

| 发布路径 | 字节数 | SHA-256 |
| --- | ---: | --- |
| `public/games/chip-dale/chip-dale.nes` | 262160 | `b44ad2bd58d681e13eaa3b1bb6aa411be7cdf6bd79ab774492264c1a3c3e25a3` |
| `release-assets/snowbros/snowbros.zip` | 289681 | `ea79d22fdbdd4690828f3532f78ef73fb6b6f00e1f7f1af3d82f1604e6392396` |
| `public/games/bomberman-2/bomberman-2.nes` | 131088 | `8744b50f4e00f2b0f6333669ef4b1945f851fc70f697446d14b0c96cac90f462` |

FC 参考 [Libretro 收录的 No-Intro NES 清单](https://github.com/libretro/libretro-database/blob/2e90a30e1d9c97d254d4a8cf1a73c0c92a33c6d8/metadat/no-intro/Nintendo%20-%20Nintendo%20Entertainment%20System.dat)的无头数据。对 iNES 文件跳过 16 字节文件头及标记存在时的 512 字节训练数据，再按下表比对。正式入库另记完整文件的 SHA-256。

| 原版 | 数据字节数 | 美版 SHA-1 | 日版 SHA-1 |
| --- | ---: | --- | --- |
| 松鼠大战初代 | 262144 | `BD21B1C548F183A136B1357A283E46F73702D08D` | `F42C43693C6819160E20DD06776AC75BE3544DAB` |
| 炸弹人 II | 131072 | `2E401097B7B6F5DE5B0F88E6A97C5675BD916801` | `CD665ACEA15A4542A9E4CF16A7CA2CE53C88726D` |

《雪人兄弟》按 [FBNeo 街机初代驱动](https://github.com/finalburnneo/FBNeo/blob/77a1f547dfbecd9ab2d3fdf2c53304ff20171a7c/src/burn/drv/pst90s/d_hyperpac.cpp)中 `SnowbrosRomDesc` 核对。下列 CRC32 用于版本检查，网页选包时的[预检](../src/arcade/archives.ts)只检查文件名、成员和大小。

| ZIP 成员 | 字节数 | CRC32 |
| --- | ---: | --- |
| sn6.bin | 131072 | `4899DDCF` |
| sn5.bin | 131072 | `AD310D3F` |
| sbros-1.41 | 524288 | `16F06B3A` |
| sbros-4.29 | 32768 | `E6EAB4E4` |

## 后续批次

[游戏目录](../src/data/games.ts)已收录第一批。剩余七款逐个记录原作版本、实际进度与阻塞。PGM 游戏还需核对系统文件、组合键和内核支持情况。双人和单人分别记录结果。
