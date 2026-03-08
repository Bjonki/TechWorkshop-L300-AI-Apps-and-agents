# Effects

Particle sprites, glows, and transition effects.

## Specifications

| Property | Value |
|----------|-------|
| Particles | 8×8 or 16×16 pixels |
| Glows | 32×32 or 64×64 pixels |
| Format | PNG with transparency |

## Files

```
effects/
├── particles.png       # Spark, dust, magic particles
├── particles.json
├── glows.png           # Radial glow sprites
├── transitions.png     # Fade/wipe frames
└── weather/            # Rain, snow, fog effects
```

## Usage

Effects are rendered additively or with alpha blending
depending on visual intent.

## Placeholder Status

Using PixiJS Graphics primitives for effects.
