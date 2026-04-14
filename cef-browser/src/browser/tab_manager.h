#ifndef TAB_MANAGER_H_
#define TAB_MANAGER_H_

#include "include/cef_browser.h"
#include <map>
#include <string>
#include <vector>

struct TabInfo {
    int id;
    CefRefPtr<CefBrowser> browser;
    std::string url;
    std::string title;
    bool is_loading;
    double progress;
    
    TabInfo() : id(0), is_loading(false), progress(0.0) {}
};

class TabManager {
public:
    TabManager();
    ~TabManager();
    
    // Tab operations
    int CreateTab(const std::string& url, HWND parent_hwnd);
    void CreateTabWithId(int tab_id, const std::string& url, HWND parent_hwnd);
    void CloseTab(int tab_id);
    void SwitchToTab(int tab_id);
    void ShowActiveTab();
    void HideAllTabs();
    void RepositionAllTabs(int x, int y, int width, int height);
    
    // Tab info updates
    void UpdateTabTitle(int tab_id, const std::string& title);
    void UpdateTabUrl(int tab_id, const std::string& url);
    void UpdateTabProgress(int tab_id, double progress);
    void SetTabLoading(int tab_id, bool loading);
    
    // Getters
    TabInfo* GetTab(int tab_id);
    TabInfo* GetActiveTab();
    std::vector<TabInfo*> GetAllTabs();
    int GetActiveTabId() const { return active_tab_id_; }
    
    // Navigation
    void GoBack();
    void GoForward();
    void Reload();
    void Stop();
    void Navigate(const std::string& url);
    
    // Window management
    void ResizeActiveTab(int width, int height);
    
private:
    std::map<int, TabInfo> tabs_;
    int active_tab_id_;
    int next_tab_id_;
    HWND parent_hwnd_;
};

#endif  // TAB_MANAGER_H_
