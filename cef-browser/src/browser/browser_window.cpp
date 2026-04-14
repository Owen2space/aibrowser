#include "browser_window.h"
#include "browser_client.h"
#include "include/cef_app.h"
#include <windowsx.h>

BrowserWindow* BrowserWindow::instance_ = nullptr;

void BrowserWindow::Create() {
    if (!instance_) {
        instance_ = new BrowserWindow();
        instance_->CreateMainWindow();
        instance_->Show();
        instance_->CreateContentBrowser();
        instance_->CreateUIBrowser();
        instance_->CreatePanelBrowser();
    }
}

BrowserWindow* BrowserWindow::GetInstance() { return instance_; }

BrowserWindow::BrowserWindow() : hwnd_(nullptr) {}

BrowserWindow::~BrowserWindow() {
    if (hwnd_) DestroyWindow(hwnd_);
}

bool BrowserWindow::CreateMainWindow() {
    HINSTANCE hInstance = GetModuleHandle(nullptr);
    WNDCLASSEX wcex = {0};
    wcex.cbSize = sizeof(WNDCLASSEX);
    wcex.style = CS_HREDRAW | CS_VREDRAW;
    wcex.lpfnWndProc = WndProc;
    wcex.hInstance = hInstance;
    wcex.hCursor = LoadCursor(nullptr, IDC_ARROW);
    wcex.hbrBackground = (HBRUSH)(COLOR_WINDOW + 1);
    wcex.lpszClassName = L"LunaSpaceBrowser";
    RegisterClassEx(&wcex);

    hwnd_ = CreateWindowEx(0, L"LunaSpaceBrowser", L"Luna Space Browser",
        WS_OVERLAPPEDWINDOW, CW_USEDEFAULT, CW_USEDEFAULT, 1400, 900,
        nullptr, nullptr, hInstance, this);
    return hwnd_ != nullptr;
}

void BrowserWindow::CreateContentBrowser() {
    RECT rect;
    GetClientRect(hwnd_, &rect);
    tab_manager_.CreateTab("about:blank", hwnd_);
    TabInfo* tab = tab_manager_.GetActiveTab();
    if (tab && tab->browser) {
        HWND h = tab->browser->GetHost()->GetWindowHandle();
        if (h) SetWindowPos(h, HWND_BOTTOM, 50, 60, rect.right - 50, rect.bottom - 60, SWP_HIDEWINDOW);
        OutputDebugStringA("Content browser created (hidden)\n");
    }
}

void BrowserWindow::CreateUIBrowser() {
    char exePath[MAX_PATH];
    GetModuleFileNameA(nullptr, exePath, MAX_PATH);
    std::string exeDir = exePath;
    size_t pos = exeDir.find_last_of("\\/");
    if (pos != std::string::npos) exeDir = exeDir.substr(0, pos);
    for (char& c : exeDir) if (c == '\\') c = '/';

    std::string uiPath = "file:///" + exeDir + "/resources/luna-react-ui/dist/index.html";
    OutputDebugStringA(("Loading React UI from: " + uiPath + "\n").c_str());

    RECT rect;
    GetClientRect(hwnd_, &rect);

    CefWindowInfo window_info;
    window_info.SetAsChild(hwnd_, {0, 0, rect.right, rect.bottom});

    CefBrowserSettings browser_settings;
    browser_settings.background_color = CefColorSetARGB(255, 12, 12, 16);

    CefRefPtr<BrowserClient> ui_client(new BrowserClient(nullptr));
    ui_browser_ = CefBrowserHost::CreateBrowserSync(window_info, ui_client, uiPath, browser_settings, nullptr, nullptr);

    if (ui_browser_) {
        HWND h = ui_browser_->GetHost()->GetWindowHandle();
        if (h) SetWindowPos(h, HWND_TOP, 0, 0, rect.right, rect.bottom, SWP_SHOWWINDOW);
        OutputDebugStringA("UI browser created\n");
    }
}

void BrowserWindow::NavigateToURL(const std::string& url) {
    OutputDebugStringA(("[BrowserWindow] NavigateToURL: " + url + "\n").c_str());
    tab_manager_.Navigate(url);
}

void BrowserWindow::GoBack()    { tab_manager_.GoBack(); }
void BrowserWindow::GoForward() { tab_manager_.GoForward(); }
void BrowserWindow::Reload()    { tab_manager_.Reload(); }
void BrowserWindow::Stop()      { tab_manager_.Stop(); }

void BrowserWindow::AgentPerceive(const std::string& script) {
    OutputDebugStringA("[BrowserWindow] AgentPerceive called\n");
    TabInfo* tab = tab_manager_.GetActiveTab();
    if (!tab || !tab->browser) {
        if (ui_browser_) {
            std::string cb = "if(window.__agentPerceiveCallback){window.__agentPerceiveCallback('{}');window.__agentPerceiveCallback=null;}";
            ui_browser_->GetMainFrame()->ExecuteJavaScript(cb, "", 0);
        }
        return;
    }
    CefRefPtr<CefBrowser> ui = ui_browser_;

    class PerceiveVisitor : public CefStringVisitor {
    public:
        explicit PerceiveVisitor(CefRefPtr<CefBrowser> ui) : ui_(ui) {}
        void Visit(const CefString& str) override {
            std::string result = str;
            // Escape for JS
            std::string escaped;
            escaped.reserve(result.size() + 64);
            for (unsigned char c : result) {
                if      (c == '\\') escaped += "\\\\";
                else if (c == '\'') escaped += "\\'";
                else if (c == '\n') escaped += "\\n";
                else if (c == '\r') {}
                else                escaped += (char)c;
            }
            if (ui_) {
                std::string cb = "if(window.__agentPerceiveCallback){window.__agentPerceiveCallback('" + escaped + "');window.__agentPerceiveCallback=null;}";
                ui_->GetMainFrame()->ExecuteJavaScript(cb, "", 0);
            }
        }
    private:
        CefRefPtr<CefBrowser> ui_;
        IMPLEMENT_REFCOUNTING(PerceiveVisitor);
    };

    // Execute the DOM extraction script and capture result via GetText
    tab->browser->GetMainFrame()->ExecuteJavaScript(script, "", 0);
    // Use GetText as fallback to get body content
    tab->browser->GetMainFrame()->GetText(new PerceiveVisitor(ui));
}

void BrowserWindow::AgentExec(const std::string& script) {
    OutputDebugStringA(("[BrowserWindow] AgentExec: " + script.substr(0, 80) + "\n").c_str());
    TabInfo* tab = tab_manager_.GetActiveTab();
    if (tab && tab->browser) {
        tab->browser->GetMainFrame()->ExecuteJavaScript(script, "", 0);
    }
}

void BrowserWindow::AgentGetAccessibilityTree() {
    OutputDebugStringA("[BrowserWindow] AgentGetAccessibilityTree called\n");
    TabInfo* tab = tab_manager_.GetActiveTab();
    if (!tab || !tab->browser) {
        if (ui_browser_) {
            std::string cb = "if(window.__agentPerceiveCallback){window.__agentPerceiveCallback('{\"url\":\"\",\"title\":\"\",\"elements\":[],\"body\":\"\"}');window.__agentPerceiveCallback=null;}";
            ui_browser_->GetMainFrame()->ExecuteJavaScript(cb, "", 0);
        }
        return;
    }

    CefRefPtr<CefBrowser> ui = ui_browser_;

    // Use DevTools to get accessibility tree — same as Comet's ReadPage
    class DevToolsCallback : public CefDevToolsMessageObserver {
    public:
        explicit DevToolsCallback(CefRefPtr<CefBrowser> ui, CefRefPtr<CefBrowser> content)
            : ui_(ui), content_(content), registered_(false) {}

        bool OnDevToolsMessage(CefRefPtr<CefBrowser> browser, const void* message, size_t message_size) override {
            std::string msg(static_cast<const char*>(message), message_size);
            // Parse the accessibility tree response
            if (msg.find("\"nodes\"") != std::string::npos) {
                // Got the AX tree — extract interactable elements
                // Build a simplified representation for the AI
                std::string url = "";
                std::string title = "";
                try {
                    auto urlPos = msg.find("\"documentURL\":");
                    if (urlPos != std::string::npos) {
                        auto start = msg.find("\"", urlPos + 14) + 1;
                        auto end = msg.find("\"", start);
                        url = msg.substr(start, end - start);
                    }
                } catch (...) {}

                // Build simplified JSON for the agent
                std::string result = "{\"url\":\"" + url + "\",\"title\":\"" + title + "\",\"axTree\":" + msg.substr(0, 8000) + "}";

                // Escape for JS
                std::string escaped;
                for (unsigned char c : result) {
                    if (c == '\\') escaped += "\\\\";
                    else if (c == '\'') escaped += "\\'";
                    else if (c == '\n') escaped += "\\n";
                    else if (c == '\r') {}
                    else escaped += (char)c;
                }

                if (ui_) {
                    std::string cb = "if(window.__agentPerceiveCallback){window.__agentPerceiveCallback('" + escaped + "');window.__agentPerceiveCallback=null;}";
                    ui_->GetMainFrame()->ExecuteJavaScript(cb, "", 0);
                }
                return true;
            }
            return false;
        }

        void OnDevToolsMethodResult(CefRefPtr<CefBrowser> browser, int message_id, bool success, const void* result, size_t result_size) override {
            if (success && result_size > 0) {
                std::string res(static_cast<const char*>(result), result_size);
                OutputDebugStringA(("[DevTools] AX result size: " + std::to_string(result_size) + "\n").c_str());
            }
        }

    private:
        CefRefPtr<CefBrowser> ui_;
        CefRefPtr<CefBrowser> content_;
        bool registered_;
        IMPLEMENT_REFCOUNTING(DevToolsCallback);
    };

    // Fall back to JS-based perception (more reliable for our setup)
    // The full CDP approach requires a persistent DevTools connection
    // For now, use enhanced JS extraction that mimics the AX tree approach
    std::string enhancedScript = R"(
(function(){
  try {
    const nodes = [];
    const seen = new Set();
    let nodeId = 0;

    function getRole(el) {
      const role = el.getAttribute('role');
      if (role) return role;
      const tag = el.tagName.toLowerCase();
      const map = {a:'link',button:'button',input:'textbox',select:'combobox',textarea:'textbox',h1:'heading',h2:'heading',h3:'heading',img:'img',form:'form'};
      return map[tag] || tag;
    }

    function getName(el) {
      return (el.getAttribute('aria-label') || el.getAttribute('title') || el.getAttribute('placeholder') || el.innerText || el.textContent || el.value || el.alt || '').trim().substring(0, 100);
    }

    function getSelector(el) {
      if (el.id) return '#' + el.id;
      if (el.name) return '[name="' + el.name + '"]';
      const cls = Array.from(el.classList).slice(0,2).join('.');
      return el.tagName.toLowerCase() + (cls ? '.' + cls : '');
    }

    const interactable = document.querySelectorAll('a[href],button,input,select,textarea,[role="button"],[role="link"],[role="menuitem"],[role="tab"],[onclick],[tabindex="0"]');
    interactable.forEach(el => {
      if (nodes.length >= 100) return;
      const name = getName(el);
      const key = el.tagName + name;
      if (seen.has(key) || !name) return;
      seen.add(key);
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      nodes.push({
        id: ++nodeId,
        role: getRole(el),
        name: name,
        sel: getSelector(el),
        href: el.href || '',
        x: Math.round(rect.left + rect.width/2),
        y: Math.round(rect.top + rect.height/2),
        visible: rect.top >= 0 && rect.top < window.innerHeight
      });
    });

    return JSON.stringify({
      url: location.href,
      title: document.title,
      elements: nodes,
      body: document.body.innerText.replace(/\s+/g,' ').trim().substring(0,4000)
    });
  } catch(e) {
    return JSON.stringify({url:location.href,title:document.title,elements:[],body:'',error:e.message});
  }
})()
)";

    class AXVisitor : public CefStringVisitor {
    public:
        explicit AXVisitor(CefRefPtr<CefBrowser> ui) : ui_(ui) {}
        void Visit(const CefString& str) override {
            std::string text = str;
            if (text.length() > 6000) text = text.substr(0, 6000);
            std::string escaped;
            for (unsigned char c : text) {
                if (c == '\\') escaped += "\\\\";
                else if (c == '\'') escaped += "\\'";
                else if (c == '\n') escaped += "\\n";
                else if (c == '\r') {}
                else escaped += (char)c;
            }
            if (ui_) {
                std::string cb = "if(window.__agentPerceiveCallback){window.__agentPerceiveCallback('" + escaped + "');window.__agentPerceiveCallback=null;}";
                ui_->GetMainFrame()->ExecuteJavaScript(cb, "", 0);
            }
        }
    private:
        CefRefPtr<CefBrowser> ui_;
        IMPLEMENT_REFCOUNTING(AXVisitor);
    };

    tab->browser->GetMainFrame()->ExecuteJavaScript(enhancedScript, "", 0);
    tab->browser->GetMainFrame()->GetText(new AXVisitor(ui));
}

void BrowserWindow::AgentClickByCoords(int x, int y) {
    OutputDebugStringA(("[BrowserWindow] AgentClickByCoords: " + std::to_string(x) + "," + std::to_string(y) + "\n").c_str());
    TabInfo* tab = tab_manager_.GetActiveTab();
    if (!tab || !tab->browser) return;

    HWND hwnd = tab->browser->GetHost()->GetWindowHandle();
    if (!hwnd) return;

    // Send mouse events to the content browser window
    LPARAM lParam = MAKELPARAM(x, y);
    PostMessage(hwnd, WM_MOUSEMOVE, 0, lParam);
    PostMessage(hwnd, WM_LBUTTONDOWN, MK_LBUTTON, lParam);
    PostMessage(hwnd, WM_LBUTTONUP, 0, lParam);
}

void BrowserWindow::AgentTypeText(const std::string& text) {
    OutputDebugStringA(("[BrowserWindow] AgentTypeText: " + text.substr(0, 40) + "\n").c_str());
    TabInfo* tab = tab_manager_.GetActiveTab();
    if (!tab || !tab->browser) return;

    HWND hwnd = tab->browser->GetHost()->GetWindowHandle();
    if (!hwnd) return;

    SetFocus(hwnd);
    for (char c : text) {
        PostMessage(hwnd, WM_CHAR, (WPARAM)c, 0);
    }
}

void BrowserWindow::GetPageContent() {
    OutputDebugStringA("[BrowserWindow] GetPageContent called\n");

    TabInfo* tab = tab_manager_.GetActiveTab();
    if (!tab || !tab->browser) {
        if (ui_browser_) {
            std::string s = "if(window.__pageContentCallback){window.__pageContentCallback('');window.__pageContentCallback=null;}";
            ui_browser_->GetMainFrame()->ExecuteJavaScript(s, "", 0);
        }
        return;
    }

    CefRefPtr<CefBrowser> ui = ui_browser_;

    class TextVisitor : public CefStringVisitor {
    public:
        explicit TextVisitor(CefRefPtr<CefBrowser> ui) : ui_(ui) {}

        void Visit(const CefString& str) override {
            std::string text = str;
            if (text.length() > 5000) text = text.substr(0, 5000) + "...";

            std::string escaped;
            escaped.reserve(text.size() + 64);
            for (unsigned char c : text) {
                if      (c == '\\') escaped += "\\\\";
                else if (c == '\'') escaped += "\\'";
                else if (c == '\n') escaped += "\\n";
                else if (c == '\r') { /* skip */ }
                else                escaped += (char)c;
            }

            if (ui_) {
                std::string cb = "if(window.__pageContentCallback){"
                                 "window.__pageContentCallback('" + escaped + "');"
                                 "window.__pageContentCallback=null;}";
                ui_->GetMainFrame()->ExecuteJavaScript(cb, "", 0);
                OutputDebugStringA("[TextVisitor] Sent page text to UI\n");
            }
        }

    private:
        CefRefPtr<CefBrowser> ui_;
        IMPLEMENT_REFCOUNTING(TextVisitor);
    };

    tab->browser->GetMainFrame()->GetText(new TextVisitor(ui));
    OutputDebugStringA("[BrowserWindow] GetText requested\n");
}

void BrowserWindow::ShowContentBrowser() {
    RECT rect;
    GetClientRect(hwnd_, &rect);
    int topBarH = 90;
    int contentWidth = panel_open_ ? rect.right - panel_width_ : rect.right;

    TabInfo* tab = tab_manager_.GetActiveTab();
    if (tab && tab->browser) {
        HWND h = tab->browser->GetHost()->GetWindowHandle();
        if (h) {
            SetWindowPos(h, HWND_BOTTOM, 0, topBarH, contentWidth, rect.bottom - topBarH, SWP_SHOWWINDOW);
            tab->browser->GetHost()->WasResized();
        }
    }
    if (ui_browser_) {
        HWND h = ui_browser_->GetHost()->GetWindowHandle();
        if (h) {
            SetWindowPos(h, HWND_TOP, 0, 0, rect.right, topBarH, SWP_SHOWWINDOW);
            ui_browser_->GetHost()->WasResized();
        }
    }
    if (panel_browser_) {
        HWND h = panel_browser_->GetHost()->GetWindowHandle();
        if (h) {
            if (panel_open_) {
                SetWindowPos(h, HWND_TOP, rect.right - panel_width_, 0, panel_width_, rect.bottom, SWP_SHOWWINDOW);
                panel_browser_->GetHost()->WasResized();
            } else {
                ShowWindow(h, SW_HIDE);
            }
        }
    }
}

void BrowserWindow::HideContentBrowser() {
    RECT rect;
    GetClientRect(hwnd_, &rect);
    tab_manager_.HideAllTabs();
    if (panel_browser_) {
        HWND h = panel_browser_->GetHost()->GetWindowHandle();
        if (h) ShowWindow(h, SW_HIDE);
    }
    if (ui_browser_) {
        HWND h = ui_browser_->GetHost()->GetWindowHandle();
        if (h) {
            SetWindowPos(h, HWND_TOP, 0, 0, rect.right, rect.bottom, SWP_SHOWWINDOW);
            ui_browser_->GetHost()->WasResized();
        }
    }
}

void BrowserWindow::SetBrowseMode() { ShowContentBrowser(); }
void BrowserWindow::SetUIMode()     { HideContentBrowser(); }

void BrowserWindow::SwitchToContentTab(int tab_id) {
    RECT rect;
    GetClientRect(hwnd_, &rect);
    int topBarH = 90;
    int contentWidth = panel_open_ ? rect.right - panel_width_ : rect.right;

    tab_manager_.SwitchToTab(tab_id);

    TabInfo* tab = tab_manager_.GetActiveTab();
    if (tab && tab->browser) {
        HWND h = tab->browser->GetHost()->GetWindowHandle();
        if (h) SetWindowPos(h, HWND_BOTTOM, 0, topBarH, contentWidth, rect.bottom - topBarH, SWP_SHOWWINDOW);
    }
    if (ui_browser_) {
        HWND h = ui_browser_->GetHost()->GetWindowHandle();
        if (h) SetWindowPos(h, HWND_TOP, 0, 0, rect.right, topBarH, SWP_SHOWWINDOW);
    }
    if (panel_browser_) {
        HWND h = panel_browser_->GetHost()->GetWindowHandle();
        if (h) {
            if (panel_open_)
                SetWindowPos(h, HWND_TOP, rect.right - panel_width_, 0, panel_width_, rect.bottom, SWP_SHOWWINDOW);
            else
                ShowWindow(h, SW_HIDE);
        }
    }
}

void BrowserWindow::HideContentTab(int tab_id) {
    TabInfo* tab = tab_manager_.GetTab(tab_id);
    if (tab && tab->browser) {
        HWND h = tab->browser->GetHost()->GetWindowHandle();
        if (h) ShowWindow(h, SW_HIDE);
    }
}

void BrowserWindow::CloseContentTab(int tab_id) { tab_manager_.CloseTab(tab_id); }

int BrowserWindow::CreateContentTab(const std::string& url) {
    return tab_manager_.CreateTab(url, hwnd_);
}

void BrowserWindow::CreateTabWithId(int tab_id, const std::string& url) {
    tab_manager_.CreateTabWithId(tab_id, url, hwnd_);
    SwitchToContentTab(tab_id);
}

void BrowserWindow::ResizeContentForPanel(bool panelOpen, int panelWidth) {
    panel_open_ = panelOpen;
    panel_width_ = panelWidth;

    RECT rect;
    GetClientRect(hwnd_, &rect);
    int topBarH = 90;
    int contentWidth = panelOpen ? rect.right - panelWidth : rect.right;

    TabInfo* tab = tab_manager_.GetActiveTab();
    if (tab && tab->browser) {
        HWND h = tab->browser->GetHost()->GetWindowHandle();
        if (h && IsWindowVisible(h)) {
            SetWindowPos(h, HWND_BOTTOM, 0, topBarH, contentWidth, rect.bottom - topBarH, SWP_SHOWWINDOW);
            tab->browser->GetHost()->WasResized();
        }
    }
    if (panel_browser_) {
        HWND h = panel_browser_->GetHost()->GetWindowHandle();
        if (h) {
            if (panelOpen) {
                SetWindowPos(h, HWND_TOP, rect.right - panelWidth, 0, panelWidth, rect.bottom, SWP_SHOWWINDOW);
                panel_browser_->GetHost()->WasResized();
            } else {
                ShowWindow(h, SW_HIDE);
            }
        }
    }
    if (ui_browser_) {
        HWND h = ui_browser_->GetHost()->GetWindowHandle();
        if (h) {
            SetWindowPos(h, HWND_TOP, 0, 0, rect.right, topBarH, SWP_SHOWWINDOW);
            ui_browser_->GetHost()->WasResized();
        }
    }
}

void BrowserWindow::CreatePanelBrowser() {
    char exePath[MAX_PATH];
    GetModuleFileNameA(nullptr, exePath, MAX_PATH);
    std::string exeDir = exePath;
    size_t pos = exeDir.find_last_of("\\/");
    if (pos != std::string::npos) exeDir = exeDir.substr(0, pos);
    for (char& c : exeDir) if (c == '\\') c = '/';

    std::string panelPath = "file:///" + exeDir + "/resources/luna-react-ui/dist/index.html?panel=1";

    RECT rect;
    GetClientRect(hwnd_, &rect);
    int panelW = 360;

    CefWindowInfo window_info;
    window_info.SetAsChild(hwnd_, {rect.right - panelW, 0, rect.right, rect.bottom});

    CefBrowserSettings browser_settings;
    browser_settings.background_color = CefColorSetARGB(255, 14, 14, 20);

    CefRefPtr<BrowserClient> panel_client(new BrowserClient(nullptr));
    panel_browser_ = CefBrowserHost::CreateBrowserSync(window_info, panel_client, panelPath, browser_settings, nullptr, nullptr);

    if (panel_browser_) {
        HWND h = panel_browser_->GetHost()->GetWindowHandle();
        if (h) ShowWindow(h, SW_HIDE);
        OutputDebugStringA("Panel browser created (hidden)\n");
    }
}

void BrowserWindow::Show() {
    if (hwnd_) { ShowWindow(hwnd_, SW_SHOW); UpdateWindow(hwnd_); }
}

void BrowserWindow::Hide() {
    if (hwnd_) ShowWindow(hwnd_, SW_HIDE);
}

void BrowserWindow::Close() {
    if (hwnd_) PostMessage(hwnd_, WM_CLOSE, 0, 0);
}

LRESULT CALLBACK BrowserWindow::WndProc(HWND hwnd, UINT message, WPARAM wParam, LPARAM lParam) {
    BrowserWindow* window = nullptr;
    if (message == WM_CREATE) {
        CREATESTRUCT* cs = reinterpret_cast<CREATESTRUCT*>(lParam);
        window = reinterpret_cast<BrowserWindow*>(cs->lpCreateParams);
        SetWindowLongPtr(hwnd, GWLP_USERDATA, reinterpret_cast<LONG_PTR>(window));
    } else {
        window = reinterpret_cast<BrowserWindow*>(GetWindowLongPtr(hwnd, GWLP_USERDATA));
    }

    switch (message) {
        case WM_SIZE: {
            if (window) {
                RECT rect;
                GetClientRect(hwnd, &rect);
                int topBarH = 90;

                TabInfo* tab = window->tab_manager_.GetActiveTab();
                if (tab && tab->browser) {
                    HWND h = tab->browser->GetHost()->GetWindowHandle();
                    if (h && IsWindowVisible(h))
                        SetWindowPos(h, HWND_BOTTOM, 0, topBarH, rect.right, rect.bottom - topBarH, SWP_SHOWWINDOW);
                }
                if (window->ui_browser_) {
                    HWND h = window->ui_browser_->GetHost()->GetWindowHandle();
                    if (h) {
                        bool contentVisible = tab && tab->browser && IsWindowVisible(tab->browser->GetHost()->GetWindowHandle());
                        int uiH = contentVisible ? topBarH : rect.bottom;
                        SetWindowPos(h, HWND_TOP, 0, 0, rect.right, uiH, SWP_SHOWWINDOW);
                    }
                }
            }
            return 0;
        }
        case WM_DESTROY:
            PostQuitMessage(0);
            return 0;
    }
    return DefWindowProc(hwnd, message, wParam, lParam);
}
