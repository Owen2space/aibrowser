#include "browser_client.h"
#include "browser_window.h"
#include "include/base/cef_callback.h"
#include "include/cef_app.h"
#include "include/wrapper/cef_closure_task.h"
#include "include/wrapper/cef_helpers.h"
#include <sstream>

BrowserClient::BrowserClient(TabManager* tab_manager)
    : tab_manager_(tab_manager), is_closing_(false) {}

void BrowserClient::OnTitleChange(CefRefPtr<CefBrowser> browser, const CefString& title) {
    CEF_REQUIRE_UI_THREAD();
    if (tab_manager_) {
        tab_manager_->UpdateTabTitle(browser->GetIdentifier(), title);
    }
}

void BrowserClient::OnAddressChange(CefRefPtr<CefBrowser> browser, CefRefPtr<CefFrame> frame, const CefString& url) {
    CEF_REQUIRE_UI_THREAD();
    if (!frame->IsMain()) return;
    
    std::string urlStr = url;
    if (tab_manager_) {
        tab_manager_->UpdateTabUrl(browser->GetIdentifier(), urlStr);
    }
    
    // Notify React UI of URL change (so AssistantPanel gets the current URL)
    BrowserWindow* window = BrowserWindow::GetInstance();
    if (window && !urlStr.empty() && urlStr != "about:blank") {
        CefRefPtr<CefBrowser> ui = window->GetUIBrowser();
        if (ui) {
            // Escape URL for JS
            std::string escaped = urlStr;
            size_t pos = 0;
            while ((pos = escaped.find("'", pos)) != std::string::npos) {
                escaped.replace(pos, 1, "\\'");
                pos += 2;
            }
            std::string script = "if(window.__urlChangeCallback){window.__urlChangeCallback('" + escaped + "');}";
            ui->GetMainFrame()->ExecuteJavaScript(script, "", 0);
        }
    }
}

void BrowserClient::OnLoadingProgressChange(CefRefPtr<CefBrowser> browser, double progress) {
    CEF_REQUIRE_UI_THREAD();
    if (tab_manager_) {
        tab_manager_->UpdateTabProgress(browser->GetIdentifier(), progress);
    }
}

void BrowserClient::OnAfterCreated(CefRefPtr<CefBrowser> browser) {
    CEF_REQUIRE_UI_THREAD();
    browser_list_.push_back(browser);
}

bool BrowserClient::DoClose(CefRefPtr<CefBrowser> browser) {
    CEF_REQUIRE_UI_THREAD();
    return false;
}

void BrowserClient::OnBeforeClose(CefRefPtr<CefBrowser> browser) {
    CEF_REQUIRE_UI_THREAD();
    browser_list_.remove(browser);
    
    if (browser_list_.empty()) {
        CefQuitMessageLoop();
    }
}

void BrowserClient::OnLoadStart(CefRefPtr<CefBrowser> browser, CefRefPtr<CefFrame> frame, TransitionType transition_type) {
    CEF_REQUIRE_UI_THREAD();
    if (frame->IsMain()) {
        std::string url = frame->GetURL();
        OutputDebugStringA(("Loading: " + url + "\n").c_str());
        if (tab_manager_) {
            tab_manager_->SetTabLoading(browser->GetIdentifier(), true);
        }
    }
}

void BrowserClient::OnLoadEnd(CefRefPtr<CefBrowser> browser, CefRefPtr<CefFrame> frame, int httpStatusCode) {
    CEF_REQUIRE_UI_THREAD();
    if (frame->IsMain()) {
        std::string url = frame->GetURL();
        OutputDebugStringA(("Loaded: " + url + " (Status: " + std::to_string(httpStatusCode) + ")\n").c_str());
        if (tab_manager_) {
            tab_manager_->SetTabLoading(browser->GetIdentifier(), false);
        }
        
        // Inject window.luna bridge for React UI
        if (url.find("luna-react-ui") != std::string::npos || url.find("index.html") != std::string::npos) {
            std::string bridge_script = R"(
                (function() {
                    if (!window.luna) {
                        window.luna = {
                            send: function(action, payload) {
                                console.log('[Luna Bridge] Sending:', action, payload);
                                if (window.cef) {
                                    var msg = window.cef.createMessage('luna_cmd');
                                    var args = msg.getArgumentList();
                                    args.setString(0, action);
                                    if (payload) args.setString(1, payload);
                                    window.cef.sendProcessMessage('browser', msg);
                                }
                            }
                        };
                        console.log('[Luna Bridge] window.luna.send() initialized');
                    }
                })();
            )";
            frame->ExecuteJavaScript(bridge_script, frame->GetURL(), 0);
            OutputDebugStringA("[BrowserClient] Injected window.luna bridge\n");
        }
    }
}

void BrowserClient::OnLoadError(CefRefPtr<CefBrowser> browser, CefRefPtr<CefFrame> frame, ErrorCode errorCode, const CefString& errorText, const CefString& failedUrl) {
    CEF_REQUIRE_UI_THREAD();
    
    if (errorCode == ERR_ABORTED) return;
    
    std::string error_msg = "Load Error: " + std::string(failedUrl) + " - " + std::string(errorText) + " (" + std::to_string(errorCode) + ")\n";
    OutputDebugStringA(error_msg.c_str());
    
    std::stringstream ss;
    ss << "<html><body style='font-family: Arial; padding: 40px;'>"
       << "<h1>Failed to load URL</h1>"
       << "<p><strong>URL:</strong> " << std::string(failedUrl) << "</p>"
       << "<p><strong>Error:</strong> " << std::string(errorText) << " (" << errorCode << ")</p>"
       << "</body></html>";
    
    frame->LoadURL("data:text/html," + ss.str());
}

bool BrowserClient::OnBeforeBrowse(CefRefPtr<CefBrowser> browser, CefRefPtr<CefFrame> frame, CefRefPtr<CefRequest> request, bool user_gesture, bool is_redirect) {
    CEF_REQUIRE_UI_THREAD();
    return false;
}

bool BrowserClient::OnProcessMessageReceived(CefRefPtr<CefBrowser> browser, CefRefPtr<CefFrame> frame, CefProcessId source_process, CefRefPtr<CefProcessMessage> message) {
    CEF_REQUIRE_UI_THREAD();
    
    std::string message_name = message->GetName();
    OutputDebugStringA(("[BrowserClient] Received IPC message: " + message_name + "\n").c_str());
    
    BrowserWindow* window = BrowserWindow::GetInstance();
    if (!window) return false;
    
    CefRefPtr<CefListValue> args = message->GetArgumentList();
    
    if (message_name == "page_content") {
        // Content browser is sending page content to UI browser
        if (args->GetSize() < 1) return false;
        std::string content = args->GetString(0);
        OutputDebugStringA(("[BrowserClient] Received page content, length: " + std::to_string(content.length()) + "\n").c_str());
        
        // Escape content for JavaScript
        std::string escaped = content;
        size_t pos = 0;
        while ((pos = escaped.find("\\", pos)) != std::string::npos) {
            escaped.replace(pos, 1, "\\\\");
            pos += 2;
        }
        pos = 0;
        while ((pos = escaped.find("'", pos)) != std::string::npos) {
            escaped.replace(pos, 1, "\\'");
            pos += 2;
        }
        pos = 0;
        while ((pos = escaped.find("\n", pos)) != std::string::npos) {
            escaped.replace(pos, 1, "\\n");
            pos += 2;
        }
        pos = 0;
        while ((pos = escaped.find("\r", pos)) != std::string::npos) {
            escaped.replace(pos, 1, "");
        }
        
        // Send to UI browser
        CefRefPtr<CefBrowser> ui_browser = window->GetUIBrowser();
        if (ui_browser) {
            std::string callback_script = "if (window.__pageContentCallback) { window.__pageContentCallback('" + escaped + "'); window.__pageContentCallback = null; }";
            ui_browser->GetMainFrame()->ExecuteJavaScript(callback_script, ui_browser->GetMainFrame()->GetURL(), 0);
            OutputDebugStringA("[BrowserClient] Sent content to UI browser\n");
        }
        return true;
    }
    
    if (message_name == "luna_cmd") {
        if (args->GetSize() < 1) return false;
        std::string action = args->GetString(0);
        std::string payload = args->GetSize() > 1 ? std::string(args->GetString(1)) : "";
        
        OutputDebugStringA(("[BrowserClient] luna_cmd: " + action + " payload: " + payload + "\n").c_str());
        
        if (action == "navigate") {
            window->NavigateToURL(payload);
        } else if (action == "showContent") {
            window->ShowContentBrowser();
        } else if (action == "hideContent") {
            window->HideContentBrowser();
        } else if (action == "goBack") {
            window->GoBack();
        } else if (action == "goForward") {
            window->GoForward();
        } else if (action == "reload") {
            window->Reload();
        } else if (action == "stop") {
            window->Stop();
        } else if (action == "switchTab") {
            int tab_id = std::stoi(payload);
            window->SwitchToContentTab(tab_id);
        } else if (action == "closeTab") {
            int tab_id = std::stoi(payload);
            window->CloseContentTab(tab_id);
        } else if (action == "hideTab") {
            int tab_id = std::stoi(payload);
            window->HideContentTab(tab_id);
        } else if (action == "resizeContent") {
            // payload: "1:360" = open with 360px panel, "0:0" = close
            size_t sep = payload.find(':');
            if (sep != std::string::npos) {
                bool open = payload.substr(0, sep) == "1";
                int width = std::stoi(payload.substr(sep + 1));
                window->ResizeContentForPanel(open, width);
            }
        } else if (action == "createTab") {
            int new_id = window->CreateContentTab(payload.empty() ? "about:blank" : payload);
            OutputDebugStringA(("[BrowserClient] Created C++ tab: " + std::to_string(new_id) + "\n").c_str());
        } else if (action == "createTabWithId") {
            // Format: "id:url"
            size_t sep = payload.find(':');
            if (sep != std::string::npos) {
                int requested_id = std::stoi(payload.substr(0, sep));
                std::string url = payload.substr(sep + 1);
                window->CreateTabWithId(requested_id, url);
                OutputDebugStringA(("[BrowserClient] Created C++ tab with ID: " + std::to_string(requested_id) + " url: " + url + "\n").c_str());
            }
        } else if (action == "getPageContent") {
            window->GetPageContent();
        } else if (action == "agentPerceive") {
            window->AgentGetAccessibilityTree();
        } else if (action == "agentExec") {
            window->AgentExec(payload);
        } else if (action == "agentClick") {
            // payload: "x,y"
            size_t comma = payload.find(',');
            if (comma != std::string::npos) {
                int x = std::stoi(payload.substr(0, comma));
                int y = std::stoi(payload.substr(comma + 1));
                window->AgentClickByCoords(x, y);
            }
        } else if (action == "agentType") {
            window->AgentTypeText(payload);
        }
        return true;
    }
    
    return false;
}

void BrowserClient::OnBeforeContextMenu(CefRefPtr<CefBrowser> browser, CefRefPtr<CefFrame> frame, CefRefPtr<CefContextMenuParams> params, CefRefPtr<CefMenuModel> model) {
    CEF_REQUIRE_UI_THREAD();
    model->Clear();
}

void BrowserClient::CloseAllBrowsers(bool force_close) {
    if (!CefCurrentlyOn(TID_UI)) {
        CefPostTask(TID_UI, base::BindOnce(&BrowserClient::CloseAllBrowsers, this, force_close));
        return;
    }
    
    if (browser_list_.empty()) return;
    
    is_closing_ = true;
    
    for (auto it = browser_list_.begin(); it != browser_list_.end(); ++it) {
        (*it)->GetHost()->CloseBrowser(force_close);
    }
}
