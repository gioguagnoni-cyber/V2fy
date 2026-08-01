# V2fy MVP — Test Report (PR #1, branch devin/1785624838-mvp)

Tested locally with `npm run dev` on http://localhost:3000. All UI flows executed in the browser and recorded; API sanity checks via curl. **All 6 planned tests passed.**

## T1 — Landing page (pt-BR) ✅
Hero "O estrategista das suas redes sociais", CTAs "Acessar dashboard" (→ /dashboard) and "Vincular redes sociais" (→ /dashboard/connect), plus three feature cards.

![Landing page](https://app.devin.ai/attachments/626e2926-d7d3-4ffc-b479-9d01c558c502/ss_c8581d35.png)

## T2 — Dashboard empty state ✅
With no accounts linked, /dashboard shows "Nenhuma rede vinculada ainda." with a link to connect.

![Dashboard empty state](https://app.devin.ai/attachments/d4a7a9d3-97fb-4af6-81c3-aeadac7fc2da/ss_584b9ce9.png)

## T3 — Connect flow + validation ✅
- All 6 platforms listed: Instagram, Facebook, TikTok, X (Twitter), YouTube, Kwai.
- Clicking "Vincular e analisar" with nothing selected shows the red error "Selecione a plataforma e informe o @usuário." (left).
- Selecting Instagram + typing `@meuperfil` + submit → redirected to /dashboard with an Instagram @meuperfil card (right).

| 🔴 Validation error | 🟢 Account linked |
|---|---|
| ![Validation error](https://app.devin.ai/attachments/b0b359fa-115c-4937-8bd5-5e148b16740a/ss_d0450209.png) | ![Account card](https://app.devin.ai/attachments/2a8f18cd-a0f1-4204-bf2b-bf2a339b1678/ss_d9f8fbae.png) |

## T4 — Analysis page ✅
"Ver análise" opens /dashboard/instagram%3Ameuperfil with:
- Metrics grid: Seguidores 220.330, Crescimento +15.260, Engajamento 10.67%, Alcance 2.374.798, Impressões 4.144.889, Média de curtidas 11.322, Média de comentários 585, Melhores horários 8h/12h/20h
- 4 recomendações estratégicas, sentiment bar (57% positivo · 33% neutro · 10% negativo), top-posts table (5 rows), recent comments with sentiment labels.

| Metrics + recommendations | Sentiment, posts, comments |
|---|---|
| ![Analysis top](https://app.devin.ai/attachments/cb385e42-4dd9-46a6-83fc-3b76234a1662/ss_2801984f.png) | ![Analysis bottom](https://app.devin.ai/attachments/857ffacd-e68c-4c32-b237-8a27671abfea/ss_c880bf35.png) |

## T5 — Unlink ✅
Clicking "Desvincular" removed the card and restored the empty state.

![Empty state after unlink](https://app.devin.ai/attachments/cbf98129-e6dc-4449-a81a-5b813e0922d5/ss_b570a43f.png)

## T6 — API sanity (shell) ✅
- `GET /api/platforms` → HTTP 200, JSON array with all 6 platforms.
- `POST /api/accounts {"platform":"foo","handle":"@x"}` → HTTP 400 `{"error":"Plataforma inválida"}`.

## Notes
- Accounts are stored in-memory and reset on server restart — expected per design.
- No issues found.
