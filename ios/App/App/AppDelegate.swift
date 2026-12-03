import UIKit
import Capacitor
import FBSDKCoreKit
import WebKit

@UIApplicationMain
class AppDelegate: UIResponder, UIApplicationDelegate {

    var window: UIWindow?

    func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        // Meta (Facebook) SDK bootstrap — must run HERE, before the
        // ApplicationDelegate.shared.application(...) forwarding call just
        // below. Previously initializeSDK() lived inside the plugin's
        // load(), which Capacitor fires AFTER didFinishLaunchingWithOptions
        // returns — so the hook had no initialized SDK to activate, the
        // session never started, and Meta's Test Events / Events Manager
        // saw zero events of any kind on iOS. The fix moves both the
        // configuration flags and the init call up to this method so the
        // SDK is live by the time the hook forwards launchOptions.
        //
        // The four Settings assignments below are the iOS half of the
        // app-store privacy commitment: the ATT flag stays off, the
        // IDFA-collection flag stays off, app-activation auto-logging is
        // on, and SKAdNetwork reporting is on. The DO-NOT-CHANGE header
        // in plugins/corpus-meta-events/ios/Sources/
        // CorpusMetaEventsPlugin/CorpusMetaEventsPlugin.swift explains
        // why each value is load-bearing for the App Store Connect
        // privacy label; read it before touching any of the four.
        // scripts/check-privacy-invariants.mjs enforces these exact
        // assignments and the two SDK calls below via positive assertions.
        Settings.shared.isAdvertiserTrackingEnabled = false
        Settings.shared.isAdvertiserIDCollectionEnabled = false
        Settings.shared.isAutoLogAppEventsEnabled = true
        Settings.shared.isSKAdNetworkReportEnabled = true
        ApplicationDelegate.shared.initializeSDK()
        ApplicationDelegate.shared.application(application, didFinishLaunchingWithOptions: launchOptions)

        // Build stamp — print git hash + build time from the bundled
        // www/build-stamp.json. Lets us prove on-device which bundle
        // this install is running.
        if let url = Bundle.main.url(forResource: "build-stamp", withExtension: "json", subdirectory: "public"),
           let data = try? Data(contentsOf: url),
           let obj = (try? JSONSerialization.jsonObject(with: data)) as? [String: Any] {
            let hash = (obj["hash"] as? String) ?? "?"
            let builtAt = (obj["builtAt"] as? String) ?? "?"
            NSLog("[CorpusBuild] hash=%@ builtAt=%@", hash, builtAt)
        } else {
            NSLog("[CorpusBuild] stamp missing")
        }

        // Re-inject safe-area insets when the device rotates so the layout
        // adapts (e.g. notch shifts to the side in landscape).
        NotificationCenter.default.addObserver(
            self,
            selector: #selector(handleOrientationChange),
            name: UIDevice.orientationDidChangeNotification,
            object: nil
        )
        return true
    }

    func applicationWillResignActive(_ application: UIApplication) {
        // Sent when the application is about to move from active to inactive state. This can occur for certain types of temporary interruptions (such as an incoming phone call or SMS message) or when the user quits the application and it begins the transition to the background state.
        // Use this method to pause ongoing tasks, disable timers, and invalidate graphics rendering callbacks. Games should use this method to pause the game.
    }

    func applicationDidEnterBackground(_ application: UIApplication) {
        // Use this method to release shared resources, save user data, invalidate timers, and store enough application state information to restore your application to its current state in case it is terminated later.
        // If your application supports background execution, this method is called instead of applicationWillTerminate: when the user quits.
    }

    func applicationWillEnterForeground(_ application: UIApplication) {
        // Called as part of the transition from the background to the active state; here you can undo many of the changes made on entering the background.
    }

    func applicationDidBecomeActive(_ application: UIApplication) {
        // Inject the iOS view.safeAreaInsets into CSS variables that index.html's
        // --safe-top max() chain reads. Needed because env(safe-area-inset-top)
        // returns 0 on some iOS 15-16 Capacitor WKWebView builds, putting the
        // XP/streak/topbar/reader/header content under the Dynamic Island.
        // Multi-fire because the first call may run before the WebView's
        // document is parsed; later calls overwrite with the same correct value
        // once it is.
        injectSafeAreaInsets()
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.4) { self.injectSafeAreaInsets() }
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.0) { self.injectSafeAreaInsets() }
    }

    @objc func handleOrientationChange() {
        // Defer so view.safeAreaInsets reflects the post-rotation layout.
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.3) { self.injectSafeAreaInsets() }
    }

    private func injectSafeAreaInsets() {
        guard let bridgeVC = window?.rootViewController as? CAPBridgeViewController,
              let webView = bridgeVC.webView else { return }
        let insets = bridgeVC.view.safeAreaInsets
        let js = "(function(){try{var r=document.documentElement;if(!r)return;" +
                 "r.style.setProperty('--ios-safe-top','\(insets.top)px');" +
                 "r.style.setProperty('--ios-safe-bottom','\(insets.bottom)px');" +
                 "r.style.setProperty('--ios-safe-left','\(insets.left)px');" +
                 "r.style.setProperty('--ios-safe-right','\(insets.right)px');" +
                 "}catch(e){}})();"
        webView.evaluateJavaScript(js, completionHandler: nil)
    }

    func applicationWillTerminate(_ application: UIApplication) {
        // Called when the application is about to terminate. Save data if appropriate. See also applicationDidEnterBackground:.
    }

    func application(_ app: UIApplication, open url: URL, options: [UIApplication.OpenURLOptionsKey: Any] = [:]) -> Bool {
        // Called when the app was launched with a url. Forward to BOTH
        // Meta's ApplicationDelegate (handles the fb<appId>:// scheme for
        // post-install deferred attribution and the Facebook Login
        // callback) and Capacitor's ApplicationDelegateProxy (handles
        // custom URL schemes, deep links, and OAuth callbacks for
        // Apple/Google sign-in). OR'ing the return values lets each
        // handler claim its own URLs; neither returns true for a URL it
        // doesn't own, so there is no conflict, and Capacitor's existing
        // deep-link handling is preserved intact.
        let fbHandled  = ApplicationDelegate.shared.application(app, open: url, options: options)
        let capHandled = ApplicationDelegateProxy.shared.application(app, open: url, options: options)
        return fbHandled || capHandled
    }

    func application(_ application: UIApplication, continue userActivity: NSUserActivity, restorationHandler: @escaping ([UIUserActivityRestoring]?) -> Void) -> Bool {
        // Called when the app was launched with an activity, including Universal Links.
        // Feel free to add additional processing here, but if you want the App API to support
        // tracking app url opens, make sure to keep this call
        return ApplicationDelegateProxy.shared.application(application, continue: userActivity, restorationHandler: restorationHandler)
    }

}

// Round 40 A1 — bridge subclass wired via Main.storyboard (customClass =
// CorpusBridgeViewController, customModule = App). Under the Debug build
// configuration we add a WKUserScript at atDocumentStart that sets
// window.__CORPUS_DEBUG_BUILD = true before any index.html script executes.
// Release builds (TestFlight, App Store) compile the class but omit the
// script, so Release WKWebView starts with the flag undefined. Combined
// with the index.html helper-redaction block near the end of the main
// <script>, every window.__corpus* / window._replay* helper is deleted and
// _isDevPremium() returns false regardless of localStorage. WKWebView's
// isInspectable (Capacitor's CAPInstanceDescriptor.isWebDebuggable) is
// also false by default in Release, so a Safari Web Inspector cannot
// attach to a shipped build to set those flags in the first place — the
// native flag is the belt, the inspector lock is the braces.
class CorpusBridgeViewController: CAPBridgeViewController {
    override func webView(with frame: CGRect, configuration: WKWebViewConfiguration) -> WKWebView {
        #if DEBUG
        let src = "window.__CORPUS_DEBUG_BUILD = true;"
        let script = WKUserScript(source: src, injectionTime: .atDocumentStart, forMainFrameOnly: true)
        configuration.userContentController.addUserScript(script)
        #endif
        return WKWebView(frame: frame, configuration: configuration)
    }
}
