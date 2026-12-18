# HumanHealth 开发规范

- 适用于全仓库。使用 Node.js 24、npm workspaces 和根锁文件。前端依赖通过 `npm install -w frontend <包名>` 添加。
- 默认用中文编写面向用户的文案和文档。组件使用 PascalCase，函数使用 camelCase。保持 TypeScript strict，通过可辨识联合类型区分知识实体。
- 在 domain.ts 定义模型，knowledge.ts 维护医学数据。使用稳定 ID 关联实体，禁止依赖数组下标关联器官。SVG 坐标、路径和交互状态分别维护。
- 每条医学知识附可追溯的权威来源。不得推断个体诊断或治疗。外部素材入库前核实许可证和署名要求，记录在 docs/sources.md。不得提交真实个人健康数据或密钥。
- 新交互兼顾键盘操作、桌面和触屏，补充 Vitest 或 Playwright 回归测试。提交前在根目录运行 npm run format:check、npm run lint、npm test、npm run build 和 npm run test:e2e，报告未通过项。
- 当前范围仅前端。未经明确要求不接入后端、数据库、微服务或 AI API。不得擅自推送、强推或覆盖用户改动。
