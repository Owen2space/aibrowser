// Luna Space - Tab Management System

class LunaTabs {
    constructor() {
        this.tabs = [];
        this.activeTabId = null;
        this.tabIdCounter = 0;
        this.init();
    }

    init() {
        console.log('[Tabs] Initializing tab manager...');
        this.tabsList = document.getElementById('tabsList');
        this.setupEventListeners();
        
        // Create initial tab
        this.createTab('https://www.google.com', 'New Tab');
    }

    setupEventListeners() {
        // New tab button
        const newTabBtn = document.getElementById('newTabBtn');
        if (newTabBtn) {
            newTabBtn.addEventListener('click', () => {
                this.createTab('https://www.google.com', 'New Tab');
            });
        }
    }

    // Create new tab
    async createTab(url = 'about:blank', title = 'New Tab') {
        const tabId = this.tabIdCounter++;
        
        const tab = {
            id: tabId,
            url: url,
            title: title,
            favicon: null,
            loading: false,
            canGoBack: false,
            canGoForward: false
        };

        this.tabs.push(tab);
        this.renderTab(tab);
        this.switchTab(tabId);

        // Notify C++ backend to create browser instance
        try {
            await window.lunaBridge.createTab(url);
        } catch (error) {
            console.error('[Tabs] Error creating tab:', error);
        }

        console.log('[Tabs] Tab created:', tabId, url);
        return tabId;
    }

    // Close tab
    async closeTab(tabId) {
        const index = this.tabs.findIndex(t => t.id === tabId);
        if (index === -1) return;

        // Don't close if it's the last tab
        if (this.tabs.length === 1) {
            console.log('[Tabs] Cannot close last tab');
            return;
        }

        // Remove tab
        this.tabs.splice(index, 1);

        // Switch to adjacent tab if closing active tab
        if (this.activeTabId === tabId) {
            const newIndex = Math.min(index, this.tabs.length - 1);
            this.switchTab(this.tabs[newIndex].id);
        }

        // Remove tab element
        const tabElement = document.querySelector(`[data-tab-id="${tabId}"]`);
        if (tabElement) {
            tabElement.remove();
        }

        // Notify C++ backend
        try {
            await window.lunaBridge.closeTab(tabId);
        } catch (error) {
            console.error('[Tabs] Error closing tab:', error);
        }

        console.log('[Tabs] Tab closed:', tabId);
    }

    // Switch to tab
    async switchTab(tabId) {
        const tab = this.tabs.find(t => t.id === tabId);
        if (!tab) return;

        // Update active tab
        this.activeTabId = tabId;

        // Update UI
        document.querySelectorAll('.tab').forEach(el => {
            el.classList.remove('active');
        });

        const tabElement = document.querySelector(`[data-tab-id="${tabId}"]`);
        if (tabElement) {
            tabElement.classList.add('active');
        }

        // Update URL bar
        this.updateUrlBar(tab.url);

        // Update navigation buttons
        this.updateNavigationButtons(tab);

        // Notify C++ backend
        try {
            await window.lunaBridge.switchTab(tabId);
        } catch (error) {
            console.error('[Tabs] Error switching tab:', error);
        }

        console.log('[Tabs] Switched to tab:', tabId);
    }

    // Render tab element
    renderTab(tab) {
        const tabElement = document.createElement('div');
        tabElement.className = 'tab';
        tabElement.dataset.tabId = tab.id;

        tabElement.innerHTML = `
            <span class="tab-title">${this.escapeHtml(tab.title)}</span>
            <button class="tab-close" data-action="close">×</button>
        `;

        // Tab click handler
        tabElement.addEventListener('click', (e) => {
            if (e.target.dataset.action !== 'close') {
                this.switchTab(tab.id);
            }
        });

        // Close button handler
        const closeBtn = tabElement.querySelector('.tab-close');
        closeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.closeTab(tab.id);
        });

        this.tabsList.appendChild(tabElement);
    }

    // Update tab title
    updateTabTitle(tabId, title) {
        const tab = this.tabs.find(t => t.id === tabId);
        if (!tab) return;

        tab.title = title;

        const tabElement = document.querySelector(`[data-tab-id="${tabId}"] .tab-title`);
        if (tabElement) {
            tabElement.textContent = title;
        }

        console.log('[Tabs] Tab title updated:', tabId, title);
    }

    // Update tab URL
    updateTabUrl(tabId, url) {
        const tab = this.tabs.find(t => t.id === tabId);
        if (!tab) return;

        tab.url = url;

        // Update URL bar if this is the active tab
        if (this.activeTabId === tabId) {
            this.updateUrlBar(url);
        }

        console.log('[Tabs] Tab URL updated:', tabId, url);
    }

    // Update tab loading state
    setTabLoading(tabId, loading) {
        const tab = this.tabs.find(t => t.id === tabId);
        if (!tab) return;

        tab.loading = loading;

        // Update UI to show loading indicator
        const tabElement = document.querySelector(`[data-tab-id="${tabId}"]`);
        if (tabElement) {
            if (loading) {
                tabElement.classList.add('loading');
            } else {
                tabElement.classList.remove('loading');
            }
        }
    }

    // Update tab progress
    updateTabProgress(tabId, progress) {
        const tab = this.tabs.find(t => t.id === tabId);
        if (!tab) return;

        tab.progress = progress;
        // Could show progress bar here
    }

    // Update URL bar
    updateUrlBar(url) {
        const urlBar = document.getElementById('urlBar');
        if (urlBar) {
            urlBar.value = url;
        }
    }

    // Update navigation buttons
    updateNavigationButtons(tab) {
        const backBtn = document.getElementById('backBtn');
        const forwardBtn = document.getElementById('forwardBtn');

        if (backBtn) {
            backBtn.disabled = !tab.canGoBack;
        }

        if (forwardBtn) {
            forwardBtn.disabled = !tab.canGoForward;
        }
    }

    // Get active tab
    getActiveTab() {
        return this.tabs.find(t => t.id === this.activeTabId);
    }

    // Get all tabs
    getAllTabs() {
        return [...this.tabs];
    }

    // Utility: escape HTML
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Create global tabs instance
window.lunaTabs = new LunaTabs();
console.log('[Tabs] Luna Tabs ready');
