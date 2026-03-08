# World Assets - Effects

> Visual effect sprite sheets for particles, glows, and ambient animations.

## Status: Awaiting Production Assets

Effects are currently rendered procedurally via `world-visual-effects.ts`.

---

## Expected Files

| File | Size | Description |
|------|------|-------------|
| `particles.png` | 256×256 | Particle sprites (sparks, dust, etc.) |
| `particles.json` | - | Animation definitions |
| `glows.png` | 128×128 | Glow/aura effect sprites |
| `transitions.png` | 256×64 | Scene transition frames |

---

## Ambient Animation Specs

| Effect | Frames | Speed | Loop |
|--------|--------|-------:|------|
| Water shimmer | 4 | 150ms | Yes |
| Torch flame | 4 | 100ms | Yes |
| Flag wave | 6 | 120ms | Yes |
| Smoke rise | 8 | 200ms | Yes |
| Forge glow | 4 | 200ms | Yes |
| Beacon pulse | 4 | 300ms | Yes |

---

## Related Documentation

- [Asset Production Contract](../ASSET_PRODUCTION_CONTRACT.md)
- Effects System: `frontend/src/lib/world-visual-effects.ts`
