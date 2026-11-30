# Выкладка на сайт

С 2026-11-30 сайт grammar.noeon.org обновляется автоматически: каждый push в ветку `main`
на GitHub запускает Cloudflare Workers Builds.

- Build: `npm run build:cloudflare`
- Deploy: `npx wrangler deploy --config cloudflare/wrangler.jsonc --keep-vars`
- Статус сборок: Cloudflare → Workers & Pages → grammar-noeon → Deployments / Build history.
- Ручной запуск при необходимости: те же две команды в корне проекта.
