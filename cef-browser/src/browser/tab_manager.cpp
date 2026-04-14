#include "tab_manager.h"
#include "browser_client.h"
#include "include/cef_browser.h"

TabManager::TabManager() : active_tab_id_(0), next_tab_id_(1), parent_hwnd_(nullptr) {}

TabManager::~TabManager() {}

int TabManager::CreateTab(const std::string& url, HWND parent_hwnd) {
    parent_hwnd_ = parent_hwnd;
    
    int tab_id = next_tab_id_++;
    
    RECT rect;
    GetClientRect(parent_hwnd, &rect);
    int topBarH = 90;
    
    CefWindowInfo window_info;
    // Create hidden initially — positioned below the top bar, full width
    window_info.SetAsChild(parent_hwnd, {0, topBarH, rect.right, rect.bottom});
    
    CefBrowserSettings browser_settings;
    browser_settings.javascript = STATE_ENABLED;
    browser_settings.javascript_close_windows = STATE_DISABLED;
    
    CefRefPtr<BrowserClient> client(new BrowserClient(this));
    
    CefRefPtr<CefBrowser> browser = CefBrowserHost::CreateBrowserSync(
        window_info, client, url, browser_settings, nullptr, nullptr);
    
    if (!browser) {
        OutputDebugStringA("ERROR: Failed to create browser for tab\n");
        return -1;
    }
    
    // Hide it immediately — only show when active
    HWND hwnd = browser->GetHost()->GetWindowHandle();
    if (hwnd) ShowWindow(hwnd, SW_HIDE);
    
    TabInfo tab;
    tab.id = tab_id;
    tab.browser = browser;
    tab.url = url;
    tab.title = "New Tab";
    tab.is_loading = true;
    tab.progress = 0.0;
    
    tabs_[tab_id] = tab;
    active_tab_id_ = tab_id;
    
    return tab_id;
}

void TabManager::CreateTabWithId(int tab_id, const std::string& url, HWND parent_hwnd) {
    parent_hwnd_ = parent_hwnd;
    
    // If tab already exists, just navigate it
    auto it = tabs_.find(tab_id);
    if (it != tabs_.end()) {
        if (it->second.browser) {
            it->second.browser->GetMainFrame()->LoadURL(url);
            it->second.url = url;
        }
        active_tab_id_ = tab_id;
        return;
    }
    
    RECT rect;
    GetClientRect(parent_hwnd, &rect);
    int topBarH = 90;
    
    CefWindowInfo window_info;
    window_info.SetAsChild(parent_hwnd, {0, topBarH, rect.right, rect.bottom});
    
    CefBrowserSettings browser_settings;
    browser_settings.javascript = STATE_ENABLED;
    browser_settings.javascript_close_windows = STATE_DISABLED;
    
    CefRefPtr<BrowserClient> client(new BrowserClient(this));
    
    CefRefPtr<CefBrowser> browser = CefBrowserHost::CreateBrowserSync(
        window_info, client, url, browser_settings, nullptr, nullptr);
    
    if (!browser) {
        OutputDebugStringA(("ERROR: Failed to create browser for tab " + std::to_string(tab_id) + "\n").c_str());
        return;
    }
    
    // Hide initially
    HWND hwnd = browser->GetHost()->GetWindowHandle();
    if (hwnd) ShowWindow(hwnd, SW_HIDE);
    
    TabInfo tab;
    tab.id = tab_id;
    tab.browser = browser;
    tab.url = url;
    tab.title = "Loading...";
    tab.is_loading = true;
    tab.progress = 0.0;
    
    tabs_[tab_id] = tab;
    active_tab_id_ = tab_id;
    
    // Update next_tab_id_ to avoid collisions
    if (tab_id >= next_tab_id_) next_tab_id_ = tab_id + 1;
    
    OutputDebugStringA(("Created tab with ID: " + std::to_string(tab_id) + " url: " + url + "\n").c_str());
}

void TabManager::CloseTab(int tab_id) {
    auto it = tabs_.find(tab_id);
    if (it != tabs_.end()) {
        if (it->second.browser) {
            HWND hwnd = it->second.browser->GetHost()->GetWindowHandle();
            if (hwnd) ShowWindow(hwnd, SW_HIDE);
            it->second.browser->GetHost()->CloseBrowser(false);
        }
        tabs_.erase(it);
    }
}

void TabManager::SwitchToTab(int tab_id) {
    // Hide all tabs
    for (auto& pair : tabs_) {
        if (pair.second.browser) {
            HWND hwnd = pair.second.browser->GetHost()->GetWindowHandle();
            if (hwnd) ShowWindow(hwnd, SW_HIDE);
        }
    }
    
    // Show the requested tab
    auto it = tabs_.find(tab_id);
    if (it != tabs_.end()) {
        active_tab_id_ = tab_id;
        if (it->second.browser) {
            HWND hwnd = it->second.browser->GetHost()->GetWindowHandle();
            if (hwnd) {
                ShowWindow(hwnd, SW_SHOW);
                SetFocus(hwnd);
            }
        }
    }
}

void TabManager::ShowActiveTab() {
    TabInfo* tab = GetActiveTab();
    if (tab && tab->browser) {
        HWND hwnd = tab->browser->GetHost()->GetWindowHandle();
        if (hwnd) {
            ShowWindow(hwnd, SW_SHOW);
            SetFocus(hwnd);
        }
    }
}

void TabManager::HideAllTabs() {
    for (auto& pair : tabs_) {
        if (pair.second.browser) {
            HWND hwnd = pair.second.browser->GetHost()->GetWindowHandle();
            if (hwnd) ShowWindow(hwnd, SW_HIDE);
        }
    }
}

void TabManager::RepositionAllTabs(int x, int y, int width, int height) {
    for (auto& pair : tabs_) {
        if (pair.second.browser) {
            HWND hwnd = pair.second.browser->GetHost()->GetWindowHandle();
            if (hwnd) {
                SetWindowPos(hwnd, HWND_BOTTOM, x, y, width, height, SWP_NOACTIVATE);
            }
        }
    }
}

void TabManager::UpdateTabTitle(int tab_id, const std::string& title) {
    auto it = tabs_.find(tab_id);
    if (it != tabs_.end()) it->second.title = title;
}

void TabManager::UpdateTabUrl(int tab_id, const std::string& url) {
    auto it = tabs_.find(tab_id);
    if (it != tabs_.end()) it->second.url = url;
}

void TabManager::UpdateTabProgress(int tab_id, double progress) {
    auto it = tabs_.find(tab_id);
    if (it != tabs_.end()) it->second.progress = progress;
}

void TabManager::SetTabLoading(int tab_id, bool loading) {
    auto it = tabs_.find(tab_id);
    if (it != tabs_.end()) it->second.is_loading = loading;
}

TabInfo* TabManager::GetTab(int tab_id) {
    auto it = tabs_.find(tab_id);
    return (it != tabs_.end()) ? &it->second : nullptr;
}

TabInfo* TabManager::GetActiveTab() {
    return GetTab(active_tab_id_);
}

std::vector<TabInfo*> TabManager::GetAllTabs() {
    std::vector<TabInfo*> result;
    for (auto& pair : tabs_) result.push_back(&pair.second);
    return result;
}

void TabManager::ResizeActiveTab(int width, int height) {
    TabInfo* tab = GetActiveTab();
    if (tab && tab->browser) {
        HWND hwnd = tab->browser->GetHost()->GetWindowHandle();
        if (hwnd) SetWindowPos(hwnd, nullptr, 0, 0, width, height, SWP_NOZORDER | SWP_NOMOVE);
    }
}

void TabManager::GoBack() {
    TabInfo* tab = GetActiveTab();
    if (tab && tab->browser) tab->browser->GoBack();
}

void TabManager::GoForward() {
    TabInfo* tab = GetActiveTab();
    if (tab && tab->browser) tab->browser->GoForward();
}

void TabManager::Reload() {
    TabInfo* tab = GetActiveTab();
    if (tab && tab->browser) tab->browser->Reload();
}

void TabManager::Stop() {
    TabInfo* tab = GetActiveTab();
    if (tab && tab->browser) tab->browser->StopLoad();
}

void TabManager::Navigate(const std::string& url) {
    TabInfo* tab = GetActiveTab();
    if (tab && tab->browser) tab->browser->GetMainFrame()->LoadURL(url);
}
