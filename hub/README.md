# 3d-asset-hub · 3D 资产库统一总门户

本地零外链 Three.js 资产浏览器，汇总 `/workspace/3d-asset-library/*/manifest.json` 下的所有资产包。

## 用法
```bash
node /workspace/3d-asset-library/hub/build-catalog.mjs      # 重新索引（幂等，新包加 manifest.json 后重跑即可）
cd /workspace/3d-asset-library && python3 -m http.server 8000 --bind 127.0.0.1
# 打开 http://127.0.0.1:8000/hub/
```

## 文件
- `build-catalog.mjs`：零依赖索引脚本。兼容 `models/items/parts/assets/components`、多种尺寸/三角面/水密字段；逐个核验 .glb/.stl/.step/.3mf 与预览图是否存在，输出相对 `/hub/` 的路径；缺字段时从 GLB 头解析包围盒与三角面兜底。跳过 `hub`、`_` 开头目录和没有 manifest.json 的目录（会写进 warnings）。
- `catalog.json`：索引结果。
- `index.html` / `styles.css` / `app.js`：浏览页（实体 PBR / 白模 / 线框 / 剖切，昼夜单开关，多格式下载）。
- 全站页面通过 `../shared/exit-kit.js` 提供显眼「退出」按钮与 Esc：先退出全屏、预览图弹窗和当前模型预览，再离开页面；无法关闭标签页时显示「已退出」并可重新进入。
- `vendor/three/`：three.js r187 本地拷贝（MIT，见 LICENSE-three.txt）。
- `qa/`：Playwright 单实例验收脚本、报告与截图。

画质：检测到软件渲染自动用轻量光照，URL 加 ?gl=full 强制完整画质，?gl=lite 强制轻量。

调试钩子：`window.__HUB_DEBUG__.state`（只读快照）。
