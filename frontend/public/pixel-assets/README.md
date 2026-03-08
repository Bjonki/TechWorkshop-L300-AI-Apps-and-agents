# Pixel Assets Directory

This directory contains runtime pixel art assets for the tactical pixel-world frontend.

## Directory Structure

```
pixel-assets/
├── agents/           # Agent character sprites
├── tiles/            # World terrain and structure tiles
├── backgrounds/      # Full-screen and scene backgrounds
├── props/            # Environmental objects and decorations
├── effects/          # Particles, glows, transitions
├── ui/               # Pixel UI elements and accents
├── council/          # Little Council chamber assets
└── README.md         # This file
```

## Usage

Assets in this directory are served statically at `/pixel-assets/...` paths.

Import assets via the scene asset configuration:
```typescript
import { PIXEL_ASSET_PATHS } from '@/scene/pixel-assets';
```

## Related Documentation

- [ART-DIRECTION.md](./ART-DIRECTION.md) - Visual style guidelines
- [SPRITE-SHEET-SPEC.md](./SPRITE-SHEET-SPEC.md) - Animation format spec
- [../world/ASSET_PRODUCTION_CONTRACT.md](../world/ASSET_PRODUCTION_CONTRACT.md) - Full production spec
