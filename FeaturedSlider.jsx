import { Swiper, SwiperSlide } from 'swiper/react'
import { A11y, Keyboard, Navigation, Pagination } from 'swiper/modules'

/** Large carousel of featured photos. Clicking a slide opens it in the lightbox. */
export default function FeaturedSlider({ photos, onOpen }) {
  return (
    <Swiper
      modules={[A11y, Keyboard, Navigation, Pagination]}
      keyboard={{ enabled: true }}
      navigation
      pagination={{ clickable: true }}
      a11y={{ containerMessage: 'Featured photos' }}
      className="on-dark overflow-hidden rounded-lg bg-navy-900"
    >
      {photos.map((p, i) => (
        <SwiperSlide key={p.id}>
          <button
            type="button"
            onClick={() => onOpen(i)}
            className="group relative block aspect-[4/3] w-full sm:aspect-[16/8]"
            aria-label={`Open photo${p.title ? `: ${p.title}` : ''}`}
          >
            <img src={p.image_url} alt={p.title ?? p.caption ?? ''} className="size-full object-cover" loading={i === 0 ? 'eager' : 'lazy'} />
            {(p.title || p.album) && (
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-950/85 to-transparent px-6 pb-10 pt-16 text-left text-white">
                <span className="block text-xl font-semibold sm:text-2xl">{p.title ?? p.album}</span>
                {p.title && p.album && <span className="mt-1 block text-sm text-navy-100">{p.album}{p.year ? ` · ${p.year}` : ''}</span>}
              </span>
            )}
          </button>
        </SwiperSlide>
      ))}
    </Swiper>
  )
}
