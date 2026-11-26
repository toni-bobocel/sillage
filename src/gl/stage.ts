import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import type { Model } from '../data'

// One WebGL context for the whole site. Pages don't own canvases: they hand
// the stage a DOM element and a way to draw into its rectangle, and the stage
// scissors the shared canvas to each one every frame. Browsers cap live
// contexts at around sixteen, and a grid of product cards would hit that.

export interface View {
  el: HTMLElement
  draw(renderer: THREE.WebGLRenderer, rect: DOMRect, dt: number, t: number): void
  /** draws even when off screen, for views that cover the window */
  always?: boolean
}

export const canvas = document.createElement('canvas')
canvas.className = 'stage'
export const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
renderer.toneMapping = THREE.NeutralToneMapping
renderer.toneMappingExposure = 1.05
renderer.setClearColor(0x000000, 0)
renderer.autoClear = false

const pmrem = new THREE.PMREMGenerator(renderer)
export const environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture

/** A scene already lit the way every product is shot. */
export function studio() {
  const scene = new THREE.Scene()
  scene.environment = environment
  scene.environmentIntensity = 0.9
  const key = new THREE.DirectionalLight(0xfff3e6, 2.2)
  key.position.set(-2, 3, 4)
  const rim = new THREE.DirectionalLight(0xffe0d0, 1.4)
  rim.position.set(3, 1, -3)
  scene.add(key, rim, new THREE.HemisphereLight(0xfff8f0, 0x3b1220, 0.5))
  return scene
}

/**
 * The N°19 was exported lying at an angle. Rather than guess the rotation,
 * point the line from the bottle's middle to its grey cap straight up.
 */
function standUp(root: THREE.Object3D, capMaterial: string) {
  root.updateMatrixWorld(true)
  const cap = new THREE.Box3()
  root.traverse(o => {
    const mesh = o as THREE.Mesh
    if (mesh.isMesh && [mesh.material].flat().some(m => m.name === capMaterial)) cap.expandByObject(mesh)
  })
  const centre = new THREE.Box3().setFromObject(root).getCenter(new THREE.Vector3())
  const up = cap.getCenter(new THREE.Vector3()).sub(centre).normalize()
  root.quaternion.premultiply(new THREE.Quaternion().setFromUnitVectors(up, new THREE.Vector3(0, 1, 0)))
}

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
const cache = new Map<Model, Promise<THREE.Object3D>>()

/** Every model comes back centred and one unit tall, whatever it was exported at. */
function load(model: Model) {
  let p = cache.get(model)
  if (!p) {
    p = loader.loadAsync(`${import.meta.env.BASE_URL}models/${model}.glb`).then(gltf => {
      const root = gltf.scene
      // a near-invisible helper mesh would otherwise set the size of the box
      const ghosts: THREE.Object3D[] = []
      root.traverse(o => {
        const m = (o as THREE.Mesh).material as THREE.Material | undefined
        if (m?.transparent && m.opacity < 0.05) ghosts.push(o)
      })
      for (const g of ghosts) g.removeFromParent()
      if (model === 'no19') standUp(root, 'Plastic_Grey_-_Glossy')
      root.updateMatrixWorld(true)
      const box = new THREE.Box3().setFromObject(root)
      const size = box.getSize(new THREE.Vector3())
      root.position.sub(box.getCenter(new THREE.Vector3()))
      const holder = new THREE.Group()
      holder.add(root)
      holder.scale.setScalar(1 / Math.max(size.x, size.y, size.z))
      root.traverse(o => {
        const mesh = o as THREE.Mesh
        if (!mesh.isMesh) return
        for (const m of [mesh.material].flat() as THREE.MeshPhysicalMaterial[]) {
          // per-viewport rendering and transmission's own render target do not
          // agree; a clear coat of environment reads as glass at this size anyway
          if (m.transmission > 0) {
            m.transmission = 0
            m.transparent = true
            m.opacity = Math.max(m.opacity, 0.32)
            m.roughness = Math.min(m.roughness, 0.08)
            m.envMapIntensity = 1.6
          }
        }
      })
      return holder
    })
    cache.set(model, p)
  }
  return p
}

export const instance = async (model: Model) => (await load(model)).clone(true)
export const preload = (models: Model[]) => Promise.all(models.map(load))

const views = new Set<View>()
let only: Set<View> | null = null
export const addView = (v: View) => views.add(v)
export const removeView = (v: View) => views.delete(v)
/** While a drawer or the menu covers the page, draw only what is in it. */
export const focus = (list: View[] | null) => (only = list && new Set(list))

function resize() {
  renderer.setSize(innerWidth, innerHeight, false)
}
addEventListener('resize', resize)
resize()

const timer = new THREE.Timer()
renderer.setAnimationLoop(time => {
  timer.update(time)
  const dt = Math.min(timer.getDelta(), 1 / 20)
  const t = timer.getElapsed()
  renderer.setScissorTest(false)
  renderer.clear()
  renderer.setScissorTest(true)
  for (const v of views) {
    if (only && !only.has(v)) continue
    const r = v.el.getBoundingClientRect()
    if (!v.always && (r.bottom < 0 || r.top > innerHeight || r.width < 1 || r.height < 1)) continue
    const y = innerHeight - r.bottom
    renderer.setViewport(r.left, y, r.width, r.height)
    renderer.setScissor(r.left, y, r.width, r.height)
    renderer.clearDepth()
    v.draw(renderer, r, dt, t)
  }
})

/** The usual view: one product, framed to fill its element, turning on its own. */
export function productView(el: HTMLElement, model: Model, opts: { fill?: number; spin?: number; tilt?: number } = {}) {
  const scene = studio()
  const camera = new THREE.PerspectiveCamera(20, 1, 0.1, 50)
  const pivot = new THREE.Group()
  scene.add(pivot)
  const state = { object: undefined as THREE.Object3D | undefined, turn: 0, drag: 0, scroll: 0, scale: 1 }
  instance(model).then(o => {
    state.object = o
    pivot.add(o)
  })
  pivot.rotation.z = opts.tilt ?? 0
  const fill = opts.fill ?? 0.82
  const view: View & { pivot: THREE.Group; state: typeof state } = {
    el, pivot, state,
    draw(r, rect, dt) {
      camera.aspect = rect.width / rect.height
      // fit the unit-tall object to the shorter side of the box
      const fit = camera.aspect < 0.8 ? camera.aspect / 0.8 : 1
      camera.position.set(0, 0, 0.5 / fit / Math.tan(THREE.MathUtils.degToRad(10)) / fill)
      camera.updateProjectionMatrix()
      state.turn += dt * (opts.spin ?? 0.35)
      pivot.rotation.y = state.turn + state.drag + state.scroll
      pivot.scale.setScalar(state.scale)
      r.render(scene, camera)
    },
  }
  return view
}
