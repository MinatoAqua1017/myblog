<template>
  <div class="blog-detail">
    <el-card v-loading="loading" class="detail-card" shadow="always">
      <template #header>
        <div class="detail-header">
          <el-button :icon="ArrowLeft" @click="$router.back()">返回</el-button>
          <el-tag type="info">{{ formatDate(blog.createTime) }}</el-tag>
        </div>
      </template>
      
      <div v-if="blog.id">
        <h1 class="blog-title">{{ blog.title }}</h1>
        
        <el-divider></el-divider>
        
        <div class="blog-content">
          <pre>{{ blog.content }}</pre>
        </div>
        
        <!-- 图片展示 -->
        <div v-if="blog.images?.length" class="media-section">
          <h3>
            <el-icon><Picture /></el-icon>
            图片附件
          </h3>
          <div class="images-grid">
            <el-image 
              v-for="(image, index) in blog.images" 
              :key="index"
              :src="image"
              :preview-src-list="blog.images"
              :initial-index="index"
              fit="cover"
              class="blog-image"
            >
              <template #error>
                <div class="image-error">
                  <el-icon><Picture /></el-icon>
                  <span>加载失败</span>
                </div>
              </template>
            </el-image>
          </div>
        </div>
        
        <!-- 视频展示 -->
        <div v-if="blog.videos?.length" class="media-section">
          <h3>
            <el-icon><VideoPlay /></el-icon>
            视频附件
          </h3>
          <div class="videos-list">
            <div v-for="(video, index) in blog.videos" :key="index" class="video-item">
              <video v-if="!isOnlineVideo(video)" :src="video" controls class="video-player"></video>
              <iframe 
                v-else
                :src="getEmbedUrl(video)" 
                frameborder="0" 
                allowfullscreen
                class="video-player"
              ></iframe>
            </div>
          </div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import axios from 'axios'

const route = useRoute()
const blog = ref({})
const loading = ref(false)

const loadBlog = async () => {
  loading.value = true
  try {
    const response = await axios.get(`/api/blogs/${route.params.id}`)
    blog.value = response.data
  } catch (error) {
    ElMessage.error('加载博客详情失败')
  } finally {
    loading.value = false
  }
}

const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const isOnlineVideo = (url) => {
  return url.includes('youtube.com') || 
         url.includes('youtu.be') || 
         url.includes('bilibili.com') ||
         url.includes('vimeo.com')
}

const getEmbedUrl = (url) => {
  if (url.includes('youtube.com') || url.includes('youtu.be')) {
    const videoId = url.includes('youtu.be') 
      ? url.split('/').pop()
      : new URLSearchParams(new URL(url).search).get('v')
    return `https://www.youtube.com/embed/${videoId}`
  }
  if (url.includes('bilibili.com')) {
    const bvid = url.match(/BV\w+/)?.[0]
    return `https://player.bilibili.com/player.html?bvid=${bvid}`
  }
  return url
}

onMounted(() => {
  loadBlog()
})
</script>

<style scoped>
.blog-detail {
  max-width: 1000px;
  margin: 0 auto;
}

.detail-card {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 15px;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.blog-title {
  font-size: 36px;
  color: #333;
  margin: 20px 0;
  font-weight: bold;
}

.blog-content {
  margin: 30px 0;
  line-height: 2;
  color: #333;
}

.blog-content pre {
  white-space: pre-wrap;
  word-wrap: break-word;
  font-family: inherit;
  font-size: 16px;
  line-height: 2;
  margin: 0;
}

.media-section {
  margin: 40px 0;
}

.media-section h3 {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #333;
  font-size: 20px;
  margin-bottom: 20px;
}

.images-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 15px;
}

.blog-image {
  width: 100%;
  aspect-ratio: 1;
  border-radius: 10px;
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.3s ease;
}

.blog-image:hover {
  transform: scale(1.05);
}

.image-error {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  background: #f5f7fa;
  color: #909399;
  gap: 10px;
  font-size: 14px;
}

.videos-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.video-item {
  border-radius: 10px;
  overflow: hidden;
  background: #000;
}

.video-player {
  width: 100%;
  height: 500px;
  border: none;
}

@media (max-width: 768px) {
  .blog-title {
    font-size: 28px;
  }
  
  .images-grid {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  }
  
  .video-player {
    height: 300px;
  }
}
</style>

