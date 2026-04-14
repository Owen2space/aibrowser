// CEF JavaScript Bridge
// This provides communication between the UI and C++ backend

class CEFBridge {
    constructor() {
        this.callbacks = new Map();
        this.callbackId = 0;
    }

    // Send message to C++ backend
    send(action, data = {}) {
        return new Promise((resolve, reject) => {
            const id = this.callbackId++;
            this.callbacks.set(id, { resolve, reject });
            
            // CEF JavaScript binding
            if (window.cefQuery) {
                window.cefQuery({
                    request: JSON.stringify({ id, action, data }),
                    onSuccess: (response) => {
                        const callback = this.callbacks.get(id);
                        if (callback) {
                            callback.resolve(JSON.parse(response));
                            this.callbacks.delete(id);
                        }
                    },
                    onFailure: (error_code, error_message) => {
                        const callback = this.callbacks.get(id);
                        if (callback) {
                            callback.reject(new Error(error_message));
                            this.callbacks.delete(id);
                        }
                    }
                });
            } else {
                // Fallback for testing without CEF
                console.log('CEF Bridge:', action, data);
                resolve({ success: true });
            }
        });
    }

    // Navigation actions
    navigate(url) {
        return this.send('navigate', { url });
    }

    goBack() {
        return this.send('goBack');
    }

    goForward() {
        return this.send('goForward');
    }

    reload() {
        return this.send('reload');
    }

    // Tab actions
    createTab(url = 'about:blank') {
        return this.send('createTab', { url });
    }

    closeTab(tabId) {
        return this.send('closeTab', { tabId });
    }

    switchTab(tabId) {
        return this.send('switchTab', { tabId });
    }

    // AI actions
    aiSearch(query) {
        return this.send('aiSearch', { query });
    }

    aiAutomation(task) {
        return this.send('aiAutomation', { task });
    }

    // Settings
    getSetting(key) {
        return this.send('getSetting', { key });
    }

    setSetting(key, value) {
        return this.send('setSetting', { key, value });
    }
}

// Global bridge instance
window.bridge = new CEFBridge();
