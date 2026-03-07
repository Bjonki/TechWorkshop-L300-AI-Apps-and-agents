/**
 * Theme Switcher - Isolated, non-invasive theme switching
 * Does NOT interact with any app logic or chat functionality
 */
(function() {
    'use strict';

    const STORAGE_KEY = 'ai-assistant-theme';
    const DEFAULT_THEME = 'workbench';
    const VALID_THEMES = ['workbench', 'blueprint', 'neon'];

    /**
     * Set the theme on the body element
     */
    function setTheme(theme) {
        if (!VALID_THEMES.includes(theme)) {
            theme = DEFAULT_THEME;
        }
        document.body.dataset.theme = theme;
        try {
            localStorage.setItem(STORAGE_KEY, theme);
        } catch (e) {
            // localStorage may be unavailable (private browsing, etc.)
        }
    }

    /**
     * Get saved theme from localStorage
     */
    function getSavedTheme() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved && VALID_THEMES.includes(saved)) {
                return saved;
            }
        } catch (e) {
            // localStorage may be unavailable
        }
        return null;
    }

    /**
     * Initialize theme switching
     */
    function init() {
        // Restore saved theme (if different from current)
        const savedTheme = getSavedTheme();
        if (savedTheme && savedTheme !== document.body.dataset.theme) {
            setTheme(savedTheme);
        }

        // Attach click handlers to theme buttons
        const buttons = document.querySelectorAll('[data-set-theme]');
        buttons.forEach(function(btn) {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                const theme = this.getAttribute('data-set-theme');
                if (theme) {
                    setTheme(theme);
                }
            });
        });
    }

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
