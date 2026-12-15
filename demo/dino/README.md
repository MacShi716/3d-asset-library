# 恐龙蛋救援 · dino-world-pack 演示

发布地址：https://macshi716.github.io/3d-asset-library/demo/dino/

## 玩法
你扮演一只敏捷的迅猛龙。霸王龙在火山谷里巡逻，发现你会追上来。
把散落在谷里的 **5 枚恐龙蛋** 一枚枚捡起（走到旁边自动捡起，一次只能抱一枚），送回发光的巢里。
每送回一枚，霸王龙会吼叫并变得更快。被霸王龙抓到会失去一颗心（共 3 颗），抱着的蛋会掉回原地，之后短暂无敌，霸王龙会先退回巢边。
5 枚蛋全部送回即获胜；3 颗心用完则失败。

- ⚡ 冲刺：快速逃跑，有冷却
- 📣 吼叫：把 11 米内的霸王龙吓退约 2.6 秒，冷却 6 秒
- 指示箭头：没抱蛋时指向最近的蛋，抱蛋时指向巢

## 操作
- 电脑：WASD / 方向键移动，Shift 冲刺，空格 / E 吼叫
- 手机（竖屏）：左下摇杆移动，右下「冲刺」「吼叫」按钮

## 资源
- 模型：`models/` 下 15 个 GLB，来自 `dino-world-pack`（10 种恐龙各含 Idle / Walk / Roar 或 Attack 动画，5 个场景件）
- three.js 放在 `vendor/three/`，全部本地加载
- 音效与配乐由 `audio.js` 用 Web Audio 实时合成，没有外部音频文件
- 最佳成绩保存在浏览器 localStorage（`dino-rescue-best`）

## 调试接口
`window.__dino` 提供 state / player / trex / eggs / delivered / lives 等只读查询，供自动验收使用。
