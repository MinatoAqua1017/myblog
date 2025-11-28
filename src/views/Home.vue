<template>
  <div class="home">
    <div class="hero-section">
      <div class="hero-content">
        <el-icon :size="120" class="hero-icon">
          <Grid />
        </el-icon>
        <h1 class="hero-title">Cube Project</h1>
        <p class="hero-subtitle">独立游戏工作室 | 创造无限可能</p>
        <div class="hero-description">
          <p>欢迎来到 Cube Project 游戏工作室</p>
          <p>在这里，我们分享游戏开发的点点滴滴</p>
          <p>记录创意、技术与梦想的碰撞</p>
        </div>
        <div class="hero-actions">
          <el-button type="primary" size="large" @click="$router.push('/blogs')" class="action-btn">
            <el-icon><Reading /></el-icon>
            <span>浏览博客</span>
          </el-button>
          <el-button type="success" size="large" @click="$router.push('/create')" class="action-btn">
            <el-icon><EditPen /></el-icon>
            <span>发布内容</span>
          </el-button>
        </div>
      </div>
      
      <!-- 装饰性方块 -->
      <div class="cubes-container">
        <div class="cube" v-for="i in 8" :key="i" :style="getCubeStyle(i)"></div>
      </div>
    </div>
    
    <!-- 特色功能展示 -->
    <div class="features">
      <el-row :gutter="30">
        <el-col :xs="24" :sm="12" :md="6" v-for="feature in features" :key="feature.title">
          <el-card class="feature-card" shadow="hover">
            <el-icon :size="40" :style="{ color: feature.color }">
              <component :is="feature.icon"></component>
            </el-icon>
            <h3>{{ feature.title }}</h3>
            <p>{{ feature.description }}</p>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup>
import { reactive } from 'vue'

const features = reactive([
  {
    icon: 'Edit',
    title: '便捷发布',
    description: '轻松编辑标题和内容，支持富文本编辑',
    color: '#409EFF'
  },
  {
    icon: 'Picture',
    title: '多媒体支持',
    description: '上传图片和视频，或使用在线链接',
    color: '#67C23A'
  },
  {
    icon: 'Document',
    title: '博客管理',
    description: '清晰的博客列表，方便查看和管理',
    color: '#E6A23C'
  },
  {
    icon: 'View',
    title: '精美展示',
    description: '现代化的界面设计，流畅的交互体验',
    color: '#F56C6C'
  }
])

const getCubeStyle = (index) => {
  const positions = [
    { top: '10%', left: '5%', size: 60, delay: 0 },
    { top: '20%', right: '8%', size: 40, delay: 0.5 },
    { top: '50%', left: '3%', size: 50, delay: 1 },
    { top: '70%', right: '10%', size: 45, delay: 1.5 },
    { top: '15%', left: '50%', size: 35, delay: 2 },
    { top: '60%', left: '48%', size: 55, delay: 2.5 },
    { top: '85%', left: '15%', size: 40, delay: 3 },
    { top: '80%', right: '20%', size: 50, delay: 3.5 }
  ]
  
  const pos = positions[index - 1]
  return {
    top: pos.top,
    left: pos.left,
    right: pos.right,
    width: pos.size + 'px',
    height: pos.size + 'px',
    animationDelay: pos.delay + 's'
  }
}
</script>

<style scoped>
.home {
  position: relative;
}

.hero-section {
  position: relative;
  min-height: 70vh;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 60px 20px;
  overflow: hidden;
}

.hero-content {
  position: relative;
  z-index: 2;
  max-width: 800px;
}

.hero-icon {
  color: white;
  margin-bottom: 20px;
  animation: float 3s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-20px); }
}

.hero-title {
  font-size: 72px;
  font-weight: bold;
  color: white;
  margin-bottom: 20px;
  text-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  background: linear-gradient(45deg, #ffffff, #ffd04b, #ff6b6b);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  animation: gradient 3s ease infinite;
  background-size: 200% 200%;
}

@keyframes gradient {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}

.hero-subtitle {
  font-size: 24px;
  color: rgba(255, 255, 255, 0.95);
  margin-bottom: 30px;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
}

.hero-description {
  font-size: 16px;
  color: rgba(255, 255, 255, 0.85);
  line-height: 1.8;
  margin-bottom: 40px;
}

.hero-description p {
  margin: 10px 0;
}

.hero-actions {
  display: flex;
  gap: 20px;
  justify-content: center;
  flex-wrap: wrap;
}

.action-btn {
  font-size: 16px;
  padding: 20px 40px;
  border-radius: 30px;
  transition: all 0.3s ease;
}

.action-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.3);
}

/* 装饰性方块 */
.cubes-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  overflow: hidden;
}

.cube {
  position: absolute;
  background: rgba(255, 255, 255, 0.1);
  border: 2px solid rgba(255, 255, 255, 0.3);
  backdrop-filter: blur(5px);
  animation: rotate-cube 20s linear infinite;
  transform-style: preserve-3d;
}

@keyframes rotate-cube {
  0% { transform: rotate(0deg) rotateX(0deg) rotateY(0deg); }
  100% { transform: rotate(360deg) rotateX(360deg) rotateY(360deg); }
}

/* 特色功能 */
.features {
  padding: 60px 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.feature-card {
  text-align: center;
  padding: 30px 20px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 15px;
  transition: all 0.3s ease;
  height: 100%;
  min-height: 250px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.feature-card:hover {
  transform: translateY(-10px);
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.2);
}

.feature-card h3 {
  margin: 20px 0 10px;
  font-size: 20px;
  color: #333;
}

.feature-card p {
  color: #666;
  line-height: 1.6;
  font-size: 14px;
}

@media (max-width: 768px) {
  .hero-title {
    font-size: 48px;
  }
  
  .hero-subtitle {
    font-size: 18px;
  }
  
  .action-btn {
    padding: 15px 30px;
    font-size: 14px;
  }
}
</style>

