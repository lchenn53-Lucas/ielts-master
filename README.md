# IELTS Master - 雅思智能学习平台

IELTS Master 是一站式雅思备考系统，对标学习通、Duolingo 等国际大平台，构建「测—学—练—考—改—析」的完整学习闭环。

## 技术栈

| 层级 | 技术 |
|------|------|
| 前端框架 | Next.js 15+ (App Router) |
| 语言 | TypeScript (Strict Mode) |
| 样式 | Tailwind CSS + shadcn/ui |
| 状态管理 | Zustand + TanStack Query |
| 表单校验 | React Hook Form + Zod |
| 后端框架 | Express.js |
| ORM | Prisma |
| 数据库 | SQLite (开发) / PostgreSQL (生产) |
| 认证 | JWT (Access + Refresh Token) |

## 快速开始

### 环境要求
- Node.js 20+
- npm 10+

### 安装与启动

```bash
# 1. 安装根依赖
npm install

# 2. 安装前端依赖
cd client && npm install && cd ..

# 3. 安装后端依赖
cd server && npm install && cd ..

# 4. 初始化数据库
cd server && npx prisma migrate dev --name init && cd ..

# 5. 启动开发服务器 (前端 :3000 + 后端 :3001)
npm run dev
```

### 单独启动

```bash
# 仅前端
npm run dev:client

# 仅后端
npm run dev:server

# Prisma Studio (数据库管理界面)
npm run db:studio
```

## 项目结构

```
ielts-master/
├── client/           # Next.js 前端
│   ├── src/app/      # App Router 页面
│   ├── src/components/  # UI 组件
│   ├── src/features/    # 功能模块
│   ├── src/hooks/       # 自定义 Hooks
│   ├── src/lib/         # 工具函数
│   └── src/stores/      # 状态管理
├── server/           # Express 后端
│   ├── src/routes/      # API 路由
│   ├── src/middleware/   # 中间件
│   └── prisma/          # 数据模型与迁移
├── shared/           # 共享类型
├── CLAUDE.md         # AI 开发规范
└── README.md         # 本文件
```

## 功能模块

| 模块 | 状态 | 说明 |
|------|------|------|
| 用户系统与仪表板 | ✅ Phase 1 | 注册登录、个人档案、学习仪表盘 |
| AI 能力测评 | 📋 Phase 2 | 入站摸底、能力画像、学习路径推荐 |
| 词汇与语法 | 📋 Phase 3 | 核心词汇库、单词卡片、遗忘曲线复习 |
| 听力训练 | 📋 Phase 4a | 分题型练习、精听、变速播放 |
| 阅读训练 | 📋 Phase 4b | 分题型训练、长难句解析 |
| 写作训练 | 📋 Phase 4c | AI 批改、范文库 |
| 口语训练 | 📋 Phase 4d | AI 对话模拟、发音评测 |
| 全真模考 | 📋 Phase 5 | 机考界面还原、成绩报告 |
| 学习社区 | 📋 Phase 6 | 排行榜、打卡、积分 |
| 智能批改 | 📋 Phase 7 | AI 写作批改、口语评测、错题本 |

## API 文档

### 基础 URL
- 开发环境: `http://localhost:3001/api`
- 所有响应格式: `{ success: boolean, data?: T, error?: { code: string, message: string } }`

### 认证接口

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| POST | /api/auth/register | 用户注册 | ❌ |
| POST | /api/auth/login | 用户登录 | ❌ |
| POST | /api/auth/refresh | 刷新 Token | Refresh Token |
| POST | /api/auth/logout | 退出登录 | ❌ |

### 用户接口

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| GET | /api/users/me | 获取当前用户信息 | ✅ |
| PUT | /api/users/me | 更新个人档案 | ✅ |
| GET | /api/users/dashboard | 获取仪表板数据 | ✅ |

## 环境变量

### 后端 (server/.env)
```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="your-jwt-secret"
JWT_REFRESH_SECRET="your-refresh-secret"
PORT=3001
CLIENT_URL="http://localhost:3000"
```

### 前端 (client/.env.local)
```env
NEXT_PUBLIC_API_URL="http://localhost:3001/api"
```

## 设计理念

1. **以学习者为中心**: 消除用户与知识之间的摩擦，让平台成为日常学习流程的自然延伸
2. **数据驱动**: 基于学习数据和 AI 分析提供个性化学习路径推荐
3. **游戏化激励**: 通过积分、徽章、排行榜保持学习动力
4. **移动优先**: 响应式设计，移动端底部 Tab 栏扁平化布局

## License

MIT
