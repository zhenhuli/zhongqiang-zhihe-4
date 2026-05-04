<script setup lang="ts">
import { ref } from 'vue'
import { Carousel } from '@/lib'
import type { CarouselItem, CarouselMode } from '@/lib/types'

const carouselItems: CarouselItem[] = [
  {
    id: 1,
    src: 'https://picsum.photos/1200/600?random=1',
    alt: '自然风光',
    title: '壮丽山川',
    description: '探索大自然的美丽风光，感受山川的雄伟壮丽'
  },
  {
    id: 2,
    src: 'https://picsum.photos/1200/600?random=2',
    alt: '城市夜景',
    title: '繁华都市',
    description: '感受城市的脉搏，体验现代化都市的魅力'
  },
  {
    id: 3,
    src: 'https://picsum.photos/1200/600?random=3',
    alt: '海洋世界',
    title: '蔚蓝海洋',
    description: '探索神秘的海洋世界，感受大海的宽广与深邃'
  },
  {
    id: 4,
    src: 'https://picsum.photos/1200/600?random=4',
    alt: '森林秘境',
    title: '森林秘境',
    description: '漫步在茂密的森林中，聆听大自然的声音'
  },
  {
    id: 5,
    src: 'https://picsum.photos/1200/600?random=5',
    alt: '星空璀璨',
    title: '星空璀璨',
    description: '仰望星空，感受宇宙的浩瀚与神秘'
  }
]

const modes: { value: CarouselMode; label: string; description: string }[] = [
  { value: 'slide', label: '左右滑动', description: '经典水平滑动效果' },
  { value: 'fade', label: '淡入淡出', description: '平滑透明度过渡' },
  { value: 'card', label: '卡片堆叠', description: '3D卡片堆叠效果' },
  { value: 'grid', label: '格栅', description: '矩阵格子交错显示' },
  { value: 'rotate', label: '3D旋转', description: '3D旋转木马效果' },
  { value: 'zoom', label: '缩放', description: '放大缩小切换' },
  { value: 'flip', label: '翻转', description: '卡片翻转动画' },
  { value: 'cube', label: '立方体', description: '3D立方体旋转' }
]

const activeMode = ref<CarouselMode>('slide')
const autoPlay = ref(false)
const currentSlideIndex = ref(0)

function handleChange(index: number) {
  currentSlideIndex.value = index
}
</script>

<template>
  <main class="home-view">
    <header class="header">
      <h1>Vue 轮播组件库</h1>
      <p class="subtitle">支持8种切换样式的强大轮播组件 - 可发布到npm</p>
    </header>

    <section class="demo-section">
      <div class="controls">
        <div class="mode-selector-wrapper">
          <div class="mode-selector">
            <span>基础模式：</span>
            <button
              v-for="mode in modes.slice(0, 3)"
              :key="mode.value"
              class="mode-btn"
              :class="{ active: activeMode === mode.value }"
              @click="activeMode = mode.value"
              :title="mode.description"
            >
              {{ mode.label }}
            </button>
          </div>
          <div class="mode-selector">
            <span>高级模式：</span>
            <button
              v-for="mode in modes.slice(3)"
              :key="mode.value"
              class="mode-btn advanced"
              :class="{ active: activeMode === mode.value }"
              @click="activeMode = mode.value"
              :title="mode.description"
            >
              {{ mode.label }}
            </button>
          </div>
        </div>
        
        <div class="auto-play-control">
          <label>
            <input type="checkbox" v-model="autoPlay" />
            自动播放
          </label>
        </div>
      </div>

      <div class="carousel-wrapper">
        <Carousel
          :items="carouselItems"
          :mode="activeMode"
          :auto-play="autoPlay"
          :interval="3000"
          :show-indicators="true"
          :show-arrows="true"
          :infinite="true"
          height="450px"
          @change="handleChange"
        />
      </div>

      <div class="slide-info">
        当前第 <span class="current-index">{{ currentSlideIndex + 1 }}</span> 张，共 <span>{{ carouselItems.length }}</span> 张
        <span class="mode-badge">当前模式: {{ modes.find(m => m.value === activeMode)?.label }}</span>
      </div>
    </section>

    <section class="features-section">
      <h2>8种切换模式</h2>
      <div class="modes-grid">
        <div 
          v-for="mode in modes" 
          :key="mode.value" 
          class="mode-card"
          :class="{ active: activeMode === mode.value }"
          @click="activeMode = mode.value"
        >
          <div class="mode-icon">
            <span v-if="mode.value === 'slide'">↔️</span>
            <span v-else-if="mode.value === 'fade'">✨</span>
            <span v-else-if="mode.value === 'card'">🎴</span>
            <span v-else-if="mode.value === 'grid'">🔲</span>
            <span v-else-if="mode.value === 'rotate'">🔄</span>
            <span v-else-if="mode.value === 'zoom'">🔍</span>
            <span v-else-if="mode.value === 'flip'">🔃</span>
            <span v-else-if="mode.value === 'cube'">📦</span>
          </div>
          <h3>{{ mode.label }}</h3>
          <p>{{ mode.description }}</p>
        </div>
      </div>
    </section>

    <section class="features-section">
      <h2>功能特性</h2>
      <div class="features-grid">
        <div class="feature-card">
          <div class="feature-icon">🎠</div>
          <h3>8种切换模式</h3>
          <p>支持左右滑动、淡入淡出、卡片、格栅、3D旋转、缩放、翻转、立方体8种切换效果</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon">⏱️</div>
          <h3>自动播放</h3>
          <p>支持自动播放功能，可自定义切换间隔时间</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon">🔄</div>
          <h3>无限循环</h3>
          <p>支持无限循环模式，让轮播体验更加流畅</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon">🎯</div>
          <h3>指示器导航</h3>
          <p>提供可视化的导航指示器，快速定位到任意幻灯片</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon">📦</div>
          <h3>可发布到npm</h3>
          <p>标准的npm组件库结构，支持ESM、CJS、UMD三种格式</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon">📝</div>
          <h3>TypeScript支持</h3>
          <p>完整的TypeScript类型声明，提供优秀的开发体验</p>
        </div>
      </div>
    </section>

    <section class="usage-section">
      <h2>使用方式</h2>
      <div class="usage-grid">
        <div class="usage-card">
          <h3>1. 安装</h3>
          <div class="code-block">
            <pre><code>npm install vue-carousel-library
# 或
yarn add vue-carousel-library</code></pre>
          </div>
        </div>

        <div class="usage-card">
          <h3>2. 全局注册</h3>
          <div class="code-block">
            <pre><code>import { createApp } from 'vue'
import CarouselLibrary from 'vue-carousel-library'

const app = createApp(App)
app.use(CarouselLibrary)
app.mount('#app')</code></pre>
          </div>
        </div>

        <div class="usage-card">
          <h3>3. 局部导入</h3>
          <div class="code-block">
            <pre><code>import { Carousel } from 'vue-carousel-library'
import type { CarouselItem } from 'vue-carousel-library'

// 在组件中使用
const items: CarouselItem[] = [...]

&lt;Carousel :items="items" mode="slide" /&gt;</code></pre>
          </div>
        </div>

        <div class="usage-card">
          <h3>4. Props配置</h3>
          <div class="code-block">
            <pre><code>&lt;Carousel
  :items="items"
  mode="slide"
  // 可用模式:
  // slide | fade | card
  // grid | rotate | zoom
  // flip | cube
  :auto-play="true"
  :interval="3000"
  :show-indicators="true"
  :show-arrows="true"
  :infinite="true"
  height="400px"
  @change="(index, item) => ..."
/&gt;</code></pre>
          </div>
        </div>
      </div>
    </section>

    <section class="publish-section">
      <h2>发布到npm</h2>
      <div class="code-block">
        <pre><code># 1. 构建组件库
npm run build:lib

# 2. 登录npm
npm login

# 3. 发布
npm publish

# 注意：发布前确保 package.json 中的
# name、version、description 等信息正确</code></pre>
      </div>
    </section>
  </main>
</template>

<style scoped>
.home-view {
  min-height: 100vh;
  padding: 40px 20px;
  max-width: 1400px;
  margin: 0 auto;
}

.header {
  text-align: center;
  margin-bottom: 50px;
}

.header h1 {
  font-size: 2.5rem;
  font-weight: 700;
  margin: 0 0 10px 0;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.subtitle {
  font-size: 1.125rem;
  color: #666;
  margin: 0;
}

.demo-section {
  margin-bottom: 60px;
}

.controls {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 20px;
  margin-bottom: 24px;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 12px;
}

.mode-selector-wrapper {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.mode-selector {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.mode-selector span {
  font-weight: 500;
  color: #666;
  font-size: 0.875rem;
}

.mode-btn {
  padding: 8px 16px;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  background: white;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s ease;
  font-size: 0.875rem;
}

.mode-btn:hover {
  border-color: #667eea;
}

.mode-btn.active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-color: transparent;
}

.mode-btn.advanced {
  background: linear-gradient(135deg, #f0f4ff 0%, #faf5ff 100%);
  border-color: #c7d2fe;
}

.mode-btn.advanced:hover {
  border-color: #a78bfa;
}

.mode-btn.advanced.active {
  background: linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%);
  color: white;
  border-color: transparent;
}

.auto-play-control label {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-weight: 500;
}

.auto-play-control input[type="checkbox"] {
  width: 18px;
  height: 18px;
  cursor: pointer;
}

.carousel-wrapper {
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
}

.slide-info {
  text-align: center;
  margin-top: 20px;
  font-size: 1rem;
  color: #666;
}

.slide-info .current-index {
  font-weight: 600;
  color: #667eea;
}

.slide-info .mode-badge {
  margin-left: 16px;
  padding: 4px 12px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 20px;
  font-size: 0.8125rem;
}

.features-section {
  margin-bottom: 60px;
}

.features-section h2 {
  font-size: 1.75rem;
  font-weight: 600;
  margin-bottom: 30px;
  text-align: center;
  color: #333;
}

.modes-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.mode-card {
  padding: 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
  cursor: pointer;
  text-align: center;
  border: 2px solid transparent;
}

.mode-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
  border-color: #e2e8f0;
}

.mode-card.active {
  border-color: #667eea;
  background: linear-gradient(135deg, #f0f4ff 0%, #faf5ff 100%);
}

.mode-icon {
  font-size: 2rem;
  margin-bottom: 12px;
}

.mode-card h3 {
  font-size: 1rem;
  font-weight: 600;
  margin: 0 0 6px 0;
  color: #333;
}

.mode-card p {
  margin: 0;
  color: #666;
  font-size: 0.75rem;
  line-height: 1.5;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 24px;
}

.feature-card {
  padding: 24px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
}

.feature-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
}

.feature-icon {
  font-size: 2.5rem;
  margin-bottom: 12px;
}

.feature-card h3 {
  font-size: 1.125rem;
  font-weight: 600;
  margin: 0 0 8px 0;
  color: #333;
}

.feature-card p {
  margin: 0;
  color: #666;
  font-size: 0.875rem;
  line-height: 1.6;
}

.usage-section,
.publish-section {
  margin-bottom: 60px;
}

.usage-section h2,
.publish-section h2 {
  font-size: 1.75rem;
  font-weight: 600;
  margin-bottom: 30px;
  text-align: center;
  color: #333;
}

.usage-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(45%, 1fr));
  gap: 24px;
}

.usage-card {
  background: #1a1a2e;
  border-radius: 12px;
  padding: 20px;
}

.usage-card h3 {
  color: white;
  font-size: 1.125rem;
  margin: 0 0 16px 0;
}

.publish-section .code-block,
.usage-card .code-block {
  background: #16213e;
  border-radius: 8px;
  padding: 16px;
  overflow-x: auto;
}

.publish-section pre,
.usage-card pre {
  margin: 0;
}

.publish-section code,
.usage-card code {
  font-family: 'Fira Code', 'Monaco', monospace;
  font-size: 0.8125rem;
  line-height: 1.8;
  color: #e2e8f0;
}

@media (max-width: 768px) {
  .home-view {
    padding: 20px 16px;
  }

  .header h1 {
    font-size: 1.75rem;
  }

  .controls {
    flex-direction: column;
    align-items: stretch;
  }

  .mode-selector {
    flex-wrap: wrap;
    justify-content: center;
  }

  .auto-play-control {
    text-align: center;
  }

  .usage-grid {
    grid-template-columns: 1fr;
  }

  .modes-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
