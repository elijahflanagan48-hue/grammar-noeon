#!/bin/bash
# Отправляет все ветки и теги на GitLab. Безопасно запускать в любой момент.
cd "$(dirname "$0")/.." || exit 1
LOG="$HOME/Library/Logs/grammar-noeon-push.log"
mkdir -p "$(dirname "$LOG")"
LOCK=/tmp/grammar-noeon-push.lock
if ! mkdir "$LOCK" 2>/dev/null; then
  # другая отправка уже идёт (старый замок старше 10 минут снимаем)
  if [ -n "$(find "$LOCK" -maxdepth 0 -mmin +10 2>/dev/null)" ]; then rmdir "$LOCK" 2>/dev/null; mkdir "$LOCK" 2>/dev/null || exit 0; else exit 0; fi
fi
trap 'rmdir "$LOCK" 2>/dev/null' EXIT
export GIT_TERMINAL_PROMPT=0
{
  echo "=== $(date '+%Y-%m-%d %H:%M:%S') ==="
  /usr/bin/git push gitlab --all 2>&1 && /usr/bin/git push gitlab --tags 2>&1
} >> "$LOG" 2>&1
STATUS=$?
if [ -t 1 ]; then
  if [ $STATUS -eq 0 ]; then echo "Готово: всё отправлено на GitLab."; else echo "Не удалось отправить. Подробности: $LOG"; tail -5 "$LOG"; fi
fi
exit $STATUS
