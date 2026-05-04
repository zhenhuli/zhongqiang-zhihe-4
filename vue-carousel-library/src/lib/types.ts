export type CarouselMode = 'fade' | 'slide' | 'card' | 'grid' | 'rotate' | 'zoom' | 'flip' | 'cube'

export interface CarouselItem {
  id: number | string
  src: string
  alt?: string
  title?: string
  description?: string
}

export interface CarouselProps {
  items: CarouselItem[]
  mode?: CarouselMode
  autoPlay?: boolean
  interval?: number
  showIndicators?: boolean
  showArrows?: boolean
  infinite?: boolean
  height?: string
}
