// Python Master 桌面单机版（macOS）
// 原生 WKWebView 窗口 + 内置本地静态服务器（仅监听 127.0.0.1，随机可选端口）
// 应用包内自带课程数据、字体样式与 Pyodide 解释器，断网也能完整使用。

import Cocoa
import WebKit
import Network
import UniformTypeIdentifiers

let kDefaultPort: UInt16 = 17865
let kAppTitle = "Python Master · Python 大师成长计划"

// MARK: - 内置 HTTP 服务器（只服务应用包内 web 目录）

final class LocalHTTPServer {
    let root: URL
    private let queue = DispatchQueue(label: "com.pymaster.http", qos: .userInitiated)
    private var listener: NWListener?
    private(set) var port: UInt16 = 0

    init(root: URL) {
        self.root = root.standardizedFileURL
    }

    /// 优先使用固定端口以保持 localStorage 同源；被占用时顺延尝试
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
        l.newConnectionHandler = { [weak self] conn in
            self?.accept(conn)
        }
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
        case "woff2": return "font/woff2"
        case "woff": return "font/woff"
        case "ttf": return "font/ttf"
        case "txt", "md": return "text/plain; charset=utf-8"
        default: return "application/octet-stream"
        }
    }
}

// MARK: - 应用委托

final class AppDelegate: NSObject, NSApplicationDelegate, WKUIDelegate, WKNavigationDelegate {
    var window: NSWindow!
    var webView: WKWebView!
    var server: LocalHTTPServer!

    func applicationDidFinishLaunching(_ notification: Notification) {
        buildMenu()

        let webRoot = resolveWebRoot()
        server = LocalHTTPServer(root: webRoot)
        guard let port = server.start(preferred: kDefaultPort) else {
            let alert = NSAlert()
            alert.messageText = "Python Master 无法启动"
            alert.informativeText = "本地服务端口被占用，或应用包内资源缺失。请退出后重试，或重新安装应用。"
            alert.runModal()
            NSApp.terminate(nil)
            return
        }

        let config = WKWebViewConfiguration()
        config.websiteDataStore = .default()
        config.defaultWebpagePreferences.allowsContentJavaScript = true
        config.mediaTypesRequiringUserActionForPlayback = []
        config.preferences.setValue(true, forKey: "developerExtrasEnabled")

        let rect = NSRect(x: 0, y: 0, width: 1400, height: 900)
        window = NSWindow(contentRect: rect, styleMask: [.titled, .closable, .miniaturizable, .resizable], backing: .buffered, defer: false)
        window.title = kAppTitle
        window.minSize = NSSize(width: 1000, height: 660)
        window.appearance = NSAppearance(named: .darkAqua)
        window.backgroundColor = NSColor(srgbRed: 0.027, green: 0.051, blue: 0.11, alpha: 1)
        window.isReleasedWhenClosed = false
        window.setFrameAutosaveName("PyMasterMainWindow")
        window.center()

        webView = WKWebView(frame: window.contentView!.bounds, configuration: config)
        webView.autoresizingMask = [.width, .height]
        webView.uiDelegate = self
        webView.navigationDelegate = self
        webView.setValue(false, forKey: "drawsBackground")
        window.contentView!.addSubview(webView)

        window.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)

        if let url = URL(string: "http://127.0.0.1:\(port)/index.html") {
            webView.load(URLRequest(url: url))
        }
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { true }

    func applicationSupportsSecureRestorableState(_ app: NSApplication) -> Bool { true }

    func applicationShouldHandleReopen(_ sender: NSApplication, hasVisibleWindows flag: Bool) -> Bool {
        if !flag { window.makeKeyAndOrderFront(nil) }
        return true
    }

    /// 定位应用包内 web 资源目录（开发模式下回退到可执行文件旁的 web/ 或项目根目录）
    private func resolveWebRoot() -> URL {
        var candidates: [URL] = []
        if let res = Bundle.main.resourceURL {
            candidates.append(res.appendingPathComponent("web"))
        }
        let exe = URL(fileURLWithPath: CommandLine.arguments[0]).resolvingSymlinksInPath()
        let exeDir = exe.deletingLastPathComponent()
        candidates.append(exeDir.appendingPathComponent("web"))
        candidates.append(exeDir.appendingPathComponent("../../../web"))
        candidates.append(exeDir.appendingPathComponent("../../../"))
        for c in candidates {
            if FileManager.default.fileExists(atPath: c.appendingPathComponent("index.html").path) {
                return c.standardizedFileURL
            }
        }
        return candidates.first ?? exeDir
    }

    // MARK: 菜单（保证 WKWebView 内输入框的复制粘贴、退出、重载等快捷键可用）

    private func buildMenu() {
        let mainMenu = NSMenu()

        let appItem = NSMenuItem()
        mainMenu.addItem(appItem)
        let appMenu = NSMenu()
        appMenu.addItem(withTitle: "关于 Python Master", action: #selector(NSApplication.orderFrontStandardAboutPanel(_:)), keyEquivalent: "")
        appMenu.addItem(.separator())
        appMenu.addItem(withTitle: "隐藏 Python Master", action: #selector(NSApplication.hide(_:)), keyEquivalent: "h")
        let hideOthers = NSMenuItem(title: "隐藏其他", action: #selector(NSApplication.hideOtherApplications(_:)), keyEquivalent: "h")
        hideOthers.keyEquivalentModifierMask = [.command, .option]
        appMenu.addItem(hideOthers)
        appMenu.addItem(withTitle: "全部显示", action: #selector(NSApplication.unhideAllApplications(_:)), keyEquivalent: "")
        appMenu.addItem(.separator())
        appMenu.addItem(withTitle: "退出 Python Master", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
        appItem.submenu = appMenu

        let editItem = NSMenuItem()
        mainMenu.addItem(editItem)
        let editMenu = NSMenu(title: "编辑")
        editMenu.addItem(withTitle: "撤销", action: Selector(("undo:")), keyEquivalent: "z")
        let redo = NSMenuItem(title: "重做", action: Selector(("redo:")), keyEquivalent: "z")
        redo.keyEquivalentModifierMask = [.command, .shift]
        editMenu.addItem(redo)
        editMenu.addItem(.separator())
        editMenu.addItem(withTitle: "剪切", action: #selector(NSText.cut(_:)), keyEquivalent: "x")
        editMenu.addItem(withTitle: "拷贝", action: #selector(NSText.copy(_:)), keyEquivalent: "c")
        editMenu.addItem(withTitle: "粘贴", action: #selector(NSText.paste(_:)), keyEquivalent: "v")
        editMenu.addItem(withTitle: "全选", action: #selector(NSText.selectAll(_:)), keyEquivalent: "a")
        editItem.submenu = editMenu

        let viewItem = NSMenuItem()
        mainMenu.addItem(viewItem)
        let viewMenu = NSMenu(title: "显示")
        viewMenu.addItem(withTitle: "重新载入", action: #selector(reloadPage), keyEquivalent: "r")
        viewMenu.addItem(.separator())
        let zoomIn = NSMenuItem(title: "放大", action: #selector(zoomInPage), keyEquivalent: "+")
        viewMenu.addItem(zoomIn)
        let zoomOut = NSMenuItem(title: "缩小", action: #selector(zoomOutPage), keyEquivalent: "-")
        viewMenu.addItem(zoomOut)
        viewMenu.addItem(withTitle: "实际大小", action: #selector(resetZoom), keyEquivalent: "0")
        viewMenu.addItem(.separator())
        let full = NSMenuItem(title: "进入全屏幕", action: #selector(NSWindow.toggleFullScreen(_:)), keyEquivalent: "f")
        full.keyEquivalentModifierMask = [.command, .control]
        viewMenu.addItem(full)
        viewItem.submenu = viewMenu

        let winItem = NSMenuItem()
        mainMenu.addItem(winItem)
        let winMenu = NSMenu(title: "窗口")
        winMenu.addItem(withTitle: "最小化", action: #selector(NSWindow.performMiniaturize(_:)), keyEquivalent: "m")
        winMenu.addItem(withTitle: "缩放", action: #selector(NSWindow.performZoom(_:)), keyEquivalent: "")
        winMenu.addItem(.separator())
        winMenu.addItem(withTitle: "关闭窗口", action: #selector(NSWindow.performClose(_:)), keyEquivalent: "w")
        winItem.submenu = winMenu

        NSApp.mainMenu = mainMenu
    }

    @objc private func reloadPage() { webView.reload() }
    @objc private func zoomInPage() { webView.pageZoom = min(2.0, webView.pageZoom + 0.1) }
    @objc private func zoomOutPage() { webView.pageZoom = max(0.6, webView.pageZoom - 0.1) }
    @objc private func resetZoom() { webView.pageZoom = 1.0 }

    // MARK: WKUIDelegate

    /// 头像上传：弹出系统文件选择框（网页里的 <input type=file> 在 WKWebView 中需要原生接管）
    func webView(_ webView: WKWebView, runOpenPanelWith parameters: WKOpenPanelParameters, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping ([URL]?) -> Void) {
        let panel = NSOpenPanel()
        panel.canChooseFiles = true
        panel.canChooseDirectories = parameters.allowsDirectories
        panel.allowsMultipleSelection = parameters.allowsMultipleSelection
        panel.allowedContentTypes = [.image]
        panel.message = "选择一张照片作为头像"
        panel.prompt = "选择"
        panel.beginSheetModal(for: window) { resp in
            completionHandler(resp == .OK ? panel.urls : nil)
        }
    }

    // MARK: WKNavigationDelegate

    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = navigationAction.request.url else { decisionHandler(.allow); return }
        if url.scheme == "http" || url.scheme == "https" {
            if let host = url.host, host == "127.0.0.1" || host == "localhost" {
                decisionHandler(.allow)
            } else {
                // 外部链接交给系统默认浏览器打开
                NSWorkspace.shared.open(url)
                decisionHandler(.cancel)
            }
            return
        }
        if url.scheme == "about" || url.scheme == "blob" || url.scheme == "data" {
            decisionHandler(.allow)
            return
        }
        NSWorkspace.shared.open(url)
        decisionHandler(.cancel)
    }

    /// 允许 target=_blank（若有）在当前窗口打开
    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration, for navigationAction: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let url = navigationAction.request.url {
            if let host = url.host, host == "127.0.0.1" || host == "localhost" {
                webView.load(URLRequest(url: url))
            } else if url.scheme == "http" || url.scheme == "https" {
                NSWorkspace.shared.open(url)
            }
        }
        return nil
    }
}

// MARK: - 启动

let app = NSApplication.shared
let appDelegate = AppDelegate()
app.delegate = appDelegate
app.setActivationPolicy(.regular)
app.run()
