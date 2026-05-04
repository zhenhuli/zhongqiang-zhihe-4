import type { App, Plugin } from 'vue'
import Carousel from './components/Carousel.vue'

export { Carousel }
export * from './types'

const CarouselPlugin: Plugin = {
  install(app: App) {
    app.component('Carousel', Carousel)
  }
}

export default CarouselPlugin
