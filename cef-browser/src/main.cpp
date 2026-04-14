#include "include/cef_app.h"
#include "include/cef_sandbox_win.h"
#include "browser/browser_app.h"
#include <windows.h>

// Entry point function for all processes
int APIENTRY wWinMain(HINSTANCE hInstance,
                      HINSTANCE hPrevInstance,
                      LPTSTR lpCmdLine,
                      int nCmdShow) {
    UNREFERENCED_PARAMETER(hPrevInstance);
    UNREFERENCED_PARAMETER(lpCmdLine);

    void* sandbox_info = nullptr;

    // Provide CEF with command-line arguments
    CefMainArgs main_args(hInstance);

    // CEF applications have multiple sub-processes (render, plugin, GPU, etc)
    // This function checks the command-line and, if this is a sub-process,
    // executes the appropriate logic
    CefRefPtr<BrowserApp> app(new BrowserApp);
    int exit_code = CefExecuteProcess(main_args, app, sandbox_info);
    if (exit_code >= 0) {
        // The sub-process has completed so return here
        return exit_code;
    }

    // Specify CEF global settings here
    CefSettings settings;
    settings.no_sandbox = true;
    settings.multi_threaded_message_loop = false;  // Use single-threaded for simpler window handling
    settings.remote_debugging_port = 9222;
    
    // Set log level to see what's happening
    settings.log_severity = LOGSEVERITY_INFO;
    
    // Set cache path
    CefString(&settings.cache_path).FromWString(L"cache");
    
    // Set user agent
    CefString(&settings.user_agent).FromASCII(
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
        "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 LunaSpace/1.0"
    );

    // Initialize CEF
    CefInitialize(main_args, settings, app, sandbox_info);

    // Run the CEF message loop (blocks until CefQuitMessageLoop is called)
    CefRunMessageLoop();

    // Shut down CEF
    CefShutdown();

    return 0;
}
