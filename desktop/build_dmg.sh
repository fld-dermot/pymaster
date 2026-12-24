#!/bin/bash
# 打包 macOS 安装镜像（.dmg）：内含应用本体 + Applications 快捷方式，拖拽即安装
# 用法：bash desktop/build_dmg.sh  → 产出 dist/PythonMaster-<版本>-macOS.dmg
set -euo pipefail
DESKTOP_DIR="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$DESKTOP_DIR/.." && pwd)"
VERSION="1.0.0"
APP="$ROOT/dist/Python Master.app"
OUT="$ROOT/dist/PythonMaster-${VERSION}-macOS.dmg"
VOL_NAME="Python Master"

if [ ! -d "$APP" ]; then
  echo "未找到应用包，先执行应用构建…"
  bash "$DESKTOP_DIR/build.sh"
fi

STAGE="$(mktemp -d)"
cp -R "$APP" "$STAGE/"
ln -s /Applications "$STAGE/Applications"

rm -f "$OUT"
hdiutil create -volname "$VOL_NAME" -srcfolder "$STAGE" -ov -format UDZO -fs HFS+ "$OUT" >/dev/null
rm -rf "$STAGE"

echo "已生成：$OUT"
ls -lh "$OUT" | awk '{print "体积：" $5}'
shasum -a 256 "$OUT" | awk '{print "SHA256：" $1}'
