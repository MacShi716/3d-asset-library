# demo/zoo — 低多边形动物园

用 animal-pack 的 8 只带骨骼动画的动物做的互动动物园。three.js r187 本地拷贝（MIT，见 vendor/three/LICENSE-three.txt），没有任何外部请求；声音全部由 WebAudio 实时合成。

## 玩法
- 动物自己在园区里散步和休息（walk / idle 状态机），兔子走路时会一蹦一蹦。
- 点击或点按一只动物：选中，脚下出现橙色光环、身体发光、轻微弹跳、弹出 emoji，右侧（手机上为下方）出现名字卡片，并播放它的叫声。点空白处或卡片上的 ✕ 取消选中。
- 左侧（手机上为底部）的动物列表也可以直接选中。
- 卡片上有「休息 / 走路 / 特长动作」三个按钮，点了立刻播放对应动画，当前动作的按钮会变绿。另有「镜头对准」和「叫一声」。
- 「喂食」：食槽里出现食物，所有动物跑向食槽，到了之后低头吃东西，过一会儿再散开。
- 拖动旋转视角，滚轮或双指缩放。
- 右上角「画质」切换高/低（低画质关闭阴影、降低分辨率）；「声音」切换静音，静音状态保存在 localStorage（zoo-muted），刷新后保持。

## 本地查看
```bash
cd /workspace/3d-asset-library && python3 -m http.server 8000 --bind 127.0.0.1
# 打开 http://127.0.0.1:8000/demo/zoo/
```

调试钩子：`window.__ZOO__`（ready、animals()、selected()、screenPos(slug)、select(slug)、muted、quality、feedCount）。
