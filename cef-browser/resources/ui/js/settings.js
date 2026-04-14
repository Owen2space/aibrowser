// Settings Management
class SettingsManager {
    constructor() {
        this.panel = document.getElementById('settingsPanel');
        this.content = document.getElementById('settingsContent');
        
        this.setupEventListeners();
    }

    setupEventListeners() {
        document.getElementById('settingsBtn').addEventListener('click', () => {
            this.show();
        });

        this.panel.querySelector('.close-panel').addEventListener('click', () => {
            this.hide();
        });
    }

    show() {
        this.panel.style.display = 'flex';
        this.renderSettings();
    }

    hide() {
        this.panel.style.display = 'none';
    }

    renderSettings() {
        this.content.innerHTML = `
            <div class="settings-section">
                <h3>Appearance</h3>
                <div class="setting-item">
                    <label>Theme</label>
                    <select id="themeSetting">
                        <option value="light">Light</option>
                        <option value="dark">Dark</option>
                        <option value="auto">Auto</option>
                    </select>
                </div>
            </div>

            <div class="settings-section">
                <h3>Privacy</h3>
                <div class="setting-item">
                    <label>
                        <input type="checkbox" id="blockAds"> Block Ads
                    </label>
                </div>
                <div class="setting-item">
                    <label>
                        <input type="checkbox" id="blockTrackers"> Block Trackers
                    </label>
                </div>
            </div>

            <div class="settings-section">
                <h3>AI Settings</h3>
                <div class="setting-item">
                    <label>AI Model</label>
                    <select id="aiModel">
                        <option value="auto">Auto</option>
                        <option value="advanced">Advanced</option>
                        <option value="fast">Fast</option>
                    </select>
                </div>
            </div>
        `;

        // Load current settings
        this.loadSettings();

        // Add event listeners
        this.content.querySelectorAll('input, select').forEach(el => {
            el.addEventListener('change', () => this.saveSetting(el));
        });
    }

    async loadSettings() {
        // Load theme
        const theme = window.themeManager.getTheme();
        const themeSelect = document.getElementById('themeSetting');
        if (themeSelect) {
            themeSelect.value = theme;
        }

        // Load other settings from bridge
        try {
            const blockAds = await window.bridge.getSetting('blockAds');
            const blockTrackers = await window.bridge.getSetting('blockTrackers');
            const aiModel = await window.bridge.getSetting('aiModel');

            if (document.getElementById('blockAds')) {
                document.getElementById('blockAds').checked = blockAds;
            }
            if (document.getElementById('blockTrackers')) {
                document.getElementById('blockTrackers').checked = blockTrackers;
            }
            if (document.getElementById('aiModel')) {
                document.getElementById('aiModel').value = aiModel || 'auto';
            }
        } catch (error) {
            console.error('Error loading settings:', error);
        }
    }

    async saveSetting(element) {
        const key = element.id;
        const value = element.type === 'checkbox' ? element.checked : element.value;

        if (key === 'themeSetting') {
            window.themeManager.applyTheme(value);
        } else {
            try {
                await window.bridge.setSetting(key, value);
            } catch (error) {
                console.error('Error saving setting:', error);
            }
        }
    }
}

window.settingsManager = new SettingsManager();
