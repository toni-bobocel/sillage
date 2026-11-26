import * as THREE from 'three'
import type { Product } from '../data'
import { instance, studio, type View } from './stage'

// The home page: products on a tilted conveyor that the wheel, a drag or the
// arrow keys move. The scene is drawn to a target first, then blurred on the
// way to the screen by an amount that grows towards the sides, like a lens
// focused on the middle of the shelf.

const TILT = THREE.MathUtils.degToRad(9)
const FOV = 20

const blurFrag = /* glsl */ `
  uniform sampler2D map;
  uniform vec2 dir;
  uniform float strength;
  varying vec2 vUv;
  void main() {
    // nothing in the middle third, full strength at the edges
    float r = strength * smoothstep(0.16, 0.5, abs(vUv.x - 0.5));
    vec4 sum = texture2D(map, vUv) * 0.2270270270;
    vec2 o1 = dir * r * 1.3846153846, o2 = dir * r * 3.2307692308;
    sum += (texture2D(map, vUv + o1) + texture2D(map, vUv - o1)) * 0.3162162162;
    sum += (texture2D(map, vUv + o2) + texture2D(map, vUv - o2)) * 0.0702702703;
    gl_FragColor = sum;
    #ifdef TO_SCREEN
      // the target holds premultiplied linear colour; the canvas wants sRGB
      if (gl_FragColor.a > 0.0) gl_FragColor.rgb /= gl_FragColor.a;
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor.rgb *= gl_FragColor.a;
    #endif
  }`
const quadVert = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }'

interface Item {
  product: Product
  pivot: THREE.Group
  body: THREE.Group
  hit: THREE.Mesh
  tilt: number
  spin: number
}

export interface Pick {
  product: Product
  rect: DOMRect
  rotation: THREE.Euler
}

export function carousel(el: HTMLElement, products: Product[], on: { hover(p: Product | null): void; pick(p: Pick): void }) {
  const scene = studio()
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60)
  camera.position.z = 9
  const viewH = () => 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(FOV / 2))

  const items: Item[] = []
  const hitGeo = new THREE.BoxGeometry(0.62, 1, 0.62)
  const hitMat = new THREE.MeshBasicMaterial({ visible: false })
  // enough slots to cover the widest screen with one spare on each side
  for (let i = 0; i < 9; i++) {
    const product = products[i % products.length]!
    const pivot = new THREE.Group()
    const body = new THREE.Group()
    const hit = new THREE.Mesh(hitGeo, hitMat)
    pivot.add(body, hit)
    scene.add(pivot)
    // a shelf, not a parade: every piece leans its own way
    const item = { product, pivot, body, hit, tilt: [0.32, -0.12, 0.22, -0.3, 0.08, -0.22, 0.28, -0.05, 0.16][i]!, spin: 0 }
    hit.userData.item = item
    items.push(item)
    instance(product.model).then(o => body.add(o))
  }

  // -- input: wheel, drag and keys all push the same velocity --------------------

  // offset counts slots; velocity is slots per second. The shelf arrives
  // from the right and coasts to a stop with the first product centred.
  let offset = -3
  let velocity = 3 * 2.6
  let slotPx = 400
  let dragging: { x: number; at: number; moved: number } | undefined
  const onWheel = (e: WheelEvent) => {
    e.preventDefault()
    velocity += (Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX) * 0.006
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') velocity += 3
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') velocity -= 3
  }

  const ray = new THREE.Raycaster()
  const ndc = new THREE.Vector2(9, 9)
  let hovered: Item | undefined
  const onMove = (e: PointerEvent) => {
    const r = el.getBoundingClientRect()
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
    if (dragging) {
      const dx = e.clientX - dragging.x
      const now = performance.now()
      dragging.moved += Math.abs(dx)
      offset -= dx / slotPx
      velocity = -dx / slotPx / Math.max((now - dragging.at) / 1000, 1 / 120)
      dragging.x = e.clientX
      dragging.at = now
    }
  }
  const onDown = (e: PointerEvent) => {
    dragging = { x: e.clientX, at: performance.now(), moved: 0 }
  }
  const onUp = () => {
    const tap = dragging && dragging.moved < 6
    dragging = undefined
    if (tap && hovered) {
      on.pick({ product: hovered.product, rect: screenRect(hovered), rotation: hovered.pivot.rotation.clone() })
    }
  }
  const onLeave = () => ndc.set(9, 9)
  el.addEventListener('wheel', onWheel, { passive: false })
  el.addEventListener('pointermove', onMove)
  el.addEventListener('pointerdown', onDown)
  el.addEventListener('pointerleave', onLeave)
  addEventListener('pointerup', onUp)
  addEventListener('keydown', onKey)

  // the eight corners of an item's box, projected: where it sits on screen
  function screenRect(item: Item) {
    const r = el.getBoundingClientRect()
    const box = new THREE.Box3().setFromObject(item.hit)
    const pts = [0, 1, 2, 3, 4, 5, 6, 7].map(i =>
      new THREE.Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).project(camera),
    )
    const xs = pts.map(p => (p.x * 0.5 + 0.5) * r.width + r.left)
    const ys = pts.map(p => (-p.y * 0.5 + 0.5) * r.height + r.top)
    return new DOMRect(Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys))
  }

  // -- the blur ---------------------------------------------------------------

  const rtOpts = { type: THREE.HalfFloatType, samples: 4 }
  const rtA = new THREE.WebGLRenderTarget(1, 1, rtOpts)
  const rtB = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType })
  const pass = (toScreen: boolean) =>
    new THREE.ShaderMaterial({
      vertexShader: quadVert,
      fragmentShader: blurFrag,
      uniforms: { map: { value: null }, dir: { value: new THREE.Vector2() }, strength: { value: 1 } },
      defines: toScreen ? { TO_SCREEN: '' } : {},
      depthTest: false,
      depthWrite: false,
      transparent: true,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      toneMapped: toScreen,
    })
  const passH = pass(false)
  const passV = pass(true)
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), passH)
  quad.frustumCulled = false
  const quadScene = new THREE.Scene().add(quad)
  const quadCam = new THREE.OrthographicCamera()

  const view: View & { offset: () => number; centre: () => Product; velocity: () => number } = {
    el,
    always: true,
    offset: () => offset,
    velocity: () => velocity,
    centre: () => items[((Math.round(offset) % items.length) + items.length) % items.length]!.product,
    draw(renderer, rect, dt, t) {
      const dpr = renderer.getPixelRatio()
      const w = Math.round(rect.width * dpr)
      const h = Math.round(rect.height * dpr)
      if (rtA.width !== w || rtA.height !== h) {
        rtA.setSize(w, h)
        rtB.setSize(w, h)
      }
      camera.aspect = rect.width / rect.height
      camera.updateProjectionMatrix()

      const H = viewH()
      const W = H * camera.aspect
      const narrow = camera.aspect < 0.9
      const size = narrow ? Math.min(W * 0.86, H * 0.4) : H * 0.5
      const spacing = narrow ? W * 0.7 : Math.max(size * 0.9, W * 0.29)
      const loop = spacing * items.length
      slotPx = (spacing / W) * rect.width

      if (!dragging) {
        offset += velocity * dt
        velocity *= Math.exp(-dt * 2.6)
      }

      ray.setFromCamera(ndc, camera)
      const hit = ray.intersectObjects(items.map(i => i.hit), false)[0]
      const next = hit?.object.userData.item as Item | undefined
      if (next !== hovered) {
        hovered = next
        el.style.cursor = next ? 'pointer' : ''
        on.hover(next?.product ?? null)
      }

      for (const [i, it] of items.entries()) {
        let x = ((i - offset) * spacing) % loop
        if (x < -loop / 2) x += loop
        if (x > loop / 2) x -= loop
        it.pivot.position.set(x, -x * Math.tan(TILT) - H * (narrow ? 0.02 : 0.035), 0)
        it.pivot.scale.setScalar(size)
        // shown from behind while the pointer rests on it
        it.spin += ((it === hovered ? Math.PI : 0) - it.spin) * (1 - Math.exp(-dt * 4))
        it.pivot.rotation.set(Math.sin(t * 0.6 + i) * 0.05, -0.35 + Math.sin(t * 0.4 + i * 1.7) * 0.12 + it.spin + x * 0.05, it.tilt + Math.sin(t * 0.5 + i) * 0.02)
      }

      renderer.setRenderTarget(rtA)
      renderer.setClearColor(0x000000, 0)
      renderer.clear()
      renderer.render(scene, camera)

      const px = 3.4 / Math.max(w, 1) * dpr
      quad.material = passH
      passH.uniforms.map!.value = rtA.texture
      passH.uniforms.dir!.value.set(px, 0)
      renderer.setRenderTarget(rtB)
      renderer.clear()
      renderer.render(quadScene, quadCam)

      quad.material = passV
      passV.uniforms.map!.value = rtB.texture
      passV.uniforms.dir!.value.set(0, (3.4 / Math.max(h, 1)) * dpr)
      renderer.setRenderTarget(null)
      renderer.render(quadScene, quadCam)
    },
  }

  return {
    view,
    dispose() {
      el.removeEventListener('wheel', onWheel)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerdown', onDown)
      el.removeEventListener('pointerleave', onLeave)
      removeEventListener('pointerup', onUp)
      removeEventListener('keydown', onKey)
      rtA.dispose()
      rtB.dispose()
    },
  }
}
