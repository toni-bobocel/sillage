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
    <span class="card__text"><i>${p.brand}</i><b>${p.name[lang]}</b><span>${p.size} · ${price(p.price)}</span></span>
  </a>`

export const others = (except?: string) => products.filter(p => p.slug !== except)

export const footer = () => `
  <footer class="foot">
    <p class="foot__word" aria-hidden="true"><span>Sillage</span><i>Paris</i></p>
    <div class="foot__cols">
      <p>${lang === 'fr' ? 'Une boutique concept.<br>Parfums et soins choisis lentement.' : 'A concept store.<br>Fragrance and skincare, chosen slowly.'}</p>
      <p>${t('concept')}</p>
      <p><a href="https://github.com/toni-bobocel/sillage">GitHub ↗</a><br><a href="story#credits" data-link>Credits &amp; licences</a></p>
    </div>
    <p class="foot__base"><span>© Sillage</span><span>${lang === 'fr' ? 'Conçu et développé par' : 'Designed and built by'} Toni Bobocel</span></p>
  </footer>`
