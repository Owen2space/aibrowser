#include "browser_app.h"
#include "browser_window.h"
#include "include/cef_browser.h"
#include "include/views/cef_browser_view.h"
#include "include/views/cef_window.h"
#include "include/wrapper/cef_helpers.h"

BrowserApp::BrowserApp() {}

void BrowserApp::OnContextInitialized() {
    CEF_REQUIRE_UI_THREAD();

    // Create the browser window
    BrowserWindow::Create();
}

void BrowserApp::OnBeforeCommandLineProcessing(
    const CefString& process_type,
    CefRefPtr<CefCommandLine> command_line) {
    
    // Enable features
    command_line->AppendSwitch("enable-media-stream");
    command_line->AppendSwitch("enable-usermedia-screen-capturing");
    command_line->AppendSwitch("enable-gpu");
    command_line->AppendSwitch("enable-webgl");
    
    // Disable security features for iframe loading (DEVELOPMENT ONLY!)
    command_line->AppendSwitch("disable-web-security");
    command_line->AppendSwitch("allow-file-access-from-files");
    command_line->AppendSwitch("disable-site-isolation-trials");
    command_line->AppendSwitch("disable-features=IsolateOrigins,site-per-process");
}
