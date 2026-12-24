# 创意实验验收计划

## 已自动验收

- `tests/browser/experiments.spec.ts` 覆盖首页分类导航、分组折叠、三个入口和返回合集。
- 星尘画布覆盖指针绘制、状态变化和下载动作。
- 风的地球覆盖三维球体渲染、地点切换、风速读数、暂停、拖动和缩放。
- 声音格子覆盖点选旋律、低音、鼓组、播放、停止、清空、速度和卡农预设。
- 三个页面在 320px 宽度通过水平溢出检查和 axe WCAG 2A/2AA 扫描。
- `tests/browser/acceptance.spec.ts` 的首页与俄罗斯方块回归覆盖通过。

## 待真实设备补验

- iOS Safari 的 Web Audio 自动播放提示和实际音量。
- iOS Safari 与 Android Chrome 的指针、触摸取消和画布连续拖动。
- 低端手机在风场动画持续运行时的帧率和耗电。
- 下载 PNG 在 iOS 浏览器中的保存行为。
- Web Audio 在不同移动浏览器的合成音色和延迟差异。
