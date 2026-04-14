// Bridge between React UI and CEF Browser
// React UI sends commands to C++ which controls the actual browser

interface LunaBridge {
  navigate: (url: string) => void
  goBack: () => void
  goForward: () => void
  reload: () => void
  stop: () => void
  showContent: () => void
  hideContent: () => void
  switchToTab: (cefTabId: number) => void
  closeTab: (cefTabId: number) => void
  createTabWithId: (cefTabId: number, url: string) => void
  resizeContent: (panelOpen: boolean, panelWidth: number) => void
  canGoBack: () => boolean
  canGoForward: () => boolean
  getCurrentUrl: () => string
  getTitle: () => string
  getPageContent: () => Promise<string>
  askAI: (prompt: string) => Promise<string>
  onUrlChange: (callback: (url: string) => void) => void
  onTitleChange: (callback: (title: string) => void) => void
  onLoadingStateChange: (callback: (isLoading: boolean, canGoBack: boolean, canGoForward: boolean) => void) => void
}

// Send message to C++ browser process via window.luna.send()
function sendToBrowser(action: string, payload: string = '') {
  console.log('[Bridge] Sending:', action, payload)
  
  if (typeof (window as any).luna?.send === 'function') {
    ;(window as any).luna.send(action, payload)
  } else if (typeof (window as any).cefQuery === 'function') {
    // Fallback to cefQuery
    ;(window as any).cefQuery({
      request: payload ? `${action}:${payload}` : action,
      onSuccess: () => {},
      onFailure: (code: number, msg: string) => console.warn('[Bridge] cefQuery failed:', code, msg)
    })
  } else {
    console.warn('[Bridge] No C++ bridge available (window.luna or window.cefQuery)')
  }
}

function createBridge(): LunaBridge {
  const bridge: LunaBridge = {
    navigate: (url: string) => {
      console.log('[Bridge] Navigate to:', url);
      sendToBrowser('navigate', url);
    },
    
    goBack: () => {
      console.log('[Bridge] Go back');
      sendToBrowser('goBack');
    },
    
    goForward: () => {
      console.log('[Bridge] Go forward');
      sendToBrowser('goForward');
    },
    
    reload: () => {
      console.log('[Bridge] Reload');
      sendToBrowser('reload');
    },
    
    stop: () => {
      console.log('[Bridge] Stop');
      sendToBrowser('stop');
    },
    
    showContent: () => {
      console.log('[Bridge] Show content browser');
      sendToBrowser('showContent');
    },
    
    hideContent: () => {
      console.log('[Bridge] Hide content browser');
      sendToBrowser('hideContent');
    },

    switchToTab: (cefTabId: number) => {
      console.log('[Bridge] Switch to C++ tab:', cefTabId);
      sendToBrowser('switchTab', String(cefTabId));
    },

    closeTab: (cefTabId: number) => {
      console.log('[Bridge] Close C++ tab:', cefTabId);
      sendToBrowser('closeTab', String(cefTabId));
    },

    createTabWithId: (cefTabId: number, url: string) => {
      console.log('[Bridge] Create C++ tab:', cefTabId, url);
      sendToBrowser('createTabWithId', `${cefTabId}:${url}`);
    },

    resizeContent: (panelOpen: boolean, panelWidth: number) => {
      sendToBrowser('resizeContent', `${panelOpen ? 1 : 0}:${panelWidth}`);
    },
    
    canGoBack: () => {
      return false; // Will be updated via events
    },
    
    canGoForward: () => {
      return false; // Will be updated via events
    },
    
    getCurrentUrl: () => {
      return window.location.href;
    },
    
    getTitle: () => {
      return document.title;
    },
    
    getPageContent: async () => {
      console.log('[Bridge] Get page content');
      return new Promise<string>((resolve) => {
        // Store callback globally so C++ can call it
        (window as any).__pageContentCallback = resolve;
        sendToBrowser('getPageContent');
        // Timeout after 5 seconds
        setTimeout(() => resolve(''), 5000);
      });
    },
    
    askAI: async (prompt: string) => {
      console.log('[Bridge] Ask AI:', prompt);
      if ((window as any).luna?.askAI) {
        return await (window as any).luna.askAI(prompt);
      }
      return 'AI not available';
    },
    
    onUrlChange: (callback) => {
      (window as any).__urlChangeCallback = callback;
    },
    
    onTitleChange: (callback) => {
      (window as any).__titleChangeCallback = callback;
    },
    
    onLoadingStateChange: (callback) => {
      (window as any).__loadingStateChangeCallback = callback;
    }
  };
  
  return bridge;
}

export const lunaBridge = createBridge();

// Make it globally available
(window as any).lunaBridge = lunaBridge;

// Log that bridge is ready
console.log('[Bridge] Luna Bridge initialized');
