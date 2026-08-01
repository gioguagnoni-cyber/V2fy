import Link from "next/link";

const FEATURES = [
  {
    title: "Análise de conteúdo",
    text: "Posts, vídeos, curtidas, comentários e compartilhamentos analisados automaticamente em cada rede vinculada.",
  },
  {
    title: "Engajamento e alcance",
    text: "Taxa de engajamento, alcance, impressões e crescimento de seguidores acompanhados nos últimos 30 dias.",
  },
  {
    title: "Recomendações estratégicas",
    text: "Melhores formatos, melhores horários de publicação e sentimento da audiência traduzidos em ações práticas.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-5xl px-6 py-24 text-center">
        <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-violet-400">
          V2fy
        </p>
        <h1 className="text-4xl font-bold leading-tight sm:text-6xl">
          O estrategista das suas{" "}
          <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
            redes sociais
          </span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-400">
          Vincule Instagram, Facebook, TikTok, X, YouTube e mais. O V2fy
          analisa seu conteúdo, comentários, engajamento e alcance — e devolve
          um plano estratégico para crescer.
        </p>
        <div className="mt-10 flex justify-center gap-4">
          <Link
            href="/dashboard"
            className="rounded-lg bg-violet-600 px-6 py-3 font-semibold text-white transition hover:bg-violet-500"
          >
            Acessar dashboard
          </Link>
          <Link
            href="/dashboard/connect"
            className="rounded-lg border border-slate-700 px-6 py-3 font-semibold text-slate-200 transition hover:bg-slate-800"
          >
            Vincular redes sociais
          </Link>
        </div>

        <div className="mt-24 grid gap-6 text-left sm:grid-cols-3">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="rounded-xl border border-slate-800 bg-slate-900/60 p-6"
            >
              <h3 className="mb-2 font-semibold text-white">{f.title}</h3>
              <p className="text-sm text-slate-400">{f.text}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
