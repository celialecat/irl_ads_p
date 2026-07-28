import Link from "next/link";
export default function Home() {
  return (
    <main className="min-h-screen grid-bg">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-7">
        <b className="text-xl tracking-tight">
          beacon<span className="text-coral">ly</span>
        </b>
        <div className="flex gap-7 text-sm text-slate-600">
          <a href="#how">Comment ça marche</a>
          <a href="#benefits">Pour les boutiques</a>
          <Link href="/login" className="font-semibold text-ink">
            Se connecter →
          </Link>
        </div>
      </nav>
      <section className="mx-auto max-w-6xl px-6 pb-24 pt-20 md:pt-32">
        <div className="max-w-3xl">
          <div className="mb-6 inline-flex rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600">
            ● La publicité qui respecte le moment
          </div>
          <h1 className="text-5xl font-semibold leading-[1.02] tracking-[-.05em] md:text-8xl">
            Le bon message.
            <br />
            <span className="text-coral">Au bon endroit.</span>
          </h1>
          <p className="mt-8 max-w-xl text-lg leading-8 text-slate-600">
            Beaconly transforme chaque passage en opportunité. Déployez vos capteurs, créez une
            offre, et accueillez vos clients au moment où ils sont prêts.
          </p>
          <div className="mt-10 flex gap-4">
            <Link
              href="/login"
              className="rounded-xl bg-ink px-6 py-4 font-semibold text-white shadow-lg"
            >
              Lancer ma première campagne
            </Link>
            <a
              href="#how"
              className="rounded-xl border border-slate-300 bg-white px-6 py-4 font-semibold"
            >
              Découvrir le produit
            </a>
          </div>
        </div>
        <div className="mt-20 grid gap-5 md:grid-cols-3">
          <div className="rounded-3xl bg-mint p-7 md:col-span-2">
            <div className="text-sm font-semibold">01 / Déclenchement contextuel</div>
            <p className="mt-20 text-3xl font-semibold tracking-tight">
              Une attention gagnée, pas achetée.
            </p>
          </div>
          <div className="rounded-3xl bg-white p-7 shadow-sm">
            <div className="text-5xl">⌁</div>
            <p className="mt-10 text-lg font-semibold">Mesurez l'impact réel, en temps réel.</p>
          </div>
        </div>
      </section>
      <section id="how" className="mx-auto max-w-6xl px-6 pb-24">
        <h2 className="text-4xl font-semibold tracking-tight">Du signal à la visite.</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {["Connectez vos lieux", "Créez une offre ciblée", "Mesurez chaque passage"].map(
            (x, i) => (
              <div className="rounded-2xl border border-slate-200 bg-white p-7" key={x}>
                <span className="text-sm text-coral">0{i + 1}</span>
                <h3 className="mt-16 text-xl font-semibold">{x}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-500">
                  Une expérience simple pour vos équipes, fluide pour vos clients.
                </p>
              </div>
            ),
          )}
        </div>
      </section>
    </main>
  );
}
