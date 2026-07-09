#!/bin/sh
# Audio Output Switcher — uninstaller (POSIX sh; works with sh/dash/bash)
set -eu

UUID="audio-output-switcher@mehmetnuri.github.io"
EXT_DIR="$HOME/.local/share/gnome-shell/extensions/$UUID"

echo "==> Uninstalling: $UUID"

if gnome-extensions disable "$UUID" 2>/dev/null; then
    echo "==> Disabled"
else
    echo "==> Already disabled or not registered"
fi

if [ -d "$EXT_DIR" ]; then
    rm -rf "$EXT_DIR"
    echo "==> Removed: $EXT_DIR"
else
    echo "==> Nothing to remove at: $EXT_DIR"
fi

echo "==> Done"
if [ "${XDG_SESSION_TYPE:-}" = "wayland" ]; then
    echo "    If the entry still lingers, log out and back in."
else
    echo "    If the entry still lingers: Alt+F2 -> r -> Enter"
fi
