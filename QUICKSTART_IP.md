# 🚀 快速开始指南 - 使用公网IP访问

> 本指南适用于**直接使用服务器公网IP访问**，无需域名。

---

## 📋 准备工作

- ✅ 一台云服务器（阿里云ECS、腾讯云、AWS等）
- ✅ 服务器公网IP地址
- ✅ SSH 访问权限
- ✅ 操作系统：Ubuntu 20.04+ / CentOS 7+

---

## 🎯 完整部署流程（20分钟）

### 第一步：连接到服务器

```bash
# 使用 SSH 连接到你的服务器
ssh root@你的服务器公网IP

# 例如：ssh root@123.45.67.89
```

---

### 第二步：安装必要软件

#### Ubuntu/Debian 系统：

```bash
# 更新软件包列表
sudo apt update

# 安装 Node.js 18.x
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# 验证安装
node -v   # 应显示 v18.x.x
npm -v    # 应显示 npm 版本

# 安装 PM2
sudo npm install -g pm2

# 安装 Nginx
sudo apt install -y nginx

# 安装 Git（可选，用于上传代码）
sudo apt install -y git
```

#### CentOS/RHEL 系统：

```bash
# 安装 Node.js 18.x
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install -y nodejs

# 验证安装
node -v
npm -v

# 安装 PM2
sudo npm install -g pm2

# 安装 Nginx
sudo yum install -y nginx

# 安装 Git（可选）
sudo yum install -y git
```

---

### 第三步：上传代码到服务器

**方法 A：使用 Git（推荐）**

```bash
# 在服务器上执行
cd /var/www
sudo git clone https://你的代码仓库地址.git cube-project-blog
cd cube-project-blog
sudo chown -R $USER:$USER .
```

**方法 B：使用 SCP 上传**

```bash
# 在本地电脑上打包代码（排除 node_modules）
cd 你的项目目录
tar -czf blog.tar.gz --exclude=node_modules --exclude=.git --exclude=dist .

# 上传到服务器
scp blog.tar.gz root@你的服务器IP:/tmp/

# 在服务器上解压
ssh root@你的服务器IP
sudo mkdir -p /var/www/cube-project-blog
cd /var/www/cube-project-blog
sudo tar -xzf /tmp/blog.tar.gz
sudo chown -R $USER:$USER .
```

**方法 C：使用 SFTP 工具（最简单）**

推荐使用 FileZilla、WinSCP 等工具：
1. 连接到服务器（IP、用户名、密码）
2. 上传整个项目文件夹到 `/var/www/cube-project-blog`

---

### 第四步：构建和启动应用

```bash
# 进入项目目录
cd /var/www/cube-project-blog

# 安装依赖
npm install

# 构建前端
npm run build

# 创建必要目录
mkdir -p uploads logs

# 启动后端服务
pm2 start ecosystem.config.cjs

# 查看状态
pm2 status

# 保存配置
pm2 save

# 设置开机自启
pm2 startup
# 会显示一条命令，复制执行它
```

---

### 第五步：配置 Nginx（使用 IP 访问）

```bash
# 创建 Nginx 配置文件
sudo nano /etc/nginx/conf.d/cube-blog.conf
```

**复制以下内容（无需修改，直接使用）：**

```nginx
server {
    listen 80 default_server;
    listen [::]:80 default_server;
    
    # 不设置 server_name，允许通过 IP 访问
    
    # 前端静态文件
    location / {
        root /var/www/cube-project-blog/dist;
        try_files $uri $uri/ /index.html;
        index index.html;
    }
    
    # 后端 API 代理
    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 300s;
        proxy_connect_timeout 75s;
    }
    
    # 上传文件访问
    location /uploads {
        alias /var/www/cube-project-blog/uploads;
        expires 30d;
        add_header Cache-Control "public, immutable";
        access_log off;
    }
    
    # 压缩配置
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_proxied any;
    gzip_comp_level 6;
    gzip_types text/plain text/css text/xml text/javascript 
               application/json application/javascript application/xml+rss 
               application/rss+xml font/truetype font/opentype 
               application/vnd.ms-fontobject image/svg+xml;
    
    # 安全头
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    
    # 文件上传大小限制
    client_max_body_size 100M;
}
```

**保存文件：**
- 按 `Ctrl + O`，回车保存
- 按 `Ctrl + X` 退出

**测试并启动 Nginx：**

```bash
# 删除默认配置（避免冲突）
sudo rm -f /etc/nginx/sites-enabled/default

# 测试配置
sudo nginx -t

# 如果测试通过，启动 Nginx
sudo systemctl start nginx
sudo systemctl enable nginx

# 查看状态
sudo systemctl status nginx
```

---

### 第六步：配置防火墙

#### Ubuntu/Debian (使用 ufw)：

```bash
# 允许 HTTP 和 HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 22/tcp  # SSH 端口，必须保留

# 启用防火墙（如果还没启用）
sudo ufw enable

# 查看状态
sudo ufw status
```

#### CentOS/RHEL (使用 firewalld)：

```bash
# 允许 HTTP 和 HTTPS
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --permanent --add-service=https
sudo firewall-cmd --reload

# 查看状态
sudo firewall-cmd --list-all
```

---

### 第七步：配置云服务器安全组

**⚠️ 重要：必须在云服务商控制台配置安全组规则**

#### 阿里云 ECS：

1. 登录阿里云控制台
2. 进入 **ECS 控制台** → **实例**
3. 找到你的服务器，点击 **更多** → **网络和安全组** → **安全组配置**
4. 点击 **配置规则** → **添加安全组规则**
5. 添加以下规则：

| 规则方向 | 授权策略 | 协议类型 | 端口范围 | 授权对象 | 描述 |
|---------|---------|---------|---------|---------|-----|
| 入方向 | 允许 | TCP | 80 | 0.0.0.0/0 | HTTP |
| 入方向 | 允许 | TCP | 443 | 0.0.0.0/0 | HTTPS |
| 入方向 | 允许 | TCP | 22 | 0.0.0.0/0 | SSH |

#### 腾讯云 CVM：

1. 登录腾讯云控制台
2. 进入 **云服务器** → **安全组**
3. 选择实例关联的安全组，点击 **修改规则**
4. 添加入站规则：端口 80、443、22

#### AWS EC2：

1. 进入 EC2 控制台
2. 选择实例，点击 **Security Groups**
3. 编辑入站规则，添加端口 80、443、22

---

### 第八步：访问你的网站

在浏览器中输入：

```
http://你的服务器公网IP
```

例如：`http://123.45.67.89`

🎉 **成功！** 你应该能看到 Cube Project 博客首页了。

---

## 📊 常用管理命令

### PM2 进程管理

```bash
# 查看运行状态
pm2 status

# 查看实时日志
pm2 logs cube-blog-api

# 重启应用
pm2 restart cube-blog-api

# 停止应用
pm2 stop cube-blog-api

# 查看详细信息
pm2 show cube-blog-api
```

### Nginx 管理

```bash
# 查看状态
sudo systemctl status nginx

# 重启 Nginx
sudo systemctl restart nginx

# 重新加载配置（不中断服务）
sudo systemctl reload nginx

# 测试配置文件
sudo nginx -t

# 查看访问日志
sudo tail -f /var/log/nginx/access.log

# 查看错误日志
sudo tail -f /var/log/nginx/error.log
```

### 查看端口占用

```bash
# 查看 3001 端口（后端）
sudo lsof -i :3001
sudo netstat -tulnp | grep 3001

# 查看 80 端口（Nginx）
sudo lsof -i :80
sudo netstat -tulnp | grep 80
```

---

## 🔄 更新部署

当你修改代码后，更新服务器：

```bash
# SSH 到服务器
ssh root@你的服务器IP
cd /var/www/cube-project-blog

# 如果使用 Git
git pull

# 重新安装依赖（如果 package.json 有变化）
npm install

# 重新构建前端
npm run build

# 重启后端
pm2 restart cube-blog-api

# 无需重启 Nginx（前端是静态文件，自动更新）
```

---

## ⚠️ 常见问题解决

### 1. 无法访问网站

**检查清单：**

```bash
# 1. 检查 PM2 是否运行
pm2 status

# 2. 检查 Nginx 是否运行
sudo systemctl status nginx

# 3. 检查端口是否监听
sudo netstat -tulnp | grep -E '80|3001'

# 4. 检查防火墙
sudo ufw status  # Ubuntu
sudo firewall-cmd --list-all  # CentOS

# 5. 测试本地访问
curl http://localhost
curl http://localhost:3001/api/health

# 6. 查看 Nginx 错误日志
sudo tail -50 /var/log/nginx/error.log
```

### 2. API 请求失败（404 或 502）

```bash
# 检查后端是否运行
pm2 logs cube-blog-api

# 测试后端 API
curl http://localhost:3001/api/health

# 如果后端正常但 Nginx 代理失败，检查配置
sudo nginx -t
```

### 3. 上传文件失败

```bash
# 检查 uploads 目录权限
ls -la /var/www/cube-project-blog/uploads

# 修改权限
sudo chown -R www-data:www-data /var/www/cube-project-blog/uploads  # Ubuntu
sudo chown -R nginx:nginx /var/www/cube-project-blog/uploads  # CentOS
sudo chmod -R 755 /var/www/cube-project-blog/uploads
```

### 4. 页面显示 403 Forbidden

```bash
# 检查 dist 目录权限
sudo chown -R www-data:www-data /var/www/cube-project-blog/dist  # Ubuntu
sudo chown -R nginx:nginx /var/www/cube-project-blog/dist  # CentOS
sudo chmod -R 755 /var/www/cube-project-blog/dist

# 检查 SELinux（CentOS）
sudo setenforce 0  # 临时关闭测试
sudo getenforce  # 查看状态
```

### 5. PM2 无法开机自启

```bash
# 重新设置
pm2 save
pm2 startup

# 会显示一条命令，例如：
# sudo env PATH=$PATH:/usr/bin pm2 startup systemd -u username --hp /home/username
# 复制并执行这条命令
```

---

## 🔒 安全建议

### 1. 修改 SSH 端口（可选）

```bash
sudo nano /etc/ssh/sshd_config
# 修改：Port 22 → Port 2222
sudo systemctl restart sshd

# 记得在防火墙开放新端口
sudo ufw allow 2222/tcp
```

### 2. 禁用 root 直接登录（可选）

```bash
# 创建普通用户
sudo adduser yourusername
sudo usermod -aG sudo yourusername

# 修改 SSH 配置
sudo nano /etc/ssh/sshd_config
# 设置：PermitRootLogin no
```

### 3. 定期备份

```bash
# 备份博客数据
tar -czf backup-$(date +%Y%m%d).tar.gz \
  /var/www/cube-project-blog/server/blogs.json \
  /var/www/cube-project-blog/uploads

# 下载到本地
scp root@你的服务器IP:/root/backup-*.tar.gz ./
```

---

## 📞 快速命令参考

```bash
# 一键检查所有服务状态
pm2 status && sudo systemctl status nginx && sudo ufw status

# 一键查看所有日志
pm2 logs cube-blog-api --lines 50

# 一键重启所有服务
pm2 restart cube-blog-api && sudo systemctl reload nginx

# 查看系统资源使用
pm2 monit
htop  # 需要安装: sudo apt install htop
```

---

## 🎯 下一步

- ✅ 网站已经可以通过 IP 访问
- 📝 开始发布你的第一篇博客
- 🔧 根据需要自定义样式和功能
- 💾 定期备份数据
- 🔒 考虑添加用户认证功能

---

## 💡 提示

1. **记住你的服务器IP**：可以保存到浏览器书签
2. **HTTPS**：使用 IP 访问无法配置 HTTPS（需要域名）
3. **性能监控**：使用 `pm2 monit` 查看实时性能
4. **日志**：定期检查 `pm2 logs` 和 Nginx 日志

---

**部署成功后，访问 `http://你的IP` 即可使用！** 🎉

