<template>
  <div id="app">
    <el-container class="main-container">
      <el-header class="header">
        <div class="logo" @click="$router.push('/')">
          <el-icon :size="32" style="margin-right: 10px;">
            <Histogram />
          </el-icon>
          <span class="logo-text">Cube Project</span>
        </div>
        <el-menu
          mode="horizontal"
          :default-active="activeIndex"
          class="nav-menu"
          background-color="transparent"
          text-color="#fff"
          active-text-color="#ffd04b"
          router
        >
          <el-menu-item index="/" route="/">
            <el-icon><HomeFilled /></el-icon>
            <span>首页</span>
          </el-menu-item>
          <el-menu-item index="/blogs" route="/blogs">
            <el-icon><Document /></el-icon>
            <span>博客列表</span>
          </el-menu-item>
          <el-menu-item index="/create" route="/create">
            <el-icon><EditPen /></el-icon>
            <span>发布博客</span>
          </el-menu-item>
        </el-menu>
      </el-header>
      
      <el-main class="main-content">
        <router-view></router-view>
      </el-main>
      
      <el-footer class="footer">
        <p>&copy; 2025 Cube Project Game Studio. All Rights Reserved.</p>
      </el-footer>
    </el-container>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const activeIndex = computed(() => route.path)

// 鼠标拖尾效果
onMounted(() => {
  let lastTime = 0
  const throttleDelay = 30 // 节流延迟，毫秒

  document.addEventListener('mousemove', (e) => {
    const currentTime = Date.now()
    if (currentTime - lastTime < throttleDelay) return
    lastTime = currentTime

    const trail = document.createElement('div')
    trail.className = 'mouse-trail'
    trail.style.left = e.pageX + 'px'
    trail.style.top = e.pageY + 'px'
    document.body.appendChild(trail)
    
    setTimeout(() => {
      trail.remove()
    }, 800)
  })
})
</script>

<style scoped>
.main-container {
  min-height: 100vh;
  background: transparent;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  padding: 0 40px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.logo {
  display: flex;
  align-items: center;
  color: white;
  font-size: 24px;
  font-weight: bold;
  cursor: pointer;
  transition: transform 0.3s ease;
}

.logo:hover {
  transform: scale(1.05);
}

.logo-text {
  background: linear-gradient(45deg, #fff, #ffd04b);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.nav-menu {
  border: none !important;
}

.main-content {
  padding: 40px;
  min-height: calc(100vh - 120px);
}

.footer {
  text-align: center;
  color: white;
  background: rgba(0, 0, 0, 0.2);
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: center;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

:deep(.el-menu-item) {
  border: none !important;
  font-weight: 500;
}

:deep(.el-menu-item:hover) {
  background-color: rgba(255, 255, 255, 0.1) !important;
}

:deep(.el-menu-item.is-active) {
  background-color: rgba(255, 208, 75, 0.2) !important;
}
</style>

