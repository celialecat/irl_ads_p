"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "../../lib/supabase";
export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabaseBrowser().auth.signInWithPassword({ email, password });
    if (error) setError(error.message);
    else router.push("/dashboard");
  }
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6">
      <form onSubmit={submit} className="w-full max-w-md rounded-3xl bg-white p-8">
        <b className="text-xl">
          beacon<span className="text-coral">ly</span>
        </b>
        <h1 className="mt-10 text-3xl font-semibold">Bon retour.</h1>
        <p className="mt-2 text-slate-500">Connectez-vous à votre espace boutique.</p>
        <label className="mt-8 block text-sm font-medium">
          Email
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            required
            className="mt-2 w-full rounded-xl border p-3"
          />
        </label>
        <label className="mt-4 block text-sm font-medium">
          Mot de passe
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            required
            className="mt-2 w-full rounded-xl border p-3"
          />
        </label>
        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
        <button className="mt-7 w-full rounded-xl bg-ink p-3 font-semibold text-white">
          Se connecter
        </button>
      </form>
    </main>
  );
}
