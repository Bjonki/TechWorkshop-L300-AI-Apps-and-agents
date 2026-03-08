---
Title: Legacy Frontend Architecture  
Version: 1.1.0  
Status: Deprecated  
Owner: Platform Team  
Last Updated: 2026-03-08  
Source of Truth: This document  
Supersedes: None  
Note: This documents the legacy Jinja2/Vanilla JS frontend at `/legacy`. For the primary frontend, see `frontend/` (Next.js Agent Kingdom).
---

# Legacy Frontend Architecture

> **Note:** This document describes the **legacy frontend** served at `/legacy`. The **primary frontend** is the Next.js Agent Kingdom application at `frontend/`.

```mermaid
flowchart TD
    subgraph Browser["User Browser"]
        subgraph HTML["index.html"]
            TOPBAR[Topbar + Theme Switcher]
            HEADER[Header + Status]
            WELCOME[Welcome Message]
            MESSAGES[Chat Messages Container]
            INPUT[Input Form]
        end
        
        subgraph JS["JavaScript"]
            CHAT[chat.js<br/>WorkbenchChat]
            THEME[theme-switcher.js<br/>IIFE - Isolated]
        end
        
        subgraph CSS["Styling"]
            STYLE[style.css]
            VARS[CSS Variables]
            THEMES[Theme Variants]
        end
    end
    
    CHAT -->|fetch| API[/api/chat/message]
    CHAT -->|fetch| HEALTH[/health]
    CHAT -->|manipulates| MESSAGES
    THEME -->|modifies| BODY["body[data-theme]"]
    BODY --> VARS
    VARS --> THEMES
```

## Stack

- **HTML**: Jinja2 templates
- **CSS**: Custom stylesheet with CSS variables
- **JavaScript**: Vanilla JS (no frameworks)
- **Icons**: Font Awesome 6

## File Structure

```
src/a2a/
├── templates/
│   └── index.html          # Main page template
└── static/
    ├── css/
    │   └── style.css       # All styles + theme variants
    └── js/
        ├── chat.js         # Chat functionality
        └── theme-switcher.js  # Theme switching (isolated)
```

## Key Files

### index.html

Main HTML template containing:
- Decorative topbar with theme switcher buttons
- Header with logo and status indicator
- Welcome message with example prompts
- Chat message container
- Input form with character counter

### style.css

- CSS reset and base styles
- CSS custom properties (variables)
- Component styles (header, chat, messages, input)
- Three theme variants: workbench, blueprint, neon
- Responsive design rules

### chat.js

Main chat functionality:
- `WorkbenchChat` class
- Session management
- Message sending/receiving
- Typing indicators
- Auto-resizing textarea
- Health check on load

### theme-switcher.js

Isolated theme switching (IIFE pattern):
- Reads/writes `document.body.dataset.theme`
- Persists preference to `localStorage`
- Does NOT interact with chat logic

## Script Loading Order

```html
<script src="/static/js/chat.js?v=20260305"></script>
<script src="/static/js/theme-switcher.js?v=20260305d" defer></script>
```

1. **chat.js** — Loads synchronously, initializes chat
2. **theme-switcher.js** — Deferred, runs after DOM ready

## DOM Elements Required by JavaScript

| Element ID | Used By | Purpose |
|------------|---------|---------|
| `message-input` | chat.js | User text input |
| `send-button` | chat.js | Send button |
| `messages` | chat.js | Message container |
| `typing-indicator` | chat.js | Typing animation |
| `welcome-message` | chat.js | Initial welcome screen |
| `status-indicator` | chat.js | Connection status dot |
| `status-text` | chat.js | Connection status text |
| `char-count` | chat.js | Character counter |
| `new-conversation-btn` | chat.js | Reset chat button |

## Chat Flow

```
User types message
       │
       ▼
Textarea auto-resizes
Character counter updates
       │
       ▼
User clicks Send (or Enter)
       │
       ▼
User message added to DOM
Welcome message hidden
Typing indicator shown
       │
       ▼
POST /api/chat/message
       │
       ▼
Response received
       │
       ▼
Typing indicator hidden
Assistant message added to DOM
```

## Example Prompts

Clicking example buttons triggers:

```javascript
function sendExample(button) {
    const message = button.textContent.replace(/"/g, '');
    window.productChat.messageInput.value = message;
    window.productChat.sendMessage();
}
```

## API Integration

```javascript
const response = await fetch('/api/chat/message', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
        message: message,
        session_id: this.sessionId
    })
});
```

## Health Check

On page load:

```javascript
fetch('/health')
    .then(response => response.json())
    .then(data => {
        window.productChat.updateStatus('connected');
    })
    .catch(error => {
        window.productChat.updateStatus('error');
    });
```
