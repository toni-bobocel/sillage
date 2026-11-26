// Turns the Sketchfab downloads in models/src into what the site ships in
// public/models: welded, simplified where the polycount buys nothing at
// carousel size, textures down to 1024 px WebP, geometry meshopt-compressed.
// The shopping bag is a stock model of another retailer's bag, so it is
// recoloured and its logo replaced with ours on the way through.

import { mkdir } from 'node:fs/promises'
import { type Document, Logger, NodeIO, type Texture } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { dedup, meshopt, prune, simplify, textureCompress, weld } from '@gltf-transform/functions'
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'
import sharp from 'sharp'

const models: Record<string, { simplify?: number; edit?: (doc: Document) => Promise<void> }> = {
  'cream-jar': {},
  sauvage: { simplify: 0.5 },
  no19: {},
  'shopping-bag': { simplify: 0.22, edit: rebrandBag },
}

const CERISE = [59, 18, 32]
const STRIPE = [78, 30, 46]

async function rebrandBag(doc: Document) {
  const bag = doc.getRoot().listMaterials().find(m => m.getName() === 'Bag_Material')!
  const tex = bag.getBaseColorTexture() as Texture
  const { data, info } = await sharp(tex.getImage()!).removeAlpha().raw().toBuffer({ resolveWithObject: true })

  // the print is two pinks; anything that is not pink (the old logo) goes to the ground colour
  for (let i = 0; i < data.length; i += 3) {
    const r = data[i]!
    const g = data[i + 1]!
    const pink = r - g > 40 && r > 150
    const t = pink ? Math.min(1, Math.max(0, (g - 120) / 50)) : 0
    for (let c = 0; c < 3; c++) data[i + c] = Math.round(CERISE[c]! + (STRIPE[c]! - CERISE[c]!) * t)
  }

  // the two faces carry the mark at these spots of the 2048 px atlas
  const mark = (x: number, y: number, w: number) => ({
    input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${w * 0.6}">
      <rect width="100%" height="100%" fill="rgb(${CERISE.join(',')})"/>
      <text x="50%" y="58%" text-anchor="middle" font-family="Didot, Bodoni MT, Georgia, serif" font-size="${w * 0.2}" letter-spacing="${w * 0.03}" fill="#e2c3a4">SILLAGE</text>
      <text x="50%" y="84%" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="${w * 0.09}" fill="#e2c3a4">Paris</text>
    </svg>`),
    left: Math.round(x - w / 2),
    top: Math.round(y - w * 0.3),
  })
  const scale = info.width / 2048
  const image = await sharp(data, { raw: info })
    .composite([mark(1045 * scale, 1145 * scale, 300 * scale), mark(1690 * scale, 1035 * scale, 260 * scale)])
    .png()
    .toBuffer()
  tex.setImage(image).setMimeType('image/png')

  // the tissue paper was pink too
  doc.getRoot().listMaterials().find(m => m.getName() === 'Paper_Material')?.setBaseColorFactor([0.93, 0.88, 0.8, 0.9])
}

await MeshoptEncoder.ready
await MeshoptSimplifier.ready
const io = new NodeIO().setLogger(new Logger(Logger.Verbosity.WARN)).registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder })
await mkdir('public/models', { recursive: true })

for (const [name, opts] of Object.entries(models)) {
  const doc = await io.read(`models/src/${name}.glb`)
  doc.setLogger(new Logger(Logger.Verbosity.WARN))
  await opts.edit?.(doc)
  await doc.transform(
    dedup(),
    weld(),
    ...(opts.simplify ? [simplify({ simplifier: MeshoptSimplifier, ratio: opts.simplify, error: 0.0008 })] : []),
    prune(),
    textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [1024, 1024], quality: 88 }),
    meshopt({ encoder: MeshoptEncoder, level: 'medium' }),
  )
  await io.write(`public/models/${name}.glb`, doc)
  const tris = doc.getRoot().listMeshes().flatMap(m => m.listPrimitives()).reduce((n, p) => n + (p.getIndices()?.getCount() ?? 0) / 3, 0)
  console.log(name.padEnd(13), `${Math.round(tris / 1000)}k triangles`)
}
