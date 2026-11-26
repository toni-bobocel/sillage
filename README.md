# Sillage

![The home page: fragrance and skincare on a tilted shelf, sharp in the middle and soft at the edges](docs/home.webp)

A concept beauty store, built as a portfolio piece: fragrance and skincare shown as live 3D models on a shelf you scroll with the wheel, a drag or the arrow keys. Behind the shelf runs the trail the name is about, a cerise ribbon that rolls with it and swells when it is thrown. Pick a piece and it flies from the shelf to its own page, where you can turn it over and read its notes pinned around it. There is a bag that remembers what you put in it, a full-screen menu, and every page in English and French.

Nothing is for sale. Chanel and Dior are trademarks of their owners and are not connected with this project.

Live: https://toni-bobocel.github.io/sillage/

## Running it

Node 24 and pnpm:

```sh
pnpm install
pnpm dev          # http://localhost:5190
pnpm build        # static site in dist/, with a 404.html for deep links on Pages
pnpm models       # rebuild public/models from the downloads in models/src
pnpm lint
pnpm typecheck
```

## How it is put together

It is a static site: Vite, TypeScript, three.js and GSAP, no framework and no server. A small router swaps pages without reloading, so the WebGL context, the loaded models and the bag survive navigation.

- **One canvas for every product** ([ADR 1](docs/adr/0001-one-canvas-many-views.md)). Pages hand the stage an element; each frame it scissors one full-window canvas to every visible element and draws its product there. A product page, three cards and the bag drawer cost one WebGL context and one copy of each model.
- **Models are built, not downloaded** ([ADR 2](docs/adr/0002-models-are-built-not-downloaded.md)). A gltf-transform script takes the Sketchfab files from 24 MB to 2 MB (meshopt geometry, 1024 px WebP), simplifies the shopping bag from 175k to 39k triangles, and replaces the bag's print and the cream jar's label with ours.
- **The shelf's focus is a screen-space blur** ([ADR 3](docs/adr/0003-blur-the-edges-in-screen-space.md)), two Gaussian passes whose radius grows towards the sides, so the middle piece is sharp and the ones leaving the frame soften.
- **One trail for every movement.** The ribbon behind the shelf is also the page transition: a sheet of cerise poured up across the screen with a lagging wave for an edge, the page swapped behind it. Text rises line by line out of its own mask (GSAP SplitText, re-cut when the fonts land), links roll their letters, and two custom curves (`glide` for arrivals, `pour` for the sweep) time everything.
- **A picked product keeps its place.** The shelf reports where the piece was on screen and how it was turned; the product page starts its view at that rectangle and eases it into position, so the bottle you clicked is the one that lands under the title.

![A product page: the bottle in front of its name, brand and price on either side](docs/product.webp)

## What I would change with real stock

The catalogue is four products in a TypeScript file. With a real range it would come from a commerce API at build time, with prices and stock fetched on the page, and the bag would become a cart on that API instead of local storage.

Four models load up front, which is right for four. For a hundred, the shelf would load the pieces near the middle first and show a flat render of the rest until their model arrives, and models would move to a CDN with long cache lifetimes.

The pages are rendered in the browser, which is fine for a portfolio and wrong for a shop that needs to be found. A real version would pre-render each product page and hydrate the 3D on top.

## Credits

Models from Sketchfab, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), optimised for the web; the bag was recoloured and its logo replaced:

- [N°19 Chanel Paris (Eau De Parfum)](https://sketchfab.com/3d-models/n19-chanel-paris-eau-de-parfum-81b837b4ad9b41b6a48a1b2950d90981) by B/W Productshots
- [Dior Sauvage parfum](https://sketchfab.com/3d-models/dior-sauvage-parfum-94553472b3c940cebea10f8c9e71f26f) by hzami
- [Cosmetics / Skin care product](https://sketchfab.com/3d-models/cosmetics-skin-care-product-free-46743adadb4d4efd93b47d0a43f1de47) by LW
- [Shopping bag](https://sketchfab.com/3d-models/victoria-secret-shopping-bag-a2a2b1ce779d45c0bc8e058da08a438a) by alejandroimazl

Imbue and Schibsted Grotesk under the SIL Open Font License. The code is MIT.
