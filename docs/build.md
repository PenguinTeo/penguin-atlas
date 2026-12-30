# 模型制作与验收

普通部署只需要仓库中的 `atlas/`。本页说明如何从对应的原始网格重新制作模型，以及如何复查网页文件。命令从仓库根目录运行，使用 POSIX shell。浏览器使用 WebGL 2，所需运行环境见 [README](../README.md)。

## 复查网页文件

```sh
npm ci
npx playwright install chromium
npm run build
npm run check:models
npm run check:poses
npm run test:showcase
npm run test:nav
npm run offline
TEST_DIR=.qa/release-http node tools/test.mjs
TEST_DIR=.qa/release-file TEST_URL=.qa/企鹅图鉴.html node tools/test.mjs
TEST_DIR=.qa/showcase-file TEST_URL=.qa/企鹅图鉴.html node tools/showcase-test.mjs
CHECK_DIR=.qa/finalviews node tools/study.mjs
INPUT_DIR=.qa/release-http/downloaded CHECK_DIR=.qa/reimport node tools/study.mjs
```

`test.mjs` 默认在浏览器内提供仓库文件。也可以设置 `TEST_URL=http://127.0.0.1:8080/` 从实际服务器请求文件。`showcase-test.mjs` 额外检查首屏运动、暂停、语言与字号、触摸操作、横竖版图中每个面部中心的目标、下载的 WebP 文件摘要和明信片尺寸。

`study.mjs` 每种输出八个角度的透明 PNG、机位与边界数据，以及一张便于检查的缩略图。要缩短单次开发循环，可在脚本末尾追加物种编号，例如 `npm run study -- little king`。

## 重建短羽模型

本步骤需要对应原始 Tripo H3.5 GLB。使用 [来源表](sources.csv) 中的物种编号作为文件名，放在 `.qa/tripo/`。拟合数据基于这次重建的顶点和相机，不同批次的几何形态可能不同。更换网格时，重新检查 [姿态和关节](../model/fit.json)、[羽区](../model/plumage.json)、[局部颜色](../tools/surface.mjs) 和 [双鳍分离](../tools/separate.py)。保留原始网格和高精度母版的独立备份。

```sh
python3.11 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python tools/rig.py .qa/tripo .qa/normalized
BASE_WEB=.qa/smooth/web node tools/process.mjs .qa/tripo .qa/normalized .qa/smooth/master
node tools/finish.mjs .qa/smooth .qa/master
npm run build
npm run plates
CHECK_DIR=.qa/finalviews node tools/study.mjs
node tools/portraits.mjs .qa/finalviews
node tools/minis.mjs
INPUT_DIR=.qa/master node tools/reunion.mjs
node tools/group-map.mjs
```

1. `rig.py` 焊接重复顶点，沿网格测距，依据各自的肩部和鳍尖确定蒙皮范围。对需要分开的鳍部先切开并封口。
2. `process.mjs` 调整尺度、姿势和颜色，准备原精度和简化后的两份基础网格。`finish.mjs` 处理肩部、生成贴图和随双鳍运动的短羽层，输出母版与压缩网页文件。代码不需要 API 密钥。
3. `plates.mjs` 重新渲染转台、立姿和实际轮廓边界。模型、转台、相机数据和相关缩略图要同时发布。
4. `reunion.mjs` 按 [group.json](../model/group.json) 中的两组机位分别绘制横图和方图。`group-map.mjs` 将面部锚点转换为点击区域。需要检查遮挡、眼部和喙部可见性，以及开启名字后的标签位置。

## 深度检查与对照页

完成重建后，重新执行上方的网页文件复查，再生成以下报告。`verify.mjs` 需要同一批次的母版、网页文件、导出文件和各自的测试结果。输出含 Khronos 校验结果、动作范围和文件摘要。渲染环境应保持一致，浏览器版本、GPU 后端或驱动差异可能影响逐像素比较。

```sh
node tools/audit.mjs web atlas .qa/web-audit.json
node tools/audit.mjs master .qa/master .qa/master-audit.json
node tools/pose-audit.mjs .qa/release-http/downloaded .qa/web-pose.json
node tools/pose-audit.mjs .qa/master .qa/master-pose.json
INPUT_DIR=.qa/master CAMERA_DIR=.qa/finalviews CHECK_DIR=.qa/reimport-master node tools/study.mjs
node tools/verify.mjs .qa checks.json
npm run sources
```

生成同一机位的表面对照、关闭额外羽光的基础材质预览及原项目渲染。最后的 HTML 和 `企鹅图鉴.html` 存在同一目录时，读者可从对照页打开相应的交互模型。

```sh
UNFEATHERED=1 LIGHT_ONLY=1 MODEL_DIR=.qa/smooth/tuned node tools/finish.mjs .qa/smooth .qa/master
CAMERA_DIR=.qa/finalviews CHECK_DIR=.qa/smooth-shots INPUT_PREFIX=model- INPUT_DIR=.qa/smooth/tuned node tools/study.mjs
PBR_ONLY=1 npm run build
PBR_ONLY=1 CAMERA_DIR=.qa/finalviews CHECK_DIR=.qa/physical INPUT_PREFIX=model- INPUT_DIR=atlas node tools/study.mjs
mkdir -p .qa/before
git archive 0881d7281775089571e569af44b3c2d37588315c atlas | tar -x -C .qa/before
node tools/baseline.mjs .qa/before/atlas .qa/oldviews
node tools/comparison.mjs
node tools/check-comparison.mjs
```

## 更新字体子集

从 Google Fonts 字体仓库取得 [Noto Sans SC](https://github.com/google/fonts/tree/main/ofl/notosanssc) 正体可变字体和 [Plus Jakarta Sans](https://github.com/google/fonts/tree/main/ofl/plusjakartasans) 正体、斜体可变字体。在 `.qa/fonts/` 内依次保存为 `Noto.ttf`、`Jakarta.ttf`、`JakartaI.ttf`，分别保存原始的 OFL 文件为 `Noto.txt` 和 `Jakarta.txt`。运行 `.venv/bin/python tools/typefaces.py .qa/fonts`，随后更新离线版与对照页。
