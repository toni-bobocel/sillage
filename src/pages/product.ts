import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { lang, type Product, price, t } from '../data'
import { $, $$, type Flight, MOTION, type Shell } from '../dom'
import { addView, productView, removeView } from '../gl/stage'
import { card, footer, letters, others } from './parts'
import { cards } from './views'

// A fragrance is read top to base; anything else just lists what is in it.
function annotations(p: Product) {
  const notes = p.notes[lang].split(', ')
  const scent = p.model === 'no19' || p.model === 'sauvage'
  return notes
    .map((n, i) => {
      const tier = !scent ? '' : i === 0 ? t('top') : i === notes.length - 1 ? t('base') : t('heart')
      return `<li><span>${tier}</span>${n}</li>`
    })
    .join('')
}

export function product(app: HTMLElement, shell: Shell, p: Product, flight?: Flight) {
  const [first, ...rest] = p.name[lang].split(' ')
  app.innerHTML = `
    <article class="pdp">
      <header class="pdp__hero">
        <h1 class="pdp__title"><span class="pdp__line">${letters(first!)}</span><span class="pdp__line">${letters(rest.join(' ') || p.brand)}</span></h1>
        <div class="pdp__stage" aria-hidden="true"></div>
        <p class="pdp__label"><i>${p.brand}</i>${p.kind[lang]}<span>${p.size} · ${price(p.price)}</span></p>
        <ul class="pdp__notes" aria-label="${t('notes')}">${annotations(p)}</ul>
        <i class="drop pdp__mark" aria-hidden="true"></i>
      </header>

      <section class="pdp__lede">
        <p>${p.lede[lang]}</p>
        <button class="action pdp__add" type="button"><span>${t('add')}</span> <em>${price(p.price)}</em></button>
      </section>

      <section class="pdp__info">
        <div><h2>${t('ritual')}</h2><p>${p.ritual[lang]}</p></div>
        <div><h2>${t('size')}</h2><p>${p.size}</p></div>
        <div><h2>${p.facts[lang][0]}</h2><p>${p.facts[lang][1]}</p></div>
      </section>

      <section class="pdp__others">
        <h2 class="big">${letters(t('others'))}</h2>
        <div class="cards">${others(p.slug).map(card).join('')}</div>
      </section>
    </article>
    ${footer()}`

  const stage = $('.pdp__stage', app)
  const view = productView(stage, p.model, { fill: 0.92, spin: 0.25 })
  addView(view)

  // drag turns the piece; the label says so
  let drag: { x: number; v: number } | undefined
  stage.addEventListener('pointerenter', () => shell.label(t('turn')))
  stage.addEventListener('pointerleave', () => shell.label(null))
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
    if (drag) gsap.to(view.state, { drag: view.state.drag + drag.v * 8, duration: 1.2, ease: 'power3.out' })
    drag = undefined
  })

  const add = $<HTMLButtonElement>('.pdp__add', app)
  add.addEventListener('click', () => {
    shell.addToBag(p.slug)
    const words = $('span', add)
    words.textContent = t('added')
    setTimeout(() => (words.textContent = t('add')), 1800)
  })

  const stopCards = cards(app, shell)

  const tweens: gsap.core.Animation[] = []
  if (MOTION) {
    // the piece arrives from wherever it was on the shelf
    if (flight) {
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
          left: to.left, top: to.top, width: to.width, height: to.height, duration: 1.3, ease: 'expo.inOut',
          onComplete: () => {
            view.el = stage
            proxy.remove()
          },
        }),
        gsap.to(view.pivot.rotation, { x: 0, z: 0, duration: 1.3, ease: 'expo.inOut' }),
      )
    } else {
      tweens.push(gsap.from(view.state, { scale: 0.6, duration: 1.4, ease: 'expo.out' }))
    }
    tweens.push(
      gsap.from($$('.pdp__title .char', app), { yPercent: 105, duration: 1.1, ease: 'expo.out', stagger: 0.035, delay: flight ? 0.45 : 0.1 }),
      gsap.from($$('.pdp__label, .pdp__mark', app), { opacity: 0, y: 16, duration: 1, ease: 'power3.out', stagger: 0.08, delay: 0.9 }),
      // each note is pinned to the bottle by a hairline drawn towards it
      gsap.from($$('.pdp__notes li', app), { opacity: 0, x: 24, '--reach': 0, duration: 1.1, ease: 'expo.out', stagger: 0.12, delay: 1.1 }),
    )
    for (const el of $$('.pdp__lede > *, .pdp__info > div', app)) {
      tweens.push(gsap.from(el, { opacity: 0, y: 30, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } }))
    }
    tweens.push(gsap.from($$('.pdp__others .char', app), { yPercent: 105, duration: 1, ease: 'expo.out', stagger: 0.025, scrollTrigger: { trigger: '.pdp__others', start: 'top 75%' } }))
    // the piece sinks behind the copy as the page moves on
    tweens.push(gsap.to(view.state, { scale: 0.82, ease: 'none', scrollTrigger: { trigger: '.pdp__hero', start: 'top top', end: 'bottom top', scrub: true } }))
  }

  return () => {
    for (const tw of tweens) tw.kill()
    for (const st of ScrollTrigger.getAll()) st.kill()
    document.querySelector('.flight')?.remove()
    removeView(view)
    stopCards()
  }
}
