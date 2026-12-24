import plistlib
import sys

info_path, partial_path = sys.argv[1], sys.argv[2]
with open(info_path, "rb") as f:
    info = plistlib.load(f)
with open(partial_path, "rb") as f:
    part = plistlib.load(f)
info.update(part)
with open(info_path, "wb") as f:
    plistlib.dump(info, f)
print("merged keys:", sorted(part.keys()))
