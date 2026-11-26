import gsap from 'gsap'
import { products, t } from '../data'
import { $, MOTION, type Shell } from '../dom'
import { carousel } from '../gl/carousel'
import { addView, removeView } from '../gl/stage'

/** A regular polygon with soft corners, one vertex up: the plinth the shelf stands on. */
function plinth(sides: number, r: number, round: number) {
  const pts = Array.from({ length: sides }, (_, i) => {
    const a = (i / sides) * Math.PI * 2 - Math.PI / 2
    return [Math.cos(a) * r, Math.sin(a) * r] as const
  })
  let d = ''
  pts.forEach((p, i) => {
    const prev = pts[(i + sides - 1) % sides]!
    const next = pts[(i + 1) % sides]!
    const towards = (q: readonly [number, number], k: number) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k].map(v => v.toFixed(1)).join(' ')
    d += `${i ? 'L' : 'M'}${towards(prev, round)}Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${towards(next, round)}`
  })
  return `${d}Z`
}

export function home(app: HTMLElement, shell: Shell) {
  app.innerHTML = `
    <section class="home">
      <h1 class="visually-hidden">Sillage, fragrance and skincare chosen slowly</h1>
      <svg class="home__plinth" viewBox="-1000 -1000 2000 2000" aria-hidden="true">
        <path class="home__shape" d="${plinth(7, 1000, 0.2)}"/>
        <g class="home__ring">
          <path id="ring" d="M0 -640a640 640 0 1 1 -0.1 0" fill="none"/>
          <text><textPath href="#ring">${t('circle')}</textPath></text>
        </g>
      </svg>
      <div class="home__stage" tabindex="0" aria-label="Products, scroll or drag to browse"></div>
      <p class="home__cue">${t('scroll')}</p>
      <ul class="visually-hidden">${products.map(p => `<li><a href="p/${p.slug}" data-link>${p.brand}, ${p.name.en}</a></li>`).join('')}</ul>
    </section>`

  // the motto runs once around the ring, sized so it closes on itself
  const path = $<SVGTextPathElement>('textPath', app)
  const fit = () => {
    const around = 2 * Math.PI * 640
    path.removeAttribute('textLength')
    path.parentElement!.style.fontSize = '150px'
    const natural = path.getComputedTextLength() / 150
    path.parentElement!.style.fontSize = `${Math.min(170, (around * 0.97) / natural)}px`
    path.setAttribute('textLength', String(Math.round(around - 6)))
    path.setAttribute('lengthAdjust', 'spacing')
  }
  fit()
  document.fonts.ready.then(fit)

  const stage = $('.home__stage', app)
  const ring = $('.home__ring', app)
  const shelf = carousel(stage, products, {
    hover: p => shell.label(p ? t('discover') : null),
    pick: pick =>
      shell.go(`p/${pick.product.slug}`, {
        slug: pick.product.slug,
        rect: pick.rect,
        rotation: { x: pick.rotation.x, y: pick.rotation.y, z: pick.rotation.z },
      }),
  })
  addView(shelf.view)

  // the ring turns with the shelf, and a little on its own
  const turn = gsap.quickSetter(ring, 'rotation', 'deg')
  const tick = () => turn(shelf.view.offset() * -9 + performance.now() / 1000 * -1.2)
  gsap.ticker.add(tick)

  if (MOTION) {
    gsap.from('.home__plinth', { yPercent: 40, duration: 1.6, ease: 'expo.out' })
    gsap.from('.home__ring', { opacity: 0, duration: 1.4, delay: 0.5 })
    gsap.from('.home__cue', { opacity: 0, y: 10, duration: 1, delay: 0.9 })
  }

  return () => {
    gsap.ticker.remove(tick)
    removeView(shelf.view)
    shelf.dispose()
  }
}
