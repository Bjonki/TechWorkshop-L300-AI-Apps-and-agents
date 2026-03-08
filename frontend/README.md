# Agent Kingdom Workbench Frontend

A fantasy-themed UI for the Agentic Engineering Workbench.

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
npm start
```

## Routes

| Route | Status | Purpose |
|-------|--------|--------|
| `/` | **Current Default** | Dashboard with zone grid + chat |
| `/kingdom-world` | **Strategic Primary** | PixiJS 2D world (Phase 4+ features) |
| `/kingdom` | Secondary/Transition | Alternative tilemap view |
| `/council` | Active | Decision/coordination interface |
| `/workbench` | Active | Task execution workspace |
| `/little-council` | Active | Intimate council chamber |
| `/kingdom-demo` | Demo Only | AppShell showcase (SVG world) |
| `/legacy` | **Deprecated** | Rollback to original workbench (served from backend) |

### Route Status Legend

- **Strategic Primary**: Target endpoint for future releases
- **Current Default**: Production default route
- **Secondary/Transition**: Functional but may be consolidated
- **Demo Only**: Not for production use
- **Deprecated**: Preserved for rollback, will be removed

## Architecture

```
src/
├── app/              # Next.js App Router pages
├── components/       # React components
│   ├── agents/       # Agent-related components
│   ├── chat/         # Chat panel components
│   ├── dashboard/    # Dashboard layout components
│   ├── quests/       # Quest log components
│   └── ui/           # Reusable UI primitives
├── lib/              # Utilities and API client
├── types/            # TypeScript type definitions
└── hooks/            # Custom React hooks
```

## Adding New Agents

1. Add agent definition to `src/lib/agent-registry.ts`
2. Agent will automatically appear in the dashboard
3. Configure theme colors in `tailwind.config.ts` under `agent.<name>`

## Environment Variables

```env
BACKEND_URL=http://localhost:8000  # Backend API URL
```

## Dependencies Status

| Dependency | Purpose | Installed |
|------------|---------|----------|
| `pixi.js` | 2D world rendering | ✅ v8.16.0 |
| `@pixi/react` | React PixiJS bindings | ✅ v8.0.5 |
| `@pixi/tilemap` | Tilemap rendering | ✅ v5.0.2 |
| `pixi-viewport` | Pan/zoom controls | ✅ v6.0.3 |
| `framer-motion` | Animation system | ✅ v12.35.1 |
| `@floating-ui/react` | Hover card positioning | ✅ v0.27.19 |
| `@rive-app/react-canvas` | Rive animations | ❌ Not installed (Phase 3 planned) |
