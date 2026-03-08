# UI Pixel Elements

Pixel-style UI accents and elements.

## Specifications

| Property | Value |
|----------|-------|
| Icons | 16×16 or 24×24 pixels |
| Frames | 9-slice compatible |
| Badges | 24×24 or 32×32 pixels |
| Format | PNG with transparency |

## Files

```
ui/
├── icons/
│   ├── status-icons.png      # Health, mana, status
│   ├── action-icons.png      # Commands, abilities
│   └── domain-badges.png     # Agent domain icons
├── frames/
│   ├── tooltip-frame.png     # 9-slice tooltip border
│   ├── panel-frame.png       # 9-slice panel border
│   └── button-states.png     # Normal, hover, pressed
└── indicators/
    ├── progress-bar.png
    └── selection-cursor.png
```

## 9-Slice Usage

Frame images are designed for 9-slice scaling:
- Corner tiles are fixed
- Edge tiles stretch horizontally/vertically
- Center tile fills remaining space

## Placeholder Status

Using CSS borders and Tailwind styles as fallback.
