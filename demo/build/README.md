# 中世纪小镇建造 · demo/build

用 [medieval-building-pack](../../medieval-building-pack/README.md) 的 16 个模块化部件，在 12×12 格（每格 2 m）的草地上拼小镇。three.js 放在本地 vendor/，没有任何外部请求；声音全部用 WebAudio 现场合成。

## 操作

- 下方部件面板选部件；鼠标移到地面上会出现吸附到网格的预览，绿色表示可以放，红色表示和同类部件重叠。
- 左键点击放置；R 或「旋转」按钮旋转 90°；右键点击或「删除」工具删除。
- 撤销 / 重做：按钮或 Ctrl+Z / Ctrl+Y（Ctrl+Shift+Z）。
- 左键拖动旋转视角，右键或中键拖动平移，滚轮缩放。
- 点击城门可以开门或关门；风车一直转，旗帜一直飘，酒馆招牌会摆动。
- 夜晚：窗户、熔炉发光，城门火把和炉火闪烁。
- 随机村庄、清空、导出 JSON、导入 JSON；小镇自动保存在 localStorage，刷新后恢复。
- 放置有尘土和「咚」声，操作有提示条和部件计数；静音和画质设置会保存。
- 手机竖屏：第一次轻触显示预览，再轻触同一位置确认放置；屏幕上有旋转和删除按钮。

## 自测

```bash
python3 /workspace/medieval-building-pack-qa/selftest.py
```

结果在 `/workspace/medieval-building-pack-qa/selftest-results.json`。
