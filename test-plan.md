# V2fy MVP Test Plan (PR #1)

App at http://localhost:3000 (dev server running). Record UI flows; API sanity via shell.

## T1: Landing page renders
- Open `/`. Pass: pt-BR hero text, CTA buttons linking to /dashboard and /dashboard/connect ("Vincular redes sociais").

## T2: Dashboard empty state
- Open /dashboard with no accounts. Pass: empty state message and link to connect page ("+ Vincular rede").

## T3: Connect flow + validation
- On /dashboard/connect: verify 6 platforms listed (Instagram, Facebook, TikTok, X, YouTube, Kwai).
- Click "Vincular e analisar" without selecting anything. Pass: red error "Selecione a plataforma e informe o @usuário."
- Select Instagram, type @meuperfil, click "Vincular e analisar". Pass: redirect to /dashboard showing account card with @meuperfil / Instagram.

## T4: Analysis page
- Click "Ver análise" on the card. Pass: /dashboard/[accountId] shows metrics grid (seguidores, crescimento, engajamento, alcance, impressões, médias, melhores horários), recomendações list, sentiment bar, top posts table, recent comments.

## T5: Unlink
- Back on /dashboard, click "Desvincular". Pass: card removed, empty state returns.

## T6: API sanity (shell)
- GET /api/platforms → 200 with 6 platforms.
- POST /api/accounts {"platform":"foo","handle":"@x"} → 400 {"error":"Plataforma inválida"}.
