# 开饭 — AI 食谱生成器

一个面向中国家庭的 AI 食谱 Web 应用。选食材、设口味、AI 一键生成每日午晚餐，支持收藏、分享、历史回顾。

## 技术栈

| 层级 | 技术 |
|------|------|
| 框架 | Vite 5 + React 18 |
| 样式 | Tailwind CSS 3 + CSS Custom Properties |
| 存储 | IndexedDB（idb 封装） |
| AI | DeepSeek API（聊天模型） |
| 配图 | Unsplash API |
| 部署 | Cloudflare Pages + Pages Functions |

## 功能一览

### 食谱生成
- 食材分类浏览（猪/牛/鸡/羊/鸭/海鲜/蔬菜/菌菇等 12 类）+ 搜索
- AI 推荐食材 — 根据历史记录智能推荐当季食材
- AI 优化分类 — 自动整理食材分类
- 严格 / 扩展模式 — 是否允许 AI 补充食材
- 人数 / 午/晚餐口味（独立设置）/ 儿童友好 / 儿童人数 设置
- 自动避免与昨日食谱重复

### 食谱展示
- 午餐/晚餐双卡片，每道菜配图
- 菜品详情（食材用量、步骤、小贴士）
- Unsplash 配图，支持「换一张」
- 「换一道菜」— 单菜品 AI 替换
- 调整意见 — 不满意输入反馈重新生成
- 儿童餐独立展示 — 口味非清淡时 👶 分区显示

### 收藏
- 菜品级收藏（红心切换）
- 收藏夹浏览（配图、日期、分类标签）

### 分享
- URL Hash 分享 — 生成完整食谱链接
- 接收方无需要登录，打开即看

### 历史
- 近 7 天历史记录
- 每道菜配缩略图
- 点击直接查看详情

### 其他
- 适老化设计 — 增大字号（基础 17px）、最小触控 44px
- 底部导航栏 — 首页 / 收藏 / 历史 快速切换
- 暖色调主题系统
- IndexedDB 本地持久化

## 快速开始

### 环境要求

- Node.js >= 18（本项目使用 v22.22.1）
- 不需要全局安装 npm，`node_modules` 已预装

### 启动开发服务器

```bash
cd recipe-app
node ./node_modules/.bin/vite --host
```

或使用启动脚本（自动检测 Node.js 路径）：

```bash
# Windows
start.bat

# Mac / Linux
bash start.sh
```

应用将在 `http://localhost:5173` 启动，手机通过局域网地址访问。

### 环境变量

复制 `.env.example` 为 `.env` 并填入 API Key：

```env
VITE_DEEPSEEK_API_KEY=your_deepseek_api_key_here
VITE_UNSPLASH_ACCESS_KEY=your_unsplash_access_key_here
```

- **DeepSeek Key**：必填，用于 AI 生成食谱
- **Unsplash Key**：选填，用于菜品配图（不填则显示占位图标）

## 访问控制

项目支持基于 **URL 邀请链接** 的访问控制，部署后访客必须持有有效链接才能进入。

### 原理

- 中间件 `functions/_middleware.js` 拦截所有请求
- URL 路径必须包含 `/invite/<token>` 才放行，否则跳转到 `/sorry`（无法访问页）
- 有效 token 列表存储在 Cloudflare Pages 环境变量 `VALID_TOKENS` 中

### 管理工作流

```
1. 生成 token：echo -n "任意备注" | md5sum | head -c 12
   → 得到 "a1b2c3d4e5f6"
2. 把 token 加到环境变量：Cloudflare 面板 → 设置 → 环境变量
   变量名: VALID_TOKENS
   变量值: a1b2c3d4e5f6,你自己的token,给朋友的token
3. 重新部署 → 生效
4. 把链接发给对方：https://your-site.com/invite/a1b2c3d4e5f6
```

更换链接/收回权限 → 改环境变量 → 重新部署 → 旧链接立即失效。

### 生成自己的永久 token

```bash
# 用 Node.js 或任意工具生成唯一 token
node -e "console.log(require('crypto').randomBytes(8).toString('hex'))"
# → 输出类似: a1b2c3d4e5f6a7b8
```

把这个 token 加到 `VALID_TOKENS` 里，你自己的链接就是 `https://your-site.com/invite/这里贴token`，存为书签即可。

## 部署

### Cloudflare Pages

项目内置 Cloudflare Pages Functions，API 请求通过 `/api/*` 代理，避免前端暴露 API Key。

1. 在 Cloudflare Pages 控制台连接 Git 仓库
2. 构建设置：
   - 构建命令：`npm run build`
   - 输出目录：`dist`
3. 在 Pages 项目设置中添加环境变量：
   - `DEEPSEEK_API_KEY`
   - `UNSPLASH_ACCESS_KEY`（可选）
4. 构建部署即可

前端代码会自动检测生产环境（`import.meta.env.PROD`），在线上时 API 走同域名 `/api/*` 代理，本地开发时直调第三方 API。

## 迭代版本

### v1.3 (2026-07-16)
`593546a` — 午/晚餐口味分离 + 儿童独立餐食

- 口味设置拆分为「午餐口味」和「晚餐口味」，可分别设定
- 新增儿童人数设置（1-5人）
- 儿童适配开启 + 口味非清淡时，AI 单独为儿童生成清淡食谱
- 菜品数据新增 `childrenDishes` 字段，独立展示儿童菜
- MealCard 和 DetailSheet 新增👶儿童餐分区
- 数据库迁移：旧设置自动升级到新格式

### v1.2 (2026-07-15)
`a0e43ed` — URL 邀请链接访问控制

- 新增 `functions/_middleware.js` — 全局中间件校验 invite token
- 新增 `public/sorry.html` — 无法访问提示页
- 新增环境变量 `VALID_TOKENS` — 存储有效 token 列表
- 访客必须持有有效 `/invite/<token>` 链接才能访问
- 换链接/收回权限：改环境变量 → 重新部署 → 即时生效

### v1.1 (2026-07-15)
`cb44cc5` — 大规模 UI 重设计与新功能

- 品牌更名为「开饭」，新增 SVG Logo（热气碗 +「开」字）
- CSS 自定义属性主题系统（暖色系），增大字号适配长辈使用
- 底部导航栏 — 首页 / 收藏 / 历史 三 tab 切换
- 收藏系统 — 菜品级收藏，IndexedDB 存储，FavoritesSheet 浏览
- 分享功能 — URL Hash 编码，无需服务端存储
- 食材选择器重构 — 搜索、分类标签、网格布局、严格/扩展模式
- AI Prompt 增强 — 收藏偏好参考、imageKeyword 字段、人数动态菜量
- Cloudflare Pages Functions 部署支持（API 代理）
- 动画效果 — 底部弹窗、淡入、心形点赞动画

### v1.0 (2026-07-10)
`8265dcc` — 首版完整功能

- Vite + React + Tailwind 项目脚手架
- IndexedDB 数据层（食谱、食材、设置）
- DeepSeek + Unsplash API 集成
- BottomSheet 可复用底部弹窗组件
- App 根组件（全局状态 + 界面调度）
- GenerateSheet — 食材分类选择、AI 推荐、优化分类、设置表单
- MealPlan / MealCard / DishCard / DetailSheet — 食谱展示链路
- HistorySheet — 近 5 天历史浏览
- 完善：gitignore、项目结构收尾

### v0.1 (2026-07-10)
`35d04ef` — 项目初始化

- 空项目脚手架搭建
