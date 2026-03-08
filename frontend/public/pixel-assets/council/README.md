# Council Chamber Assets

Assets specific to the Little Council scene.

## Specifications

| Property | Value |
|----------|-------|
| Avatar Size | 64×64 pixels (or 48×48 base) |
| Chamber Width | 800 pixels |
| Chamber Height | 600 pixels |
| Format | PNG with transparency |

## Files

```
council/
├── chamber-backdrop.png      # Council room background
├── avatars/
│   ├── orchestron.png        # Orchestrator avatar sprite
│   ├── orchestron.json       # Animation metadata
│   ├── strategus.png         # Strategist avatar sprite
│   ├── strategus.json
│   ├── fabricius.png         # Executor avatar sprite
│   └── fabricius.json
├── furniture/
│   ├── council-table.png     # Central table
│   ├── throne.png            # Seats/pedestals
│   └── braziers.png          # Ambient fire pots
└── effects/
    ├── speech-bubbles.png    # Pixel speech indicators
    └── aura-glow.png         # Active speaker highlight
```

## Avatar Animation States

- `idle` - Neutral waiting (2 frames)
- `thinking` - Processing (4 frames, subtle motion)
- `speaking` - Active dialogue (4 frames, expressive)
- `listening` - Attentive (2 frames)

## Placeholder Status

Using CSS gradients and SVG avatars currently.
