# V2fy

SaaS de estratégia para redes sociais de influenciadores e criadores de conteúdo.

O cliente vincula suas redes sociais (Instagram, Facebook, TikTok, X/Twitter, YouTube, Kwai etc.) e a plataforma analisa automaticamente conteúdo, comentários, curtidas, engajamento, alcance e melhores posts, gerando recomendações estratégicas.

## Como rodar

```bash
npm install
npm run dev
```

Abra http://localhost:3000.

## Arquitetura

- **Next.js 14 (App Router) + TypeScript + Tailwind CSS**
- `src/lib/platforms/types.ts` — contrato `PlatformConnector` que toda rede social implementa (perfil, posts, comentários, métricas).
- `src/lib/platforms/registry.ts` — registro de plataformas. Para adicionar uma nova rede, basta implementar o conector e registrá-lo aqui; o restante da aplicação não muda.
- `src/lib/platforms/mockData.ts` — dados simulados determinísticos (MVP). Ao integrar as APIs oficiais (Instagram Graph API, TikTok API, X API, YouTube Data API...), substitua apenas a implementação dos conectores.
- `src/lib/analysis.ts` — motor de insights: melhores posts, sentimento dos comentários e recomendações estratégicas.
- `src/lib/store.ts` — repositório de contas vinculadas e histórico de métricas: usa Supabase/Postgres quando `SUPABASE_URL`/`SUPABASE_KEY` estão configuradas (veja `.env.example`); sem elas, usa fallback em memória para desenvolvimento local.
- `supabase/migrations/` — schema do banco (`linked_accounts` e `account_metrics_history`). Aplique via SQL editor do Supabase ou `supabase db push`.
- `src/app/api/*` — API REST: plataformas disponíveis, vincular/desvincular contas e insights por conta.
- `src/app/dashboard/*` — dashboard: lista de contas, fluxo de vinculação e página de análise por conta.

## Próximos passos sugeridos

1. Autenticação de usuários (clientes do SaaS).
2. OAuth real por plataforma (Meta, TikTok, Google, X) nos conectores.
3. Coleta agendada de métricas (cron) para séries históricas.
