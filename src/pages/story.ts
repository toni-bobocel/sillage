import gsap from 'gsap'
import { lang, t } from '../data'
import { $, $$, MOTION, type Shell } from '../dom'
import { footer, letters } from './parts'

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
      <h1 class="big">${letters(t('story'))}</h1>
      <div class="story">
        <p>${fr
          ? 'Sillage, c’est la trace qu’un parfum laisse derrière quelqu’un qui vient de quitter la pièce. Nous voulions une boutique qui fasse la même chose : peu de choses, bien choisies, et dont on se souvient.'
          : 'Sillage is the trail a fragrance leaves behind someone who has just left the room. We wanted a shop that does the same: very little, well chosen, and remembered.'}</p>
        <p>${fr
          ? 'Chaque pièce est montrée en volume, comme on la tiendrait au comptoir. Faites-la tourner, retournez-la, lisez l’étiquette au dos.'
          : 'Every piece is shown in the round, the way you would hold it at a counter. Turn it, flip it over, read the back of the label.'}</p>
      </div>
      <i class="diamond" aria-hidden="true"></i>
      <section class="credits" id="credits">
        <h2>${fr ? 'Crédits et licences' : 'Credits and licences'}</h2>
        <p>${fr
          ? 'Les modèles 3D viennent de Sketchfab, sous licence CC BY 4.0. Ils ont été optimisés pour le web ; le sac a été recoloré et son logo remplacé.'
          : 'The 3D models come from Sketchfab under CC BY 4.0. They were optimised for the web; the bag was recoloured and its logo replaced.'}</p>
        <ul>${credits.map(([title, by, url]) => `<li><a href="${url}">${title}</a><span>${by}</span><span>CC BY 4.0</span></li>`).join('')}</ul>
        <p>${fr
          ? 'Chanel et Dior sont des marques de leurs propriétaires et ne sont associées à ce projet d’aucune façon. Rien n’est à vendre.'
          : 'Chanel and Dior are trademarks of their owners and are not connected with this project in any way. Nothing is for sale.'}</p>
      </section>
    </section>
    ${footer()}`

  if (location.hash === '#credits') requestAnimationFrame(() => $('#credits', app).scrollIntoView())
  else if (MOTION) {
    gsap.from($$('.big .char', app), { yPercent: 105, duration: 1.1, ease: 'expo.out', stagger: 0.035, delay: 0.1 })
    gsap.from($$('.story p', app), { opacity: 0, y: 30, duration: 1, ease: 'power3.out', stagger: 0.1, delay: 0.4 })
  }
  return () => {}
}
