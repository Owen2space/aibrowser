#ifndef BROWSER_APP_H_
#define BROWSER_APP_H_

#include "include/cef_app.h"
#include "include/cef_render_process_handler.h"
#include "include/cef_v8.h"

// V8 handler that exposes window.luna.send(action, payload) to JavaScript
class LunaV8Handler : public CefV8Handler {
public:
    bool Execute(const CefString& name, CefRefPtr<CefV8Value> object,
                 const CefV8ValueList& arguments, CefRefPtr<CefV8Value>& retval,
                 CefString& exception) override {
        if (name == "send" && arguments.size() >= 1) {
            std::string action = arguments[0]->GetStringValue();
            std::string payload = arguments.size() >= 2 ? std::string(arguments[1]->GetStringValue()) : "";
            
            CefRefPtr<CefProcessMessage> msg = CefProcessMessage::Create("luna_cmd");
            CefRefPtr<CefListValue> args = msg->GetArgumentList();
            args->SetString(0, action);
            args->SetString(1, payload);
            
            CefV8Context::GetCurrentContext()->GetBrowser()->GetMainFrame()->SendProcessMessage(PID_BROWSER, msg);
            retval = CefV8Value::CreateBool(true);
            return true;
        }
        return false;
    }
    IMPLEMENT_REFCOUNTING(LunaV8Handler);
};

class BrowserApp : public CefApp,
                   public CefBrowserProcessHandler,
                   public CefRenderProcessHandler {
public:
    BrowserApp();

    virtual CefRefPtr<CefBrowserProcessHandler> GetBrowserProcessHandler() override { return this; }
    virtual CefRefPtr<CefRenderProcessHandler> GetRenderProcessHandler() override { return this; }

    // CefBrowserProcessHandler
    virtual void OnContextInitialized() override;
    virtual void OnBeforeCommandLineProcessing(const CefString& process_type, CefRefPtr<CefCommandLine> command_line) override;

    // CefRenderProcessHandler - inject window.luna into every page
    virtual void OnContextCreated(CefRefPtr<CefBrowser> browser, CefRefPtr<CefFrame> frame, CefRefPtr<CefV8Context> context) override {
        CefRefPtr<CefV8Value> global = context->GetGlobal();
        CefRefPtr<CefV8Value> luna_obj = CefV8Value::CreateObject(nullptr, nullptr);
        CefRefPtr<LunaV8Handler> handler = new LunaV8Handler();
        luna_obj->SetValue("send", CefV8Value::CreateFunction("send", handler), V8_PROPERTY_ATTRIBUTE_NONE);
        global->SetValue("luna", luna_obj, V8_PROPERTY_ATTRIBUTE_NONE);
    }

private:
    IMPLEMENT_REFCOUNTING(BrowserApp);
    DISALLOW_COPY_AND_ASSIGN(BrowserApp);
};

#endif  // BROWSER_APP_H_
