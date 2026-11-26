import { bySlug, lang, type Model, price } from '../data'
import { $$, type Shell } from '../dom'
import { addView, productView, removeView } from '../gl/stage'

/** Puts a turning product in every card of a page; returns how to take them out. */
export function cards(root: HTMLElement, shell: Shell) {
  const views = $$('.card', root).map((c, i) => {
    const stage = c.querySelector<HTMLElement>('.card__stage')!
    const v = productView(stage, stage.dataset.model as Model, { fill: 0.78, spin: 0.3 + i * 0.04 })
    v.state.turn = i * 1.3
    const p = bySlug(c.getAttribute('href')!.split('/').pop()!)!
    c.addEventListener('pointerenter', () => shell.label(p.name[lang], price(p.price)))
    c.addEventListener('pointerleave', () => shell.label(null))
    addView(v)
    return v
  })
  return () => {
    for (const v of views) removeView(v)
  }
}
