import SwiftUI
import UIKit
import WebKit

/// FONTE tourne dans une vue web. La version en ligne (naraud.github.io/fonte) est un domaine lié à l’appli :
/// son service worker garde une copie pour la salle sans réseau.
struct WebContainer: UIViewControllerRepresentable {
    func makeUIViewController(context: Context) -> WebViewController { WebViewController() }
    func updateUIViewController(_ vc: WebViewController, context: Context) {}
}

final class WebViewController: UIViewController, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler, WKDownloadDelegate {
    static let home = URL(string: "https://naraud.github.io/fonte/")!
    private static let bg = UIColor(red: 0.043, green: 0.047, blue: 0.063, alpha: 1)

    private var web: WKWebView!
    private var downloadFile: URL?
    private var loadedOnce = false

    override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }

    override func loadView() {
        let conf = WKWebViewConfiguration()
        conf.limitsNavigationsToAppBoundDomains = true
        conf.allowsInlineMediaPlayback = true
        conf.mediaTypesRequiringUserActionForPlayback = []
        conf.websiteDataStore = .default()
        let ucc = WKUserContentController()
        ucc.add(WeakHandler(self), name: "fonte")
        ucc.addUserScript(WKUserScript(source: "window.FONTE_NATIVE='ios';", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        conf.userContentController = ucc
        conf.applicationNameForUserAgent = "FONTE-iOS/1"

        web = WKWebView(frame: .zero, configuration: conf)
        web.navigationDelegate = self
        web.uiDelegate = self
        web.isOpaque = false
        web.backgroundColor = Self.bg
        web.scrollView.backgroundColor = Self.bg
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.allowsBackForwardNavigationGestures = false
        web.allowsLinkPreview = false
        view = web
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        web.load(URLRequest(url: Self.home, cachePolicy: .useProtocolCachePolicy, timeoutInterval: 12))
    }

    // MARK: pont JavaScript → appli

    func userContentController(_ ucc: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let m = message.body as? [String: Any], let t = m["t"] as? String else { return }
        switch t {
        case "rest":
            guard let end = m["end"] as? Double else { return }
            let tot = (m["tot"] as? Double) ?? 90_000
            RestManager.shared.start(end: Date(timeIntervalSince1970: end / 1000), total: tot / 1000, next: (m["next"] as? String) ?? "")
        case "stop":
            RestManager.shared.stop()
        case "wake":
            UIApplication.shared.isIdleTimerDisabled = (m["on"] as? Bool) ?? false
        case "haptic":
            UINotificationFeedbackGenerator().notificationOccurred(.success)
        default:
            break
        }
    }

    // MARK: navigation

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        if action.shouldPerformDownload { decisionHandler(.download); return }
        guard let url = action.request.url else { decisionHandler(.cancel); return }
        let scheme = url.scheme?.lowercased() ?? ""
        if ["blob", "data", "about"].contains(scheme) { decisionHandler(.allow); return }
        if scheme == "https", url.host == Self.home.host, url.path.hasPrefix("/fonte") { decisionHandler(.allow); return }
        if action.targetFrame?.isMainFrame == false { decisionHandler(.allow); return }
        // Liens externes (GitHub, mailto, partage…) : dans Safari ou l’appli concernée.
        UIApplication.shared.open(url)
        decisionHandler(.cancel)
    }

    func webView(_ webView: WKWebView, decidePolicyFor response: WKNavigationResponse, decisionHandler: @escaping (WKNavigationResponsePolicy) -> Void) {
        decisionHandler(response.canShowMIMEType ? .allow : .download)
    }

    func webView(_ webView: WKWebView, navigationAction: WKNavigationAction, didBecome download: WKDownload) { download.delegate = self }
    func webView(_ webView: WKWebView, navigationResponse: WKNavigationResponse, didBecome download: WKDownload) { download.delegate = self }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) { loadedOnce = true }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        let e = error as NSError
        if e.domain == NSURLErrorDomain && e.code == NSURLErrorCancelled { return }
        if !loadedOnce { showOffline() }
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { webView.reload() }

    /// Liens target=_blank : ouverts dans Safari.
    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration, for action: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let url = action.request.url { UIApplication.shared.open(url) }
        return nil
    }

    // MARK: boîtes de dialogue JavaScript

    func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) {
        let a = UIAlertController(title: nil, message: message, preferredStyle: .alert)
        a.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler() })
        present(a, animated: true)
    }

    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        let a = UIAlertController(title: nil, message: message, preferredStyle: .alert)
        a.addAction(UIAlertAction(title: "Annuler", style: .cancel) { _ in completionHandler(false) })
        a.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler(true) })
        present(a, animated: true)
    }

    // MARK: téléchargements (sauvegarde) → feuille de partage pour l’enregistrer dans Fichiers

    func download(_ download: WKDownload, decideDestinationUsing response: URLResponse, suggestedFilename: String, completionHandler: @escaping (URL?) -> Void) {
        let dir = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString, isDirectory: true)
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        let name = suggestedFilename.isEmpty ? "fonte-sauvegarde.json" : suggestedFilename
        let url = dir.appendingPathComponent(name)
        downloadFile = url
        completionHandler(url)
    }

    func downloadDidFinish(_ download: WKDownload) {
        guard let url = downloadFile else { return }
        downloadFile = nil
        let share = UIActivityViewController(activityItems: [url], applicationActivities: nil)
        share.popoverPresentationController?.sourceView = view
        share.popoverPresentationController?.sourceRect = CGRect(x: view.bounds.midX, y: view.bounds.midY, width: 1, height: 1)
        present(share, animated: true)
    }

    func download(_ download: WKDownload, didFailWithError error: Error, resumeData: Data?) { downloadFile = nil }

    // MARK: premier lancement sans réseau

    private func showOffline() {
        let html = """
        <!doctype html><html lang="fr"><head><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
        <style>body{margin:0;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;
        background:#0b0c10;color:#f4f5f7;font:17px -apple-system,system-ui,sans-serif;text-align:center;padding:24px;box-sizing:border-box}
        b{font-size:28px;letter-spacing:.04em}p{color:#8f95a3;max-width:300px;margin:0}
        button{margin-top:10px;font:600 17px -apple-system,system-ui;color:#fff;border:0;border-radius:14px;padding:14px 26px;
        background:linear-gradient(135deg,#ef5a1c,#e11d48)}</style></head><body>
        <b>FONTE</b><p>Connecte-toi à Internet une première fois pour charger l’appli. Ensuite, elle marche même sans réseau à la salle.</p>
        <button onclick="location.href='https://naraud.github.io/fonte/'">Réessayer</button></body></html>
        """
        web.loadHTMLString(html, baseURL: Self.home)
    }
}

/// Évite que la vue web retienne le contrôleur (cycle de références).
final class WeakHandler: NSObject, WKScriptMessageHandler {
    weak var target: WKScriptMessageHandler?
    init(_ t: WKScriptMessageHandler) { target = t }
    func userContentController(_ ucc: WKUserContentController, didReceive message: WKScriptMessage) {
        target?.userContentController(ucc, didReceive: message)
    }
}
