# World Assets - Entities

> Sprite sheets for agents, NPCs, and interactive markers.

## Status: Awaiting Production Assets

Agents are currently rendered as procedural shapes. This folder will contain sprite-based character assets.

---

## Expected Structure

```
entities/
├── agents/
│   ├── planner-agent.png    # 128×192 sprite sheet
│   ├── builder-agent.png
│   ├── coder-agent.png
│   ├── docs-agent.png
│   ├── watcher-agent.png
│   └── router-agent.png
├── agents.json               # Animation definitions
└── markers/
    ├── status-icons.png      # 16×16 status indicators
    └── status-icons.json
```

---

## Agent Sprite Specifications

| Property | Value |
|----------|-------|
| Frame Size | 32×48 pixels |
| Sheet Size | 128×192 pixels (4 cols × 4 rows) |
| Anchor Point | Center-bottom (16, 48) |

### Animation Layout
```
Row 0: Face Down  [idle1, idle2, walk1, walk2]
Row 1: Face Left  [idle1, idle2, walk1, walk2]
Row 2: Face Right [idle1, idle2, walk1, walk2]
Row 3: Face Up    [idle1, idle2, walk1, walk2]
```

---

## Related Documentation

- [Asset Production Contract](../ASSET_PRODUCTION_CONTRACT.md)
