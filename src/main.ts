import '@fontsource-variable/imbue/opsz.css'
import '@fontsource-variable/schibsted-grotesk'
import './style.css'
import Lenis from 'lenis'
import { bySlug, type Lang, lang, price, setLang, t } from './data'
import { $, $$, type Flight, MOTION, type Shell } from './dom'
import { addView, canvas, focus, preload, productView, removeView } from './gl/stage'
import { gsap, pour, roll, ScrollTrigger } from './motion'
import { edit } from './pages/edit'
import { home } from './pages/home'
import { product } from './pages/product'
import { story } from './pages/story'

document.body.prepend(canvas)
preload(['cream-jar', 'sauvage', 'no19', 'shopping-bag'])

const lenis = MOTION ? new Lenis({ lerp: 0.1 }) : undefined
if (lenis) {
  lenis.on('scroll', ScrollTrigger.update)
  // the header steps aside while reading down a page and comes back on the way up
  lenis.on('scroll', ({ scroll, direction }: Lenis) => document.body.classList.toggle('is-down', scroll > 160 && direction > 0))
  gsap.ticker.add(time => lenis.raf(time * 1000))
  gsap.ticker.lagSmoothing(0)
}

// -- routing ------------------------------------------------------------------------

const base = import.meta.env.BASE_URL
const app = $('#app')
let leave: (() => void) | undefined
let flight: Flight | undefined

function route() {
  const path = location.pathname.startsWith(base) ? location.pathname.slice(base.length) : location.pathname.slice(1)
  const [head, slug] = path.split('/')
  leave?.()
  for (const st of ScrollTrigger.getAll()) st.kill()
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
  for (const a of $$<HTMLAnchorElement>('a[data-link]')) a.classList.toggle('is-on', a.getAttribute('href') === (head && !p ? path : './'))
  for (const el of $$('[data-roll]', app)) roll(el)
}

function go(href: string, via?: Flight) {
  const url = new URL(href, location.origin + base)
  closeMenu()
  closeBag()
  if (url.pathname === location.pathname && !via) return
  flight = via
  history.pushState(null, '', url)
  // a picked product flies on its own; everything else goes under the trail
  if (via) route()
  else pour(route)
}

document.addEventListener('click', e => {
  const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[data-link]')
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return
  e.preventDefault()
  go(a.getAttribute('href')!)
})
addEventListener('popstate', () => pour(route))

// -- language -------------------------------------------------------------------------

function paintLang() {
  for (const el of $$('[data-t]')) {
    delete el.dataset.rolled
    el.textContent = t(el.dataset.t as Parameters<typeof t>[0])
  }
  for (const b of $$('[data-lang]')) b.setAttribute('aria-pressed', String(b.dataset.lang === lang))
  for (const el of $$('[data-roll]')) roll(el)
}
for (const b of $$('[data-lang]')) {
  b.addEventListener('click', () => {
    if (b.dataset.lang === lang) return
    pour(() => {
      setLang(b.dataset.lang as Lang)
      paintLang()
      renderBag()
      route()
    })
  })
}

// -- the menu, for small screens --------------------------------------------------------

const menu = $('.menu')
const toggle = $('.menu-toggle')
let menuOpen = false
function openMenu() {
  menuOpen = true
  menu.hidden = false
  focus([])
  toggle.setAttribute('aria-expanded', 'true')
  toggle.textContent = t('close')
  if (MOTION) gsap.from($$('.menu__list a'), { yPercent: 110, duration: 1, ease: 'glide', stagger: 0.07 })
}
function closeMenu() {
  if (!menuOpen) return
  menuOpen = false
  menu.hidden = true
  focus(bag.hidden ? null : [bagView])
  toggle.setAttribute('aria-expanded', 'false')
  toggle.textContent = t('menu')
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
const bagView = productView($('.bag__stage'), 'shopping-bag', { fill: 0.86, spin: 0.5 })
const count = $('.bag-count')

function saveBag() {
  localStorage.setItem('bag', JSON.stringify(lines))
  renderBag()
}
function addToBag(slug: string) {
  const line = lines.find(l => l.slug === slug)
  if (line) line.qty++
  else lines.push({ slug, qty: 1 })
  saveBag()
  // the count ticks over like a counter
  if (MOTION) gsap.fromTo(count, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: 'glide' })
}
function renderBag() {
  count.textContent = String(lines.reduce((s, l) => s + l.qty, 0))
  $('.bag__lines').innerHTML = lines.length
    ? lines
        .map(l => {
          const p = bySlug(l.slug)!
          return `<li><span><b>${p.name[lang]}</b><i>${p.brand}, ${p.size}</i></span><span>${l.qty}</span><span>${price(p.price * l.qty)}</span><button type="button" data-remove="${p.slug}">${t('remove')}</button></li>`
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
  if (!MOTION) return
  gsap.fromTo(bag, { clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0%)', duration: 0.9, ease: 'glide' })
  gsap.from($$('.bag__head, .bag__lines li, .bag__foot', bag), { x: 40, opacity: 0, duration: 0.9, ease: 'glide', stagger: 0.05, delay: 0.15 })
}
function closeBag() {
  if (bag.hidden) return
  const done = () => {
    bag.hidden = true
    removeView(bagView)
    focus(null)
  }
  if (MOTION) gsap.to(bag, { clipPath: 'inset(0 0 0 100%)', duration: 0.6, ease: 'power3.in', onComplete: done })
  else done()
}
$('.bag-toggle').addEventListener('click', () => (bag.hidden ? openBag() : closeBag()))
$('.bag__close').addEventListener('click', closeBag)

const shell: Shell = { go, addToBag }
paintLang()
renderBag()
route()
