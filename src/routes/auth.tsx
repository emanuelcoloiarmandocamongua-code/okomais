import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Layout } from "@/components/Layout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{"title": "Entrar — OKOmais Angola"}, {"name": "description", "content": "Aceda à sua conta OKOmais Angola ou registe-se para acompanhar encomendas."}, {"property": "og:title", "content": "Entrar — OKOmais Angola"}, {"property": "og:description", "content": "Aceda à sua conta OKOmais Angola ou registe-se para acompanhar encomendas."}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary"}] }),
  component: AuthPage,
});

function AuthPage() {
  const [mode, setMode] = useState<"signin" | "signup" | "recover">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();

  if (user) {
    setTimeout(() => navigate({ to: "/admin" }), 0);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/`,
            data: { full_name: fullName, phone },
          },
        });
        if (error) throw error;
        toast.success("Conta criada!", { description: "Verifique o seu e-mail para confirmar. Depois faça login." });
        setMode("signin");
      } else if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success("Bem-vindo de volta!");
        navigate({ to: "/admin" });
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        toast.success("Verifique o seu e-mail para redefinir a palavra-passe.");
        setMode("signin");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao processar pedido");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Layout>
      <div className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-10">
        <div className="w-full rounded-3xl border border-border bg-card p-6 shadow-[var(--shadow-soft)]">
          <div className="mb-4 text-center">
            <h1 className="text-2xl font-black tracking-tight">
              {mode === "signin" ? "Entrar" : mode === "signup" ? "Criar conta" : "Recuperar palavra-passe"}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {mode === "signin"
                ? "Aceda à sua conta OKOmais Angola"
                : mode === "signup"
                  ? "Crie a sua conta em segundos"
                  : "Enviamos-lhe um link por e-mail"}
            </p>
          </div>
          <form onSubmit={onSubmit} className="space-y-3">
            {mode === "signup" && (
              <>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nome completo"
                  className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-[var(--brand-blue)]"
                />
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Telefone (opcional)"
                  className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-[var(--brand-blue)]"
                />
              </>
            )}
            <input
              required
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="E-mail"
              className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-[var(--brand-blue)]"
            />
            {mode !== "recover" && (
              <input
                required
                type="password"
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Palavra-passe"
                minLength={6}
                className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-[var(--brand-blue)]"
              />
            )}
            <button
              type="submit"
              disabled={loading}
              className="h-11 w-full rounded-xl bg-[var(--brand-blue)] font-semibold text-primary-foreground shadow-[var(--shadow-soft)] hover:opacity-90 disabled:opacity-50"
            >
              {loading ? "A processar..." : mode === "signin" ? "Entrar" : mode === "signup" ? "Criar conta" : "Enviar link"}
            </button>
          </form>
          <div className="mt-4 space-y-2 text-center text-sm">
            {mode === "signin" && (
              <>
                <button className="text-[var(--brand-blue)] hover:underline" onClick={() => setMode("recover")}>
                  Esqueci-me da palavra-passe
                </button>
                <div>
                  Não tem conta?{" "}
                  <button className="font-semibold text-[var(--brand-blue)] hover:underline" onClick={() => setMode("signup")}>
                    Criar conta
                  </button>
                </div>
              </>
            )}
            {mode === "signup" && (
              <div>
                Já tem conta?{" "}
                <button className="font-semibold text-[var(--brand-blue)] hover:underline" onClick={() => setMode("signin")}>
                  Entrar
                </button>
              </div>
            )}
            {mode === "recover" && (
              <button className="font-semibold text-[var(--brand-blue)] hover:underline" onClick={() => setMode("signin")}>
                Voltar
              </button>
            )}
          </div>
          <p className="mt-4 text-center text-xs text-muted-foreground">
            <Link to="/" className="hover:underline">← Voltar à loja</Link>
          </p>
        </div>
      </div>
    </Layout>
  );
}