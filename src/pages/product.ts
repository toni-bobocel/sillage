import { lang, type Product, price, t } from '../data'
import { $, $$, type Flight, MOTION, type Shell } from '../dom'
import { addView, productView, removeView } from '../gl/stage'
import { gsap, rise, SplitText } from '../motion'
import { card, footer, others } from './parts'
import { cards } from './views'

// A fragrance is read top to base; anything else lists what is in it.
function notes(p: Product) {
  const list = p.notes[lang].split(', ')
  const scent = p.model === 'no19' || p.model === 'sauvage'
  if (!scent) return `<ul class="pdp__list">${list.map(n => `<li>${n}</li>`).join('')}</ul>`
  const tier = (i: number) => (i === 0 ? t('top') : i === list.length - 1 ? t('base') : t('heart'))
  return `<dl class="pdp__tiers">${list.map((n, i) => `<dt>${tier(i)}</dt><dd>${n}</dd>`).join('')}</dl>`
}

export function product(app: HTMLElement, shell: Shell, p: Product, flight?: Flight) {
  const scent = p.model === 'no19' || p.model === 'sauvage'
  app.innerHTML = `
    <article class="pdp">
      <section class="pdp__hero">
        <div class="pdp__copy">
          <p class="label">${p.brand}</p>
          <h1 class="pdp__title">${p.name[lang]}</h1>
          <p class="pdp__kind">${p.kind[lang]}, ${p.size}</p>
          <p class="pdp__lede">${p.lede[lang]}</p>
          <div class="pdp__buy">
            <p class="pdp__price">${price(p.price)}</p>
            <button class="pdp__add" type="button"><span class="pdp__add-word">${t('add')}</span><i aria-hidden="true"></i></button>
          </div>
        </div>
        <div class="pdp__stage" aria-hidden="true"></div>
        <p class="pdp__turn label" aria-hidden="true">${t('turn')}</p>
      </section>

      <section class="pdp__detail">
        <div><h2 class="label">${scent ? t('notes') : t('ingredients')}</h2>${notes(p)}</div>
        <div><h2 class="label">${t('ritual')}</h2><p>${p.ritual[lang]}</p></div>
        <div><h2 class="label">${p.facts[lang][0]}</h2><p>${p.facts[lang][1]}</p></div>
      </section>

      <section class="pdp__others">
        <h2 class="pdp__more">${t('others')}</h2>
        <div class="cards">${others(p.slug).map(card).join('')}</div>
      </section>
    </article>
    ${footer()}`

  const stage = $('.pdp__stage', app)
  const view = productView(stage, p.model, { fill: 0.9, spin: 0.18 })
  addView(view)

  let drag: { x: number; v: number } | undefined
  stage.addEventListener('pointerdown', e => {
    stage.setPointerCapture(e.pointerId)
    drag = { x: e.clientX, v: 0 }
  })
  stage.addEventListener('pointermove', e => {
    if (!drag) return
    drag.v = (e.clientX - drag.x) / 140
    view.state.drag += drag.v
    drag.x = e.clientX
  })
  stage.addEventListener('pointerup', () => {
    if (drag) gsap.to(view.state, { drag: view.state.drag + drag.v * 8, duration: 1.2, ease: 'glide' })
    drag = undefined
  })

  // adding swaps the word, and the plus turns into a tick
  const add = $<HTMLButtonElement>('.pdp__add', app)
  add.addEventListener('click', () => {
    shell.addToBag(p.slug)
    add.classList.add('is-added')
    $('.pdp__add-word', add).textContent = t('added')
    setTimeout(() => {
      add.classList.remove('is-added')
      $('.pdp__add-word', add).textContent = t('add')
    }, 1800)
  })

  const stopCards = cards(app)
  const tweens: { kill(): unknown }[] = []

  if (MOTION) {
    if (flight) {
      // the piece arrives from wherever it stood on the shelf
      const proxy = document.createElement('div')
      proxy.className = 'flight'
      Object.assign(proxy.style, { left: `${flight.rect.left}px`, top: `${flight.rect.top}px`, width: `${flight.rect.width}px`, height: `${flight.rect.height}px` })
      document.body.append(proxy)
      view.el = proxy
      view.state.turn = flight.rotation.y
      view.pivot.rotation.set(flight.rotation.x, flight.rotation.y, flight.rotation.z)
      const to = stage.getBoundingClientRect()
      tweens.push(
        gsap.to(proxy, {
          left: to.left, top: to.top, width: to.width, height: to.height, duration: 1.3, ease: 'pour',
          onComplete: () => {
            view.el = stage
            proxy.remove()
          },
        }),
        gsap.to(view.pivot.rotation, { x: 0, z: 0, duration: 1.3, ease: 'pour' }),
      )
    } else {
      tweens.push(gsap.from(view.state, { scale: 0.7, duration: 1.6, ease: 'glide' }))
    }

    const title = SplitText.create('.pdp__title', { type: 'lines,chars', mask: 'lines' })
    tweens.push(
      gsap.from(title.chars, { yPercent: 115, duration: 1.2, ease: 'glide', stagger: 0.022, delay: flight ? 0.5 : 0.2 }),
      gsap.from($$('.pdp__copy > :not(.pdp__title, .pdp__lede)', app), { y: 24, opacity: 0, duration: 1, ease: 'glide', stagger: 0.07, delay: flight ? 0.8 : 0.45 }),
      rise('.pdp__lede', { delay: flight ? 0.85 : 0.5 }),
    )
    for (const block of $$('.pdp__detail > div', app)) {
      tweens.push(gsap.from(block.children, { y: 30, opacity: 0, duration: 1, ease: 'glide', stagger: 0.08, scrollTrigger: { trigger: block, start: 'top 85%' } }))
    }
    tweens.push(rise('.pdp__more', { scroll: true }))

    // reading on turns the piece half a revolution, as if handed across a counter
    tweens.push(
      gsap.to(view.state, {
        scroll: Math.PI, ease: 'none',
        scrollTrigger: { trigger: '.pdp__hero', start: 'top top', end: 'bottom top', scrub: 1 },
      }),
    )
  }

  return () => {
    for (const tw of tweens) tw.kill()
    document.querySelector('.flight')?.remove()
    removeView(view)
    stopCards()
  }
}
