import gsap from 'gsap'
import { CustomEase } from 'gsap/CustomEase'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { MOTION } from './dom'

gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase)

// Two curves carry the whole site. `glide` leaves fast and lands soft, for
// anything that enters. `pour` starts slow and accelerates through, for the
// ribbon sweeping across the page, like liquid tipping out of a bottle.
CustomEase.create('glide', 'M0,0 C0.16,0.84 0.3,1 1,1')
CustomEase.create('pour', 'M0,0 C0.62,0 0.28,1 1,1')

export { gsap, ScrollTrigger, SplitText }

/**
 * Lines rise out of their own mask. autoSplit re-cuts the lines once the
 * fonts arrive or the width changes, otherwise a line split in the fallback
 * face keeps its old breaks in the real one.
 */
export function rise(target: Element | Element[] | string, opts: { delay?: number; stagger?: number; scroll?: boolean } = {}) {
  // returning the tween lets SplitText carry its progress over to the re-cut lines
  const split = SplitText.create(target, {
    type: 'lines',
    mask: 'lines',
    autoSplit: true,
    onSplit: self => {
      if (!MOTION) return
      return gsap.from(self.lines, {
        yPercent: 110,
        duration: 1.2,
        ease: 'glide',
        stagger: opts.stagger ?? 0.09,
        delay: opts.delay ?? 0,
        scrollTrigger: opts.scroll ? { trigger: self.lines[0], start: 'top 88%' } : undefined,
      })
    },
  })
  return { kill: () => split.revert() }
}

/**
 * Hover for links: the word is set twice in a one-line window and the letters
 * roll up one after another, so the second copy takes the place of the first.
 */
export function roll(el: HTMLElement) {
  if (el.dataset.rolled) return
  el.dataset.rolled = '1'
  const text = el.textContent ?? ''
  const chars = [...text].map((c, i) => `<span style="--i:${i}">${c === ' ' ? '&nbsp;' : c}</span>`).join('')
  el.setAttribute('aria-label', text)
  el.innerHTML = `<span class="roll" aria-hidden="true"><span>${chars}</span><span>${chars}</span></span>`
}

/** The page transition: the cerise trail pours up across the screen, the page changes behind it, and it drains off the top. */
const veil = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
veil.setAttribute('class', 'veil')
veil.setAttribute('viewBox', '0 0 100 100')
veil.setAttribute('preserveAspectRatio', 'none')
veil.setAttribute('aria-hidden', 'true')
const sheet = document.createElementNS('http://www.w3.org/2000/svg', 'path')
veil.append(sheet)
document.body.append(veil)

// the leading edge is a wave whose belly lags behind its ends, as a poured
// liquid's would; `p` runs 0..1 across the screen, `bend` is how much it lags
const edge = (p: number, bend: number) => {
  const y = 100 - p * 100
  const lag = bend * 22
  return `M0 ${y}C30 ${y + lag} 70 ${y - lag * 0.6} 100 ${y}`
}
function draw(lead: number, tail: number, bend: number) {
  // the sheet runs from its leading edge (top) down to its tail (bottom)
  sheet.setAttribute('d', `${edge(lead, bend)}L100 ${100 - tail * 100}L0 ${100 - tail * 100}Z`)
}
draw(0, 0, 0)

export function pour(swap: () => void) {
  if (!MOTION) return swap()
  const s = { lead: 0, tail: 0, bend: 1 }
  const paint = () => draw(s.lead, s.tail, s.bend)
  gsap
    .timeline({ onUpdate: paint })
    .to(s, { lead: 1.25, duration: 0.85, ease: 'pour' })
    .to(s, { bend: 0, duration: 0.85, ease: 'power2.out' }, 0)
    .add(swap)
    .set(s, { bend: -1 })
    .to(s, { tail: 1.25, duration: 0.9, ease: 'pour' })
    .to(s, { bend: 0, duration: 0.9, ease: 'power2.out' }, '<')
    .add(() => draw(0, 0, 0))
}
