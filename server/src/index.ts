import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import { errorHandler } from './middleware/errorHandler';
import { authRouter } from './routes/auth';
import { userRouter } from './routes/users';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// 基础中间件
app.use(cors({
  origin: process.env.NODE_ENV === 'production'
    ? (process.env.CLIENT_URL || 'http://localhost:3000')
    : true, // 开发环境允许所有来源（方便手机端调试）
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());

// 健康检查
app.get('/api/health', (_req, res) => {
  res.json({ success: true, message: 'IELTS Master API is running' });
});

// 路由
app.use('/api/auth', authRouter);
app.use('/api/users', userRouter);

// 全局错误处理
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 IELTS Master API server running on http://localhost:${PORT}`);
});

export default app;
