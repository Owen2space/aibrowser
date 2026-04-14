// Luna Space - CEF JavaScript Bridge
// Handles communication between UI and C++ backend

class LunaBridge {
    constructor() {
        this.callbacks = new Map();
        this.callbackId = 0;
        this.init();
    }

    init() {
        console.log('[Bridge] Initializing Luna Bridge...');
        
        // Check if CEF binding is available
        if (window.cefQuery) {
            console.log('[Bridge] CEF binding detected');
        } else {
            console.warn('[Bridge] CEF binding not available - running in demo mode');
        }
    }

    // Send message to C++ backend
    send(action, data = {}) {
        return new Promise((resolve, reject) => {
            const callbackId = this.callbackId++;
            this.callbacks.set(callbackId, { resolve, reject });

            const message = {
                action,
                data,
                callbackId
            };

            if (window.cefQuery) {
                window.cefQuery({
                    request: JSON.stringify(message),
                    onSuccess: (response) => {
                        const callback = this.callbacks.get(callbackId);
                        if (callback) {
                            this.callbacks.delete(callbackId);
                            try {
                                const result = JSON.parse(response);
                                callback.resolve(result);
                            } catch (e) {
                                callback.resolve(response);
                            }
                        }
                    },
                    onFailure: (error_code, error_message) => {
                        const callback = this.callbacks.get(callbackId);
                        if (callback) {
                            this.callbacks.delete(callbackId);
                            callback.reject(new Error(error_message));
                        }
                    }
                });
            } else {
                // Demo mode - simulate response
                console.log('[Bridge Demo]', action, data);
                setTimeout(() => {
                    const callback = this.callbacks.get(callbackId);
                    if (callback) {
                        this.callbacks.delete(callbackId);
                        callback.resolve({ success: true, demo: true });
                    }
                }, 100);
            }
        });
    }

    // Navigation methods
    async navigate(url) {
        console.log('[Bridge] Navigate to:', url);
        return this.send('navigate', { url });
    }

    async goBack() {
        console.log('[Bridge] Go back');
        return this.send('goBack');
    }

    async goForward() {
        console.log('[Bridge] Go forward');
        return this.send('goForward');
    }

    async reload() {
        console.log('[Bridge] Reload');
        return this.send('reload');
    }

    // Tab management
    async createTab(url = 'about:blank') {
        console.log('[Bridge] Create tab:', url);
        return this.send('createTab', { url });
    }

    async closeTab(tabId) {
        console.log('[Bridge] Close tab:', tabId);
        return this.send('closeTab', { tabId });
    }

    async switchTab(tabId) {
        console.log('[Bridge] Switch tab:', tabId);
        return this.send('switchTab', { tabId });
    }

    async getActiveTab() {
        return this.send('getActiveTab');
    }

    async getAllTabs() {
        return this.send('getAllTabs');
    }

    // Page interaction
    async getPageContent() {
        return this.send('getPageContent');
    }

    async executeScript(script) {
        return this.send('executeScript', { script });
    }

    // AI methods
    async sendAIMessage(message, context = {}) {
        console.log('[Bridge] Send AI message:', message);
        return this.send('aiMessage', { message, context });
    }

    // Automation methods
    async executeAutomation(steps) {
        console.log('[Bridge] Execute automation:', steps);
        return this.send('executeAutomation', { steps });
    }

    async clickElement(selector) {
        return this.send('clickElement', { selector });
    }

    async typeText(selector, text) {
        return this.send('typeText', { selector, text });
    }

    async scrollTo(x, y) {
        return this.send('scrollTo', { x, y });
    }
}

// Create global bridge instance
window.lunaBridge = new LunaBridge();
console.log('[Bridge] Luna Bridge ready');
