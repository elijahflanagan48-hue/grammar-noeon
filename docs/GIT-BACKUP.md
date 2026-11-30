# Резервная копия и GitLab

GitHub заблокирован (ноябрь 2026), основной удалённый репозиторий теперь GitLab:
`https://gitlab.com/noeon-group/grammar-noeon` (remote `gitlab`).

- Автоотправка: macOS (launchd) отправляет все ветки и теги каждые 2 часа и после каждого коммита.
  Установка: `./scripts/install_autopush.sh`, выключение: `./scripts/install_autopush.sh remove`.
- Отправить сразу: `./scripts/push_now.sh`. Журнал: `~/Library/Logs/grammar-noeon-push.log`.
- Вход на GitLab: личный токен (write_repository) хранится в связке ключей macOS. Если срок токена истёк, создайте новый и выполните `git push gitlab main` вручную, Mac запомнит новый.
- Ветка `main` на GitLab защищена от принудительной записи (force push).
- Полная копия одним файлом: `backups/grammar-noeon-2026-11-30.bundle` (восстановление: `git clone backups/grammar-noeon-2026-11-30.bundle restored`).
- Cloudflare Artifacts как замена не используется: требует платный Workers Paid.
