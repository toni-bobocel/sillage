# 3. Blur the edges in screen space

November 2026

## Context

The shelf should read like a product photograph with a shallow focus: the piece in the middle sharp, the ones at the sides soft. A real depth of field does not work here, because the products all sit on the same plane; it is their distance from the centre of the screen that should decide the blur.

## Decision

The shelf is drawn into a half-float render target, then blurred in two separable Gaussian passes whose radius grows with the horizontal distance from the centre of the screen, zero across the middle third. The last pass writes to the canvas and does the tone mapping and sRGB conversion itself, working on premultiplied colour so the edges of the bottles do not get a dark fringe.

## Consequences

The cost is two full-screen passes on the home page only; product pages draw straight to the canvas. A product being picked is always sharp because it is under the pointer near the middle, and one moving out to the side softens smoothly instead of switching between two states.
