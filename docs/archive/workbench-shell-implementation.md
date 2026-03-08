# Workbench Shell Implementation Plan

## Overview

This document outlines a safe restructuring plan to convert the existing chat interface into a **mission-control / engineering workbench layout** while preserving all existing chat functionality.

---

## 1. Safe HTML Restructuring Plan

### Required IDs (MUST NOT CHANGE)

The following DOM element IDs are referenced in `chat.js` and **must remain unchanged**:

| ID | Element | Used For |
|---|---|---|
| `message-input` | `<textarea>` | User message input |
| `send-button` | `<button>` | Send message action |
| `messages` | `<div>` | Chat message container |
| `typing-indicator` | `<div>` | Agent typing animation |
| `welcome-message` | `<div>` | Initial welcome display |
| `status-indicator` | `<span>` | Connection status dot |
| `status-text` | `<span>` | Status label text |
| `char-count` | `<span>` | Character counter |
| `new-conversation-btn` | `<button>` | New chat session |

### Restructuring Strategy

**Principle: Wrap, don't replace.** Add new workbench panels as siblings around the existing chat structure.

```
BEFORE:                          AFTER:
┌─────────────────────┐          ┌─────────────────────────────────┐
│ wb-topbar           │          │ wb-topbar                       │
├─────────────────────┤          ├─────────────────────────────────┤
│ container           │          │ wb-shell (NEW WRAPPER)          │
│  ├─ header          │          │  ├─ wb-sidebar (NEW)            │
│  ├─ main-content    │          │  │   ├─ wb-mission-panel        │
│  │   └─ chat-cont.  │   ──►    │  │   ├─ wb-agents-panel         │
│  └─ input-area      │          │  │   └─ wb-session-panel        │
└─────────────────────┘          │  └─ wb-main                      │
                                 │      ├─ wb-phase-strip (NEW)     │
                                 │      └─ container (EXISTING)     │
                                 │          ├─ header               │
                                 │          ├─ main-content         │
                                 │          └─ input-area           │
                                 └─────────────────────────────────┘
```

---

## 2. HTML Sections to Add

### 2.1 Replace the `<body>` opening structure

**BEFORE** (lines 11-12 in index.html):
```html
<body data-theme="workbench">
    <!-- Decorative Workbench Topbar -->
```

**AFTER:**
```html
<body data-theme="workbench">
    <!-- Workbench Shell Wrapper -->
    <div class="wb-shell">
```

### 2.2 Add Sidebar BEFORE the container (after wb-topbar closing tag)

Insert this HTML block immediately after the closing `</div>` of `wb-topbar` (around line 28):

```html
    <!-- ═══════════════════════════════════════════════════════════════════
         WORKBENCH SIDEBAR - Mission Control Panels
         ═══════════════════════════════════════════════════════════════════ -->
    <aside class="wb-sidebar">
        <!-- Current Mission Panel -->
        <section class="wb-panel wb-mission-panel">
            <div class="wb-panel-header">
                <span class="wb-panel-icon"><i class="fas fa-crosshairs"></i></span>
                <h3 class="wb-panel-title">Current Mission</h3>
            </div>
            <div class="wb-panel-content">
                <div class="wb-mission-status">
                    <span class="wb-status-badge wb-status-active">Active</span>
                </div>
                <p class="wb-mission-objective" id="wb-mission-objective">
                    No active mission. Start a conversation to define your objective.
                </p>
                <div class="wb-mission-meta">
                    <div class="wb-meta-item">
                        <span class="wb-meta-label">Started</span>
                        <span class="wb-meta-value" id="wb-mission-started">--:--</span>
                    </div>
                    <div class="wb-meta-item">
                        <span class="wb-meta-label">Turns</span>
                        <span class="wb-meta-value" id="wb-mission-turns">0</span>
                    </div>
                </div>
            </div>
        </section>

        <!-- Active Agents Panel -->
        <section class="wb-panel wb-agents-panel">
            <div class="wb-panel-header">
                <span class="wb-panel-icon"><i class="fas fa-users-cog"></i></span>
                <h3 class="wb-panel-title">Active Agents</h3>
            </div>
            <div class="wb-panel-content">
                <ul class="wb-agent-list" id="wb-agent-list">
                    <li class="wb-agent-item">
                        <span class="wb-agent-indicator wb-agent-idle"></span>
                        <span class="wb-agent-name">Handoff Agent</span>
                        <span class="wb-agent-role">Orchestrator</span>
                    </li>
                    <li class="wb-agent-item">
                        <span class="wb-agent-indicator wb-agent-standby"></span>
                        <span class="wb-agent-name">Shopper Agent</span>
                        <span class="wb-agent-role">Customer Support</span>
                    </li>
                    <li class="wb-agent-item">
                        <span class="wb-agent-indicator wb-agent-standby"></span>
                        <span class="wb-agent-name">Inventory Agent</span>
                        <span class="wb-agent-role">Stock Lookup</span>
                    </li>
                    <li class="wb-agent-item">
                        <span class="wb-agent-indicator wb-agent-standby"></span>
                        <span class="wb-agent-name">Interior Design</span>
                        <span class="wb-agent-role">Recommendations</span>
                    </li>
                </ul>
            </div>
        </section>

        <!-- Session Mode Panel -->
        <section class="wb-panel wb-session-panel">
            <div class="wb-panel-header">
                <span class="wb-panel-icon"><i class="fas fa-sliders-h"></i></span>
                <h3 class="wb-panel-title">Session Mode</h3>
            </div>
            <div class="wb-panel-content">
                <div class="wb-mode-selector">
                    <button class="wb-mode-btn wb-mode-active" data-mode="assistant">
                        <i class="fas fa-comments"></i>
                        <span>Assistant</span>
                    </button>
                    <button class="wb-mode-btn" data-mode="autonomous">
                        <i class="fas fa-robot"></i>
                        <span>Autonomous</span>
                    </button>
                    <button class="wb-mode-btn" data-mode="debug">
                        <i class="fas fa-bug"></i>
                        <span>Debug</span>
                    </button>
                </div>
                <div class="wb-session-info">
                    <div class="wb-info-row">
                        <span class="wb-info-label">Session ID</span>
                        <code class="wb-info-code" id="wb-session-id">--</code>
                    </div>
                </div>
            </div>
        </section>
    </aside>

    <!-- Main Workspace Area -->
    <div class="wb-main">
        <!-- Phase Strip - Plan/Execute/Review -->
        <div class="wb-phase-strip">
            <button class="wb-phase-btn" data-phase="plan">
                <span class="wb-phase-number">1</span>
                <span class="wb-phase-label">Plan</span>
            </button>
            <div class="wb-phase-connector"></div>
            <button class="wb-phase-btn wb-phase-current" data-phase="execute">
                <span class="wb-phase-number">2</span>
                <span class="wb-phase-label">Execute</span>
            </button>
            <div class="wb-phase-connector"></div>
            <button class="wb-phase-btn" data-phase="review">
                <span class="wb-phase-number">3</span>
                <span class="wb-phase-label">Review</span>
            </button>
        </div>
```

### 2.3 Close the wb-main and wb-shell wrappers

At the very end of the body, **BEFORE** the script tags (around line 132), add closing tags:

```html
    </div><!-- /.wb-main -->
    </div><!-- /.wb-shell -->

    <!-- Scripts -->
    <script src="/static/js/chat.js?v=20260305"></script>
```

---

## 3. CSS Blocks to Add

Add the following CSS at the end of `style.css` (before theme-specific overrides or at line ~2432):

```css
/* ===========================================================================
   WORKBENCH SHELL LAYOUT - Mission Control Engineering UI
   =========================================================================== */

/* Shell - Root flex container */
.wb-shell {
    display: flex;
    flex-direction: column;
    height: 100vh;
    overflow: hidden;
}

body[data-theme="workbench"] .wb-shell {
    /* Override to show shell when workbench theme is active */
}

/* Shell body - Sidebar + Main area */
.wb-shell > .wb-sidebar,
.wb-shell > .wb-main {
    /* Will be shown only in workbench theme */
}

/* Default: hide workbench-specific elements in other themes */
.wb-sidebar,
.wb-phase-strip {
    display: none;
}

body[data-theme="workbench"] .wb-shell {
    display: flex;
    flex-direction: row;
    flex: 1;
    overflow: hidden;
}

body[data-theme="workbench"] .wb-topbar + .wb-sidebar,
body[data-theme="workbench"] .wb-sidebar {
    display: flex;
}

body[data-theme="workbench"] .wb-phase-strip {
    display: flex;
}

/* ---------------------------------------------------------------------------
   SIDEBAR - Left panel rail
   --------------------------------------------------------------------------- */
body[data-theme="workbench"] .wb-sidebar {
    width: 280px;
    min-width: 280px;
    background: linear-gradient(180deg, #FAFAFA 0%, #F3F4F6 100%);
    border-right: 2px solid var(--wb-steel-light, #D1D5DB);
    display: flex;
    flex-direction: column;
    gap: 0;
    overflow-y: auto;
    flex-shrink: 0;
}

/* Panel shared styles */
.wb-panel {
    border-bottom: 1px solid var(--wb-steel-light, #E5E7EB);
}

.wb-panel-header {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.875rem 1rem;
    background: rgba(249, 99, 2, 0.04);
    border-bottom: 1px solid var(--wb-steel-light, #E5E7EB);
}

.wb-panel-icon {
    width: 28px;
    height: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, var(--wb-orange, #F97316) 0%, var(--wb-orange-dark, #EA580C) 100%);
    border-radius: 6px;
    color: white;
    font-size: 0.75rem;
}

.wb-panel-title {
    font-size: 0.75rem;
    font-weight: 700;
    color: var(--wb-charcoal, #1F2937);
    text-transform: uppercase;
    letter-spacing: 0.04em;
}

.wb-panel-content {
    padding: 1rem;
}

/* ---------------------------------------------------------------------------
   MISSION PANEL
   --------------------------------------------------------------------------- */
.wb-mission-status {
    margin-bottom: 0.75rem;
}

.wb-status-badge {
    display: inline-flex;
    align-items: center;
    padding: 0.25rem 0.625rem;
    border-radius: 12px;
    font-size: 0.6875rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.03em;
}

.wb-status-active {
    background: rgba(34, 197, 94, 0.12);
    color: #15803D;
    border: 1px solid rgba(34, 197, 94, 0.3);
}

.wb-status-idle {
    background: rgba(107, 114, 128, 0.12);
    color: #4B5563;
    border: 1px solid rgba(107, 114, 128, 0.3);
}

.wb-mission-objective {
    font-size: 0.8125rem;
    color: var(--wb-charcoal, #374151);
    line-height: 1.5;
    margin-bottom: 1rem;
}

.wb-mission-meta {
    display: flex;
    gap: 1rem;
}

.wb-meta-item {
    display: flex;
    flex-direction: column;
    gap: 0.125rem;
}

.wb-meta-label {
    font-size: 0.625rem;
    font-weight: 600;
    color: #9CA3AF;
    text-transform: uppercase;
    letter-spacing: 0.05em;
}

.wb-meta-value {
    font-size: 0.875rem;
    font-weight: 700;
    color: var(--wb-charcoal, #1F2937);
    font-variant-numeric: tabular-nums;
}

/* ---------------------------------------------------------------------------
   AGENTS PANEL
   --------------------------------------------------------------------------- */
.wb-agent-list {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
}

.wb-agent-item {
    display: grid;
    grid-template-columns: 10px 1fr auto;
    gap: 0.625rem;
    align-items: center;
    padding: 0.5rem 0.625rem;
    background: white;
    border: 1px solid var(--wb-steel-light, #E5E7EB);
    border-radius: 6px;
    transition: all 0.15s ease;
}

.wb-agent-item:hover {
    border-color: var(--wb-orange, #F97316);
    box-shadow: 0 2px 8px rgba(249, 115, 22, 0.1);
}

.wb-agent-indicator {
    width: 10px;
    height: 10px;
    border-radius: 50%;
}

.wb-agent-idle {
    background: #9CA3AF;
}

.wb-agent-standby {
    background: #FCD34D;
    box-shadow: 0 0 6px rgba(252, 211, 77, 0.5);
}

.wb-agent-active {
    background: #22C55E;
    box-shadow: 0 0 8px rgba(34, 197, 94, 0.6);
    animation: wb-pulse 1.5s ease-in-out infinite;
}

.wb-agent-name {
    font-size: 0.8125rem;
    font-weight: 600;
    color: var(--wb-charcoal, #1F2937);
}

.wb-agent-role {
    font-size: 0.6875rem;
    color: #6B7280;
    background: #F3F4F6;
    padding: 0.125rem 0.5rem;
    border-radius: 10px;
}

/* ---------------------------------------------------------------------------
   SESSION MODE PANEL
   --------------------------------------------------------------------------- */
.wb-mode-selector {
    display: flex;
    gap: 0.375rem;
    margin-bottom: 1rem;
}

.wb-mode-btn {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.25rem;
    padding: 0.625rem 0.5rem;
    background: white;
    border: 2px solid var(--wb-steel-light, #E5E7EB);
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.2s ease;
}

.wb-mode-btn i {
    font-size: 1rem;
    color: #6B7280;
}

.wb-mode-btn span {
    font-size: 0.625rem;
    font-weight: 600;
    color: #6B7280;
    text-transform: uppercase;
    letter-spacing: 0.02em;
}

.wb-mode-btn:hover {
    border-color: var(--wb-orange, #F97316);
    background: rgba(249, 115, 22, 0.04);
}

.wb-mode-btn.wb-mode-active {
    border-color: var(--wb-orange, #F97316);
    background: linear-gradient(180deg, rgba(249, 115, 22, 0.08) 0%, rgba(249, 115, 22, 0.04) 100%);
}

.wb-mode-btn.wb-mode-active i,
.wb-mode-btn.wb-mode-active span {
    color: var(--wb-orange-dark, #EA580C);
}

.wb-session-info {
    padding-top: 0.75rem;
    border-top: 1px dashed var(--wb-steel-light, #E5E7EB);
}

.wb-info-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.wb-info-label {
    font-size: 0.6875rem;
    font-weight: 600;
    color: #9CA3AF;
    text-transform: uppercase;
}

.wb-info-code {
    font-size: 0.6875rem;
    font-family: 'SF Mono', 'Consolas', monospace;
    background: #F3F4F6;
    padding: 0.125rem 0.375rem;
    border-radius: 4px;
    color: #4B5563;
}

/* ---------------------------------------------------------------------------
   MAIN WORKSPACE
   --------------------------------------------------------------------------- */
.wb-main {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;
    overflow: hidden;
}

/* ---------------------------------------------------------------------------
   PHASE STRIP - Plan / Execute / Review
   --------------------------------------------------------------------------- */
body[data-theme="workbench"] .wb-phase-strip {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0;
    padding: 0.75rem 1.5rem;
    background: linear-gradient(180deg, #FFFFFF 0%, #FAFAFA 100%);
    border-bottom: 2px solid var(--wb-steel-light, #E5E7EB);
}

.wb-phase-btn {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 1.25rem;
    background: white;
    border: 2px solid var(--wb-steel-light, #D1D5DB);
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.2s ease;
}

.wb-phase-number {
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #F3F4F6;
    border-radius: 50%;
    font-size: 0.75rem;
    font-weight: 700;
    color: #6B7280;
}

.wb-phase-label {
    font-size: 0.8125rem;
    font-weight: 600;
    color: #6B7280;
    text-transform: uppercase;
    letter-spacing: 0.02em;
}

.wb-phase-btn:hover {
    border-color: var(--wb-orange, #F97316);
    background: rgba(249, 115, 22, 0.04);
}

.wb-phase-btn.wb-phase-current {
    border-color: var(--wb-orange, #F97316);
    background: linear-gradient(180deg, rgba(249, 115, 22, 0.1) 0%, rgba(249, 115, 22, 0.05) 100%);
    box-shadow: 0 2px 8px rgba(249, 115, 22, 0.15);
}

.wb-phase-btn.wb-phase-current .wb-phase-number {
    background: var(--wb-orange, #F97316);
    color: white;
}

.wb-phase-btn.wb-phase-current .wb-phase-label {
    color: var(--wb-orange-dark, #EA580C);
}

.wb-phase-connector {
    width: 32px;
    height: 2px;
    background: linear-gradient(90deg, var(--wb-steel-light, #D1D5DB) 0%, var(--wb-steel-light, #D1D5DB) 100%);
}

/* Completed phase styling */
.wb-phase-btn.wb-phase-complete .wb-phase-number {
    background: #22C55E;
    color: white;
}

.wb-phase-btn.wb-phase-complete .wb-phase-number::after {
    content: '✓';
    font-size: 0.625rem;
}

/* ---------------------------------------------------------------------------
   CONTAINER ADJUSTMENTS - Chat workspace integration
   --------------------------------------------------------------------------- */
body[data-theme="workbench"] .wb-main .container {
    flex: 1;
    height: auto;
    border-radius: 0;
    margin: 0;
    box-shadow: none;
}

/* ---------------------------------------------------------------------------
   RESPONSIVE - Collapse sidebar on smaller screens
   --------------------------------------------------------------------------- */
@media (max-width: 1024px) {
    body[data-theme="workbench"] .wb-sidebar {
        width: 240px;
        min-width: 240px;
    }
}

@media (max-width: 768px) {
    body[data-theme="workbench"] .wb-shell {
        flex-direction: column;
    }
    
    body[data-theme="workbench"] .wb-sidebar {
        display: none; /* Hidden on mobile, could add toggle */
    }
    
    body[data-theme="workbench"] .wb-phase-strip {
        padding: 0.5rem 1rem;
        overflow-x: auto;
    }
    
    .wb-phase-btn {
        padding: 0.375rem 0.75rem;
    }
    
    .wb-phase-label {
        font-size: 0.6875rem;
    }
}
```

---

## 4. Warnings & Compatibility Notes

### ⚠️ Critical: DO NOT Modify These

| Element | Reason |
|---------|--------|
| `id="message-input"` | chat.js binds input events |
| `id="send-button"` | chat.js binds click handler |
| `id="messages"` | chat.js appends messages here |
| `id="typing-indicator"` | chat.js toggles display |
| `id="welcome-message"` | chat.js toggles display |
| `id="status-indicator"` | chat.js updates class |
| `id="status-text"` | chat.js updates textContent |
| `id="char-count"` | chat.js updates textContent |
| `id="new-conversation-btn"` | chat.js binds click handler |

### ⚠️ Script Loading Order

The scripts **MUST** remain in this order:
```html
<script src="/static/js/chat.js?v=20260305"></script>
<script src="/static/js/theme-switcher.js?v=20260305d" defer></script>
```

Do not:
- Add `defer` or `async` to chat.js
- Move scripts before closing `</body>`
- Load workbench scripts before chat.js

### ⚠️ Event Handler Preservation

The `sendExample(this)` onclick handlers on `.example-btn` elements must remain functional. The global `window.productChat` reference is required.

### ⚠️ Theme Compatibility

The workbench panels are wrapped in `body[data-theme="workbench"]` selectors. Switching to `blueprint` or `neon` themes will hide the sidebar/phase-strip and revert to standard chat layout.

### ⚠️ Overflow & Scrolling

The chat-container must remain scrollable. Adding the shell wrapper should not break:
- `.chat-container` scroll behavior
- `scrollToBottom()` functionality in chat.js

### ⚠️ CSS Variable Dependencies

Ensure these CSS variables exist (already defined in workbench theme):
```css
--wb-orange: #F97316;
--wb-orange-dark: #EA580C;
--wb-charcoal: #1F2937;
--wb-steel-light: #D1D5DB;
```

---

## 5. Implementation Checklist

- [ ] Back up current `index.html` and `style.css`
- [ ] Add `wb-shell` wrapper to body
- [ ] Insert sidebar HTML after `wb-topbar`
- [ ] Insert `wb-main` wrapper around `container`
- [ ] Add phase strip before `container`
- [ ] Close `wb-main` and `wb-shell` before scripts
- [ ] Append CSS blocks to `style.css`
- [ ] Test in workbench theme
- [ ] Verify chat functionality (send/receive messages)
- [ ] Test theme switching (blueprint, neon)
- [ ] Test responsive behavior (collapse sidebar)

---

## 6. Optional: JavaScript Hooks for Dynamic Updates

To make the workbench panels dynamic, you can extend `chat.js` or create a separate `workbench.js`:

```javascript
// Update mission objective from first user message
// Update turn counter on each message
// Update session ID display
// Highlight active agent when responding
```

These enhancements are optional and can be added after verifying the base layout works.
