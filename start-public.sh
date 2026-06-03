#!/bin/bash
# IELTS Master - 公开访问启动脚本 (Cloudflare Tunnel)
# 启动后可通过互联网在任何设备上访问，无密码页面

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
TUNNEL_URL_FILE="/tmp/ielts-tunnel-url.txt"

echo "══════════════════════════════════════════════"
echo "  🌍 IELTS Master - 公开访问模式"
echo "══════════════════════════════════════════════"
echo ""

# ====== 1. 启动后端 (Express) ======
echo "📡 [1/3] 启动后端服务器..."
cd "$SCRIPT_DIR/server"
npx tsx src/index.ts &
SERVER_PID=$!
sleep 2

if ! kill -0 $SERVER_PID 2>/dev/null; then
  echo "❌ 后端启动失败！"
  exit 1
fi
echo "   ✅ 后端已启动 (PID: $SERVER_PID)"

# ====== 2. 启动前端 (Next.js) ======
echo "🎨 [2/3] 启动前端服务器..."
cd "$SCRIPT_DIR/client"
npx next dev &
CLIENT_PID=$!
sleep 3

if ! kill -0 $CLIENT_PID 2>/dev/null; then
  echo "❌ 前端启动失败！"
  kill $SERVER_PID 2>/dev/null
  exit 1
fi
echo "   ✅ 前端已启动 (PID: $CLIENT_PID)"

# ====== 3. 启动 Cloudflare Tunnel (带自动重连) ======
echo "🔗 [3/3] 建立 Cloudflare 公网隧道..."

start_tunnel() {
  # 清理旧日志
  > "$TUNNEL_URL_FILE"
  npx --yes cloudflared tunnel --url http://localhost:3000 >> "$TUNNEL_URL_FILE" 2>&1 &
  TUNNEL_PID=$!

  # 等待隧道建立（提取 URL）
  for i in $(seq 1 30); do
    sleep 2
    TUNNEL_URL=$(grep -o 'https://[^ ]*\.trycloudflare\.com' "$TUNNEL_URL_FILE" 2>/dev/null)
    if [ -n "$TUNNEL_URL" ]; then
      echo "   ✅ 隧道已建立: $TUNNEL_URL"
      return 0
    fi
    if ! kill -0 $TUNNEL_PID 2>/dev/null; then
      return 1
    fi
  done
  return 1
}

# 首次启动
TUNNEL_URL=""
start_tunnel

if [ -z "$TUNNEL_URL" ]; then
  echo "❌ 隧道建立失败！请检查网络连接"
  kill $SERVER_PID $CLIENT_PID $TUNNEL_PID 2>/dev/null
  exit 1
fi

# 后台监控：隧道断开自动重连
(
  while true; do
    sleep 30
    # 测试隧道是否正常
    HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$TUNNEL_URL" 2>/dev/null)
    if [ "$HTTP_CODE" = "530" ] || [ "$HTTP_CODE" = "000" ]; then
      echo "$(date '+%H:%M:%S') ⚠️  隧道断开 (HTTP $HTTP_CODE)，正在重连..." >> "$TUNNEL_URL_FILE"
      kill $TUNNEL_PID 2>/dev/null
      sleep 3
      start_tunnel
      if [ -n "$TUNNEL_URL" ]; then
        echo "$(date '+%H:%M:%S') ✅ 隧道已重连: $TUNNEL_URL" >> "$TUNNEL_URL_FILE"
      fi
    fi
  done
) &
MONITOR_PID=$!

# ====== 完成 ======
echo ""
echo "══════════════════════════════════════════════"
echo "  ✅ 网站已公开上线！"
echo ""
echo "  🌍 公开访问地址："
echo "     $TUNNEL_URL"
echo ""
echo "  💻 本地访问: http://localhost:3000"
echo "  📡 后端 API:  http://localhost:3001"
echo ""
echo "  📱 任何设备、任何网络下都可以访问"
echo "     Android / iOS / Windows / macOS / Linux"
echo ""
echo "  ✅ 无需密码，直接打开即可使用"
echo "  🔒 自带 HTTPS 加密连接"
echo ""
echo "  ⚠️  按 Ctrl+C 停止所有服务"
echo "  ⚠️  每次重启后 URL 会变化"
echo "══════════════════════════════════════════════"

echo "$TUNNEL_URL" > "$TUNNEL_URL_FILE"

# 清理函数
cleanup() {
  echo ""
  echo "🛑 正在停止所有服务..."
  kill $SERVER_PID $CLIENT_PID $TUNNEL_PID $MONITOR_PID 2>/dev/null
  echo "✅ 所有服务已停止"
  exit 0
}

trap cleanup SIGINT SIGTERM

# 等待任意进程退出
wait
