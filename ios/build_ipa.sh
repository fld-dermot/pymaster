#!/bin/bash
# 构建 iPadOS / iOS 未签名 IPA（本地交叉编译，无需安装 Xcode）
# 依赖：命令行工具（clang / sips / codesign / zip）+ theos 的 iPhoneOS SDK
# 用法：bash ios/build_ipa.sh  → 产出 dist/PythonMaster-iPadOS-<版本>.ipa
set -euo pipefail
IOS_DIR="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$IOS_DIR/.." && pwd)"
VERSION="1.0.0"
SDK="${IOS_SDK_DIR:-$IOS_DIR/vendor/iPhoneOS16.5.sdk}"
OUT="$ROOT/dist/PythonMaster-iPadOS-${VERSION}.ipa"
BUILD="$ROOT/build-ios"
APP="$BUILD/Payload/PythonMaster.app"

# 1. 检查 iOS SDK
if [ ! -d "$SDK/System/Library/Frameworks/UIKit.framework" ]; then
  echo "未找到 iOS SDK：$SDK"
  echo "请先准备 SDK（开源 theos 提取自 Xcode 的 iPhoneOS SDK）："
  echo "  git clone --filter=blob:none --no-checkout --depth 1 git@github.com:theos/sdks.git /tmp/theos-sdks"
  echo "  cd /tmp/theos-sdks && git sparse-checkout init --cone && git sparse-checkout set iPhoneOS16.5.sdk && git checkout"
  echo "  mkdir -p \"$IOS_DIR/vendor\" && cp -R /tmp/theos-sdks/iPhoneOS16.5.sdk \"$IOS_DIR/vendor/\""
  exit 1
fi

# 2. 内置 Pyodide 解释器（优先复用桌面版缓存，否则下载）
PYSRC="$ROOT/desktop/vendor/pyodide"
mkdir -p "$PYSRC"
for f in pyodide.js pyodide.asm.js pyodide.asm.wasm python_stdlib.zip pyodide-lock.json; do
  if [ ! -s "$PYSRC/$f" ]; then
    echo "下载 Pyodide: $f"
    curl -fsSL --retry 3 -o "$PYSRC/$f" "https://cdn.jsdelivr.net/pyodide/v0.28.3/full/$f"
  fi
done

# 3. 组装应用包
rm -rf "$BUILD"
mkdir -p "$APP/web/data" "$APP/web/pyodide"
cp "$ROOT/index.html" "$APP/web/"
cp -R "$ROOT/css" "$ROOT/js" "$APP/web/"
for f in curriculum.json quizzes.json reference.json; do cp "$ROOT/data/$f" "$APP/web/data/"; done
cp "$PYSRC/"*.js "$PYSRC/"*.wasm "$PYSRC/"*.zip "$PYSRC/"*.json "$APP/web/pyodide/"
cp "$IOS_DIR/Info.plist" "$APP/Info.plist"
printf 'APPL????' > "$APP/PkgInfo"

# 应用图标：由 1024 原图缩放生成 legacy 图标集
ICON="$IOS_DIR/AppIcon-1024.png"
gen_icon() { sips -z "$2" "$2" "$ICON" --out "$APP/$1" >/dev/null; }
gen_icon "Icon-60@2x.png" 120
gen_icon "Icon-60@3x.png" 180
gen_icon "Icon-76.png" 76
gen_icon "Icon-76@2x.png" 152
gen_icon "Icon-83.5@2x.png" 167

# 4. 编译 arm64 可执行文件（Objective-C，目标 iOS 15.0）
echo "编译 arm64 可执行文件…"
CLANG="$(xcrun --find clang)"
"$CLANG" -arch arm64 -target arm64-apple-ios15.0 -isysroot "$SDK" \
  -fobjc-arc -O2 -Wall -Wno-deprecated-declarations \
  -F"$SDK/System/Library/Frameworks" -F"$SDK/System/Cryptexes/OS/System/Library/Frameworks" \
  -F"$SDK/System/Library/PrivateFrameworks" \
  -F"$SDK/System/Library/PrivateFrameworks" \
  -I"$SDK/usr/include" \
  -framework UIKit -framework Foundation -framework WebKit -framework PhotosUI \
  -framework CoreGraphics -framework CoreFoundation -framework QuartzCore \
  "$IOS_DIR/main.m" -o "$APP/PythonMaster"

# 5. 临时签名（侧载安装时由签名工具重签）
codesign --force --sign - --timestamp=none "$APP" >/dev/null 2>&1 || true

# 6. 打包 IPA（Payload/PythonMaster.app 结构）
mkdir -p "$ROOT/dist"
rm -f "$OUT"
(cd "$BUILD" && zip -qry "$OUT" Payload)

echo "已生成：$OUT"
ls -lh "$OUT" | awk '{print "体积：" $5}'
shasum -a 256 "$OUT" | awk '{print "SHA256：" $1}'
