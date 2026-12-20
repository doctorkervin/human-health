# HumanHealth 人体健康知识系统

首个原型聚焦消化系统。点选人体图、标注或器官目录，查看肝脏、胆囊、胆管、胰腺、胃、小肠和大肠的简介、功能与来源。支持分类筛选、1–3 倍缩放，以及胆汁储存和释放动画。

## 本地运行

使用 Node.js 24 和 npm 11，在仓库根目录运行以下命令。VS Code 用户可安装工作区推荐扩展，并通过 F5 启动 Vite。

```sh
npm ci
npm run dev
```

打开 Vite 输出的地址。手机端可横滑目录切换器官。键盘用户可用 Tab 和回车操作目录、标注开关、缩放和动画。

## 验证

```sh
npm run format:check
npm run lint
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

使用 `npm run format` 格式化。Playwright 自动在 127.0.0.1:5189 启动测试服务。已安装 Chrome 时可跳过 Chromium 下载，在 PowerShell 设置 `$env:PW_CHANNEL='chrome'` 后运行交互测试。生产产物在 frontend/dist。GitHub Actions 在推送和拉取请求时执行检查。

## 项目导航

- [frontend](frontend/) 为唯一 npm 工作区。[backend](backend/) 仅预留 Spring Boot 目录。
- [架构设计](docs/architecture.md) · [版本路线](docs/roadmap.md) · [开发规范](AGENTS.md)
- [医学来源与素材许可](docs/sources.md)

本项目为科普学习原型，图形比例、层次与动画经过简化，尚未经专业医学审校。请勿用于诊断或治疗。

## 语言与视图

首次访问默认简体中文。顶部语言菜单可切换 English，浏览器在本机记住偏好。每次打开默认使用二维图谱，三维视图支持拖动或方向键旋转、点选器官和局部放大，播放胆汁动画时自动返回二维。切换到三维会停止胆汁动画，返回二维可继续浏览选中的器官。

## 食物消化全过程

在二维图谱的胆汁流动卡片上方点击「食物消化全过程」。动画按口腔、食管、胃、十二指肠、小肠吸收、大肠、直肠与肛门依次播放，约 49 秒后停止。点选任一步骤可从该处开始，支持暂停、继续、重播及循环。黄色光点示意消化道内的内容物，红色和绿色虚线分别示意部分营养物质进入血液和淋巴的去向。时间与分支均为示意，参考 [NIDDK 消化系统资料](https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works)。
