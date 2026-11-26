import gsap from 'gsap'
import { lang, price, products, t } from '../data'
import { $, MOTION, type Shell } from '../dom'
import { carousel } from '../gl/carousel'
import { addView, removeView } from '../gl/stage'

// Behind the shelf runs the trail the name is about: a ribbon of cerise that
// thickens from left to right like scent leaving a room, rolls with the
// shelf, and swells when the shelf is thrown hard. The motto rides its spine.

const SAMPLES = 90

function trail(w: number, h: number, phase: number, swell: number) {
  const amp = h * 0.06 * (1 + swell)
  const spine = (x: number) => h * 0.64 + amp * Math.sin((x / w) * Math.PI * 1.8 + phase) + amp * 0.45 * Math.sin((x / w) * Math.PI * 4.3 - phase * 1.4)
  const thick = (x: number) => h * 0.36 * (0.14 + 0.86 * Math.min(1, Math.max(0, (x / w + 0.15) / 1.1)) ** 1.3)
  const top: string[] = []
  const bottom: string[] = []
  const mid: string[] = []
  for (let i = 0; i <= SAMPLES; i++) {
    const x = -w * 0.05 + (i / SAMPLES) * w * 1.1
    const y = spine(x)
    const half = thick(x) / 2
    top.push(`${x.toFixed(1)} ${(y - half).toFixed(1)}`)
    bottom.unshift(`${x.toFixed(1)} ${(y + half).toFixed(1)}`)
    mid.push(`${x.toFixed(1)} ${(y + half * 0.12).toFixed(1)}`)
  }
  return { ribbon: `M${top.join('L')}L${bottom.join('L')}Z`, spine: `M${mid.join('L')}` }
}

export function home(app: HTMLElement, shell: Shell) {
  app.innerHTML = `
    <section class="home">
      <h1 class="visually-hidden">Sillage, fragrance and skincare chosen slowly</h1>
      <svg class="home__trail" aria-hidden="true">
        <path class="home__ribbon"/>
        <path id="spine" class="home__spine"/>
        <text><textPath href="#spine">${t('trail').repeat(3)}</textPath></text>
      </svg>
      <div class="home__stage" tabindex="0" aria-label="Products, scroll or drag to browse"></div>
      <p class="home__now" aria-live="polite"><i></i><b></b><span></span></p>
      <p class="home__hint">${lang === 'fr' ? 'Molette, glisser ou flèches' : 'Wheel, drag or arrows'}</p>
      <ul class="visually-hidden">${products.map(p => `<li><a href="p/${p.slug}" data-link>${p.brand}, ${p.name.en}</a></li>`).join('')}</ul>
    </section>`

  const stage = $('.home__stage', app)
  const svg = $<SVGSVGElement>('.home__trail', app)
  const ribbon = $('.home__ribbon', app)
  const spine = $('.home__spine', app)
  const motto = $<SVGTextPathElement>('textPath', app)

  const shelf = carousel(stage, products, {
    hover: p => (p ? shell.label(p.name[lang], price(p.price)) : shell.label(null)),
    pick: pick =>
      shell.go(`p/${pick.product.slug}`, {
        slug: pick.product.slug,
        rect: pick.rect,
        rotation: { x: pick.rotation.x, y: pick.rotation.y, z: pick.rotation.z },
      }),
  })
  addView(shelf.view)

  // the name of whatever stands in the middle, swapped as the shelf moves
  const now = $('.home__now', app)
  let shown = ''
  const showNow = () => {
    const p = shelf.view.centre()
    if (p.slug === shown) return
    shown = p.slug
    const fill = () => {
      $('i', now).textContent = p.brand
      $('b', now).textContent = p.name[lang]
      $('span', now).textContent = `${p.kind[lang]} · ${price(p.price)}`
    }
    if (!MOTION) return fill()
    gsap.to(now.children, {
      opacity: 0, y: -8, duration: 0.2, stagger: 0.03, ease: 'power2.in', overwrite: true,
      onComplete: () => {
        fill()
        gsap.fromTo(now.children, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.05, ease: 'power3.out' })
      },
    })
  }

  let swell = 0
  const draw = (time: number) => {
    const w = innerWidth
    const h = innerHeight
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`)
    swell += (Math.min(Math.abs(shelf.view.velocity()) / 6, 0.8) - swell) * 0.06
    const phase = shelf.view.offset() * 0.9 + (MOTION ? time * 0.22 : 0)
    const d = trail(w, h, phase, swell)
    ribbon.setAttribute('d', d.ribbon)
    spine.setAttribute('d', d.spine)
    motto.parentElement!.style.fontSize = `${Math.max(15, h * 0.026)}px`
    motto.setAttribute('startOffset', `${-((shelf.view.offset() * 140 + time * 18) % 900)}`)
    showNow()
  }
  gsap.ticker.add(draw)

  if (MOTION) {
    gsap.from('.home__trail', { opacity: 0, yPercent: 12, duration: 1.8, ease: 'expo.out' })
    gsap.from('.home__hint', { opacity: 0, duration: 1, delay: 1.2 })
  }

  return () => {
    gsap.ticker.remove(draw)
    removeView(shelf.view)
    shelf.dispose()
  }
}
