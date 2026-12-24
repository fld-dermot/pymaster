iOS SDK 准备（仅首次构建需要；SDK 来自开源项目 theos/sdks，不入库）

1) 浅克隆（只取目录树，不下载文件内容）：
   git clone --filter=blob:none --no-checkout --depth 1 git@github.com:theos/sdks.git /tmp/theos-sdks
   cd /tmp/theos-sdks
   git sparse-checkout init --no-cone

2) 把下面这段写入 /tmp/theos-sdks/.git/info/sparse-checkout ：

--- 8< ---
/iPhoneOS16.5.sdk/SDKSettings.*
/iPhoneOS16.5.sdk/Entitlements.plist
/iPhoneOS16.5.sdk/System/Library/Frameworks/UIKit.framework/
/iPhoneOS16.5.sdk/System/Library/Frameworks/Foundation.framework/
/iPhoneOS16.5.sdk/System/Library/Frameworks/PhotosUI.framework/
/iPhoneOS16.5.sdk/System/Library/Frameworks/Photos.framework/
/iPhoneOS16.5.sdk/System/Library/Frameworks/CoreGraphics.framework/
/iPhoneOS16.5.sdk/System/Library/Frameworks/CoreFoundation.framework/
/iPhoneOS16.5.sdk/System/Library/Frameworks/QuartzCore.framework/
/iPhoneOS16.5.sdk/System/Library/Frameworks/CoreLocation.framework/
/iPhoneOS16.5.sdk/System/Library/Frameworks/CoreImage.framework/
/iPhoneOS16.5.sdk/System/Library/Frameworks/CoreText.framework/
/iPhoneOS16.5.sdk/System/Library/Frameworks/CoreMedia.framework/
/iPhoneOS16.5.sdk/System/Library/Frameworks/CoreVideo.framework/
/iPhoneOS16.5.sdk/System/Library/Frameworks/ImageIO.framework/
/iPhoneOS16.5.sdk/System/Library/Frameworks/UniformTypeIdentifiers.framework/
/iPhoneOS16.5.sdk/System/Library/Frameworks/AVFoundation.framework/
/iPhoneOS16.5.sdk/System/Library/Frameworks/AVFAudio.framework/
/iPhoneOS16.5.sdk/System/Library/Frameworks/AudioToolbox.framework/
/iPhoneOS16.5.sdk/System/Library/Frameworks/AudioToolboxCore.framework/
/iPhoneOS16.5.sdk/System/Library/Frameworks/CoreAudio.framework/
/iPhoneOS16.5.sdk/System/Library/Frameworks/CoreAudioTypes.framework/
/iPhoneOS16.5.sdk/System/Library/Frameworks/CoreMIDI.framework/
/iPhoneOS16.5.sdk/System/Library/Frameworks/CoreHaptics.framework/
/iPhoneOS16.5.sdk/System/Library/Frameworks/MediaToolbox.framework/
/iPhoneOS16.5.sdk/System/Library/Frameworks/Metal.framework/
/iPhoneOS16.5.sdk/System/Library/Frameworks/OpenGLES.framework/
/iPhoneOS16.5.sdk/System/Library/Frameworks/Security.framework/
/iPhoneOS16.5.sdk/System/Library/Frameworks/MobileCoreServices.framework/
/iPhoneOS16.5.sdk/System/Library/Frameworks/FileProvider.framework/
/iPhoneOS16.5.sdk/System/Library/Frameworks/SafariServices.framework/
/iPhoneOS16.5.sdk/System/Library/Frameworks/Accelerate.framework/
/iPhoneOS16.5.sdk/System/Library/Frameworks/SystemConfiguration.framework/
/iPhoneOS16.5.sdk/System/Library/Frameworks/IOSurface.framework/
/iPhoneOS16.5.sdk/System/Library/Frameworks/CFNetwork.framework/
/iPhoneOS16.5.sdk/System/Library/Frameworks/JavaScriptCore.framework/
/iPhoneOS16.5.sdk/System/Library/Frameworks/CoreServices.framework/
/iPhoneOS16.5.sdk/System/Library/Frameworks/UserNotifications.framework/
/iPhoneOS16.5.sdk/System/Library/Frameworks/Intents.framework/
/iPhoneOS16.5.sdk/System/Library/PrivateFrameworks/
/iPhoneOS16.5.sdk/System/Cryptexes/OS/System/Library/Frameworks/WebKit.framework/
/iPhoneOS16.5.sdk/usr/lib/
/iPhoneOS16.5.sdk/usr/include/
!/iPhoneOS16.5.sdk/usr/include/c++/
!/iPhoneOS16.5.sdk/usr/lib/swift/
--- >8 ---

3) 检出并放入项目：
   git sparse-checkout reapply
   cp -R /tmp/theos-sdks/iPhoneOS16.5.sdk "<项目>/ios/vendor/"

4) 在项目根目录执行：bash ios/build_ipa.sh
