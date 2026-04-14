// Navigation Management
class NavigationManager {
    constructor() {
        this.urlBar = document.getElementById('urlBar');
        this.backBtn = document.getElementById('backBtn');
        this.forwardBtn = document.getElementById('forwardBtn');
        this.refreshBtn = document.getElementById('refreshBtn');
        this.newTabBtn = document.getElementById('newTabBtn');
        
        this.setupEventListeners();
    }

    setupEventListeners() {
        // URL bar
        this.urlBar.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.navigate(this.urlBar.value);
            }
        });

        // Navigation buttons
        this.backBtn.addEventListener('click', () => this.goBack());
        this.forwardBtn.addEventListener('click', () => this.goForward());
        this.refreshBtn.addEventListener('click', () => this.reload());
        this.newTabBtn.addEventListener('click', () => this.newTab());
    }

    navigate(input) {
        let url = input.trim();
        
        // Check if it's a URL or search query
        if (!url.includes('.') && !url.startsWith('http')) {
            // Search query
            url = `https://www.google.com/search?q=${encodeURIComponent(url)}`;
        } else if (!url.startsWith('http')) {
            url = 'https://' + url;
        }

        // Update active tab
        const activeTab = window.tabManager.getActiveTab();
        if (activeTab) {
            window.tabManager.updateTab(activeTab.id, { url });
        }

        // Navigate via bridge
        if (window.bridge) {
            window.bridge.navigate(url);
        }

        // Hide home page
        document.getElementById('homePage').style.display = 'none';
    }

    goBack() {
        if (window.bridge) {
            window.bridge.goBack();
        }
    }

    goForward() {
        if (window.bridge) {
            window.bridge.goForward();
        }
    }

    reload() {
        if (window.bridge) {
            window.bridge.reload();
        }
    }

    newTab() {
        window.tabManager.createTab('about:blank');
        document.getElementById('homePage').style.display = 'block';
        this.urlBar.focus();
    }

    updateNavigationState(canGoBack, canGoForward) {
        this.backBtn.disabled = !canGoBack;
        this.forwardBtn.disabled = !canGoForward;
    }
}

window.navigationManager = new NavigationManager();
