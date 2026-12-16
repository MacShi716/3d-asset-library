# 连线同色点（dot-connect）

广告风小游戏（Flow 类）：网格上有成对的同色圆点，手指拖动把同色点连起来；线不能交叉，还要铺满整个网格才过关。

- 30 关，5×5 → 9×9；每关由 tests/solver.js 独立求解（回溯 + 剪枝），tests/verify_levels.js 校验（结构、求解、用规则引擎重放、提示连点通关、撤销/重来）
- 操作：拖线（线头立刻跟着手指）、画到别的线上会剪断它；撤销、重来、提示（直接铺好一对的答案，用提示会少星）
- 星星：0 次提示 3 星、1 次 2 星、2 次以上 1 星；进度、星星、静音存在 localStorage（dotconnect.v1）
- 每种颜色的圆点里还有不同的小图案（颜色之外再用形状区分）
- 声音全部用 WebAudio 现场合成；震动用 navigator.vibrate；没有任何外部资源

文件：index.html / style.css / rules.js（规则，浏览器和 node 共用）/ levels.js（生成的关卡）/ audio.js / game.js
开发用：tools/gen_levels.js 重新生成关卡、tests/ 校验、qa/ 浏览器测试（不发布）
