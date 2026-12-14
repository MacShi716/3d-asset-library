# 蛛丝摆荡 · 黄昏城市（网页 3D 小游戏）

第三人称网页 3D 摆荡小游戏：在黄昏暖色调的程序化城市里，用蛛丝在高楼之间摆荡，穿过空中光环得分。
纯静态页面，three.js 使用本地 r187（vendor/three/，附 LICENSE-three.txt），不使用 CDN，不发外部请求。

## 在线游玩

线上地址：[蛛丝摆荡 · 黄昏城市](https://macshi716.github.io/3d-asset-library/demo/swing-city/)

网址加 `?q=low` 切换到低画质。

## 本地运行（可选）

```
cd 3d-asset-library
python3 -m http.server 8000
```

然后在浏览器打开 `http://localhost:8000/demo/swing-city/`。直接双击 index.html 不行（浏览器不允许 file:// 加载模块和模型）。
低画质会关闭阴影和抗锯齿、像素比降到 1、雾更近。

## 操作

| 操作 | 电脑 | 手机 |
|---|---|---|
| 跑动 | W A S D 或方向键 | 左下虚拟摇杆 |
| 发射蛛丝 / 摆荡 | 按住鼠标左键或空格（Shift 也可以） | 按住右侧「发射蛛丝」 |
| 脱绳飞出 | 松开 | 松开「发射蛛丝」 |
| 跳跃 | J（空中贴墙时为蹬墙跳） | 右侧「跳」 |
| 回到出发楼顶 | R | — |

## 玩法

- 出生在市中心出发楼顶的一角，面向最近的街道交叉口。
- 按住发射键时，从主角向前上方扇形发射射线，找最近的楼面作为挂点；挂上后出现蛛丝线，命中点有闪光。
- 摆荡用绳长约束：主角离挂点超过绳长时被拉回球面，并去掉沿绳向外的速度分量，只保留切向速度，于是自然画弧。
- 松开后保留当前速度飞出；在弧线上升段松手飞得更高更远。
- 主角会撞墙（沿墙面滑开）、落到楼顶或街道；低处发射蛛丝时会收绳把主角拉起来。摆荡中停住超过 1 秒会自动松绳。
- 16 个金色光环沿街道中线绕城一圈，穿过得分并弹出「+1 光环」，光环变绿后消失；全部穿完显示用时，本机记录最佳用时。
- 反馈：顶部状态标签（在楼顶 / 摆荡中 / 空中 / 贴墙下滑）、速度条、速度越快视野角越大并出现速度线、撞墙或重落地时镜头轻震、没挂上时提示「没挂上」、手机按钮按下时缩小发光。
- 第三人称镜头跟随在主角身后，速度快时顺着运动方向转，碰到楼时自动拉近。

## 文件

- index.html / style.css / game.js：页面、样式和游戏逻辑
- models/hero-character.glb：主角，来自 action-game-starter-pack，含 8 段动画（Idle、Wave、Walk、Run、Attack、Jump、Hit、Death），本游戏用到 Idle、Walk、Run、Jump
- vendor/three/：three.js r187 及 GLTFLoader 等插件，LICENSE-three.txt 为 three.js 的 MIT 许可
- qa/：验收截图和结果

## 参考与署名

玩法和整体构想参考了开源项目 **earthtojake/swing**（作者 Jake Fitzgerald，MIT 许可）：
https://github.com/earthtojake/swing ，在线版 https://swing.earthtojake.com 。

参考的部分（只参考思路，没有复制其代码或素材）：
- 黄昏城市中第三人称蛛丝摆荡的玩法框架；
- 城市用代码程序化生成、楼体批量绘制的做法；
- 手机操作布局：左下摇杆、右侧动作按钮。

自行编写的部分：城市生成（网格街区、InstancedMesh 楼体、按世界坐标绘制的窗户着色器）、摆荡物理（绳长约束、低处收绳拉起、卡住自动松绳）、挂点搜索、碰撞、镜头、光环与计分、界面与手机控制。
主角模型来自本资产库的动作游戏入门包，没有使用原作的角色模型（原作角色模型不在其 MIT 仓库范围内）。

earthtojake/swing 的 MIT 许可声明：

```
MIT License

Copyright (c) 2026 Thompson Labs LLC

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## 已知限制

- 没有声音。
- 没有油画笔触后处理，画面是普通的黄昏暖色调。
- 摆荡中贴着楼面时可能顺着墙面滑行，手感一般。
- 手机竖屏时镜头离楼较近，画面以楼墙为主。
