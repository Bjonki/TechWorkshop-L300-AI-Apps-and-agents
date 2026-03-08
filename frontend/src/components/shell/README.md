# Shell Components

Minimal safe parallel frontend shell for the Agent Kingdom three-view model.

## Purpose

This shell provides a persistent navigation wrapper for the new tri-view architecture:
- **Kingdom** (`/kingdom`) - Top-down tilemap of live agents
- **Council** (`/council`) - Hexagonal agent council chamber
- **Workbench** (`/workbench`) - Agent development tools

## Components

| Component | Description |
|-----------|-------------|
| `ShellLayout` | Wrapper providing nav bar + content area |
| `ShellNavigation` | Fixed top nav with tri-view links |
| `ViewPlaceholder` | Temporary placeholder showing planned features |

## Usage

```tsx
import { ShellLayout, ViewPlaceholder } from '@/components/shell';

export default function MyPage() {
  return (
    <ShellLayout>
      <ViewPlaceholder
        viewName="my-view"
        title="My View"
        description="Description of planned functionality"
        plannedFeatures={['Feature 1', 'Feature 2']}
      />
    </ShellLayout>
  );
}
```

### Full-screen Canvas Mode

For views that need full viewport (e.g., PixiJS canvas):

```tsx
<ShellLayout fullScreen>
  <PixiCanvas />
</ShellLayout>
```

## Routes

| Route | View | Legacy Fallback |
|-------|------|-----------------|
| `/kingdom` | Kingdom View | `/kingdom-world` |
| `/council` | Council View | `/little-council` |
| `/workbench` | Workbench View | `/` (dashboard) |

## Architecture

```
┌─────────────────────────────────────────┐
│           ShellNavigation              │
│  [Kingdom]  [Council]  [Workbench]     │
├─────────────────────────────────────────┤
│                                         │
│           View Content Area             │
│    (Kingdom/Council/Workbench view)     │
│                                         │
└─────────────────────────────────────────┘
```

## Isolation Guarantees

- **Additive only**: No existing routes modified
- **No backend changes**: Uses existing `/api/chat/*` endpoints
- **Mock data ready**: Placeholder components work without API
- **Legacy accessible**: All old routes still work at original paths

## Rollback

To disable the shell without removing code:

1. Remove routes from `frontend/src/app/`:
   - `kingdom/`
   - `council/`
   - `workbench/`

2. Remove export from `frontend/src/components/index.ts`:
   ```diff
   - export * from './shell';
   ```

3. Optionally remove `frontend/src/components/shell/` directory

Legacy frontend continues working unaffected.

## Dependencies

- `next/navigation` (usePathname)
- `lucide-react` (icons)
- No new packages required

## Related Documentation

- [Design Doctrine](../../../docs/AGENT-KINGDOM-DESIGN-DOCTRINE.md)
- [UI Blueprint](../../../docs/AGENT-KINGDOM-UI-BLUEPRINT.md)
- [Preflight Report](../../../docs/LIVING-AI-CITY-PREFLIGHT-REPORT.md)
