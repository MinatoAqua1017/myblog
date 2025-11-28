# 🚀 快速开始指南

## 本地开发（5分钟启动）

### 1. 安装依赖
```bash
npm install
```

### 2. 启动开发环境

**Windows 用户 - 使用 PowerShell：**
```powershell
# 启动后端（在第一个终端）
npm run server

# 启动前端（在第二个终端，新开一个窗口）
npm run dev
```

**Linux/Mac 用户：**
```bash
# 启动后端
npm run server &

# 启动前端
npm run dev
```

### 3. 访问应用
- 前端：http://localhost:3000
- 后端 API：http://localhost:3001

---

## 🌐 部署到阿里云 ECS（完整流程）

### 准备工作
- ✅ 一台阿里云 ECS 服务器（建议 2核4G 以上）
- ✅ 一个已备案的域名
- ✅ SSH 访问权限

### 第一步：服务器环境配置

```bash
# 1. SSH 连接到服务器
ssh root@你的服务器IP

# 2. 安装 Node.js 18
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install -y nodejs

# 3. 验证安装
node -v  # 应该显示 v18.x.x
npm -v

# 4. 安装 PM2（进程管理工具）
sudo npm install -g pm2

# 5. 安装 Nginx
sudo yum install -y nginx

# 6. 安装 Git
sudo yum install -y git
```

### 第二步：上传代码到服务器

**方法 A：使用 Git（推荐）**
```bash
# 在服务器上
cd /var/www
sudo git clone https://github.com/你的用户名/cube-project-blog.git
cd cube-project-blog
sudo chown -R $USER:$USER .
```

**方法 B：手动上传**
```bash
# 在本地电脑打包（排除 node_modules）
tar -czf blog.tar.gz --exclude=node_modules --exclude=.git .

# 上传到服务器
scp blog.tar.gz root@你的服务器IP:/var/www/

# 在服务器上解压
ssh root@你的服务器IP
cd /var/www
mkdir -p cube-project-blog
tar -xzf blog.tar.gz -C cube-project-blog
cd cube-project-blog
```

### 第三步：构建和启动应用

```bash
# 1. 安装依赖
npm install

# 2. 构建前端
npm run build

# 3. 创建必要目录
mkdir -p uploads logs

# 4. 使用 PM2 启动后端
pm2 start ecosystem.config.cjs

# 5. 设置开机自启
pm2 save
pm2 startup

# 6. 验证运行状态
pm2 status
```

### 第四步：配置 Nginx

```bash
# 1. 创建 Nginx 配置
sudo nano /etc/nginx/conf.d/cube-blog.conf
```

复制以下内容（**记得替换 your-domain.com**）：

```nginx
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;
    
    location / {
        root /var/www/cube-project-blog/dist;
        try_files $uri $uri/ /index.html;
        index index.html;
    }
    
    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
    
    location /uploads {
        alias /var/www/cube-project-blog/uploads;
        expires 30d;
    }
    
    client_max_body_size 100M;
}
```

```bash
# 2. 测试配置
sudo nginx -t

# 3. 启动 Nginx
sudo systemctl start nginx
sudo systemctl enable nginx

# 4. 检查状态
sudo systemctl status nginx
```

### 第五步：配置域名 DNS

1. 登录你的域名服务商（如阿里云、腾讯云、Cloudflare）
2. 进入 DNS 解析设置
3. 添加 A 记录：
   - **记录类型**：A
   - **主机记录**：@ （代表根域名）
   - **记录值**：你的 ECS 服务器公网 IP
   - **TTL**：600
4. （可选）添加 www 子域名：
   - **记录类型**：A
   - **主机记录**：www
   - **记录值**：你的 ECS 服务器公网 IP

**等待 DNS 生效（5-30分钟）**

### 第六步：配置 HTTPS（可选但推荐）

```bash
# 1. 安装 Certbot
sudo yum install -y certbot python3-certbot-nginx

# 2. 获取 SSL 证书（会自动配置 Nginx）
sudo certbot --nginx -d your-domain.com -d www.your-domain.com

# 3. 设置自动续期
sudo certbot renew --dry-run

# 4. 重启 Nginx
sudo systemctl reload nginx
```

### 第七步：配置防火墙

```bash
# 开放 HTTP 和 HTTPS 端口
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --permanent --add-service=https
sudo firewall-cmd --reload

# 查看已开放端口
sudo firewall-cmd --list-all
```

### 第八步：验证部署

1. 浏览器访问：http://your-domain.com
2. 检查首页是否正常显示
3. 尝试发布一篇博客
4. 上传图片和视频测试

---

## 📊 常用管理命令

### PM2 进程管理
```bash
pm2 status              # 查看状态
pm2 logs cube-blog-api  # 查看日志
pm2 restart cube-blog-api  # 重启应用
pm2 stop cube-blog-api  # 停止应用
pm2 delete cube-blog-api  # 删除应用
```

### Nginx 管理
```bash
sudo systemctl status nginx   # 查看状态
sudo systemctl restart nginx  # 重启
sudo systemctl reload nginx   # 重新加载配置
sudo nginx -t                 # 测试配置
```

### 日志查看
```bash
# 应用日志
pm2 logs

# Nginx 访问日志
sudo tail -f /var/log/nginx/access.log

# Nginx 错误日志
sudo tail -f /var/log/nginx/error.log
```

---

## 🔄 更新部署

当你修改了代码后，需要更新服务器：

```bash
# 1. 在本地构建新版本
npm run build

# 2. 上传 dist 目录到服务器
scp -r dist root@你的服务器IP:/var/www/cube-project-blog/

# 3. 如果修改了后端代码，需要重启 PM2
ssh root@你的服务器IP
cd /var/www/cube-project-blog
pm2 restart cube-blog-api
```

或使用提供的部署脚本：

```bash
# 在服务器上
cd /var/www/cube-project-blog
chmod +x deploy.sh
./deploy.sh
```

---

## ⚠️ 常见问题

### 1. 端口被占用
```bash
# 查看端口占用
sudo lsof -i :3001
sudo lsof -i :80

# 杀死进程
sudo kill -9 进程ID
```

### 2. Nginx 403 错误
```bash
# 检查文件权限
sudo chown -R nginx:nginx /var/www/cube-project-blog/dist
sudo chmod -R 755 /var/www/cube-project-blog/dist
```

### 3. 上传文件失败
```bash
# 检查 uploads 目录权限
sudo chown -R $USER:$USER /var/www/cube-project-blog/uploads
sudo chmod -R 755 /var/www/cube-project-blog/uploads
```

### 4. 域名无法访问
- 检查 DNS 是否生效：`ping your-domain.com`
- 检查 Nginx 配置：`sudo nginx -t`
- 检查防火墙：`sudo firewall-cmd --list-all`
- 检查阿里云安全组规则（需要开放 80 和 443 端口）

---

## 📞 技术支持

如遇到问题：
1. 查看日志文件
2. 检查 PM2 和 Nginx 状态
3. 验证端口和防火墙设置
4. 确认域名 DNS 解析正确

祝你部署顺利！🎉

