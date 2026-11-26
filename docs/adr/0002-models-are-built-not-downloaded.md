# 2. Models are built, not downloaded

November 2026

## Context

The four models come from Sketchfab as they were uploaded: 24 MB together, 2048 px PNG textures, a shopping bag at 175,000 triangles, a perfume bottle exported lying at an angle, and a bag printed with another retailer's logo.

## Decision

`models/src` keeps the downloads untouched. `pnpm models` (`scripts/models.ts`, gltf-transform) writes what the site serves to `public/models`: welded, simplified where the polygon count cannot be seen at shelf size, textures resized to 1024 px WebP, geometry compressed with meshopt. The bag is recoloured and its logo painted over with ours in the same pass. The output is committed, so CI and Pages never run the pipeline.

Orientation is not baked in. The stage stands the N°19 up at load time by pointing the line from the bottle's centre to its cap straight up, which survives a re-export where a fixed rotation would not.

## Consequences

The site ships 2 MB of models instead of 24 MB, and the first product appears before the fonts finish. Changing a model means running one command and committing both folders. Sharp and meshoptimizer are dev dependencies only.
