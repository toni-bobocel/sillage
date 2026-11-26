import type { Model } from '../data'
import { $$, MOTION } from '../dom'
import { addView, productView, removeView } from '../gl/stage'
import { gsap } from '../motion'

/** Puts a turning product in every card of a page; returns how to take them out. */
export function cards(root: HTMLElement) {
  const views = $$('.card', root).map((c, i) => {
    const stage = c.querySelector<HTMLElement>('.card__stage')!
    const v = productView(stage, stage.dataset.model as Model, { fill: 0.74, spin: 0.25 + i * 0.03 })
    v.state.turn = i * 1.3
    // the piece lifts towards you while the pointer is on it
    if (MOTION) {
      c.addEventListener('pointerenter', () => gsap.to(v.state, { scale: 1.1, duration: 0.8, ease: 'glide' }))
      c.addEventListener('pointerleave', () => gsap.to(v.state, { scale: 1, duration: 0.8, ease: 'glide' }))
    }
    addView(v)
    return v
  })
  return () => {
    for (const v of views) removeView(v)
  }
}
