# Agent Sprites

Agent character sprites for the tactical pixel world.

## Specifications

| Property | Value |
|----------|-------|
| Frame Size | 32×48 pixels |
| Base Scale | 1x (unscaled) |
| Format | PNG with transparency |

## Animation States

Each agent sprite sheet contains these animation states:

- `idle` - Standing, waiting (2 frames, 500ms)
- `thinking` - Processing, deliberating (4 frames, 200ms)
- `speaking` - Active communication (4 frames, 150ms)
- `working` - Executing task (4 frames, 150ms)
- `error` - Error/alert state (2 frames, 300ms)

## Naming Convention

```
{agent-id}.png          # Sprite sheet
{agent-id}.json         # Aseprite JSON metadata
```

## Current Agents

- orchestron.png - Orchestrator/Coordinator
- strategus.png - Strategist/Planner
- fabricius.png - Executor/Builder
- (Add more as needed)

## Placeholder Status

No sprites yet - using procedural fallbacks.
