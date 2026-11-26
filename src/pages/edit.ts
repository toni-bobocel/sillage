import { lang, products, t } from '../data'
import { $$, MOTION, type Shell } from '../dom'
import { gsap, rise, SplitText } from '../motion'
import { card, footer } from './parts'
import { cards } from './views'

export function edit(app: HTMLElement, _shell: Shell) {
  app.innerHTML = `
    <section class="page">
      <header class="page__head">
        <h1 class="page__title">${t('shop')}</h1>
        <p class="page__lede">${
          lang === 'fr'
            ? 'Quatre produits pour l’instant. Nous ne référençons que ce que nous avons utilisé nous-mêmes pendant plusieurs mois.'
            : 'Four products for now. We only list what we have used ourselves for a few months.'
        }</p>
      </header>
      <div class="cards cards--edit">${products.map(card).join('')}</div>
    </section>
    ${footer()}`

  const stop = cards(app)
  if (MOTION) {
    const title = SplitText.create('.page__title', { type: 'chars', mask: 'chars' })
    gsap.from(title.chars, { yPercent: 115, duration: 1.2, ease: 'glide', stagger: 0.03, delay: 0.15 })
    rise('.page__lede', { delay: 0.4 })
    gsap.from($$('.card__text', app), { y: 30, opacity: 0, duration: 1, ease: 'glide', stagger: 0.08, delay: 0.5 })
  }
  return stop
}
