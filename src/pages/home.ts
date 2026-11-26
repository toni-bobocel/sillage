import { lang, type Product, price, products, t } from '../data'
import { $, $$, MOTION, type Shell } from '../dom'
import { carousel } from '../gl/carousel'
import { addView, removeView } from '../gl/stage'
import { gsap, SplitText } from '../motion'

// Behind the shelf runs the trail the name is about: a ribbon of cerise that
// thickens from left to right like scent leaving a room, rolls with the
// shelf and swells when the shelf is thrown hard. On arrival it is poured in
// from the left, its front rounded like the head of a drop.

const SAMPLES = 90

function trail(w: number, h: number, phase: number, swell: number, reach: number) {
  const amp = h * 0.06 * (1 + swell)
  const spine = (x: number) => h * 0.64 + amp * Math.sin((x / w) * Math.PI * 1.8 + phase) + amp * 0.45 * Math.sin((x / w) * Math.PI * 4.3 - phase * 1.4)
  const thick = (x: number) => h * 0.36 * (0.14 + 0.86 * Math.min(1, Math.max(0, (x / w + 0.15) / 1.1)) ** 1.3)
  const from = -w * 0.05
  const to = from + w * 1.1 * reach
  if (to <= from) return ''
  const top: string[] = []
  const bottom: string[] = []
  for (let i = 0; i <= SAMPLES; i++) {
    const x = from + (i / SAMPLES) * (to - from)
    // the last stretch narrows to a round head while it is still being poured
    const head = reach < 1 ? Math.sqrt(Math.max(0, 1 - ((x - to + h * 0.12) / (h * 0.12)) ** 2)) : 1
    const half = (thick(x) / 2) * (x > to - h * 0.12 ? head : 1)
    const y = spine(x)
    top.push(`${x.toFixed(1)} ${(y - half).toFixed(1)}`)
    bottom.unshift(`${x.toFixed(1)} ${(y + half).toFixed(1)}`)
  }
  return `M${top.join('L')}L${bottom.join('L')}Z`
}

export function home(app: HTMLElement, shell: Shell) {
  app.innerHTML = `
    <section class="home">
      <h1 class="visually-hidden">Sillage, fragrance and skincare</h1>
      <svg class="home__trail" aria-hidden="true"><path/></svg>
      <div class="home__stage" tabindex="0" aria-label="Products, scroll or drag to browse"></div>
      <div class="home__now" aria-live="polite">
        <p class="home__brand"></p>
        <p class="home__name"></p>
        <p class="home__meta"><span></span><a href="" data-link data-roll>${t('view')}</a></p>
      </div>
      <div class="home__index" aria-hidden="true">
        <p>${t('browse')}</p>
        <ol>${products.map(() => '<li></li>').join('')}</ol>
      </div>
      <ul class="visually-hidden">${products.map(p => `<li><a href="p/${p.slug}" data-link>${p.brand}, ${p.name.en}</a></li>`).join('')}</ul>
    </section>`

  const stage = $('.home__stage', app)
  const svg = $<SVGSVGElement>('.home__trail', app)
  const ribbon = $('path', svg)
  const name = $('.home__name', app)
  const brand = $('.home__brand', app)
  const meta = $('.home__meta span', app)
  const view = $<HTMLAnchorElement>('.home__meta a', app)
  const ticks = $$('.home__index li', app)

  let hovered: Product | null = null
  const shelf = carousel(stage, products, {
    hover: p => (hovered = p),
    pick: pick =>
      shell.go(`p/${pick.product.slug}`, {
        slug: pick.product.slug,
        rect: pick.rect,
        rotation: { x: pick.rotation.x, y: pick.rotation.y, z: pick.rotation.z },
      }),
  })
  addView(shelf.view)

  // the piece under the pointer, or else the one in the middle, is named below
  let shown = ''
  let split: SplitText | undefined
  let pending: gsap.core.Tween | undefined
  const fill = (p: Product) => {
    brand.textContent = p.brand
    name.textContent = p.name[lang]
    meta.textContent = `${p.kind[lang]}, ${p.size}, ${price(p.price)}`
    view.setAttribute('href', `p/${p.slug}`)
    for (const [i, tick] of ticks.entries()) tick.classList.toggle('is-on', products[i] === p)
  }
  const name$ = (p: Product) => {
    if (p.slug === shown) return
    const first = !shown
    shown = p.slug
    if (!MOTION) return fill(p)
    pending?.kill()
    const out = split ? gsap.to(split.chars, { yPercent: -110, duration: 0.3, ease: 'power2.in', stagger: 0.01, overwrite: true }) : undefined
    pending = gsap.delayedCall(out ? 0.25 : 0, () => {
      split?.revert()
      fill(p)
      split = SplitText.create(name, { type: 'chars', mask: 'chars' })
      gsap.from(split.chars, { yPercent: 110, duration: 0.9, ease: 'glide', stagger: 0.018, delay: first ? 1.1 : 0 })
      gsap.fromTo([brand, meta], { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.6, ease: 'glide', delay: first ? 1.2 : 0.1, overwrite: true })
    })
  }

  const intro = { reach: MOTION ? 0 : 1 }
  let swell = 0
  const draw = (time: number) => {
    const w = innerWidth
    const h = innerHeight
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`)
    swell += (Math.min(Math.abs(shelf.view.velocity()) / 6, 0.8) - swell) * 0.06
    ribbon.setAttribute('d', trail(w, h, shelf.view.offset() * 0.9 + (MOTION ? time * 0.22 : 0), swell, intro.reach))
    name$(hovered ?? shelf.view.centre())
  }
  gsap.ticker.add(draw)

  if (MOTION) {
    gsap.to(intro, { reach: 1, duration: 1.8, ease: 'pour', delay: 0.15 })
    gsap.from('.home__index', { opacity: 0, duration: 1, delay: 1.4 })
  }

  return () => {
    gsap.ticker.remove(draw)
    removeView(shelf.view)
    shelf.dispose()
    split?.revert()
  }
}
