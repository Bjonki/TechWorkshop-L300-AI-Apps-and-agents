# Council Avatar Sprite Sheets

This directory contains animated pixel art sprite sheets for the Little Council agents.

## Agents

| Agent | Filename | Character |
|-------|----------|-----------|
| Orchestron | `orchestron-spritesheet.png` | Workbench Orchestrator (center seat) |
| Strategus | `strategus-spritesheet.png` | Planner Agent (left seat) |
| Fabricius | `fabricius-spritesheet.png` | Builder Agent (right seat) |

## Sprite Sheet Format

### Dimensions
- **Frame Size:** 32×48 pixels (standard RPG character size)
- **Layout:** Horizontal strip or grid (24+ frames total)
- **Color Depth:** 32-bit RGBA with transparency

### Animation States (Frame Order)

| State | Frames | Start Index | Description |
|-------|--------|-------------|-------------|
| `idle` | 4 | 0 | Default standing/breathing animation |
| `thinking` | 6 | 4 | Processing/analyzing (pulsing glow, contemplative) |
| `speaking` | 4 | 10 | Active response (mouth animation, gesturing) |
| `working` | 8 | 14 | Task execution (tool usage, building motion) |
| `error` | 2 | 22 | Error state (red tint, shake effect) |

## Aseprite Export Settings

When exporting from Aseprite:

1. **File > Export Sprite Sheet**
2. **Layout Tab:**
   - Sheet Type: `Packed` or `Horizontal Strip`
   - Constraints: None (let it flow naturally)
3. **Sprite Tab:**
   - Layers: Visible layers
   - Frames: All frames
4. **Borders Tab:**
   - Padding: 0 (for clean grid extraction)
   - Spacing: 0
5. **Output Tab:**
   - Output File: `{agent}-spritesheet.png`
   - JSON Data: `{agent}-spritesheet.json` (Array format)
   - Check: "Frame Tags" (critical for animation detection)

### JSON Export Format

The loader supports Aseprite's JSON Array format. Example structure:

```json
{
  "frames": [
    {
      "frame": { "x": 0, "y": 0, "w": 32, "h": 48 },
      "rotated": false,
      "trimmed": false,
      "spriteSourceSize": { "x": 0, "y": 0, "w": 32, "h": 48 },
      "sourceSize": { "w": 32, "h": 48 },
      "duration": 100
    }
  ],
  "meta": {
    "app": "https://www.aseprite.org/",
    "version": "1.3",
    "image": "orchestron-spritesheet.png",
    "format": "RGBA8888",
    "size": { "w": 768, "h": 48 },
    "scale": "1",
    "frameTags": [
      { "name": "idle", "from": 0, "to": 3, "direction": "forward" },
      { "name": "thinking", "from": 4, "to": 9, "direction": "forward" },
      { "name": "speaking", "from": 10, "to": 13, "direction": "forward" },
      { "name": "working", "from": 14, "to": 21, "direction": "forward" },
      { "name": "error", "from": 22, "to": 23, "direction": "forward" }
    ]
  }
}
```

## Art Style Guidelines

### Visual Themes

| Agent | Theme Color | Visual Motifs |
|-------|-------------|---------------|
| Orchestron | Purple (#8b5cf6) | Crown, robes, conductor gestures |
| Strategus | Blue (#3b82f6) | Target symbol, maps, strategic poses |
| Fabricius | Green (#22c55e) | Hammer, tools, builder's apron |

### Pixel Art Requirements

1. **Resolution:** 32×48 pixels per frame
2. **Palette:** Limited (16-32 colors recommended)
3. **Outline:** 1px dark outline for readability
4. **Scaling:** Will be scaled up with nearest-neighbor (no anti-aliasing)
5. **Animation:** Smooth but subtle - avoid excessive movement

### Kingdom Aesthetic

- Fantasy-meets-engineering theme
- Medieval/guild inspired with technical elements
- Premium, intimate council chamber feeling
- Subtle glow effects in sprite (optional)

## Fallback Behavior

If sprite sheets are not present, the system gracefully falls back to emoji icons:
- 👑 Orchestron
- 🎯 Strategus
- 🔨 Fabricius

## Testing

To test sprite sheets locally:

1. Place `.png` and `.json` files in this directory
2. Run `npm run dev` from `/frontend`
3. Navigate to `/little-council`
4. Avatars should animate automatically

Check browser console for loading status:
- `[AvatarLoader] Loaded {agent}` = Success
- `[AvatarLoader] Failed to load {agent}, using fallback` = Missing assets

## Asset Pipeline Integration

These sprites integrate with the existing world asset pipeline:
- See `/frontend/src/lib/asset-loader.ts` for patterns
- Use `council-avatar-loader.ts` for avatar-specific loading
- Follows same fallback philosophy as world tiles
