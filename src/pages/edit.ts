import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { lang, products, t } from '../data'
import { $$, MOTION, type Shell } from '../dom'
import { card, footer, letters } from './parts'
import { cards } from './views'

export function edit(app: HTMLElement, shell: Shell) {
  app.innerHTML = `
    <section class="page">
      <h1 class="big">${letters(t('edit'))}</h1>
      <p class="page__lede">${
        lang === 'fr'
          ? 'Quatre pièces, pas quatre cents. Nous ajoutons un produit quand nous l’avons porté une saison entière.'
          : 'Four pieces, not four hundred. We add something when we have worn it for a whole season.'
      }</p>
      <i class="diamond" aria-hidden="true"></i>
      <div class="cards cards--edit">${products.map(card).join('')}</div>
    </section>
    ${footer()}`

  const stop = cards(app, shell)
  if (MOTION) {
    gsap.from($$('.big .char', app), { yPercent: 105, duration: 1.1, ease: 'expo.out', stagger: 0.035, delay: 0.1 })
    gsap.from($$('.card', app), { y: 60, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08, delay: 0.3 })
  }
  return () => {
    for (const st of ScrollTrigger.getAll()) st.kill()
    stop()
  }
}
