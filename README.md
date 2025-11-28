# Cube Project - 游戏工作室博客系统

一个现代化的博客管理系统，使用 Vue 3 + Element Plus + Express 构建。

## ✨ 功能特点

- 🎨 **美观大气的界面设计** - 渐变背景、毛玻璃效果、流畅动画
- 🖱️ **自定义鼠标样式** - 独特的鼠标指针和拖尾效果
- ✍️ **便捷的博客发布** - 支持标题、内容、图片和视频附件
- 📷 **多媒体支持** - 上传本地文件或使用在线链接
- 📱 **响应式设计** - 完美适配各种屏幕尺寸
- 🔍 **博客列表展示** - 卡片式布局，最多显示5个媒体附件预览

## 🛠️ 技术栈

### 前端
- Vue 3
- Vue Router
- Element Plus
- Vite
- Axios

### 后端
- Node.js
- Express
- Multer (文件上传)
- CORS

## 📦 安装和运行

### 1. 安装依赖

```bash
npm install
```

### 2. 本地开发

在两个终端中分别运行：

**终端 1 - 前端开发服务器：**
```bash
npm run dev
```
访问: http://localhost:3000

**终端 2 - 后端 API 服务器：**
```bash
npm run server
```
后端运行在: http://localhost:3001

### 3. 生产构建

```bash
npm run build
```

构建后的文件在 `dist` 目录中。

## 🚀 部署到 ECS 服务器

### 方案一：使用 PM2（推荐）

#### 1. 在服务器上安装 Node.js 和 PM2

```bash
# 安装 Node.js (推荐 v18 或更高版本)
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install -y nodejs

# 安装 PM2
sudo npm install -g pm2
```

#### 2. 上传代码到服务器

```bash
# 在本地打包代码
tar -czf cube-project-blog.tar.gz --exclude=node_modules .

# 上传到服务器（替换 your-server-ip 和路径）
scp cube-project-blog.tar.gz root@your-server-ip:/var/www/

# SSH 到服务器
ssh root@your-server-ip

# 解压
cd /var/www
tar -xzf cube-project-blog.tar.gz
cd cube-project-blog
```

#### 3. 安装依赖和构建

```bash
npm install
npm run build
```

#### 4. 创建 PM2 配置文件

创建 `ecosystem.config.cjs` 文件：

```javascript
module.exports = {
  apps: [
    {
      name: 'cube-blog-api',
      script: './server/index.js',
      instances: 1,
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
        PORT: 3001
      }
    }
  ]
}
```

#### 5. 使用 PM2 启动服务

```bash
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup
```

### 方案二：使用 Nginx + PM2

#### 1. 安装 Nginx

```bash
sudo yum install -y nginx
```

#### 2. 配置 Nginx

创建配置文件 `/etc/nginx/conf.d/cube-blog.conf`：

```nginx
server {
    listen 80;
    server_name your-domain.com;  # 替换为你的域名
    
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
        proxy_cache_bypass $http_upgrade;
    }
    
    # 上传文件访问
    location /uploads {
        alias /var/www/cube-project-blog/uploads;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
    
    # 压缩配置
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
}
```

#### 3. 启动 Nginx

```bash
sudo nginx -t  # 测试配置
sudo systemctl start nginx
sudo systemctl enable nginx
```

### 设置域名映射

#### 1. 在域名服务商添加 DNS 记录

添加 A 记录：
- **类型**: A
- **主机记录**: @ (根域名) 或 www (子域名)
- **记录值**: 你的 ECS 服务器 IP 地址
- **TTL**: 600 或默认值

#### 2. 配置 HTTPS (使用 Let's Encrypt)

```bash
# 安装 Certbot
sudo yum install -y certbot python3-certbot-nginx

# 获取 SSL 证书
sudo certbot --nginx -d your-domain.com -d www.your-domain.com

# 自动续期
sudo certbot renew --dry-run
```

#### 3. 更新 Nginx 配置（Certbot 会自动配置 HTTPS）

验证配置：
```bash
sudo nginx -t
sudo systemctl reload nginx
```

### 防火墙配置

```bash
# 开放 HTTP 和 HTTPS 端口
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --permanent --add-service=https
sudo firewall-cmd --reload
```

### 日常维护命令

```bash
# 查看应用状态
pm2 status

# 查看日志
pm2 logs cube-blog-api

# 重启应用
pm2 restart cube-blog-api

# 停止应用
pm2 stop cube-blog-api

# 查看 Nginx 日志
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

## 📁 项目结构

```
cube-project-blog/
├── src/
│   ├── views/          # 页面组件
│   │   ├── Home.vue
│   │   ├── BlogList.vue
│   │   ├── CreateBlog.vue
│   │   └── BlogDetail.vue
│   ├── router/         # 路由配置
│   ├── App.vue         # 根组件
│   ├── main.js         # 入口文件
│   └── style.css       # 全局样式
├── server/
│   ├── index.js        # Express 服务器
│   └── blogs.json      # 数据存储（自动生成）
├── uploads/            # 上传文件目录（自动生成）
├── dist/               # 构建输出目录
├── package.json
├── vite.config.js
└── README.md
```

## 🎯 使用说明

1. **访问首页** - 显示 Cube Project 工作室信息
2. **浏览博客** - 查看所有已发布的博客文章
3. **发布博客** - 创建新的博客内容
   - 填写标题和内容
   - 上传图片或添加图片链接
   - 上传视频或添加视频链接（支持 YouTube、Bilibili）
4. **查看详情** - 点击博客卡片查看完整内容

## 🔧 环境变量（可选）

创建 `.env` 文件：

```env
VITE_API_URL=http://localhost:3001
PORT=3001
```

## 📝 注意事项

1. 确保服务器有足够的存储空间存储上传的文件
2. 建议定期备份 `server/blogs.json` 和 `uploads` 目录
3. 生产环境建议使用数据库（如 MongoDB、MySQL）替代 JSON 文件存储
4. 上传文件大小限制为 100MB，可在 `server/index.js` 中调整
5. 建议配置 CDN 加速静态资源访问

## 📄 License

MIT License - 自由使用和修改

## 👨‍💻 作者

Cube Project Game Studio

---

**祝你使用愉快！如有问题，欢迎提 Issue。**

