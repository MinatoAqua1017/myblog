import express from 'express'
import cors from 'cors'
import bodyParser from 'body-parser'
import multer from 'multer'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const PORT = 3001

// 确保上传目录存在
const uploadDir = path.join(__dirname, '../uploads')
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true })
}

// 配置文件上传
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir)
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, uniqueSuffix + path.extname(file.originalname))
  }
})

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 100 * 1024 * 1024 // 100MB 限制
  }
})

// 中间件
app.use(cors())
app.use(bodyParser.json())
app.use(bodyParser.urlencoded({ extended: true }))
app.use('/uploads', express.static(uploadDir))

// 内存数据库（简单存储）
let blogs = []
let blogIdCounter = 1

// 数据持久化文件
const dataFile = path.join(__dirname, 'blogs.json')

// 加载已保存的博客数据
const loadBlogs = () => {
  try {
    if (fs.existsSync(dataFile)) {
      const data = fs.readFileSync(dataFile, 'utf8')
      const parsed = JSON.parse(data)
      blogs = parsed.blogs || []
      blogIdCounter = parsed.counter || 1
      console.log(`加载了 ${blogs.length} 篇博客`)
    }
  } catch (error) {
    console.error('加载博客数据失败:', error)
  }
}

// 保存博客数据
const saveBlogs = () => {
  try {
    fs.writeFileSync(dataFile, JSON.stringify({
      blogs,
      counter: blogIdCounter
    }, null, 2))
  } catch (error) {
    console.error('保存博客数据失败:', error)
  }
}

// API 路由

// 获取所有博客
app.get('/api/blogs', (req, res) => {
  res.json(blogs)
})

// 获取单个博客
app.get('/api/blogs/:id', (req, res) => {
  const blog = blogs.find(b => b.id === parseInt(req.params.id))
  if (blog) {
    res.json(blog)
  } else {
    res.status(404).json({ error: '博客不存在' })
  }
})

// 创建博客
app.post('/api/blogs', (req, res) => {
  const newBlog = {
    id: blogIdCounter++,
    ...req.body,
    createTime: req.body.createTime || new Date().toISOString()
  }
  blogs.push(newBlog)
  saveBlogs()
  res.status(201).json(newBlog)
})

// 更新博客
app.put('/api/blogs/:id', (req, res) => {
  const index = blogs.findIndex(b => b.id === parseInt(req.params.id))
  if (index !== -1) {
    blogs[index] = {
      ...blogs[index],
      ...req.body,
      id: parseInt(req.params.id)
    }
    saveBlogs()
    res.json(blogs[index])
  } else {
    res.status(404).json({ error: '博客不存在' })
  }
})

// 删除博客
app.delete('/api/blogs/:id', (req, res) => {
  const index = blogs.findIndex(b => b.id === parseInt(req.params.id))
  if (index !== -1) {
    blogs.splice(index, 1)
    saveBlogs()
    res.json({ message: '删除成功' })
  } else {
    res.status(404).json({ error: '博客不存在' })
  }
})

// 文件上传
app.post('/api/upload', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: '没有文件上传' })
  }
  
  const fileUrl = `/uploads/${req.file.filename}`
  res.json({ 
    url: fileUrl,
    filename: req.file.filename,
    originalname: req.file.originalname,
    size: req.file.size
  })
})

// 多文件上传
app.post('/api/upload-multiple', upload.array('files', 10), (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ error: '没有文件上传' })
  }
  
  const files = req.files.map(file => ({
    url: `/uploads/${file.filename}`,
    filename: file.filename,
    originalname: file.originalname,
    size: file.size
  }))
  
  res.json({ files })
})

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Cube Project Blog API is running',
    blogs: blogs.length 
  })
})

// 启动服务器
loadBlogs()

app.listen(PORT, () => {
  console.log(`🚀 Cube Project Blog 后端服务器运行在 http://localhost:${PORT}`)
  console.log(`📝 当前博客数量: ${blogs.length}`)
})

// 优雅关闭
process.on('SIGINT', () => {
  console.log('\n保存数据并关闭服务器...')
  saveBlogs()
  process.exit(0)
})

