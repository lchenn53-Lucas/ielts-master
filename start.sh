#!/bin/bash
# IELTS Master - 一键启动脚本
# 使用方法: bash start.sh

echo "🚀 启动 IELTS Master..."
echo ""

# 启动后端 Express (端口 3001)
echo "📡 启动后端服务器..."
cd "$(dirname "$0")/server"
npx tsx src/index.ts &
SERVER_PID=$!

# 启动前端 Next.js (端口 3000)
echo "🎨 启动前端服务器..."
cd "$(dirname "$0")/client"
npx next dev &
CLIENT_PID=$!

sleep 3

# 获取本机 IP
LOCAL_IP=$(ifconfig | grep "inet " | grep -v 127.0.0.1 | head -1 | awk '{print $2}')

echo ""
echo "══════════════════════════════════════════"
echo "  ✅ IELTS Master 已启动！"
echo ""
echo "  💻 电脑访问: http://localhost:3000"
echo "  📱 手机访问: http://${LOCAL_IP}:3000"
echo "  📡 后端 API:  http://localhost:3001"
echo ""
echo "  ⚠️  手机需要和电脑连接同一个 WiFi"
echo "  ⚠️  按 Ctrl+C 停止所有服务"
echo "══════════════════════════════════════════"

# 等待任意子进程退出
wait
