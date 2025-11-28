<template>
  <div class="blog-list">
    <div class="list-header">
      <h1>
        <el-icon :size="28"><Reading /></el-icon>
        <span>博客列表</span>
      </h1>
      <el-button type="primary" @click="$router.push('/create')">
        <el-icon><EditPen /></el-icon>
        <span>发布新博客</span>
      </el-button>
    </div>
    
    <el-empty v-if="!loading && blogs.length === 0" description="还没有博客，快去发布一篇吧！">
      <el-button type="primary" @click="$router.push('/create')">发布博客</el-button>
    </el-empty>
    
    <div v-loading="loading" class="blog-grid">
      <el-card 
        v-for="blog in blogs" 
        :key="blog.id" 
        class="blog-card"
        shadow="hover"
        @click="viewBlog(blog.id)"
      >
        <div class="blog-header">
          <h2>{{ blog.title }}</h2>
          <el-tag type="info" effect="plain" size="small">
            {{ formatDate(blog.createTime) }}
          </el-tag>
        </div>
        
        <div class="blog-content">
          <p>{{ truncateContent(blog.content) }}</p>
        </div>
        
        <!-- 媒体附件预览 -->
        <div v-if="blog.images?.length || blog.videos?.length" class="media-preview">
          <div class="media-grid">
            <!-- 图片预览 -->
            <div 
              v-for="(image, index) in blog.images?.slice(0, 5)" 
              :key="'img-' + index"
              class="media-item"
              @click.stop="previewImage(image)"
            >
              <el-image 
                :src="image" 
                fit="cover"
                :preview-src-list="blog.images"
                :initial-index="index"
                loading="lazy"
              >
                <template #error>
                  <div class="image-error">
                    <el-icon><Picture /></el-icon>
                  </div>
                </template>
              </el-image>
            </div>
            
            <!-- 视频预览 -->
            <div 
              v-for="(video, index) in blog.videos?.slice(0, 5 - (blog.images?.length || 0))" 
              :key="'vid-' + index"
              class="media-item video-item"
              @click.stop="playVideo(video)"
            >
              <div class="video-placeholder">
                <el-icon :size="40"><VideoPlay /></el-icon>
                <span>视频</span>
              </div>
            </div>
          </div>
          
          <div class="media-count">
            <el-tag v-if="blog.images?.length" type="success" size="small">
              <el-icon><Picture /></el-icon>
              {{ blog.images.length }} 张图片
            </el-tag>
            <el-tag v-if="blog.videos?.length" type="warning" size="small">
              <el-icon><VideoPlay /></el-icon>
              {{ blog.videos.length }} 个视频
            </el-tag>
          </div>
        </div>
        
        <div class="blog-footer">
          <el-button type="primary" link @click.stop="viewBlog(blog.id)">
            查看详情
            <el-icon><Right /></el-icon>
          </el-button>
          <el-button type="danger" link @click.stop="deleteBlog(blog.id)">
            <el-icon><Delete /></el-icon>
            删除
          </el-button>
        </div>
      </el-card>
    </div>
    
    <!-- 视频播放对话框 -->
    <el-dialog v-model="videoDialogVisible" title="视频播放" width="80%" center>
      <div class="video-container">
        <video v-if="currentVideo && !isOnlineVideo(currentVideo)" :src="currentVideo" controls style="width: 100%"></video>
        <iframe 
          v-else-if="currentVideo"
          :src="getEmbedUrl(currentVideo)" 
          frameborder="0" 
          allowfullscreen
          style="width: 100%; height: 500px;"
        ></iframe>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import axios from 'axios'

const router = useRouter()
const blogs = ref([])
const loading = ref(false)
const videoDialogVisible = ref(false)
const currentVideo = ref('')

const loadBlogs = async () => {
  loading.value = true
  try {
    const response = await axios.get('/api/blogs')
    blogs.value = response.data.sort((a, b) => 
      new Date(b.createTime) - new Date(a.createTime)
    )
  } catch (error) {
    ElMessage.error('加载博客列表失败')
  } finally {
    loading.value = false
  }
}

const viewBlog = (id) => {
  router.push(`/blog/${id}`)
}

const deleteBlog = async (id) => {
  try {
    await ElMessageBox.confirm('确定要删除这篇博客吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await axios.delete(`/api/blogs/${id}`)
    ElMessage.success('删除成功')
    loadBlogs()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const truncateContent = (content) => {
  return content.length > 150 ? content.substring(0, 150) + '...' : content
}

const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const previewImage = (image) => {
  // Element Plus 的 el-image 组件自带预览功能
}

const playVideo = (video) => {
  currentVideo.value = video
  videoDialogVisible.value = true
}

const isOnlineVideo = (url) => {
  return url.includes('youtube.com') || 
         url.includes('youtu.be') || 
         url.includes('bilibili.com') ||
         url.includes('vimeo.com')
}

const getEmbedUrl = (url) => {
  // YouTube
  if (url.includes('youtube.com') || url.includes('youtu.be')) {
    const videoId = url.includes('youtu.be') 
      ? url.split('/').pop()
      : new URLSearchParams(new URL(url).search).get('v')
    return `https://www.youtube.com/embed/${videoId}`
  }
  // Bilibili
  if (url.includes('bilibili.com')) {
    const bvid = url.match(/BV\w+/)?.[0]
    return `https://player.bilibili.com/player.html?bvid=${bvid}`
  }
  return url
}

onMounted(() => {
  loadBlogs()
})
</script>

<style scoped>
.blog-list {
  max-width: 1400px;
  margin: 0 auto;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  padding: 20px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 15px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.list-header h1 {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #333;
  font-size: 28px;
  margin: 0;
}

.blog-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 25px;
  min-height: 200px;
}

.blog-card {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 15px;
  transition: all 0.3s ease;
  cursor: pointer;
  overflow: hidden;
}

.blog-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.2);
}

.blog-header {
  display: flex;
  justify-content: space-between;
  align-items: start;
  gap: 15px;
  margin-bottom: 15px;
}

.blog-header h2 {
  flex: 1;
  color: #333;
  font-size: 20px;
  margin: 0;
  word-break: break-word;
}

.blog-content {
  margin-bottom: 15px;
}

.blog-content p {
  color: #666;
  line-height: 1.8;
  margin: 0;
  word-break: break-word;
}

.media-preview {
  margin: 20px 0;
}

.media-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  gap: 10px;
  margin-bottom: 10px;
}

.media-item {
  aspect-ratio: 1;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.3s ease;
}

.media-item:hover {
  transform: scale(1.05);
}

.media-item :deep(.el-image) {
  width: 100%;
  height: 100%;
}

.video-item {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.video-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  color: white;
  gap: 5px;
}

.video-placeholder span {
  font-size: 12px;
}

.image-error {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  background: #f5f7fa;
  color: #909399;
  font-size: 30px;
}

.media-count {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.blog-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 15px;
  border-top: 1px solid #eee;
}

.video-container {
  display: flex;
  justify-content: center;
  align-items: center;
  background: #000;
  border-radius: 8px;
  overflow: hidden;
}

@media (max-width: 768px) {
  .blog-grid {
    grid-template-columns: 1fr;
  }
  
  .list-header {
    flex-direction: column;
    gap: 15px;
  }
  
  .list-header h1 {
    font-size: 24px;
  }
}
</style>

