# 动作小关卡（three.js 演示）

用「动作游戏入门 3D 资产包」里的模型搭成的浏览器动作小游戏，用来证明这些模型能直接在 three.js 里用。
纯静态页面，随 3D 资产库一起发布后地址是 https://macshi716.github.io/3d-asset-library/demo/action-game/ 。

## 本地运行

模型用相对路径 ../../action-game-starter-pack/models/ 引用，所以要从资产库根目录起 http 服务：

```
cd 3d-asset-library
python3 -m http.server 8000
```

然后打开 http://127.0.0.1:8000/demo/action-game/ 。直接双击 index.html 不行，浏览器不允许 file:// 加载模块和模型。
网址加 ?q=low 可以关闭阴影和抗锯齿，适合性能较弱的设备。

## 操作

| 按键 | 作用 |
|---|---|
| W A S D 或方向键 | 移动 |
| Shift | 按住跑（播放 Run） |
| 空格 | 跳跃 |
| 鼠标左键 或 J | 挥剑 |
| E | 开宝箱（需要钥匙） |
| Q / R 或按住右键拖动 | 转动镜头 |
| 滚轮 | 拉近拉远 |

## 玩法

- 史莱姆和哥布林会追主角并攻击。哥布林死后掉钥匙。
- 木箱打一下就碎成 10 块碎片飞散，有的会掉出金币或血瓶。
- 地上的金币和血瓶走过去就能捡，血瓶回复血量。
- 东边的宝箱要用钥匙开，开盖后得到 10 枚金币。
- 穿过中间的门框进入 Boss 房，打败 Boss 巨魔即胜利。
- 反馈：打中时有短暂停顿、镜头震动、伤害数字和敌人闪红；主角受击时屏幕闪红，主角短暂闪烁；拾取和开箱有提示条和数字跳动。

## 主角动画

主角使用 hero-character.glb 自带的动画，由 AnimationMixer 淡入淡出切换：

- 站着：Idle；移动：Walk；按住 Shift 移动：Run
- 挥剑：Attack；跳跃：Jump；受击：Hit
- 被打倒：Death；胜利：Wave

剑挂在主角右手的 RightHand 骨骼上，并翻转 180°，让手臂下垂时剑尖朝上。

## 文件

- index.html、style.css、game.js：页面和游戏逻辑
- vendor/three/：本地 three.js 0.187.0（module 构建和 GLTFLoader、SkeletonUtils、BufferGeometryUtils），不使用外部 CDN
- qa/：Playwright 测试脚本和截图，发布时可以不带
- README.md：本说明

手机上会显示「请用电脑玩」的提示，画面仍能显示。
