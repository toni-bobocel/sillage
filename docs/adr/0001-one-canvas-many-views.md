# 1. One canvas, many views

November 2026

## Context

Every product on the site is a live 3D model: nine on the home shelf, one large on a product page, three or four in a row of cards, one more in the bag drawer. The obvious build is a `<canvas>` per card. Browsers cap live WebGL contexts (Chrome at sixteen, Safari lower on iOS) and silently drop the oldest one past that, and every context loads its own copy of each model and its textures.

## Decision

There is one full-window canvas, fixed above the page content and below the header, menu and cursor. Pages never create a canvas. They give the stage an element and a draw function; every frame the stage reads each element's rectangle, scissors the canvas to it and draws. Off-screen elements are skipped. Models are loaded once and cloned, so a card and the product page share geometry and textures.

When the bag drawer or the menu covers the page, the stage is told to draw only what is inside it.

## Consequences

The number of products on a page no longer matters to the GPU beyond what is visible, and a product can move between layouts (from the shelf to its page) by animating a rectangle rather than handing a model between contexts.

The canvas sits over the page, so text that must never be covered by a model has to stay out of the view rectangles; on the product page that is a feature, since the bottle is meant to pass in front of its title. Transmission, which renders the scene into its own target at full size, does not agree with scissored viewports; glass is approximated with transparency and a stronger environment instead.
