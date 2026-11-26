import { lang, type Product, price, products, t } from '../data'

/** Each letter in its own span, words kept whole so lines still break between them. */
export const letters = (text: string) =>
  text
    .split(' ')
    .map(w => `<span class="word">${[...w].map(c => `<span class="char">${c}</span>`).join('')}</span>`)
    .join(' ')

export const card = (p: Product) => `
  <a class="card" href="p/${p.slug}" data-link style="--tint:${p.tint}">
    <span class="card__stage" data-model="${p.model}"></span>
    <span class="card__shelf" aria-hidden="true"></span>
    <span class="card__text"><i>${p.brand}</i><b>${p.name[lang]}</b><span>${p.kind[lang]} · ${price(p.price)}</span></span>
  </a>`

export const others = (except?: string) => products.filter(p => p.slug !== except)

export const footer = () => `
  <footer class="foot">
    <div class="foot__mark" aria-hidden="true">
      <svg class="foot__trail" viewBox="0 0 1200 300" preserveAspectRatio="none"><path pathLength="1" d="M-20 230C180 40 330 300 560 170S900 20 1220 120"/></svg>
      <p class="foot__word">Sillage</p>
    </div>
    <p class="foot__line">${lang === 'fr' ? 'Ce qui reste dans la pièce après votre départ.' : 'What stays in the room after you leave.'}</p>
    <div class="foot__cols">
      <p>${lang === 'fr' ? 'Une boutique concept.<br>Parfums et soins choisis lentement.' : 'A concept store.<br>Fragrance and skincare, chosen slowly.'}</p>
      <p>${t('concept')}</p>
      <p><a href="https://github.com/toni-bobocel/sillage">GitHub ↗</a><br><a href="story#credits" data-link>Credits &amp; licences</a></p>
    </div>
    <p class="foot__base"><span>© Sillage</span><span>${lang === 'fr' ? 'Conçu et développé par' : 'Designed and built by'} Toni Bobocel</span></p>
  </footer>`
