#ifndef BROWSER_WINDOW_H_
#define BROWSER_WINDOW_H_

#include "tab_manager.h"
#include "include/cef_browser.h"
#include <windows.h>
#include <string>

class BrowserWindow {
public:
    static void Create();
    static BrowserWindow* GetInstance();
    
    void Show();
    void Hide();
    void Close();
    
    TabManager* GetTabManager() { return &tab_manager_; }
    HWND GetWindowHandle() { return hwnd_; }
    CefRefPtr<CefBrowser> GetUIBrowser() { return ui_browser_; }
    
    // Navigation methods called from UI
    void NavigateToURL(const std::string& url);
    void GoBack();
    void GoForward();
    void Reload();
    void Stop();
    void ShowContentBrowser();
    void HideContentBrowser();
    void SetBrowseMode();
    void SetUIMode();
    void SwitchToContentTab(int tab_id);
    void HideContentTab(int tab_id);
    void CloseContentTab(int tab_id);
    int CreateContentTab(const std::string& url);
    void CreateTabWithId(int tab_id, const std::string& url);
    void ResizeContentForPanel(bool panelOpen, int panelWidth);
    void CreatePanelBrowser();
    void GetPageContent();
    void AgentPerceive(const std::string& script);
    void AgentExec(const std::string& script);
    void AgentGetAccessibilityTree();
    void AgentClickByCoords(int x, int y);
    void AgentTypeText(const std::string& text);
    
private:
    BrowserWindow();
    ~BrowserWindow();
    
    bool CreateMainWindow();
    void CreateContentBrowser();
    void CreateUIBrowser();
    static LRESULT CALLBACK WndProc(HWND hwnd, UINT message, WPARAM wParam, LPARAM lParam);
    
    HWND hwnd_;
    TabManager tab_manager_;
    
    CefRefPtr<CefBrowser> ui_browser_;     // React UI browser (top bar overlay)
    CefRefPtr<CefBrowser> panel_browser_;  // Assistant panel browser (right side)
    
    bool panel_open_ = false;   // Is assistant panel currently open
    int panel_width_ = 0;       // Width of the panel when open
    
    static BrowserWindow* instance_;
    
    DISALLOW_COPY_AND_ASSIGN(BrowserWindow);
};

#endif  // BROWSER_WINDOW_H_
