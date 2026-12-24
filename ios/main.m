// Python Master · iPad / iPhone 版（iPadOS / iOS 15+）
// 原生 WKWebView 窗口 + 内置 POSIX 本地 HTTP 服务（仅监听 127.0.0.1）
// 应用包内自带课程数据与 Pyodide 解释器，断网也能完整使用。

#import <UIKit/UIKit.h>
#import <WebKit/WebKit.h>
#import <PhotosUI/PhotosUI.h>
#import <UniformTypeIdentifiers/UniformTypeIdentifiers.h>
#include <sys/socket.h>
#include <netinet/in.h>
#include <arpa/inet.h>
#include <unistd.h>
#include <errno.h>
#include <signal.h>
#include <string.h>

static const uint16_t kDefaultPort = 17865;
static UIColor *PMBgColor(void) { return [UIColor colorWithRed:0.027 green:0.051 blue:0.110 alpha:1.0]; }

// MARK: - 内置 HTTP 服务器（只服务应用包内 web 目录）

@interface PMLocalServer : NSObject
@property (nonatomic, copy) NSString *root;
@property (nonatomic, assign) uint16_t port;
- (instancetype)initWithRoot:(NSString *)root;
- (uint16_t)startWithPreferredPort:(uint16_t)preferred;
@end

@implementation PMLocalServer {
    dispatch_queue_t _queue;
    int _listenFD;
}

- (instancetype)initWithRoot:(NSString *)root {
    if ((self = [super init])) {
        _root = [root stringByStandardizingPath];
        _queue = dispatch_queue_create("com.pymaster.ios.http", DISPATCH_QUEUE_SERIAL);
        _listenFD = -1;
    }
    return self;
}

- (uint16_t)startWithPreferredPort:(uint16_t)preferred {
    for (int offset = 0; offset < 40; offset++) {
        uint16_t port = (uint16_t)(preferred + offset);
        int fd = socket(AF_INET, SOCK_STREAM, 0);
        if (fd < 0) return 0;
        int one = 1;
        setsockopt(fd, SOL_SOCKET, SO_REUSEADDR, &one, sizeof(one));
        struct sockaddr_in addr;
        memset(&addr, 0, sizeof(addr));
        addr.sin_len = sizeof(addr);
        addr.sin_family = AF_INET;
        addr.sin_port = htons(port);
        addr.sin_addr.s_addr = htonl(INADDR_LOOPBACK);
        if (bind(fd, (struct sockaddr *)&addr, sizeof(addr)) < 0 || listen(fd, 64) < 0) {
            close(fd);
            continue;
        }
        _listenFD = fd;
        self.port = port;
        __weak typeof(self) weakSelf = self;
        dispatch_async(dispatch_get_global_queue(QOS_CLASS_USER_INITIATED, 0), ^{
            __strong typeof(weakSelf) self2 = weakSelf;
            if (self2) [self2 acceptLoop:fd];
        });
        return port;
    }
    return 0;
}

- (void)acceptLoop:(int)fd {
    for (;;) {
        int c = accept(fd, NULL, NULL);
        if (c < 0) {
            if (errno == EINTR || errno == ECONNABORTED) continue;
            break;
        }
        dispatch_async(dispatch_get_global_queue(QOS_CLASS_USER_INITIATED, 0), ^{
            @autoreleasepool {
                [self handleConn:c];
            }
        });
    }
    close(fd);
}

- (void)handleConn:(int)c {
    int one = 1;
    setsockopt(c, SOL_SOCKET, SO_NOSIGPIPE, &one, sizeof(one));
    struct timeval tv = { 15, 0 };
    setsockopt(c, SOL_SOCKET, SO_RCVTIMEO, &tv, sizeof(tv));
    setsockopt(c, SOL_SOCKET, SO_SNDTIMEO, &tv, sizeof(tv));

    NSMutableData *buf = [NSMutableData data];
    NSData *sep = [@"\r\n\r\n" dataUsingEncoding:NSASCIIStringEncoding];
    NSRange found = NSMakeRange(NSNotFound, 0);
    char tmp[8192];
    while (buf.length < 128 * 1024) {
        ssize_t n = recv(c, tmp, sizeof(tmp), 0);
        if (n <= 0) break;
        [buf appendBytes:tmp length:(NSUInteger)n];
        found = [buf rangeOfData:sep options:0 range:NSMakeRange(0, buf.length)];
        if (found.location != NSNotFound) break;
    }
    if (found.location == NSNotFound) {
        close(c);
        return;
    }
    NSString *head = [[NSString alloc] initWithData:[buf subdataWithRange:NSMakeRange(0, found.location)]
                                           encoding:NSASCIIStringEncoding];
    NSArray<NSString *> *lines = [head componentsSeparatedByString:@"\r\n"];
    NSArray<NSString *> *parts = [lines.firstObject componentsSeparatedByString:@" "];
    if (parts.count < 2) {
        close(c);
        return;
    }
    NSString *method = parts[0];
    NSString *target = parts[1];
    BOOL headOnly = [method isEqualToString:@"HEAD"];
    if (!headOnly && ![method isEqualToString:@"GET"]) {
        [self sendConn:c status:@"405 Method Not Allowed" mime:@"text/plain; charset=utf-8"
                  body:[@"Method Not Allowed" dataUsingEncoding:NSUTF8StringEncoding] headOnly:NO];
        return;
    }

    NSString *path = target;
    NSRange cut = [path rangeOfString:@"?"];
    if (cut.location != NSNotFound) path = [path substringToIndex:cut.location];
    cut = [path rangeOfString:@"#"];
    if (cut.location != NSNotFound) path = [path substringToIndex:cut.location];
    path = path.stringByRemovingPercentEncoding ?: path;
    while ([path hasPrefix:@"/"]) path = [path substringFromIndex:1];
    if (path.length == 0) path = @"index.html";
    if ([path hasSuffix:@"/"]) path = [path stringByAppendingString:@"index.html"];

    NSString *full = [[self.root stringByAppendingPathComponent:path] stringByStandardizingPath];
    NSString *rootPrefix = [self.root stringByAppendingString:@"/"];
    if (![full isEqualToString:self.root] && ![full hasPrefix:rootPrefix]) {
        [self sendConn:c status:@"403 Forbidden" mime:@"text/plain; charset=utf-8"
                  body:[@"Forbidden" dataUsingEncoding:NSUTF8StringEncoding] headOnly:headOnly];
        return;
    }
    BOOL isDir = NO;
    if ([[NSFileManager defaultManager] fileExistsAtPath:full isDirectory:&isDir] && isDir) {
        full = [full stringByAppendingPathComponent:@"index.html"];
    }
    NSData *data = [NSData dataWithContentsOfFile:full];
    if (!data) {
        [self sendConn:c status:@"404 Not Found" mime:@"text/plain; charset=utf-8"
                  body:[@"Not Found" dataUsingEncoding:NSUTF8StringEncoding] headOnly:headOnly];
        return;
    }
    [self sendConn:c status:@"200 OK" mime:[self mimeForPath:full] body:data headOnly:headOnly];
}

- (void)sendConn:(int)c status:(NSString *)status mime:(NSString *)mime body:(NSData *)body headOnly:(BOOL)headOnly {
    NSString *header = [NSString stringWithFormat:
        @"HTTP/1.1 %@\r\nContent-Type: %@\r\nContent-Length: %lu\r\nCache-Control: no-cache\r\nConnection: close\r\n\r\n",
        status, mime, (unsigned long)body.length];
    NSMutableData *out = [[header dataUsingEncoding:NSUTF8StringEncoding] mutableCopy];
    if (!headOnly) [out appendData:body];
    const char *p = out.bytes;
    size_t left = out.length;
    while (left > 0) {
        ssize_t n = send(c, p, left, 0);
        if (n <= 0) {
            if (n < 0 && errno == EINTR) continue;
            break;
        }
        p += n;
        left -= (size_t)n;
    }
    shutdown(c, SHUT_WR);
    close(c);
}

- (NSString *)mimeForPath:(NSString *)path {
    NSString *ext = path.pathExtension.lowercaseString;
    NSDictionary<NSString *, NSString *> *map = @{
        @"html": @"text/html; charset=utf-8", @"htm": @"text/html; charset=utf-8",
        @"js": @"text/javascript; charset=utf-8", @"mjs": @"text/javascript; charset=utf-8",
        @"css": @"text/css; charset=utf-8", @"json": @"application/json; charset=utf-8",
        @"map": @"application/json; charset=utf-8", @"wasm": @"application/wasm",
        @"zip": @"application/zip", @"svg": @"image/svg+xml", @"png": @"image/png",
        @"jpg": @"image/jpeg", @"jpeg": @"image/jpeg", @"webp": @"image/webp",
        @"ico": @"image/x-icon", @"txt": @"text/plain; charset=utf-8",
    };
    return map[ext] ?: @"application/octet-stream";
}

@end

// MARK: - 应用委托

@interface PMAppDelegate : UIResponder <UIApplicationDelegate, WKUIDelegate, WKNavigationDelegate, PHPickerViewControllerDelegate>
@property (nonatomic, strong) UIWindow *window;
@property (nonatomic, strong) WKWebView *webView;
@property (nonatomic, strong) PMLocalServer *server;
@property (nonatomic, copy) void (^pendingFileCompletion)(NSArray<NSURL *> * _Nullable);
@end

@implementation PMAppDelegate

- (BOOL)application:(UIApplication *)application didFinishLaunchingWithOptions:(NSDictionary<UIApplicationLaunchOptionsKey, id> *)launchOptions {
    NSString *res = [NSBundle mainBundle].resourcePath ?: [NSBundle mainBundle].bundlePath;
    NSString *webRoot = [res stringByAppendingPathComponent:@"web"];
    self.server = [[PMLocalServer alloc] initWithRoot:webRoot];
    uint16_t port = [self.server startWithPreferredPort:kDefaultPort];
    if (port == 0) {
        [self showFatal:@"Python Master 无法启动：本地服务端口不可用，请重新打开应用。"];
        return YES;
    }

    WKWebViewConfiguration *cfg = [[WKWebViewConfiguration alloc] init];
    cfg.defaultWebpagePreferences.allowsContentJavaScript = YES;
    cfg.allowsInlineMediaPlayback = YES;
    cfg.mediaTypesRequiringUserActionForPlayback = WKAudiovisualMediaTypeNone;
    cfg.websiteDataStore = [WKWebsiteDataStore defaultDataStore];

    CGRect screen = UIScreen.mainScreen.bounds;
    self.webView = [[WKWebView alloc] initWithFrame:screen configuration:cfg];
    self.webView.UIDelegate = self;
    self.webView.navigationDelegate = self;
    self.webView.opaque = NO;
    self.webView.backgroundColor = PMBgColor();
    self.webView.scrollView.backgroundColor = PMBgColor();
    self.webView.scrollView.contentInsetAdjustmentBehavior = UIScrollViewContentInsetAdjustmentNever;
    self.webView.scrollView.keyboardDismissMode = UIScrollViewKeyboardDismissModeInteractive;
    self.webView.translatesAutoresizingMaskIntoConstraints = NO;

    UIViewController *vc = [[UIViewController alloc] init];
    vc.view.backgroundColor = PMBgColor();
    [vc.view addSubview:self.webView];
    UILayoutGuide *safe = vc.view.safeAreaLayoutGuide;
    [NSLayoutConstraint activateConstraints:@[
        [self.webView.leadingAnchor constraintEqualToAnchor:safe.leadingAnchor],
        [self.webView.trailingAnchor constraintEqualToAnchor:safe.trailingAnchor],
        [self.webView.topAnchor constraintEqualToAnchor:safe.topAnchor],
        [self.webView.bottomAnchor constraintEqualToAnchor:safe.bottomAnchor],
    ]];

    self.window = [[UIWindow alloc] initWithFrame:screen];
    self.window.backgroundColor = PMBgColor();
    self.window.rootViewController = vc;
    [self.window makeKeyAndVisible];

    NSString *url = [NSString stringWithFormat:@"http://127.0.0.1:%u/index.html", (unsigned)port];
    [self.webView loadRequest:[NSURLRequest requestWithURL:[NSURL URLWithString:url]]];
    return YES;
}

- (void)showFatal:(NSString *)msg {
    UILabel *label = [[UILabel alloc] initWithFrame:CGRectInset(UIScreen.mainScreen.bounds, 32, 0)];
    label.text = msg;
    label.textColor = UIColor.whiteColor;
    label.numberOfLines = 0;
    label.textAlignment = NSTextAlignmentCenter;
    label.autoresizingMask = UIViewAutoresizingFlexibleWidth | UIViewAutoresizingFlexibleHeight;
    UIViewController *vc = [[UIViewController alloc] init];
    vc.view.backgroundColor = PMBgColor();
    [vc.view addSubview:label];
    self.window = [[UIWindow alloc] initWithFrame:UIScreen.mainScreen.bounds];
    self.window.rootViewController = vc;
    [self.window makeKeyAndVisible];
}

// MARK: WKUIDelegate —— 头像上传走系统相册选择器（PHPicker 不需要相册权限）

- (void)webView:(WKWebView *)webView
    runOpenPanelWithParameters:(WKOpenPanelParameters *)parameters
         initiatedByFrame:(WKFrameInfo *)frame
        completionHandler:(void (^)(NSArray<NSURL *> * _Nullable))completionHandler {
    self.pendingFileCompletion = completionHandler;
    PHPickerConfiguration *cfg = [[PHPickerConfiguration alloc] init];
    cfg.filter = [PHPickerFilter imagesFilter];
    cfg.selectionLimit = 1;
    PHPickerViewController *picker = [[PHPickerViewController alloc] initWithConfiguration:cfg];
    picker.delegate = self;
    UIViewController *top = self.window.rootViewController;
    while (top.presentedViewController) top = top.presentedViewController;
    [top presentViewController:picker animated:YES completion:nil];
}

- (void)picker:(PHPickerViewController *)picker didFinishPicking:(NSArray<PHPickerResult *> *)results {
    [picker dismissViewControllerAnimated:YES completion:nil];
    void (^done)(NSArray<NSURL *> *) = self.pendingFileCompletion;
    self.pendingFileCompletion = nil;
    if (!done) return;
    if (results.count == 0) {
        done(nil);
        return;
    }
    NSItemProvider *provider = results.firstObject.itemProvider;
    if (![provider canLoadObjectOfClass:[UIImage class]]) {
        done(nil);
        return;
    }
    [provider loadObjectOfClass:[UIImage class] completionHandler:^(id<NSItemProviderReading> object, NSError *error) {
        dispatch_async(dispatch_get_main_queue(), ^{
            UIImage *img = (UIImage *)object;
            NSData *data = img ? UIImageJPEGRepresentation(img, 0.95) : nil;
            if (!data) {
                done(nil);
                return;
            }
            NSString *tmp = [NSTemporaryDirectory() stringByAppendingPathComponent:
                [NSString stringWithFormat:@"avatar-%@.jpg", NSUUID.UUID.UUIDString]];
            if ([data writeToFile:tmp atomically:YES]) {
                done(@[[NSURL fileURLWithPath:tmp]]);
            } else {
                done(nil);
            }
        });
    }];
}

// MARK: WKNavigationDelegate

- (void)webView:(WKWebView *)webView
    decidePolicyForNavigationAction:(WKNavigationAction *)navigationAction
    decisionHandler:(void (^)(WKNavigationActionPolicy))decisionHandler {
    NSURL *url = navigationAction.request.URL;
    if (!url) {
        decisionHandler(WKNavigationActionPolicyAllow);
        return;
    }
    NSString *scheme = url.scheme.lowercaseString;
    if ([scheme isEqualToString:@"http"] || [scheme isEqualToString:@"https"]) {
        NSString *host = url.host;
        if ([host isEqualToString:@"127.0.0.1"] || [host isEqualToString:@"localhost"]) {
            decisionHandler(WKNavigationActionPolicyAllow);
        } else {
            [UIApplication.sharedApplication openURL:url options:@{} completionHandler:nil];
            decisionHandler(WKNavigationActionPolicyCancel);
        }
        return;
    }
    if ([scheme isEqualToString:@"about"] || [scheme isEqualToString:@"blob"] || [scheme isEqualToString:@"data"]) {
        decisionHandler(WKNavigationActionPolicyAllow);
        return;
    }
    [UIApplication.sharedApplication openURL:url options:@{} completionHandler:nil];
    decisionHandler(WKNavigationActionPolicyCancel);
}

- (WKWebView *)webView:(WKWebView *)webView
    createWebViewWithConfiguration:(WKWebViewConfiguration *)configuration
    forNavigationAction:(WKNavigationAction *)navigationAction
    windowFeatures:(WKWindowFeatures *)windowFeatures {
    NSURL *url = navigationAction.request.URL;
    if (url) {
        NSString *host = url.host;
        if ([host isEqualToString:@"127.0.0.1"] || [host isEqualToString:@"localhost"]) {
            [webView loadRequest:navigationAction.request];
        } else if ([url.scheme isEqualToString:@"http"] || [url.scheme isEqualToString:@"https"]) {
            [UIApplication.sharedApplication openURL:url options:@{} completionHandler:nil];
        }
    }
    return nil;
}

@end

// MARK: - 入口

int main(int argc, char *argv[]) {
    signal(SIGPIPE, SIG_IGN);
    @autoreleasepool {
        return UIApplicationMain(argc, argv, nil, NSStringFromClass([PMAppDelegate class]));
    }
}
