import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import Carousel from '../components/Carousel.vue'
import type { CarouselItem } from '../types'

const mockItems: CarouselItem[] = [
  { id: 1, src: 'https://picsum.photos/800/400?random=1', title: 'Slide 1', description: 'Description 1' },
  { id: 2, src: 'https://picsum.photos/800/400?random=2', title: 'Slide 2', description: 'Description 2' },
  { id: 3, src: 'https://picsum.photos/800/400?random=3', title: 'Slide 3', description: 'Description 3' },
]

describe('Carousel', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('基本渲染', () => {
    it('应该正确渲染轮播项', () => {
      const wrapper = mount(Carousel, {
        props: { items: mockItems }
      })
      
      const items = wrapper.findAll('.carousel-item')
      expect(items.length).toBe(mockItems.length)
    })

    it('应该正确渲染指示器', () => {
      const wrapper = mount(Carousel, {
        props: { items: mockItems, showIndicators: true }
      })
      
      const indicators = wrapper.findAll('.indicator')
      expect(indicators.length).toBe(mockItems.length)
    })

    it('应该正确渲染箭头', () => {
      const wrapper = mount(Carousel, {
        props: { items: mockItems, showArrows: true }
      })
      
      const arrows = wrapper.findAll('.carousel-arrow')
      expect(arrows.length).toBe(2)
    })

    it('当只有一个项目时不应该显示指示器和箭头', () => {
      const singleItem = mockItems[0]!
      const wrapper = mount(Carousel, {
        props: { 
          items: [singleItem], 
          showIndicators: true, 
          showArrows: true 
        }
      })
      
      expect(wrapper.find('.carousel-indicators').exists()).toBe(false)
      expect(wrapper.find('.carousel-arrow').exists()).toBe(false)
    })
  })

  describe('切换模式', () => {
    it('应该正确应用淡入淡出模式', () => {
      const wrapper = mount(Carousel, {
        props: { items: mockItems, mode: 'fade' }
      })
      
      expect(wrapper.find('.fade-track').exists()).toBe(true)
    })

    it('应该正确应用滑动模式', () => {
      const wrapper = mount(Carousel, {
        props: { items: mockItems, mode: 'slide' }
      })
      
      expect(wrapper.find('.slide-track').exists()).toBe(true)
    })

    it('应该正确应用卡片模式', () => {
      const wrapper = mount(Carousel, {
        props: { items: mockItems, mode: 'card' }
      })
      
      expect(wrapper.find('.card-track').exists()).toBe(true)
    })
  })

  describe('导航功能', () => {
    it('点击下一张按钮应该切换到下一张', async () => {
      const wrapper = mount(Carousel, {
        props: { items: mockItems, showArrows: true }
      })
      
      const nextButton = wrapper.find('.next-arrow')
      await nextButton.trigger('click')
      
      const indicators = wrapper.findAll('.indicator')
      expect(indicators[1]!.classes()).toContain('active')
    })

    it('点击上一张按钮应该切换到上一张', async () => {
      const wrapper = mount(Carousel, {
        props: { items: mockItems, showArrows: true }
      })
      
      const prevButton = wrapper.find('.prev-arrow')
      await prevButton.trigger('click')
      
      const indicators = wrapper.findAll('.indicator')
      expect(indicators[2]!.classes()).toContain('active')
    })

    it('点击指示器应该切换到对应幻灯片', async () => {
      const wrapper = mount(Carousel, {
        props: { items: mockItems, showIndicators: true }
      })
      
      const indicators = wrapper.findAll('.indicator')
      await indicators[2]!.trigger('click')
      
      expect(indicators[2]!.classes()).toContain('active')
    })

    it('应该在无限模式下循环', async () => {
      const wrapper = mount(Carousel, {
        props: { items: mockItems, infinite: true, showArrows: true }
      })
      
      const prevButton = wrapper.find('.prev-arrow')
      await prevButton.trigger('click')
      
      const indicators = wrapper.findAll('.indicator')
      expect(indicators[2]!.classes()).toContain('active')
    })

    it('应该触发change事件', async () => {
      const wrapper = mount(Carousel, {
        props: { items: mockItems, showArrows: true }
      })
      
      const nextButton = wrapper.find('.next-arrow')
      await nextButton.trigger('click')
      
      const expectedItem = mockItems[1]!
      expect(wrapper.emitted('change')).toBeTruthy()
      expect(wrapper.emitted('change')?.[0]).toEqual([1, expectedItem])
    })
  })

  describe('自动播放', () => {
    it('应该在autoPlay为true时自动切换', async () => {
      const wrapper = mount(Carousel, {
        props: { items: mockItems, autoPlay: true, interval: 1000 }
      })
      
      vi.advanceTimersByTime(1500)
      await wrapper.vm.$nextTick()
      
      const indicators = wrapper.findAll('.indicator')
      expect(indicators[1]!.classes()).toContain('active')
    })

    it('应该在组件卸载时清除定时器', () => {
      const wrapper = mount(Carousel, {
        props: { items: mockItems, autoPlay: true, interval: 1000 }
      })
      
      const clearIntervalSpy = vi.spyOn(window, 'clearInterval')
      wrapper.unmount()
      
      expect(clearIntervalSpy).toHaveBeenCalled()
    })
  })

  describe('卡片模式', () => {
    it('应该正确应用卡片类名', async () => {
      const wrapper = mount(Carousel, {
        props: { items: mockItems, mode: 'card' }
      })
      
      const cardItems = wrapper.findAll('.card-item')
      
      expect(cardItems[0]!.classes()).toContain('center')
      expect(cardItems[1]!.classes()).toContain('right')
      expect(cardItems[2]!.classes()).toContain('left')
    })

    it('点击卡片应该切换到该幻灯片', async () => {
      const wrapper = mount(Carousel, {
        props: { items: mockItems, mode: 'card' }
      })
      
      const cardItems = wrapper.findAll('.card-item')
      await cardItems[1]!.trigger('click')
      
      const indicators = wrapper.findAll('.indicator')
      expect(indicators[1]!.classes()).toContain('active')
    })
  })

  describe('Props验证', () => {
    it('应该正确应用自定义高度', () => {
      const customHeight = '500px'
      const wrapper = mount(Carousel, {
        props: { items: mockItems, height: customHeight }
      })
      
      const container = wrapper.find('.carousel-container')
      expect(container.attributes('style')).toContain(`height: ${customHeight}`)
    })
  })
})
