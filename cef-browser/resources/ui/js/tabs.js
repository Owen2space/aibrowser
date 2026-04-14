// Tab Management
class TabManager {
    constructor() {
        this.tabs = [];
        this.activeTabId = null;
        this.tabIdCounter = 0;
        this.tabsList = document.getElementById('tabsList');
    }

    createTab(url = 'about:blank', title = 'New Tab') {
        const tabId = this.tabIdCounter++;
        const tab = {
            id: tabId,
            url,
            title,
            favicon: null
        };

        this.tabs.push(tab);
        this.renderTab(tab);
        this.switchTab(tabId);

        // Notify C++ backend
        if (window.bridge) {
            window.bridge.createTab(url);
        }

        return tabId;
    }

    renderTab(tab) {
        const tabElement = document.createElement('div');
        tabElement.className = 'tab';
        tabElement.dataset.tabId = tab.id;
        
        tabElement.innerHTML = `
            <img class="tab-favicon" src="${tab.favicon || 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="%23999"/></svg>'}" alt="">
            <span class="tab-title">${tab.title}</span>
            <button class="tab-close">×</button>
        `;

        tabElement.querySelector('.tab-close').addEventListener('click', (e) => {
            e.stopPropagation();
            this.closeTab(tab.id);
        });

        tabElement.addEventListener('click', () => {
            this.switchTab(tab.id);
        });

        this.tabsList.appendChild(tabElement);
    }

    closeTab(tabId) {
        const index = this.tabs.findIndex(t => t.id === tabId);
        if (index === -1) return;

        this.tabs.splice(index, 1);
        const tabElement = this.tabsList.querySelector(`[data-tab-id="${tabId}"]`);
        if (tabElement) {
            tabElement.remove();
        }

        // Switch to another tab if this was active
        if (this.activeTabId === tabId && this.tabs.length > 0) {
            this.switchTab(this.tabs[0].id);
        }

        // Notify C++ backend
        if (window.bridge) {
            window.bridge.closeTab(tabId);
        }
    }

    switchTab(tabId) {
        this.activeTabId = tabId;
        
        // Update UI
        this.tabsList.querySelectorAll('.tab').forEach(el => {
            el.classList.toggle('active', el.dataset.tabId == tabId);
        });

        const tab = this.tabs.find(t => t.id === tabId);
        if (tab) {
            document.getElementById('urlBar').value = tab.url;
        }

        // Notify C++ backend
        if (window.bridge) {
            window.bridge.switchTab(tabId);
        }
    }

    updateTab(tabId, updates) {
        const tab = this.tabs.find(t => t.id === tabId);
        if (!tab) return;

        Object.assign(tab, updates);

        const tabElement = this.tabsList.querySelector(`[data-tab-id="${tabId}"]`);
        if (tabElement) {
            if (updates.title) {
                tabElement.querySelector('.tab-title').textContent = updates.title;
            }
            if (updates.favicon) {
                tabElement.querySelector('.tab-favicon').src = updates.favicon;
            }
        }

        if (tabId === this.activeTabId && updates.url) {
            document.getElementById('urlBar').value = updates.url;
        }
    }

    getActiveTab() {
        return this.tabs.find(t => t.id === this.activeTabId);
    }
}

window.tabManager = new TabManager();
