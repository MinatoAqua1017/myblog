#!/bin/bash

# Cube Project Blog 部署脚本
# 使用方法: ./deploy.sh

set -e

echo "🚀 开始部署 Cube Project Blog..."

# 颜色定义
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 1. 安装依赖
echo -e "${YELLOW}📦 安装依赖...${NC}"
npm install

# 2. 构建前端
echo -e "${YELLOW}🏗️  构建前端应用...${NC}"
npm run build

# 3. 创建必要的目录
echo -e "${YELLOW}📁 创建上传目录...${NC}"
mkdir -p uploads
mkdir -p logs

# 4. 检查 PM2 是否安装
if ! command -v pm2 &> /dev/null; then
    echo -e "${YELLOW}⚠️  PM2 未安装，正在安装...${NC}"
    npm install -g pm2
fi

# 5. 停止旧进程（如果存在）
echo -e "${YELLOW}🛑 停止旧进程...${NC}"
pm2 stop cube-blog-api || true
pm2 delete cube-blog-api || true

# 6. 启动新进程
echo -e "${YELLOW}▶️  启动应用...${NC}"
pm2 start ecosystem.config.cjs

# 7. 保存 PM2 配置
pm2 save

# 8. 设置开机自启（首次部署时）
pm2 startup || true

echo -e "${GREEN}✅ 部署完成！${NC}"
echo -e "${GREEN}前端文件: ./dist${NC}"
echo -e "${GREEN}后端服务: PM2 管理${NC}"
echo ""
echo "📊 查看状态: pm2 status"
echo "📝 查看日志: pm2 logs cube-blog-api"
echo "🔄 重启应用: pm2 restart cube-blog-api"

