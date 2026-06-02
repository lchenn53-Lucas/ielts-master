# IELTS Master - Claude Code Project Guide

## 常用命令

### 开发
- **启动全栈开发**: `npm run dev` (前端 :3000 + 后端 :3001)
- **仅前端**: `npm run dev:client`
- **仅后端**: `npm run dev:server`

### 构建与测试
- **构建**: `npm run build`
- **Lint**: `npm run lint`

### 数据库 (Prisma)
- **数据库迁移**: `npm run db:migrate` → `cd server && npx prisma migrate dev`
- **Prisma Studio**: `npm run db:studio` → `cd server && npx prisma studio`
- **数据填充**: `npm run db:seed` → `cd server && npx prisma db seed`
- **重新生成客户端**: `cd server && npx prisma generate`

## 项目架构

```
ielts-master/
├── client/                    # Next.js 15+ 前端 (App Router)
│   ├── src/
│   │   ├── app/              # App Router 页面 (文件即路由)
│   │   ├── components/       # 共享 UI 组件 (shadcn/ui + 自定义)
│   │   ├── features/         # 按功能模块组织的业务组件
│   │   ├── hooks/            # 自定义 React Hooks
│   │   ├── lib/              # 工具函数、API 客户端
│   │   ├── stores/           # Zustand 状态管理
│   │   └── styles/           # 全局样式
│   └── public/               # 静态资源 (图片、字体)
├── server/                    # Express.js 后端 API
│   ├── src/
│   │   ├── routes/           # 路由定义 (按模块拆分)
│   │   ├── controllers/      # 请求处理逻辑
│   │   ├── services/         # 业务逻辑层
│   │   ├── middleware/       # 中间件 (认证、校验、错误处理)
│   │   ├── utils/            # 工具函数
│   │   └── types/            # 类型定义
│   └── prisma/
│       ├── schema.prisma     # 数据模型定义
│       └── migrations/       # 数据库迁移文件
└── shared/                    # 前后端共享类型与常量
    └── src/
        └── index.ts          # API 响应类型、业务实体类型
```

## 代码规范

### TypeScript
- **必须开启 strict 模式**，禁止使用 `any` 类型（除非有充分理由并注释说明）
- 所有组件 Props 必须有完整的 interface/type 定义
- 优先使用 `type` 而非 `interface`（保持一致性）
- 使用 `as const` 声明常量元组

### 命名规范
- **组件命名**: PascalCase (`AuthForm`, `DashboardLayout`, `ProgressCard`)
- **文件命名**: kebab-case (`auth-form.tsx`, `dashboard-layout.tsx`, `progress-card.tsx`)
- **函数/变量**: camelCase (`handleSubmit`, `userData`, `isLoading`)
- **常量**: UPPER_SNAKE_CASE (`MAX_FILE_SIZE`, `API_BASE_URL`)
- **数据库字段**: camelCase (`targetScore`, `examDate`, `createdAt`)

### Tailwind CSS 规范
- 类名按以下顺序排列: `utility` → `layout` → `typography` → `装饰器`
- 示例: `flex items-center gap-4 px-6 py-3 text-lg font-semibold rounded-lg shadow-md hover:shadow-lg transition-shadow`
- 避免超过 10 个类名的单一元素，复杂样式抽取为组件或使用 `@apply`

### 文件组织
- 每个功能模块在 `src/features/<module-name>/` 下自包含
- 模块内结构: `components/`, `hooks/`, `types.ts`, `api.ts`
- 通用组件放在 `src/components/ui/`（shadcn 组件）或 `src/components/common/`（自定义通用组件）

## 重要约束

### 绝对不要做的事情
- **绝对不要**修改 `prisma/schema.prisma` 而不提供迁移文件
- **绝对不要**在客户端代码中暴露环境变量（仅 `NEXT_PUBLIC_*` 前缀可用）
- **绝对不要**在 API 响应中返回用户密码、passwordHash 等敏感信息
- **绝对不要**绕过 TypeScript 类型检查（`@ts-ignore`、`@ts-expect-error` 需注释原因）
- **绝对不要**在 useEffect 中进行异步操作而不处理 cleanup

### 必须做的事情
- 所有新组件必须包含错误边界（Error Boundary）或优雅的错误状态
- 所有 API 端点必须包含 Zod 请求参数校验
- 所有 API 响应必须遵循统一格式: `{ success: boolean, data?: T, error?: { code: string, message: string } }`
- 提交代码前运行 `npm run lint` 确保 ESLint 零警告
- 所有用户可见文本支持中英双语（至少中文）

## 常见陷阱

### Prisma
- 关系查询注意 N+1 问题，使用 `include` 或 `select` 预加载关联数据
- SQLite 不支持 enum 类型，使用 String 字段 + 应用层校验
- 迁移前确保 `DATABASE_URL` 环境变量已正确设置

### Next.js
- `'use client'` 指令只用于需要交互（useState、useEffect、事件处理）的组件
- Image 组件需在 `next.config.ts` 中配置 `remotePatterns` 允许外部图片域名
- 服务端组件不能导入客户端组件的 hooks

### 认证
- JWT Token 存储在 httpOnly cookie 中（防 XSS），不存储在 localStorage
- Access Token 15 分钟过期，Refresh Token 7 天过期
- 所有需要认证的 API 路由使用 `authenticate` 中间件

### 考试模拟
- 模拟考试提交时注意处理网络中断，支持断点续传（localStorage 暂存答案）
- 计时器使用服务端时间戳校准，防止客户端时钟篡改
