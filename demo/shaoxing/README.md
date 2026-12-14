# 绍兴·水乡 — 3D 网页场景与《绍兴的弧度》短片

用 `shaoxing-water-town-pack` 的 11 个模型拼成的一段绍兴水乡小河街景，静态网页，不依赖外部 CDN。

- 入口：`index.html`
- 模型引用路径：`../../shaoxing-water-town-pack/models/<模型>/<模型>.glb`（相对路径）
- three.js r187（MIT）在 `vendor/three/`，附 `LICENSE-three.txt`
- 计划发布地址：https://macshi716.github.io/3d-asset-library/demo/shaoxing/ （本次未部署）

## 功能

- 河道、两侧石板沿河路、白墙黛瓦民居、单孔石拱桥、临河小酒馆、垂柳、红灯笼、黄酒坛。
- 河水有流动的波纹和反光；两条乌篷船沿河缓慢相向划过，船橹随之摆动。
- 鼠标拖动旋转、滚轮缩放；手机单指旋转、双指缩放；Shift 或右键拖动可平移。
- 「白天 / 傍晚 · 灯笼亮起」切换：按钮有选中状态，天空、光线、水面颜色平滑过渡，傍晚灯笼发光并在水面上映出倒影，并弹出提示。
- 暂停 / 继续乌篷船、复位视角，按钮按下有反馈。
- 左上角标题「绍兴·水乡」和三句简短介绍，可收起。
- 点一下任意模型会高亮并描边，上方显示名称和一句说明；点空白处取消。

## 短片

`shaoxing-arc.mp4`：《绍兴的弧度》，1920×1080，30fps，约 20 秒。制作脚本在 `video/`：`render_frames.py`（bpy + Eevee 渲染）、`compose.py`（弧形遮罩、标题、转场）、`audio.py`（代码合成的原创配乐）。

## 验收

`qa/qa_demo.py`，结果在 `qa/qa-results.json`，截图在 `qa/`。
