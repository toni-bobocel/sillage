import '@fontsource-variable/bodoni-moda'
import '@fontsource-variable/bodoni-moda/wght-italic.css'
import '@fontsource-variable/jost'
import './style.css'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { bySlug, lang, price, setLang, t } from './data'
import { $, $$, type Flight, MOTION, type Shell } from './dom'
import { addView, canvas, focus, preload, productView, removeView } from './gl/stage'
import { edit } from './pages/edit'
import { home } from './pages/home'
import { product } from './pages/product'
import { story } from './pages/story'

gsap.registerPlugin(ScrollTrigger)
document.body.prepend(canvas)

const lenis = MOTION ? new Lenis({ lerp: 0.1 }) : undefined
if (lenis) {
  lenis.on('scroll', ScrollTrigger.update)
  // the frame steps aside while reading down a page and comes back on the way up
  lenis.on('scroll', ({ scroll, direction }: Lenis) => document.body.classList.toggle('is-down', scroll > 160 && direction > 0))
  gsap.ticker.add(time => lenis.raf(time * 1000))
  gsap.ticker.lagSmoothing(0)
}
preload(['cream-jar', 'sauvage', 'no19', 'shopping-bag'])

// -- the cursor label ------------------------------------------------------------

const cursor = $('.cursor')
const cx = gsap.quickTo(cursor, 'left', { duration: 0.5, ease: 'power3' })
const cy = gsap.quickTo(cursor, 'top', { duration: 0.5, ease: 'power3' })
addEventListener('pointermove', e => {
  cx(e.clientX)
  cy(e.clientY)
})
// a name and a price in italics beside the pointer, never a button
function label(text: string | null, note = '') {
  if (text) $('span', cursor).innerHTML = note ? `${text} <em>${note}</em>` : text
  gsap.to(cursor, { opacity: text ? 1 : 0, x: text ? 0 : -6, duration: 0.4, ease: 'power3.out', overwrite: 'auto' })
}
gsap.set(cursor, { opacity: 0 })

// -- routing ------------------------------------------------------------------------

const base = import.meta.env.BASE_URL
const app = $('#app')
let leave: (() => void) | undefined

let flight: Flight | undefined

function route() {
  const path = location.pathname.startsWith(base) ? location.pathname.slice(base.length) : location.pathname.slice(1)
  const [head, slug] = path.split('/')
  leave?.()
  app.innerHTML = ''
  lenis?.scrollTo(0, { immediate: true })
  scrollTo(0, 0)
  document.body.dataset.page = head || 'home'
  const p = head === 'p' && slug ? bySlug(slug) : undefined
  if (p) leave = product(app, shell, p, flight?.slug === p.slug ? flight : undefined)
  else if (head === 'edit') leave = edit(app, shell)
  else if (head === 'story') leave = story(app, shell)
  else leave = home(app, shell)
  flight = undefined
  // the footer's trail is drawn by reading down to it
  const footTrail = app.querySelector('.foot__trail path')
  if (footTrail && MOTION) {
    gsap.fromTo(footTrail, { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top 85%', end: 'top 15%', scrub: 0.6 } })
  }
  for (const a of $$<HTMLAnchorElement>('.menu__list a')) a.classList.toggle('is-on', a.getAttribute('href') === (head && !p ? path : './'))
  label(null)
}

function go(href: string, via?: Flight) {
  flight = via
  const url = new URL(href, location.origin + base)
  if (url.pathname === location.pathname && !via) return closeMenu()
  history.pushState(null, '', url)
  closeMenu()
  if (!MOTION || via) return route()
  gsap.to(app, { opacity: 0, duration: 0.3, ease: 'power2.in', onComplete: () => {
    route()
    gsap.fromTo(app, { opacity: 0 }, { opacity: 1, duration: 0.5 })
  } })
}

document.addEventListener('click', e => {
  const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[data-link]')
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return
  e.preventDefault()
  go(a.getAttribute('href')!)
})
addEventListener('popstate', route)

// -- language -------------------------------------------------------------------------

// one word, in the other language: what you would switch to
const langButton = $('.lang')
function paintLang() {
  for (const el of $$('[data-t]')) el.textContent = t(el.dataset.t as Parameters<typeof t>[0])
  langButton.textContent = t('otherLang')
  langButton.lang = lang === 'en' ? 'fr' : 'en'
  document.documentElement.lang = lang
}
langButton.addEventListener('click', () => {
  setLang(lang === 'en' ? 'fr' : 'en')
  paintLang()
  renderBag()
  route()
})

// -- the menu -------------------------------------------------------------------------

const menu = $('.menu')
const toggle = $('.menu-toggle')
let menuOpen = false
function openMenu() {
  menuOpen = true
  menu.hidden = false
  focus([])
  document.body.classList.add('is-menu')
  toggle.setAttribute('aria-expanded', 'true')
  $('span', toggle).textContent = t('close')
  if (!MOTION) return
  // the curtain falls from the top, then the trail is drawn across it
  gsap.fromTo(menu, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.8, ease: 'expo.inOut' })
  gsap.fromTo('.menu__trail path', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut', delay: 0.3 })
  gsap.from($$('.menu__list b'), { yPercent: 110, duration: 1, ease: 'expo.out', stagger: 0.08, delay: 0.35 })
  gsap.from($$('.menu__list span'), { opacity: 0, x: -12, duration: 0.8, ease: 'power3.out', stagger: 0.08, delay: 0.6 })
}
function closeMenu() {
  if (!menuOpen) return
  menuOpen = false
  focus(bag.hidden ? null : [bagView])
  document.body.classList.remove('is-menu')
  toggle.setAttribute('aria-expanded', 'false')
  $('span', toggle).textContent = t('menu')
  if (!MOTION) {
    menu.hidden = true
    return
  }
  gsap.to(menu, { clipPath: 'inset(0 0 100% 0)', duration: 0.6, ease: 'expo.in', onComplete: () => {
    if (!menuOpen) menu.hidden = true
  } })
}
toggle.addEventListener('click', () => (menuOpen ? closeMenu() : openMenu()))
addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeMenu()
    closeBag()
  }
})

// -- the bag --------------------------------------------------------------------------

type Line = { slug: string; qty: number }
let lines: Line[] = JSON.parse(localStorage.getItem('bag') ?? '[]')
const bag = $('.bag')
const bagToggle = $('.bag-toggle')
const bagView = productView($('.bag__stage'), 'shopping-bag', { fill: 0.86, spin: 0.5 })

function saveBag() {
  localStorage.setItem('bag', JSON.stringify(lines))
  renderBag()
}
function addToBag(slug: string) {
  const line = lines.find(l => l.slug === slug)
  if (line) line.qty++
  else lines.push({ slug, qty: 1 })
  saveBag()
  if (MOTION) gsap.fromTo('.bag-count', { yPercent: -80, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: 'expo.out' })
}
function renderBag() {
  const n = lines.reduce((s, l) => s + l.qty, 0)
  $('.bag-count').textContent = n ? String(n) : ''
  $('.bag__lines').innerHTML = lines.length
    ? lines
        .map(l => {
          const p = bySlug(l.slug)!
          return `<li><span><b>${p.name[lang]}</b><i>${p.brand} · ${p.size}</i></span><span class="bag__qty">× ${l.qty}</span><span>${price(p.price * l.qty)}</span><button class="action" type="button" data-remove="${p.slug}">${t('remove')}</button></li>`
        })
        .join('')
    : `<li class="bag__empty">${t('empty')}</li>`
  $('.bag__total b').textContent = price(lines.reduce((s, l) => s + bySlug(l.slug)!.price * l.qty, 0))
}
$('.bag__lines').addEventListener('click', e => {
  const slug = (e.target as HTMLElement).closest<HTMLElement>('[data-remove]')?.dataset.remove
  if (!slug) return
  lines = lines.filter(l => l.slug !== slug)
  saveBag()
})
function openBag() {
  bag.hidden = false
  addView(bagView)
  focus([bagView])
  if (MOTION) gsap.fromTo(bag, { xPercent: 100 }, { xPercent: 0, duration: 0.8, ease: 'expo.out' })
}
function closeBag() {
  if (bag.hidden) return
  const done = () => {
    bag.hidden = true
    removeView(bagView)
    focus(null)
  }
  if (MOTION) gsap.to(bag, { xPercent: 100, duration: 0.5, ease: 'power3.in', onComplete: done })
  else done()
}
bagToggle.addEventListener('click', () => (bag.hidden ? openBag() : closeBag()))
$('.bag__close').addEventListener('click', closeBag)

const shell: Shell = { go, label, addToBag }
paintLang()
renderBag()
route()
