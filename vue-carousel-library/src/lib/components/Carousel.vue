<template>
  <div class="carousel-container" :style="{ height: height }">
    <transition-group
      v-if="mode === 'fade'"
      tag="div"
      class="carousel-track fade-track"
      name="fade"
    >
      <div
        v-for="(item, index) in items"
        :key="item.id"
        class="carousel-item fade-item"
        :class="{ active: index === currentIndex }"
      >
        <img :src="item.src" :alt="item.alt || `Slide ${index + 1}`" />
        <div v-if="item.title || item.description" class="carousel-caption">
          <h3 v-if="item.title">{{ item.title }}</h3>
          <p v-if="item.description">{{ item.description }}</p>
        </div>
      </div>
    </transition-group>

    <div v-else-if="mode === 'slide'" class="carousel-track slide-track">
      <div
        class="slide-wrapper"
        :style="{ transform: `translateX(-${currentIndex * 100}%)` }"
      >
        <div
          v-for="(item, index) in items"
          :key="item.id"
          class="carousel-item slide-item"
        >
          <img :src="item.src" :alt="item.alt || `Slide ${index + 1}`" />
          <div v-if="item.title || item.description" class="carousel-caption">
            <h3 v-if="item.title">{{ item.title }}</h3>
            <p v-if="item.description">{{ item.description }}</p>
          </div>
        </div>
      </div>
    </div>

    <div v-else-if="mode === 'card'" class="carousel-track card-track">
      <div
        v-for="(item, index) in items"
        :key="item.id"
        class="carousel-item card-item"
        :class="getCardClass(index)"
        @click="goToSlide(index)"
      >
        <img :src="item.src" :alt="item.alt || `Slide ${index + 1}`" />
        <div v-if="item.title || item.description" class="carousel-caption">
          <h3 v-if="item.title">{{ item.title }}</h3>
          <p v-if="item.description">{{ item.description }}</p>
        </div>
      </div>
    </div>

    <div v-else-if="mode === 'grid'" class="carousel-track grid-track">
      <div
        v-for="(item, index) in items"
        :key="item.id"
        class="carousel-item grid-item"
        :class="{ 
          active: index === currentIndex,
          prev: index === prevIndex,
          next: index === nextIndex
        }"
        :data-direction="direction"
      >
        <img :src="item.src" :alt="item.alt || `Slide ${index + 1}`" />
        <div v-if="item.title || item.description" class="carousel-caption">
          <h3 v-if="item.title">{{ item.title }}</h3>
          <p v-if="item.description">{{ item.description }}</p>
        </div>
        <div class="grid-overlay">
          <div v-for="i in 12" :key="i" class="grid-cell"></div>
        </div>
      </div>
    </div>

    <div v-else-if="mode === 'rotate'" class="carousel-track rotate-track">
      <div
        v-for="(item, index) in items"
        :key="item.id"
        class="carousel-item rotate-item"
        :class="getRotateClass(index)"
      >
        <img :src="item.src" :alt="item.alt || `Slide ${index + 1}`" />
        <div v-if="item.title || item.description" class="carousel-caption">
          <h3 v-if="item.title">{{ item.title }}</h3>
          <p v-if="item.description">{{ item.description }}</p>
        </div>
      </div>
    </div>

    <div v-else-if="mode === 'zoom'" class="carousel-track zoom-track">
      <div
        v-for="(item, index) in items"
        :key="item.id"
        class="carousel-item zoom-item"
        :class="{ 
          active: index === currentIndex,
          prev: index === prevIndex,
          next: index === nextIndex
        }"
        :data-direction="direction"
      >
        <img :src="item.src" :alt="item.alt || `Slide ${index + 1}`" />
        <div v-if="item.title || item.description" class="carousel-caption">
          <h3 v-if="item.title">{{ item.title }}</h3>
          <p v-if="item.description">{{ item.description }}</p>
        </div>
      </div>
    </div>

    <div v-else-if="mode === 'flip'" class="carousel-track flip-track">
      <div
        v-for="(item, index) in items"
        :key="item.id"
        class="carousel-item flip-item"
        :class="{ 
          active: index === currentIndex,
          prev: index === prevIndex,
          next: index === nextIndex
        }"
        :data-direction="direction"
      >
        <img :src="item.src" :alt="item.alt || `Slide ${index + 1}`" />
        <div v-if="item.title || item.description" class="carousel-caption">
          <h3 v-if="item.title">{{ item.title }}</h3>
          <p v-if="item.description">{{ item.description }}</p>
        </div>
      </div>
    </div>

    <div v-else-if="mode === 'cube'" class="carousel-track cube-track">
      <div class="cube-wrapper" :style="getCubeTransform()">
        <div
          v-for="(item, index) in items"
          :key="item.id"
          class="carousel-item cube-face"
          :class="{ 'current-face': index === currentIndex }"
          :style="getCubeFaceStyle(index)"
        >
          <img :src="item.src" :alt="item.alt || `Slide ${index + 1}`" />
          <div v-if="item.title || item.description" class="carousel-caption">
            <h3 v-if="item.title">{{ item.title }}</h3>
            <p v-if="item.description">{{ item.description }}</p>
          </div>
        </div>
      </div>
    </div>

    <button
      v-if="showArrows && items.length > 1"
      class="carousel-arrow prev-arrow"
      @click="prevSlide"
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path d="M15 18L9 12L15 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </button>

    <button
      v-if="showArrows && items.length > 1"
      class="carousel-arrow next-arrow"
      @click="nextSlide"
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path d="M9 18L15 12L9 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </button>

    <div v-if="showIndicators && items.length > 1" class="carousel-indicators">
      <button
        v-for="(item, index) in items"
        :key="item.id"
        class="indicator"
        :class="{ active: index === currentIndex }"
        @click="goToSlide(index)"
      ></button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import type { CarouselProps, CarouselItem, CarouselMode } from '../types'

const props = withDefaults(defineProps<CarouselProps>(), {
  mode: 'slide',
  autoPlay: false,
  interval: 3000,
  showIndicators: true,
  showArrows: true,
  infinite: true,
  height: '400px'
})

const emit = defineEmits<{
  change: [index: number, item: CarouselItem]
}>()

const currentIndex = ref(0)
const prevIndex = ref(-1)
const nextIndex = ref(-1)
const direction = ref<'prev' | 'next'>('next')
const autoPlayTimer = ref<number | null>(null)

const canGoPrev = computed(() => {
  if (props.infinite) return props.items.length > 1
  return currentIndex.value > 0
})

const canGoNext = computed(() => {
  if (props.infinite) return props.items.length > 1
  return currentIndex.value < props.items.length - 1
})

function getCardClass(index: number): string {
  const total = props.items.length
  if (total === 0) return ''
  
  const diff = index - currentIndex.value
  const classes: string[] = []
  
  if (diff === 0) {
    classes.push('center')
  } else if (diff === 1 || (diff === -(total - 1) && props.infinite)) {
    classes.push('right')
  } else if (diff === -1 || (diff === total - 1 && props.infinite)) {
    classes.push('left')
  } else {
    classes.push('hidden')
  }
  
  return classes.join(' ')
}

function getRotateClass(index: number): string {
  const total = props.items.length
  if (total === 0) return ''
  
  const anglePerItem = 360 / total
  const currentAngle = currentIndex.value * anglePerItem
  const itemAngle = index * anglePerItem
  const diffAngle = ((itemAngle - currentAngle + 540) % 360) - 180
  
  const classes: string[] = ['rotate-item']
  
  if (Math.abs(diffAngle) < anglePerItem / 2 || Math.abs(diffAngle) > 360 - anglePerItem / 2) {
    classes.push('rotate-center')
  } else if (diffAngle > 0 && diffAngle < 180) {
    classes.push('rotate-right')
  } else {
    classes.push('rotate-left')
  }
  
  return classes.join(' ')
}

function getCubeTransform(): Record<string, string> {
  const angle = currentIndex.value * -90
  return {
    transform: `translateZ(-300px) rotateY(${angle}deg)`,
    transformStyle: 'preserve-3d'
  }
}

function getCubeFaceStyle(index: number): Record<string, string> {
  const translateZ = 300
  const rotations: Record<number, string> = {
    0: 'translateZ(0)',
    1: 'rotateY(-90deg) translateZ(0)',
    2: 'rotateY(-180deg) translateZ(0)',
    3: 'rotateY(-270deg) translateZ(0)'
  }
  
  const baseStyle: Record<string, string> = {
    transform: `rotateY(${index * 90}deg) translateZ(${translateZ}px)`,
    width: '100%',
    height: '100%',
    position: 'absolute',
    backfaceVisibility: 'hidden'
  }
  
  return baseStyle
}

function nextSlide(): void {
  if (!canGoNext.value) return
  
  const newIndex = currentIndex.value === props.items.length - 1 
    ? (props.infinite ? 0 : currentIndex.value)
    : currentIndex.value + 1
  
  direction.value = 'next'
  prevIndex.value = currentIndex.value
  nextIndex.value = newIndex
  goToSlide(newIndex)
}

function prevSlide(): void {
  if (!canGoPrev.value) return
  
  const newIndex = currentIndex.value === 0 
    ? (props.infinite ? props.items.length - 1 : 0)
    : currentIndex.value - 1
  
  direction.value = 'prev'
  prevIndex.value = currentIndex.value
  nextIndex.value = newIndex
  goToSlide(newIndex)
}

function goToSlide(index: number): void {
  if (index < 0 || index >= props.items.length) return
  
  const item = props.items[index]
  if (!item) return
  
  currentIndex.value = index
  emit('change', index, item)
  
  if (props.autoPlay) {
    resetAutoPlay()
  }
}

function startAutoPlay(): void {
  if (!props.autoPlay || props.items.length <= 1) return
  
  stopAutoPlay()
  autoPlayTimer.value = window.setInterval(() => {
    nextSlide()
  }, props.interval)
}

function stopAutoPlay(): void {
  if (autoPlayTimer.value) {
    clearInterval(autoPlayTimer.value)
    autoPlayTimer.value = null
  }
}

function resetAutoPlay(): void {
  stopAutoPlay()
  startAutoPlay()
}

watch(
  () => props.autoPlay,
  (newVal) => {
    if (newVal) {
      startAutoPlay()
    } else {
      stopAutoPlay()
    }
  }
)

onMounted(() => {
  if (props.autoPlay) {
    startAutoPlay()
  }
})

onUnmounted(() => {
  stopAutoPlay()
})
</script>

<style scoped>
.carousel-container {
  position: relative;
  width: 100%;
  overflow: hidden;
  border-radius: 8px;
  box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
}

.carousel-track {
  width: 100%;
  height: 100%;
}

.carousel-item {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.carousel-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.carousel-caption {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 20px;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.8), transparent);
  color: white;
  z-index: 10;
}

.carousel-caption h3 {
  margin: 0 0 8px 0;
  font-size: 1.25rem;
  font-weight: 600;
}

.carousel-caption p {
  margin: 0;
  font-size: 0.875rem;
  opacity: 0.9;
}

/* Fade Mode */
.fade-track {
  position: relative;
}

.fade-item {
  position: absolute;
  top: 0;
  left: 0;
  opacity: 0;
  transition: opacity 0.5s ease-in-out;
}

.fade-item.active {
  opacity: 1;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.5s ease-in-out;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Slide Mode */
.slide-track {
  position: relative;
  overflow: hidden;
}

.slide-wrapper {
  display: flex;
  height: 100%;
  transition: transform 0.5s ease-in-out;
}

.slide-item {
  flex-shrink: 0;
  width: 100%;
}

/* Card Mode */
.card-track {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  perspective: 1000px;
}

.card-item {
  position: absolute;
  width: 60%;
  height: 80%;
  transition: all 0.5s ease-in-out;
  cursor: pointer;
}

.card-item.center {
  z-index: 10;
  transform: translateX(0) scale(1);
  opacity: 1;
}

.card-item.left {
  z-index: 5;
  transform: translateX(-50%) scale(0.8);
  opacity: 0.6;
}

.card-item.right {
  z-index: 5;
  transform: translateX(50%) scale(0.8);
  opacity: 0.6;
}

.card-item.hidden {
  z-index: 1;
  transform: translateX(0) scale(0.5);
  opacity: 0;
  pointer-events: none;
}

/* Grid Mode - 格栅效果 */
.grid-track {
  position: relative;
  perspective: 1000px;
}

.grid-item {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  visibility: hidden;
  transition: none;
}

.grid-item.active {
  opacity: 1;
  visibility: visible;
  z-index: 5;
}

.grid-item.prev,
.grid-item.next {
  opacity: 1;
  visibility: visible;
}

.grid-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  grid-template-rows: repeat(3, 1fr);
  gap: 0;
  pointer-events: none;
  z-index: 15;
}

.grid-cell {
  background: transparent;
  transition: all 0.6s cubic-bezier(0.4, 0, 0.2, 1);
}

.grid-item.prev .grid-cell,
.grid-item.next .grid-cell {
  background: rgba(0, 0, 0, 0.95);
}

.grid-item.active .grid-cell {
  background: transparent;
}

/* 格栅动画 - 从左到右交错 */
.grid-item.active[data-direction="next"] .grid-cell:nth-child(4n+1) { animation-delay: 0s; }
.grid-item.active[data-direction="next"] .grid-cell:nth-child(4n+2) { animation-delay: 0.1s; }
.grid-item.active[data-direction="next"] .grid-cell:nth-child(4n+3) { animation-delay: 0.2s; }
.grid-item.active[data-direction="next"] .grid-cell:nth-child(4n+4) { animation-delay: 0.3s; }

.grid-item.next[data-direction="next"] .grid-cell:nth-child(4n+1) { animation-delay: 0.3s; }
.grid-item.next[data-direction="next"] .grid-cell:nth-child(4n+2) { animation-delay: 0.2s; }
.grid-item.next[data-direction="next"] .grid-cell:nth-child(4n+3) { animation-delay: 0.1s; }
.grid-item.next[data-direction="next"] .grid-cell:nth-child(4n+4) { animation-delay: 0s; }

.grid-item.active[data-direction="prev"] .grid-cell:nth-child(4n+4) { animation-delay: 0s; }
.grid-item.active[data-direction="prev"] .grid-cell:nth-child(4n+3) { animation-delay: 0.1s; }
.grid-item.active[data-direction="prev"] .grid-cell:nth-child(4n+2) { animation-delay: 0.2s; }
.grid-item.active[data-direction="prev"] .grid-cell:nth-child(4n+1) { animation-delay: 0.3s; }

.grid-item.prev[data-direction="prev"] .grid-cell:nth-child(4n+4) { animation-delay: 0.3s; }
.grid-item.prev[data-direction="prev"] .grid-cell:nth-child(4n+3) { animation-delay: 0.2s; }
.grid-item.prev[data-direction="prev"] .grid-cell:nth-child(4n+2) { animation-delay: 0.1s; }
.grid-item.prev[data-direction="prev"] .grid-cell:nth-child(4n+1) { animation-delay: 0s; }

/* Rotate Mode - 3D旋转效果 */
.rotate-track {
  position: relative;
  perspective: 1500px;
  transform-style: preserve-3d;
}

.rotate-item {
  position: absolute;
  width: 70%;
  height: 80%;
  top: 10%;
  left: 15%;
  transition: all 0.7s cubic-bezier(0.4, 0, 0.2, 1);
  transform-origin: center center;
}

.rotate-center {
  z-index: 10;
  transform: translateX(0) scale(1) rotateY(0deg);
  opacity: 1;
}

.rotate-left {
  z-index: 5;
  transform: translateX(-60%) scale(0.6) rotateY(45deg);
  opacity: 0.5;
}

.rotate-right {
  z-index: 5;
  transform: translateX(60%) scale(0.6) rotateY(-45deg);
  opacity: 0.5;
}

/* Zoom Mode - 缩放效果 */
.zoom-track {
  position: relative;
}

.zoom-item {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  visibility: hidden;
  transition: all 0.6s cubic-bezier(0.4, 0, 0.2, 1);
}

.zoom-item.active {
  opacity: 1;
  visibility: visible;
  z-index: 5;
  transform: scale(1);
}

.zoom-item.prev {
  opacity: 0;
  visibility: visible;
  transform: scale(1.5);
}

.zoom-item.next {
  opacity: 0;
  visibility: visible;
  transform: scale(0.5);
}

.zoom-item[data-direction="next"].prev {
  animation: zoomOut 0.6s cubic-bezier(0.4, 0, 0.2, 1) forwards;
}

.zoom-item[data-direction="next"].active {
  animation: zoomIn 0.6s cubic-bezier(0.4, 0, 0.2, 1) forwards;
}

.zoom-item[data-direction="prev"].prev {
  animation: zoomOut 0.6s cubic-bezier(0.4, 0, 0.2, 1) forwards;
}

.zoom-item[data-direction="prev"].active {
  animation: zoomIn 0.6s cubic-bezier(0.4, 0, 0.2, 1) forwards;
}

@keyframes zoomIn {
  0% {
    transform: scale(0.5);
    opacity: 0;
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

@keyframes zoomOut {
  0% {
    transform: scale(1);
    opacity: 1;
  }
  100% {
    transform: scale(1.5);
    opacity: 0;
  }
}

/* Flip Mode - 翻转效果 */
.flip-track {
  position: relative;
  perspective: 1000px;
}

.flip-item {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  visibility: hidden;
  backface-visibility: hidden;
  transition: all 0.7s cubic-bezier(0.4, 0, 0.2, 1);
}

.flip-item.active {
  opacity: 1;
  visibility: visible;
  z-index: 5;
  transform: rotateY(0deg);
}

.flip-item.prev {
  opacity: 1;
  visibility: visible;
}

.flip-item.next {
  opacity: 1;
  visibility: visible;
}

.flip-item[data-direction="next"].prev {
  animation: flipOutLeft 0.7s cubic-bezier(0.4, 0, 0.2, 1) forwards;
  transform-origin: right center;
}

.flip-item[data-direction="next"].active {
  animation: flipInRight 0.7s cubic-bezier(0.4, 0, 0.2, 1) forwards;
  transform-origin: left center;
}

.flip-item[data-direction="prev"].prev {
  animation: flipOutRight 0.7s cubic-bezier(0.4, 0, 0.2, 1) forwards;
  transform-origin: left center;
}

.flip-item[data-direction="prev"].active {
  animation: flipInLeft 0.7s cubic-bezier(0.4, 0, 0.2, 1) forwards;
  transform-origin: right center;
}

@keyframes flipOutLeft {
  0% {
    transform: rotateY(0deg);
    opacity: 1;
  }
  100% {
    transform: rotateY(-90deg);
    opacity: 0;
  }
}

@keyframes flipInRight {
  0% {
    transform: rotateY(90deg);
    opacity: 0;
  }
  100% {
    transform: rotateY(0deg);
    opacity: 1;
  }
}

@keyframes flipOutRight {
  0% {
    transform: rotateY(0deg);
    opacity: 1;
  }
  100% {
    transform: rotateY(90deg);
    opacity: 0;
  }
}

@keyframes flipInLeft {
  0% {
    transform: rotateY(-90deg);
    opacity: 0;
  }
  100% {
    transform: rotateY(0deg);
    opacity: 1;
  }
}

/* Cube Mode - 立方体效果 */
.cube-track {
  position: relative;
  perspective: 1500px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cube-wrapper {
  width: 600px;
  height: 100%;
  position: relative;
  transform-style: preserve-3d;
  transition: transform 0.8s cubic-bezier(0.4, 0, 0.2, 1);
}

.cube-face {
  position: absolute;
  width: 100%;
  height: 100%;
  backface-visibility: visible;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.cube-face.current-face {
  z-index: 10;
}

/* Controls */
.carousel-arrow {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 44px;
  height: 44px;
  border: none;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.9);
  color: #333;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  z-index: 50;
}

.carousel-arrow:hover {
  background: rgba(255, 255, 255, 1);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.carousel-arrow:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.prev-arrow {
  left: 16px;
}

.next-arrow {
  right: 16px;
}

.carousel-indicators {
  position: absolute;
  bottom: 16px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 8px;
  z-index: 50;
}

.indicator {
  width: 12px;
  height: 12px;
  border: none;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.5);
  cursor: pointer;
  transition: all 0.3s ease;
  padding: 0;
}

.indicator:hover {
  background: rgba(255, 255, 255, 0.8);
}

.indicator.active {
  background: rgba(255, 255, 255, 1);
  transform: scale(1.2);
}
</style>
