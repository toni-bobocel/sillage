import { lang, t } from '../data'
import { $, MOTION, type Shell } from '../dom'
import { gsap, rise, SplitText } from '../motion'
import { footer } from './parts'

const credits = [
  ['N°19 Chanel Paris (Eau De Parfum)', 'B/W Productshots', 'https://sketchfab.com/3d-models/n19-chanel-paris-eau-de-parfum-81b837b4ad9b41b6a48a1b2950d90981'],
  ['Dior Sauvage parfum', 'hzami', 'https://sketchfab.com/3d-models/dior-sauvage-parfum-94553472b3c940cebea10f8c9e71f26f'],
  ['Cosmetics / Skin care product', 'LW', 'https://sketchfab.com/3d-models/cosmetics-skin-care-product-free-46743adadb4d4efd93b47d0a43f1de47'],
  ['Shopping bag', 'alejandroimazl', 'https://sketchfab.com/3d-models/victoria-secret-shopping-bag-a2a2b1ce779d45c0bc8e058da08a438a'],
]

export function story(app: HTMLElement, _shell: Shell) {
  const fr = lang === 'fr'
  app.innerHTML = `
    <section class="page">
      <header class="page__head">
        <h1 class="page__title">${t('story')}</h1>
      </header>
      <div class="story">
        <p>${fr
          ? 'Un sillage, c’est l’odeur qui reste quand quelqu’un vient de quitter une pièce. Le mot nous a semblé juste pour une boutique qui vend peu de choses.'
          : 'In French, a sillage is the scent that hangs in a room after someone has walked out of it. It seemed the right word for a shop that sells very few things.'}</p>
        <p>${fr
          ? 'Les produits sont en 3D pour qu’on puisse les tourner comme en boutique et lire l’arrière de l’étiquette. Il n’y a pas de photos retouchées, pas de fond blanc infini.'
          : 'The products are in 3D so you can turn them as you would in a shop and read the back of the label. There are no retouched photos and no endless white backgrounds.'}</p>
      </div>
      <section class="credits" id="credits">
        <h2 class="label">${fr ? 'Crédits et licences' : 'Credits and licences'}</h2>
        <p>${fr
          ? 'Les modèles 3D viennent de Sketchfab, sous licence CC BY 4.0. Ils ont été optimisés pour le web ; le sac a été recoloré et son logo remplacé.'
          : 'The 3D models come from Sketchfab under CC BY 4.0. They were optimised for the web; the bag was recoloured and its logo replaced.'}</p>
        <ul>${credits.map(([title, by, url]) => `<li><a href="${url}" data-roll>${title}</a><span>${by}</span><span>CC BY 4.0</span></li>`).join('')}</ul>
        <p>${fr
          ? 'Chanel et Dior sont des marques de leurs propriétaires et ne sont associées à ce projet d’aucune façon. Rien n’est à vendre.'
          : 'Chanel and Dior are trademarks of their owners and are not connected with this project in any way. Nothing is for sale.'}</p>
      </section>
    </section>
    ${footer()}`

  if (location.hash === '#credits') requestAnimationFrame(() => $('#credits', app).scrollIntoView())
  else if (MOTION) {
    const title = SplitText.create('.page__title', { type: 'chars', mask: 'chars' })
    gsap.from(title.chars, { yPercent: 115, duration: 1.2, ease: 'glide', stagger: 0.03, delay: 0.15 })
    rise('.story p', { delay: 0.4, stagger: 0.05 })
  }
  return () => {}
}
