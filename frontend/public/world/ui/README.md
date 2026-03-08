# World Assets - UI

> Overlay graphics for world UI elements: icons, badges, tooltips, and minimap markers.

## Status: Awaiting Production Assets

UI elements currently use CSS-based rendering. This folder will contain sprite-based UI graphics.

---

## Expected Files

| File | Description |
|------|-------------|
| `status-icons.png` | Agent status indicators (16×16 each) |
| `domain-badges.png` | Domain affiliation badges (24×24 each) |
| `tooltip-frames.png` | 9-slice tooltip frame |
| `minimap-icons.png` | Minimap legend icons |

---

## Status Icons

Small 16×16 icons indicating agent state:

| Icon | State |
|------|-------|
| Idle | Standing, waiting for task |
| Working | Actively processing |
| Moving | Traveling to destination |
| Error | Encountered issue |
| Success | Task completed |
| Pending | Awaiting input |

---

## Domain Badges

24×24 badges showing domain affiliation:

- **Planner**: Crown/castle emblem (blue)
- **Builder**: Hammer/anvil emblem (orange)
- **Workbench**: Gear/cog emblem (gray)
- **Library**: Book/scroll emblem (green)
- **Watchtower**: Eye/beacon emblem (red)
- **Marketplace**: Scales/trade emblem (purple)

---

## Tooltip Frames (9-Slice)

9-slice compatible frame for tooltips:

```
[TL][T][TR]
[L ][C][R ]
[BL][B][BR]
```

- Corner pieces: Fixed size (8×8)
- Edge pieces: Stretch horizontally or vertically
- Center: Stretch both directions

---

## Related Documentation

- [Asset Production Contract](../ASSET_PRODUCTION_CONTRACT.md)
