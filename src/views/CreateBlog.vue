<template>
  <div class="create-blog">
    <el-card class="form-card" shadow="always">
      <template #header>
        <div class="card-header">
          <el-icon :size="24"><EditPen /></el-icon>
          <span>发布新博客</span>
        </div>
      </template>
      
      <el-form :model="blogForm" :rules="rules" ref="formRef" label-width="100px" label-position="top">
        <el-form-item label="博客标题" prop="title">
          <el-input 
            v-model="blogForm.title" 
            placeholder="请输入博客标题" 
            size="large"
            :prefix-icon="Edit"
          ></el-input>
        </el-form-item>
        
        <el-form-item label="博客内容" prop="content">
          <el-input 
            v-model="blogForm.content" 
            type="textarea" 
            :rows="10"
            placeholder="请输入博客内容，支持换行..."
          ></el-input>
        </el-form-item>
        
        <el-form-item label="图片附件">
          <div class="upload-section">
            <el-upload
              action="/api/upload"
              list-type="picture-card"
              :on-success="handleImageSuccess"
              :on-remove="handleImageRemove"
              :file-list="imageList"
              accept="image/*"
              multiple
            >
              <el-icon><Plus /></el-icon>
            </el-upload>
            <div class="upload-tip">
              <el-text type="info" size="small">支持上传多张图片，或者添加在线图片链接</el-text>
            </div>
            <el-input 
              v-model="imageUrl" 
              placeholder="或输入在线图片URL"
              style="margin-top: 10px"
            >
              <template #append>
                <el-button @click="addImageUrl" :icon="Plus">添加</el-button>
              </template>
            </el-input>
          </div>
        </el-form-item>
        
        <el-form-item label="视频附件">
          <div class="upload-section">
            <el-upload
              action="/api/upload"
              list-type="text"
              :on-success="handleVideoSuccess"
              :on-remove="handleVideoRemove"
              :file-list="videoList"
              accept="video/*"
              multiple
            >
              <el-button type="primary" :icon="Upload">上传视频</el-button>
            </el-upload>
            <div class="upload-tip">
              <el-text type="info" size="small">支持上传视频文件，或者添加在线视频链接</el-text>
            </div>
            <el-input 
              v-model="videoUrl" 
              placeholder="或输入在线视频URL（支持YouTube, Bilibili等）"
              style="margin-top: 10px"
            >
              <template #append>
                <el-button @click="addVideoUrl" :icon="Plus">添加</el-button>
              </template>
            </el-input>
            
            <div v-if="blogForm.videos.length" class="video-list">
              <el-tag 
                v-for="(video, index) in blogForm.videos" 
                :key="index"
                closable
                @close="removeVideo(index)"
                type="success"
                style="margin: 5px"
              >
                {{ video }}
              </el-tag>
            </div>
          </div>
        </el-form-item>
        
        <el-form-item>
          <div class="form-actions">
            <el-button type="primary" size="large" @click="submitForm" :loading="loading">
              <el-icon><Check /></el-icon>
              <span>发布博客</span>
            </el-button>
            <el-button size="large" @click="resetForm">
              <el-icon><RefreshLeft /></el-icon>
              <span>重置</span>
            </el-button>
          </div>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
import axios from 'axios'

const router = useRouter()
const formRef = ref(null)
const loading = ref(false)
const imageUrl = ref('')
const videoUrl = ref('')
const imageList = ref([])
const videoList = ref([])

const blogForm = reactive({
  title: '',
  content: '',
  images: [],
  videos: []
})

const rules = {
  title: [
    { required: true, message: '请输入博客标题', trigger: 'blur' },
    { min: 3, max: 100, message: '标题长度在 3 到 100 个字符', trigger: 'blur' }
  ],
  content: [
    { required: true, message: '请输入博客内容', trigger: 'blur' },
    { min: 10, message: '内容至少 10 个字符', trigger: 'blur' }
  ]
}

const handleImageSuccess = (response, file) => {
  blogForm.images.push(response.url)
  ElMessage.success('图片上传成功')
}

const handleImageRemove = (file) => {
  const index = blogForm.images.indexOf(file.response?.url || file.url)
  if (index > -1) {
    blogForm.images.splice(index, 1)
  }
}

const addImageUrl = () => {
  if (imageUrl.value.trim()) {
    blogForm.images.push(imageUrl.value.trim())
    imageList.value.push({
      name: 'image-' + Date.now(),
      url: imageUrl.value.trim()
    })
    imageUrl.value = ''
    ElMessage.success('图片链接已添加')
  }
}

const handleVideoSuccess = (response, file) => {
  blogForm.videos.push(response.url)
  ElMessage.success('视频上传成功')
}

const handleVideoRemove = (file) => {
  const index = blogForm.videos.indexOf(file.response?.url || file.url)
  if (index > -1) {
    blogForm.videos.splice(index, 1)
  }
}

const addVideoUrl = () => {
  if (videoUrl.value.trim()) {
    blogForm.videos.push(videoUrl.value.trim())
    videoUrl.value = ''
    ElMessage.success('视频链接已添加')
  }
}

const removeVideo = (index) => {
  blogForm.videos.splice(index, 1)
}

const submitForm = async () => {
  await formRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        await axios.post('/api/blogs', {
          ...blogForm,
          createTime: new Date().toISOString()
        })
        
        ElMessage.success('博客发布成功！')
        setTimeout(() => {
          router.push('/blogs')
        }, 1000)
      } catch (error) {
        ElMessage.error('发布失败：' + error.message)
      } finally {
        loading.value = false
      }
    }
  })
}

const resetForm = () => {
  formRef.value.resetFields()
  blogForm.images = []
  blogForm.videos = []
  imageList.value = []
  videoList.value = []
  imageUrl.value = ''
  videoUrl.value = ''
}
</script>

<style scoped>
.create-blog {
  max-width: 1000px;
  margin: 0 auto;
}

.form-card {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 15px;
  overflow: hidden;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 20px;
  font-weight: bold;
  color: #333;
}

.upload-section {
  width: 100%;
}

.upload-tip {
  margin-top: 10px;
}

.video-list {
  margin-top: 15px;
  padding: 15px;
  background: #f5f7fa;
  border-radius: 8px;
}

.form-actions {
  display: flex;
  gap: 15px;
  justify-content: center;
  margin-top: 20px;
}

:deep(.el-form-item__label) {
  font-weight: bold;
  color: #333;
  font-size: 16px;
}

:deep(.el-textarea__inner) {
  font-size: 14px;
  line-height: 1.8;
}

:deep(.el-upload-list--picture-card .el-upload-list__item) {
  border-radius: 8px;
}
</style>

