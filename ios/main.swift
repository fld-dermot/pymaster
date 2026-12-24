// Python Master · iPad / iPhone 版（iOS 15+）
// WKWebView 全屏承载网页应用；应用包内自带课程数据与 Pyodide 解释器，离线可用。
// 本地静态服务只监听 127.0.0.1（Network.framework NWListener）。

import UIKit
import WebKit
import Network
import PhotosUI
import UniformTypeIdentifiers

let kDefaultPort: UInt16 = 17865
let kBgColor = UIColor(red: 0.027, green: 0.051, blue: 0.11, alpha: 1)

// MARK: - 内置 HTTP 服务器

final class LocalHTTPServer {
    let root: URL
    private let queue = DispatchQueue(label: "com.pymaster.ios.http", qos: .userInitiated)
    private var listener: NWListener?
    private(set) var port: UInt16 = 0

    init(root: URL) { self.root = root.standardizedFileURL }

    func start(preferred: UInt16) -> UInt16? {
        for offset in 0..<40 {
            let candidate = preferred &+ UInt16(offset)
            if let bound = tryListen(port: candidate) {
                port = bound
                return bound
            }
        }
        return nil
    }

    private func tryListen(port: UInt16) -> UInt16? {
        let params = NWParameters.tcp
        params.allowLocalEndpointReuse = true
        guard let nwPort = NWEndpoint.Port(rawValue: port) else { return nil }
        params.requiredLocalEndpoint = .hostPort(host: NWEndpoint.Host("127.0.0.1"), port: nwPort)
        guard let l = try? NWListener(using: params) else { return nil }
        let sem = DispatchSemaphore(value: 0)
        var bound: UInt16 = 0
        var failed = false
        l.stateUpdateHandler = { state in
            switch state {
            case .ready:
                bound = l.port?.rawValue ?? port
                sem.signal()
            case .failed, .cancelled:
                failed = true
                sem.signal()
            default:
                break
            }
        }
        l.newConnectionHandler = { [weak self] conn in self?.accept(conn) }
        l.start(queue: queue)
        _ = sem.wait(timeout: .now() + 2)
        if failed || bound == 0 {
            l.cancel()
            return nil
        }
        self.listener = l
        return bound
    }

    private func accept(_ conn: NWConnection) {
        conn.start(queue: queue)
        receive(conn, buffer: Data())
    }

    private func receive(_ conn: NWConnection, buffer: Data) {
        conn.receive(minimumIncompleteLength: 1, maximumLength: 64 * 1024) { [weak self] data, _, isComplete, error in
            guard let self = self else { conn.cancel(); return }
            var buf = buffer
            if let d = data { buf.append(d) }
            if let end = buf.range(of: Data("\r\n\r\n".utf8)) {
                let head = String(decoding: buf.subdata(in: 0..<end.lowerBound), as: UTF8.self)
                self.respond(conn, head: head)
            } else if error != nil || isComplete || buf.count > 128 * 1024 {
                conn.cancel()
            } else {
                self.receive(conn, buffer: buf)
            }
        }
    }

    private func respond(_ conn: NWConnection, head: String) {
        guard let firstLine = head.split(separator: "\r\n").first else { conn.cancel(); return }
        let parts = firstLine.split(separator: " ")
        guard parts.count >= 2 else { conn.cancel(); return }
        let method = String(parts[0]).uppercased()
        guard method == "GET" || method == "HEAD" else {
            send(conn, status: "405 Method Not Allowed", mime: "text/plain; charset=utf-8", body: Data("Method Not Allowed".utf8), headOnly: false)
            return
        }
        var raw = String(parts[1])
        if let q = raw.firstIndex(of: "?") { raw = String(raw[..<q]) }
        if let f = raw.firstIndex(of: "#") { raw = String(raw[..<f]) }
        let decoded = raw.removingPercentEncoding ?? raw
        var rel = decoded.hasPrefix("/") ? String(decoded.dropFirst()) : decoded
        if rel.isEmpty { rel = "index.html" }
        if rel.hasSuffix("/") { rel += "index.html" }

        var dest = root.appendingPathComponent(rel).standardizedFileURL
        guard dest.path == root.path || dest.path.hasPrefix(root.path + "/") else {
            send(conn, status: "403 Forbidden", mime: "text/plain; charset=utf-8", body: Data("Forbidden".utf8), headOnly: method == "HEAD")
            return
        }
        var isDir: ObjCBool = false
        if FileManager.default.fileExists(atPath: dest.path, isDirectory: &isDir), isDir.boolValue {
            dest = dest.appendingPathComponent("index.html")
        }
        guard let data = try? Data(contentsOf: dest) else {
            send(conn, status: "404 Not Found", mime: "text/plain; charset=utf-8", body: Data("Not Found".utf8), headOnly: method == "HEAD")
            return
        }
        send(conn, status: "200 OK", mime: Self.mimeType(for: dest.path), body: data, headOnly: method == "HEAD")
    }

    private func send(_ conn: NWConnection, status: String, mime: String, body: Data, headOnly: Bool) {
        let header = "HTTP/1.1 \(status)\r\nContent-Type: \(mime)\r\nContent-Length: \(body.count)\r\nCache-Control: no-cache\r\nConnection: close\r\n\r\n"
        var out = Data(header.utf8)
        if !headOnly { out.append(body) }
        conn.send(content: out, completion: .contentProcessed { _ in
            conn.send(content: nil, contentContext: .finalMessage, isComplete: true, completion: .contentProcessed { _ in
                conn.cancel()
            })
        })
    }

    private static func mimeType(for path: String) -> String {
        switch (path as NSString).pathExtension.lowercased() {
        case "html", "htm": return "text/html; charset=utf-8"
        case "js", "mjs": return "text/javascript; charset=utf-8"
        case "css": return "text/css; charset=utf-8"
        case "json", "map": return "application/json; charset=utf-8"
        case "wasm": return "application/wasm"
        case "zip": return "application/zip"
        case "svg": return "image/svg+xml"
        case "png": return "image/png"
        case "jpg", "jpeg": return "image/jpeg"
        case "webp": return "image/webp"
        case "ico": return "image/x-icon"
        case "txt", "md": return "text/plain; charset=utf-8"
        default: return "application/octet-stream"
        }
    }
}

// MARK: - 根视图控制器

final class RootViewController: UIViewController {
    var webView: WKWebView!

    override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = kBgColor
        view.addSubview(webView)
        webView.translatesAutoresizingMaskIntoConstraints = false
        NSLayoutConstraint.activate([
            webView.leadingAnchor.constraint(equalTo: view.safeAreaLayoutGuide.leadingAnchor),
            webView.trailingAnchor.constraint(equalTo: view.safeAreaLayoutGuide.trailingAnchor),
            webView.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor),
            webView.bottomAnchor.constraint(equalTo: view.safeAreaLayoutGuide.bottomAnchor),
        ])
    }
}

// MARK: - 应用委托

@main
final class AppDelegate: UIResponder, UIApplicationDelegate, WKUIDelegate, WKNavigationDelegate, PHPickerViewControllerDelegate {
    var window: UIWindow?
    var webView: WKWebView!
    var server: LocalHTTPServer!
    private var pendingFileCompletion: (([URL]?) -> Void)?

    func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil) -> Bool {
        let webRoot = (Bundle.main.resourceURL ?? Bundle.main.bundleURL).appendingPathComponent("web")
        server = LocalHTTPServer(root: webRoot)
        guard let port = server.start(preferred: kDefaultPort) else {
            showFatal("Python Master 无法启动：本地服务端口不可用，请重新启动应用。")
            return true
        }

        let config = WKWebViewConfiguration()
        config.defaultWebpagePreferences.allowsContentJavaScript = true
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        config.websiteDataStore = .default()

        let frame = UIScreen.main.bounds
        webView = WKWebView(frame: frame, configuration: config)
        webView.uiDelegate = self
        webView.navigationDelegate = self
        webView.isOpaque = false
        webView.backgroundColor = kBgColor
        webView.scrollView.backgroundColor = kBgColor
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.scrollView.keyboardDismissMode = .interactive

        let vc = RootViewController()
        vc.webView = webView
        window = UIWindow(frame: frame)
        window?.backgroundColor = kBgColor
        window?.rootViewController = vc
        window?.makeKeyAndVisible()

        if let url = URL(string: "http://127.0.0.1:\(port)/index.html") {
            webView.load(URLRequest(url: url))
        }
        return true
    }

    private func showFatal(_ msg: String) {
        let label = UILabel()
        label.text = msg
        label.textColor = .white
        label.numberOfLines = 0
        label.textAlignment = .center
        label.frame = UIScreen.main.bounds.insetBy(dx: 32, dy: 0)
        label.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        let vc = UIViewController()
        vc.view.backgroundColor = kBgColor
        vc.view.addSubview(label)
        window = UIWindow(frame: UIScreen.main.bounds)
        window?.rootViewController = vc
        window?.makeKeyAndVisible()
    }

    // MARK: WKUIDelegate —— 头像上传走系统相册选择器（PHPicker 不需要相册权限）

    func webView(_ webView: WKWebView, runOpenPanelWith parameters: WKOpenPanelParameters, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping ([URL]?) -> Void) {
        pendingFileCompletion = completionHandler
        var cfg = PHPickerConfiguration()
        cfg.filter = .images
        cfg.selectionLimit = 1
        let picker = PHPickerViewController(configuration: cfg)
        picker.delegate = self
        var top = window?.rootViewController
        while let presented = top?.presentedViewController { top = presented }
        top?.present(picker, animated: true)
    }

    func picker(_ picker: PHPickerViewController, didFinishPicking results: [PHPickerResult]) {
        picker.dismiss(animated: true)
        guard let provider = results.first?.itemProvider, provider.canLoadObject(ofClass: UIImage.self) else {
            pendingFileCompletion?(nil)
            pendingFileCompletion = nil
            return
        }
        provider.loadObject(ofClass: UIImage.self) { [weak self] object, _ in
            DispatchQueue.main.async {
                guard let self = self else { return }
                defer { self.pendingFileCompletion = nil }
                guard let image = object as? UIImage, let data = image.jpegData(compressionQuality: 0.95) else {
                    self.pendingFileCompletion?(nil)
                    return
                }
                let url = FileManager.default.temporaryDirectory.appendingPathComponent("avatar-\(UUID().uuidString).jpg")
                do {
                    try data.write(to: url)
                    self.pendingFileCompletion?([url])
                } catch {
                    self.pendingFileCompletion?(nil)
                }
            }
        }
    }

    // MARK: WKNavigationDelegate

    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = navigationAction.request.url else { decisionHandler(.allow); return }
        if url.scheme == "http" || url.scheme == "https" {
            if let host = url.host, host == "127.0.0.1" || host == "localhost" {
                decisionHandler(.allow)
            } else {
                UIApplication.shared.open(url)
                decisionHandler(.cancel)
            }
            return
        }
        if url.scheme == "about" || url.scheme == "blob" || url.scheme == "data" {
            decisionHandler(.allow)
            return
        }
        UIApplication.shared.open(url)
        decisionHandler(.cancel)
    }

    /// 允许窗口内新开链接（当前页面加载）
    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration, for navigationAction: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let url = navigationAction.request.url {
            if let host = url.host, host == "127.0.0.1" || host == "localhost" {
                webView.load(URLRequest(url: url))
            } else if url.scheme == "http" || url.scheme == "https" {
                UIApplication.shared.open(url)
            }
        }
        return nil
    }
}
