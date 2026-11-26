import { lang, type Product, price, products, t } from '../data'

export const card = (p: Product) => `
  <a class="card" href="p/${p.slug}" data-link style="--tint:${p.tint}">
    <span class="card__stage" data-model="${p.model}"></span>
    <span class="card__text"><span class="card__brand">${p.brand}</span><b>${p.name[lang]}</b><span>${price(p.price)}</span></span>
  </a>`

export const others = (except?: string) => products.filter(p => p.slug !== except)

export const footer = () => `
  <footer class="foot">
    <svg class="foot__edge" viewBox="0 0 1200 80" preserveAspectRatio="none" aria-hidden="true"><path d="M0 80V52C160 8 330 70 560 40S930 -6 1200 30V80Z"/></svg>
    <div class="foot__cols">
      <div>
        <p class="label">${t('shop')}</p>
        ${products.map(p => `<a href="p/${p.slug}" data-link data-roll>${p.name[lang]}</a>`).join('')}
      </div>
      <div>
        <p class="label">Sillage</p>
        <a href="story" data-link data-roll>${t('story')}</a>
        <a href="story#credits" data-link data-roll>${t('credits')}</a>
        <a href="https://github.com/toni-bobocel/sillage" data-roll>GitHub</a>
      </div>
      <p class="foot__note">${t('concept')}</p>
    </div>
    <p class="foot__word" aria-hidden="true">Sillage</p>
    <p class="foot__base"><span>© 2026 Sillage</span><span>${lang === 'fr' ? 'Conçu et développé par' : 'Designed and built by'} Toni Bobocel</span></p>
  </footer>`
