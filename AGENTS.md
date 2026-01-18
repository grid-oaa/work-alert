# agents.md（项目级 AI/Agent 指南）

> 本文档用于帮助 AI Agent（如 Codex、Copilot、ChatGPT）快速理解并安全地在本仓库中工作。  
> 内容包含：项目目录结构、代码风格与命名规范、构建/启动命令、主要依赖组件、以及配置文件关键配置项说明。  
> **要求：后续补全文档时请严格保持章节顺序与标题不变。**

---

## 1. 项目概览

- 项目名称：work-alert（`project.private.config.json` 的 `projectname`）
- 核心职责与主要功能：微信小程序端获取用户头像/昵称并展示；启动时记录本地日志并在日志页展示
- 高层架构概述：仅包含小程序前端代码（`app.*` + `pages/**` + `utils/**`），无后端实现；`doc/` 为页面原型与设计稿
- 技术栈总览：
  - 前端：微信小程序（WXML/WXSS/JavaScript），基础框架 `glass-easel`，样式 `style: v2`，基础库版本 `3.13.2`
  - 基础设施/中间件：未发现（TODO）

### 1.1 项目主要功能

- 启动时读取并写入本地 `logs`（`app.js`）
- 启动时调用 `wx.login` 获取登录凭证（`app.js`）
- 首页（`pages/index`）：选择头像与输入昵称并展示
- 点击头像跳转日志页（`pages/index` → `pages/logs`）
- 日志页读取本地 `logs` 并格式化时间展示（`pages/logs` + `utils/util.js`）

### 1.2 主要功能业务流程图

```mermaid
flowchart TD
  A[App 启动] --> B[读取本地 logs]
  B --> C[写入当前时间到 logs]
  C --> D[进入首页 pages/index]
  D --> E{获取头像昵称}
  E -->|chooseAvatar/输入昵称| F[更新 userInfo]
  D --> G[点击头像跳转 logs 页]
  G --> H[logs 页读取本地 logs]
  H --> I[格式化时间并渲染列表]
```

- TODO(need-confirmation)：业务目标与用户画像；是否存在后端服务/接口；`doc/` 原型对应的功能是否已实现

---

## 2. 项目目录结构

### 2.1 顶层目录结构（Top-Level）

> 请用 tree 形式展示顶层关键目录，并为每个目录写一句职责说明。

```
.
├─ app.js                      小程序入口逻辑（启动、登录、全局数据）
├─ app.json                    全局配置（页面注册、窗口/框架配置）
├─ app.wxss                    全局样式
├─ pages/                      页面目录（index、logs）
├─ utils/                      工具方法（时间格式化）
├─ doc/                        设计原型与页面示意（HTML/PNG）
├─ project.config.json         微信开发者工具项目配置
├─ project.private.config.json 私有项目配置（覆盖 project.config.json）
└─ sitemap.json                sitemap 规则
```

### 2.3 前端目录结构

- 页面与路由：`app.json` 注册 `pages/index/index`、`pages/logs/logs`；每个页面由 `.js/.json/.wxml/.wxss` 四件套组成
- 组件组织方式：`pages/**/xxx.json` 的 `usingComponents` 为空，暂无自定义组件目录，使用内置组件
- 状态管理：页面 `data` + `this.setData`；全局状态使用 `App.globalData`；本地持久化使用 `wx.getStorageSync`/`wx.setStorageSync`
- API 封装与请求层：未发现 `wx.request` 或统一请求封装目录（TODO）
- 工具库与通用方法：`utils/util.js` 提供时间格式化
- 表格组件及性能注意事项：未使用表格组件；日志页为小规模列表渲染，暂无大数据列表优化实现（TODO）

- TODO(need-confirmation)：是否计划新增自定义组件目录/规范；是否需要统一请求层与错误处理

---

## 3. 代码风格与规范

### 3.1 通用规范（General）
- 文件编码：UTF-8
- 注释语言：中文为主（如 `app.js`、`pages/index/index.js`）
- 格式化/静态检查工具：未发现 `.editorconfig`/ESLint/Prettier/TSConfig 等配置（TODO）

### 3.2 命名规范（Naming Conventions）

#### 3.2.1 变量与方法命名

- 命名风格：camelCase（如 `defaultAvatarUrl`、`hasUserInfo`、`formatTime`）
- 动词-名词规则：`getUserProfile`、`onChooseAvatar`、`formatTime` 等
- hooks/composables：当前为小程序 `App`/`Page` 生命周期与事件方法，不使用 React Hooks/Vue Composables
- 接口字段命名与映射规则：现有数据字段为 camelCase（`avatarUrl`、`nickName`、`timeStamp`）；未发现统一字段映射层（TODO）
- 禁止/避免的缩写：未发现统一约束（TODO）

#### 3.2.2 类与文件命名

- 类命名：未使用类；以 `App()`/`Page()` 定义模块
- 文件命名：小写目录名与文件名一致（如 `pages/index/index.*`、`pages/logs/logs.*`），入口文件为 `app.*`
- 类与文件的对应关系：页面目录内 `.js/.json/.wxml/.wxss` 同名配套；工具文件位于 `utils/`

#### 3.2.3 常量与枚举

- 常量命名：camelCase（如 `defaultAvatarUrl`）
- 枚举命名与枚举值命名：未发现枚举定义
- 放置位置：常量就近定义在页面或工具文件中，未设集中 constants 目录

- TODO(need-confirmation)：是否需要引入统一格式化/静态检查；是否制定缩写白名单与字段映射规则

---

## 4. 构建与启动（Build & Run）

### 4.1 环境要求（Environment Requirements）

- 操作系统：TODO(need-confirmation)（本文命令示例按 Windows 11 + cmd 语境）
- 必需运行时：
  - JDK：未发现要求
  - Node.js：未发现要求（仓库无 `package.json`）
  - 其他：微信开发者工具（小程序 DevTools，读取 `project.config.json`）
- 必需工具：微信开发者工具
- 关键环境变量：未发现

### 4.3 构建与启动

```cmd
rem 进入项目目录
cd /d d:\workspace\work-alert

rem 使用微信开发者工具导入该目录并运行（project.config.json）
```

- TODO(need-confirmation)：是否需要 Node/npm 构建流程；是否存在 CI/Lint/Test 命令

---

## 5. 主要依赖组件（Key Dependencies）


### 5.2 核心依赖

- 框架：微信小程序基础框架（`componentFramework: glass-easel`）
- UI 组件库：微信小程序内置组件
- 状态管理：`Page` 的 `data` + `this.setData`；全局 `App.globalData`
- 构建工具：微信开发者工具编译/预览（`project.config.json` 的 `setting` 控制编译选项）
- 请求库：未发现统一请求库/封装
- 表格组件：未发现第三方表格组件；日志页为简单列表渲染，暂无表格性能优化实现（TODO）

- TODO(need-confirmation)：是否计划引入第三方 UI/请求库；是否存在后台服务依赖

---

## 6. 配置文件说明（Configuration）

### 6.1 全局配置

- 配置文件路径与命名：
  - `app.json`：全局页面/窗口/框架配置
  - `project.config.json`：微信开发者工具项目配置
  - `project.private.config.json`：本地私有配置（覆盖 `project.config.json`）
  - `sitemap.json`：sitemap 规则
  - `pages/**/xxx.json`：页面级配置（`usingComponents`）
- 环境区分方式：（profiles、.env、config overlay 等）→ 未发现 `.env*` 或 profiles
- 敏感信息管理方式：未发现密钥管理/忽略规则配置（TODO）


### 6.3 主要配置项

- 环境变量（如 .env、.env.development、.env.production）：未发现 `.env*`
- API baseUrl / 代理配置：未发现配置或统一请求封装
- 构建相关配置（publicPath、outputDir、sourceMap 等）：
  - `project.config.json`：`compileType`、`libVersion`、`setting.es6/postcss/minifyWXML/minifyWXSS/uploadWithSourceMap/minified` 等
  - `project.private.config.json`：`setting.compileHotReLoad/urlCheck/useApiHook`，`libVersion: 3.13.2`
- 特性开关/运行时配置：
  - `app.json`：`style: v2`、`componentFramework: glass-easel`、`lazyCodeLoading: requiredComponents`、`window` 导航栏配置
  - `sitemap.json`：全量放行规则（`page: "*"`）
- application.yml/properties、docker-compose、k8s、nginx：未发现相关文件

- TODO(need-confirmation)：是否需要接入后端 baseUrl；是否需要环境区分与密钥管理策略

---

## 7. 面向 Agent 的开发规则（Development Rules for Agents）

> 该章节用于约束 AI 变更范围，避免破坏工程约定。请用“必须/禁止/建议”的形式输出规则。

- 必须：遵守小程序目录结构（`app.*`、`pages/**`、`utils/**`），新增页面需同步更新 `app.json` 的 `pages`
- 必须：若引入依赖（如 npm 包），必须新增/更新 `package.json` 与锁文件（当前未发现），并通过微信开发者工具 npm 构建/编译检查（TODO）
- 禁止：未明确指示不得修改 `doc/` 原型资源与 `project.private.config.json` 的本地配置
- 禁止：引入新框架/大依赖或生成提交 `dist/`/`vendor/`/`generated/` 等产物目录（当前未发现）
- 建议：优先复用现有页面与 `utils/` 方法，变更保持小而局部化，避免无关格式化

- TODO(need-confirmation)：是否有必须通过的质量门禁（lint/test/CI）与私有配置修改策略

---

## 8. 新业务与新功能开发规范（New Feature Development Rules）

> 本章节用于明确在开发**新的业务或功能**时，AI Agent 与开发者必须遵守的技术与实现约束，以保证项目的技术一致性与可维护性。

### 8.1 技术栈使用约束（强制）

- **必须使用项目中已有的前端与后端技术栈**完成新业务或新功能开发。
- **禁止**因实现单一功能而：
  - 引入新的前端/后端框架
  - 引入同类但不同实现的库（例如已有 axios 时再引入 fetch 封装库）
  - 引入功能重复或能力重叠的第三方依赖
- 如确实需要新增依赖：
  - 必须明确说明现有技术栈无法满足的原因
  - 需要评估对构建体积、性能、维护成本的影响
  - 未经明确指示，**默认不允许新增依赖**

### 8.2 复用优先原则（强制）

- 在实现新功能前，**必须优先查找并复用项目中已有的能力**，包括但不限于：
  - 后端已有的工具类（utils、helpers）
  - 通用业务组件/公共服务（common、shared、base 模块）
  - 前端通用组件、hooks/composables、工具方法
  - 已存在的接口封装、分页/表格/表单处理逻辑
- **禁止**在以下场景中重复造轮子：
  - 项目中已存在功能等价或高度相似的实现
  - 通过简单抽取/扩展即可满足需求的场景

### 8.3 新代码组织规范

- 新业务代码必须：
  - 放置在**现有约定的模块与目录结构**中
  - 遵循既有的分层与职责划分（如 controller / service / repository）
- 禁止：
  - 为单一功能创建“孤立模块”或“临时目录”
  - 绕过现有公共层，直接在业务代码中实现通用逻辑
- 若新功能具备复用价值：
  - 应提取为公共组件/公共服务
  - 并放置在项目约定的公共模块中

### 8.4 实现方式与风格一致性

- 新增代码必须与现有代码在以下方面保持一致：
  - 命名风格（类名、方法名、变量名、字段名）
  - 异常处理方式
  - 日志记录规范
  - 参数校验与返回结构
- 禁止引入与现有风格明显不一致的实现方式（如不同的异步模型、不同的状态管理模式等）

### 8.5 Agent 特别约束（重要）

- AI Agent 在开发新业务/功能时：
  - **不得擅自引入新依赖或新技术方案**
  - **不得绕过现有工具类与公共组件**
  - 如发现现有能力不足，只能：
    - 标注 `TODO（需要确认）`
    - 并说明缺失能力与影响范围
- 在未获得明确指示前，**优先选择“最小改动、最大复用”的实现方案**

- TODO(need-confirmation)：是否需要小程序端特定的安全/权限校验规范

