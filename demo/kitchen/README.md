# 厨房出餐大挑战 · kitchen-pack 演示

发布地址（待发布）：https://macshi716.github.io/3d-asset-library/demo/kitchen/

## 玩法
你是主厨，限时 2 分 30 秒，按订单做好 8 道菜并送到出餐口即获胜。订单最多同时 3 张，会不断刷新；订单等太久（55 秒）客人会离开并扣分。

- 🍅🥬🥕 炒菜：点食材 → 点砧板连点 4 次切菜 → 点炒锅下锅 → 约 4 秒后变「熟了」，5 秒内点锅装盘，否则烧糊
- 🥟 蒸饺：点饺子盘 → 蒸笼开始蒸 → 蒸好后点蒸笼取出
- 🍚 米饭：点电饭煲开始煮 → 煮好后点电饭煲盛饭
- 🛎 手里拿着做好的菜，点出餐口或「出餐」按钮；送错或没做好会被退回并扣分
- 连续出餐有连击加分，剩余时间换算奖励分

## 操作
- 电脑：鼠标点击各个工位；空格 = 切菜；数字键 1–8、0 对应底部按钮
- 手机（竖屏）：直接点工位，或点底部按钮（番茄、白菜、胡萝卜、饺子、切菜、炒锅、蒸笼、电饭煲、出餐、倒掉）

## 资源
- 模型：models/ 下 15 个 GLB，来自 kitchen-pack
- three.js 放在 vendor/three/，全部本地加载
- 音效与配乐由 audio.js 用 Web Audio 实时合成，没有外部音频文件
- 最佳成绩保存在浏览器 localStorage（kitchen-rush-best）

## 调试接口
window.__kitchen 提供 state / served / score / orders / hand / wok / steamer / rice 等查询，act(工位) 执行操作，forceWin() 供验收直接触发胜利画面。
