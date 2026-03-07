---
Title: UI Theming System  
Version: 1.1.0  
Status: Active  
Owner: Platform Team  
Last Updated: 2026-03-07  
Source of Truth: This document  
Supersedes: None  
---

# UI Theming System

```mermaid
flowchart TD
    subgraph HTML["HTML"]
        BODY["body[data-theme='xxx']"]
        BUTTONS["Theme Buttons<br/>data-set-theme"]
    end

    subgraph JS["theme-switcher.js"]
        IIFE["IIFE (Isolated)"]
        SETTHEME["setTheme()"]
        STORAGE["localStorage"]
    end

    subgraph CSS["style.css"]
        ROOT[":root variables"]
        WORKBENCH["[data-theme='workbench']"]
        BLUEPRINT["[data-theme='blueprint']"]
        NEON["[data-theme='neon']"]
    end

    BUTTONS -->|click| SETTHEME
    SETTHEME -->|writes| BODY
    SETTHEME -->|persists| STORAGE
    STORAGE -->|restores on load| SETTHEME
    
    BODY --> ROOT
    BODY --> WORKBENCH
    BODY --> BLUEPRINT
    BODY --> NEON

    style WORKBENCH fill:#FDE68A,stroke:#D97706
    style BLUEPRINT fill:#1E3A5F,stroke:#2563EB,color:#fff
    style NEON fill:#0a0a0f,stroke:#FF00FF,color:#FF00FF
```

## Overview

The application supports multiple visual themes using CSS custom properties (variables) and data attributes.

## Supported Themes

| Theme | Description | Aesthetic |
|-------|-------------|-----------|
| `workbench` | Default DIY theme | Warm wood tones, amber accents |
| `blueprint` | Technical theme | Blue tones, grid patterns |
| `neon` | Modern dark theme | Vibrant neon colors, dark background |

## Theme Activation

Themes are activated via the `data-theme` attribute on `<body>`:

```html
<body data-theme="workbench">
```

## CSS Architecture

### Base Variables (`:root`)

```css
:root {
    --primary-color: #6366f1;
    --primary-hover: #4f46e5;
    --secondary-color: #64748b;
    --success-color: #10b981;
    --warning-color: #f59e0b;
    --error-color: #ef4444;
    --background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
    --surface: #ffffff;
    --text-primary: #1e293b;
    --text-secondary: #64748b;
    --shadow: 0 1px 3px 0 rgb(0 0 0 / 0.08);
    --radius: 10px;
    --transition-base: 0.25s ease;
}
```

### Theme Overrides

Each theme overrides variables using attribute selectors:

```css
body[data-theme="workbench"] {
    --primary-color: #D97706;
    --primary-hover: #B45309;
    --background: linear-gradient(135deg, #FEF3C7 0%, #FDE68A 100%);
    --surface: #FFFBEB;
    /* ... */
}

body[data-theme="blueprint"] {
    --primary-color: #2563EB;
    --background: linear-gradient(135deg, #1E3A5F 0%, #0F172A 100%);
    /* ... */
}

body[data-theme="neon"] {
    --primary-color: #FF00FF;
    --background: #0a0a0f;
    /* ... */
}
```

## Theme Switcher

**File**: `src/a2a/static/js/theme-switcher.js`

### Implementation

```javascript
(function() {
    'use strict';
    
    const STORAGE_KEY = 'ai-assistant-theme';
    const VALID_THEMES = ['workbench', 'blueprint', 'neon'];
    
    function setTheme(theme) {
        if (!VALID_THEMES.includes(theme)) theme = 'workbench';
        document.body.dataset.theme = theme;
        localStorage.setItem(STORAGE_KEY, theme);
    }
    
    // Attach to theme buttons
    document.querySelectorAll('[data-set-theme]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            setTheme(e.target.getAttribute('data-set-theme'));
        });
    });
})();
```

### Safety Properties

- **Isolated**: Uses IIFE, no global pollution
- **Non-invasive**: Only modifies `document.body.dataset.theme`
- **Persistent**: Stores preference in `localStorage`
- **Graceful**: Try/catch for localStorage failures
- **No dependencies**: Does not interact with chat logic

## Theme Buttons (HTML)

```html
<div class="wb-theme-switch">
    <button class="wb-theme-btn" data-set-theme="workbench">Workbench</button>
    <button class="wb-theme-btn" data-set-theme="blueprint">Blueprint</button>
    <button class="wb-theme-btn" data-set-theme="neon">Neon</button>
</div>
```

## Component Theming

Components reference variables:

```css
.header {
    background: var(--primary-gradient);
}

.message.assistant .message-content {
    background: var(--surface);
    color: var(--text-primary);
}

.send-button {
    background: var(--primary-color);
}

.send-button:hover {
    background: var(--primary-hover);
}
```

## Adding a New Theme

1. Define theme variables:
```css
body[data-theme="new-theme"] {
    --primary-color: #...;
    --background: ...;
    /* override other variables */
}
```

2. Add component-specific overrides if needed:
```css
body[data-theme="new-theme"] .header {
    /* special header styling */
}
```

3. Add theme button to HTML:
```html
<button class="wb-theme-btn" data-set-theme="new-theme">New Theme</button>
```

4. Register in theme-switcher.js:
```javascript
const VALID_THEMES = ['workbench', 'blueprint', 'neon', 'new-theme'];
```
