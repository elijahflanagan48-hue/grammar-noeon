#!/bin/bash
# Один раз: включает автоматическую отправку на GitLab (каждые 2 часа и после каждого коммита).
# Отключить: ./scripts/install_autopush.sh remove
set -e
cd "$(dirname "$0")/.."
REPO="$(pwd)"
PLIST="$HOME/Library/LaunchAgents/org.noeon.grammar-push.plist"
if [ "$1" = "remove" ]; then
  launchctl unload "$PLIST" 2>/dev/null || true
  rm -f "$PLIST"; echo "Автоотправка выключена."; exit 0
fi
chmod +x scripts/push_now.sh
mkdir -p "$HOME/Library/LaunchAgents"
cat > "$PLIST" <<P
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>org.noeon.grammar-push</string>
  <key>ProgramArguments</key><array><string>/bin/bash</string><string>$REPO/scripts/push_now.sh</string></array>
  <key>StartInterval</key><integer>7200</integer>
  <key>WatchPaths</key><array><string>$REPO/.git/logs/HEAD</string></array>
  <key>ThrottleInterval</key><integer>60</integer>
  <key>RunAtLoad</key><false/>
</dict></plist>
P
launchctl unload "$PLIST" 2>/dev/null || true
launchctl load "$PLIST"
echo "Готово: отправка на GitLab каждые 2 часа и после каждого коммита."
