export const $ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => root.querySelector<T>(s)!
export const $$ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => [...root.querySelectorAll<T>(s)]
export const MOTION = matchMedia('(prefers-reduced-motion: no-preference)').matches

/** Where a product was on screen when it was picked, so its page can take it from there. */
export interface Flight {
  slug: string
  rect: DOMRect
  rotation: { x: number; y: number; z: number }
}

/** What a page may ask of the frame around it. */
export interface Shell {
  go(href: string, via?: Flight): void
  label(text: string | null, note?: string): void
  addToBag(slug: string): void
}
