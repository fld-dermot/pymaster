#!/bin/bash
# 构建 Python Master 桌面单机版（macOS .app）
# 用法：bash desktop/build.sh   → 产出 dist/Python Master.app
set -euo pipefail
DESKTOP_DIR="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$DESKTOP_DIR/.." && pwd)"
APP="$ROOT/dist/Python Master.app"
RES="$APP/Contents/Resources"
WEB="$RES/web"

# 1. 准备内置解释器（若缺失则从 CDN 下载 Pyodide 核心文件）
PYDIR="$DESKTOP_DIR/vendor/pyodide"
mkdir -p "$PYDIR"
for f in pyodide.js pyodide.asm.js pyodide.asm.wasm python_stdlib.zip pyodide-lock.json; do
  if [ ! -s "$PYDIR/$f" ]; then
    echo "下载 Pyodide: $f"
    curl -fsSL --retry 3 -o "$PYDIR/$f" "https://cdn.jsdelivr.net/pyodide/v0.28.3/full/$f"
  fi
done

# 2. 组装应用包目录
rm -rf "$APP"
mkdir -p "$APP/Contents/MacOS" "$WEB"
cp "$DESKTOP_DIR/Info.plist" "$APP/Contents/Info.plist"
cp "$DESKTOP_DIR/AppIcon.icns" "$RES/AppIcon.icns"
printf 'APPL????' > "$APP/Contents/PkgInfo"

# 3. 拷贝网页资源（与 GitHub Pages 同源的一套文件）
cp "$ROOT/index.html" "$WEB/"
cp -R "$ROOT/css" "$WEB/css"
cp -R "$ROOT/js" "$WEB/js"
mkdir -p "$WEB/data"
for f in curriculum.json quizzes.json reference.json; do cp "$ROOT/data/$f" "$WEB/data/"; done
rm -rf "$WEB/pyodide" && cp -R "$PYDIR" "$WEB/pyodide"

# 4. 编译原生外壳（Swift + WKWebView + 内置 HTTP 服务）
echo "编译 Swift 外壳…"
swiftc -O -o "$APP/Contents/MacOS/PyMaster" "$DESKTOP_DIR/main.swift" \
  -framework Cocoa -framework WebKit -framework Network -framework UniformTypeIdentifiers

# 5. 本机临时签名（Apple Silicon 上必须签名才能运行）
codesign --force --deep --sign - "$APP" >/dev/null 2>&1 || true

echo "已生成：$APP"
du -sh "$APP" | awk '{print "体积：" $1}'
