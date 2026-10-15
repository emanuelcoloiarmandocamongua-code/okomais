import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Pencil, Plus, Trash2, LogOut, LayoutDashboard, Package, Tag, Image as ImageIcon, KeyRound, Upload, X } from "lucide-react";
import { AdminDashboard } from "@/components/AdminDashboard";
import { Layout } from "@/components/Layout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useCategories, useProducts, type DbCategory } from "@/lib/product-queries";
import type { Product } from "@/data/products";
import { formatKz } from "@/lib/store";
import { adminPinExists, clearAdminPinRpc, setAdminPinRpc, setSetting, uploadImage, useSetting, verifyAdminPin } from "@/lib/site-settings";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{"title": "Painel Admin — OKOmais Angola"}, {"name": "description", "content": "Consulte encomendas e faça a gestão da loja OKOmais Angola."}, {"property": "og:title", "content": "Painel Admin — OKOmais Angola"}, {"property": "og:description", "content": "Consulte encomendas e faça a gestão da loja OKOmais Angola."}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary"}] }),
  component: AdminPage,
});

function AdminPage() {
  const { user, isAdmin, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<"dashboard" | "products" | "categories" | "appearance" | "security">("dashboard");
  const [pinOk, setPinOk] = useState(false);
  const [pinChecking, setPinChecking] = useState(true);

  useEffect(() => {
    if (!isAdmin) return;
    (async () => {
      try {
        const exists = await adminPinExists();
        setPinOk(!exists);
      } catch {
        setPinOk(false);
      } finally {
        setPinChecking(false);
      }
    })();
  }, [isAdmin]);

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth" });
  }, [loading, user, navigate]);

  if (loading) {
    return <Layout><div className="p-10 text-center">A carregar...</div></Layout>;
  }
  if (!user) return null;
  if (!isAdmin) {
    return (
      <Layout>
        <div className="mx-auto max-w-md p-10 text-center">
          <h1 className="text-2xl font-black">Acesso restrito</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Esta área é apenas para administradores. O primeiro utilizador a registar-se torna-se automaticamente admin.
          </p>
          <Link to="/" className="mt-4 inline-block rounded-xl bg-[var(--brand-blue)] px-4 py-2 font-semibold text-primary-foreground">
            Voltar
          </Link>
        </div>
      </Layout>
    );
  }

  if (pinChecking) {
    return <Layout><div className="p-10 text-center">A verificar acesso...</div></Layout>;
  }
  if (!pinOk) {
    return <Layout><PinPrompt onOk={() => setPinOk(true)} /></Layout>;
  }

  return (
    <Layout>
      <div className="mx-auto max-w-6xl px-4 py-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-black">Painel Admin</h1>
            <p className="text-sm text-muted-foreground">Gestão de produtos e categorias — {user.email}</p>
          </div>
          <button
            onClick={async () => { await signOut(); navigate({ to: "/" }); }}
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2 text-sm font-semibold hover:bg-muted"
          >
            <LogOut className="h-4 w-4" /> Sair
          </button>
        </div>

        <div className="mb-5 inline-flex flex-wrap rounded-xl border border-border bg-card p-1">
          <button
            onClick={() => setTab("dashboard")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${tab === "dashboard" ? "bg-[var(--brand-blue)] text-primary-foreground" : "hover:bg-muted"}`}
          ><LayoutDashboard className="h-4 w-4" /> Dashboard</button>
          <button
            onClick={() => setTab("products")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${tab === "products" ? "bg-[var(--brand-blue)] text-primary-foreground" : "hover:bg-muted"}`}
          ><Package className="h-4 w-4" /> Produtos</button>
          <button
            onClick={() => setTab("categories")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${tab === "categories" ? "bg-[var(--brand-blue)] text-primary-foreground" : "hover:bg-muted"}`}
          ><Tag className="h-4 w-4" /> Categorias</button>
          <button
            onClick={() => setTab("appearance")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${tab === "appearance" ? "bg-[var(--brand-blue)] text-primary-foreground" : "hover:bg-muted"}`}
          ><ImageIcon className="h-4 w-4" /> Aparência</button>
          <button
            onClick={() => setTab("security")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${tab === "security" ? "bg-[var(--brand-blue)] text-primary-foreground" : "hover:bg-muted"}`}
          ><KeyRound className="h-4 w-4" /> Segurança</button>
        </div>

        {tab === "dashboard" && <AdminDashboard />}
        {tab === "products" && <ProductsAdmin />}
        {tab === "categories" && <CategoriesAdmin />}
        {tab === "appearance" && <AppearanceAdmin />}
        {tab === "security" && <SecurityAdmin />}
      </div>
    </Layout>
  );
}

function PinPrompt({ onOk }: { onOk: () => void }) {
  const [pin, setPin] = useState("");
  const [err, setErr] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    try {
      const ok = await verifyAdminPin(pin);
      if (ok) onOk();
      else setErr("PIN incorreto");
    } catch {
      setErr("PIN incorreto");
    }
  }
  return (
    <form onSubmit={submit} className="mx-auto mt-16 max-w-sm rounded-3xl border border-border bg-card p-6 text-center shadow-[var(--shadow-soft)]">
      <KeyRound className="mx-auto h-10 w-10 text-[var(--brand-blue)]" />
      <h2 className="mt-3 text-xl font-black">Introduza o PIN de administrador</h2>
      <p className="mt-1 text-xs text-muted-foreground">Camada extra de proteção do painel.</p>
      <input
        autoFocus type="password" inputMode="numeric" value={pin} onChange={(e) => setPin(e.target.value)}
        className="mt-4 h-12 w-full rounded-xl border border-border bg-background px-3 text-center text-lg tracking-widest outline-none focus:border-[var(--brand-blue)]"
        placeholder="••••"
      />
      {err && <p className="mt-2 text-sm text-destructive">{err}</p>}
      <button className="mt-4 h-11 w-full rounded-xl bg-[var(--brand-blue)] font-semibold text-primary-foreground hover:opacity-90">Entrar</button>
      <Link to="/auth" className="mt-3 inline-block text-xs text-muted-foreground hover:underline">Esqueci-me do PIN — recuperar conta</Link>
    </form>
  );
}

function AppearanceAdmin() {
  const { data: banner, refetch } = useSetting<string>("hero_banner");
  const [saving, setSaving] = useState(false);
  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setSaving(true);
    try {
      const url = await uploadImage(f, "banners");
      await setSetting("hero_banner", url);
      toast.success("Banner atualizado");
      refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao enviar imagem");
    } finally { setSaving(false); e.target.value = ""; }
  }
  async function reset() {
    if (!confirm("Repor banner padrão?")) return;
    await setSetting("hero_banner", null);
    toast.success("Banner reposto"); refetch();
  }
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border bg-card p-5">
        <h3 className="text-lg font-bold">Banner da página inicial</h3>
        <p className="mt-1 text-xs text-muted-foreground">Substitua a imagem principal do topo do site a qualquer momento.</p>
        <div className="mt-4 overflow-hidden rounded-xl border border-border bg-muted">
          {banner ? (
            <img src={banner} alt="Banner atual" className="h-48 w-full object-cover" />
          ) : (
            <div className="grid h-48 place-items-center text-sm text-muted-foreground">Sem banner personalizado (usa a imagem padrão)</div>
          )}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <label className={`inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[var(--brand-blue)] px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 ${saving ? "opacity-50" : ""}`}>
            <Upload className="h-4 w-4" /> {saving ? "A enviar..." : "Substituir banner"}
            <input type="file" accept="image/*" hidden onChange={onFile} disabled={saving} />
          </label>
          {banner && (
            <button onClick={reset} className="rounded-xl border border-border bg-card px-4 py-2 text-sm font-semibold hover:bg-muted">Repor padrão</button>
          )}
        </div>
      </div>
    </div>
  );
}

function SecurityAdmin() {
  const { user } = useAuth();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm2, setConfirm2] = useState("");
  const [hasPin, setHasPin] = useState<boolean | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminPinExists().then((v) => setHasPin(v)).catch(() => setHasPin(false));
  }, []);

  async function save() {
    if (next.length < 4) { toast.error("PIN deve ter ao menos 4 dígitos"); return; }
    if (next !== confirm2) { toast.error("Os PINs não coincidem"); return; }
    setSaving(true);
    try {
      await setAdminPinRpc(hasPin ? current : null, next);
      toast.success("PIN atualizado");
      setCurrent(""); setNext(""); setConfirm2(""); setHasPin(true);
    } catch (e) {
      toast.error(e instanceof Error && e.message.includes("current pin") ? "PIN atual incorreto" : "Erro ao atualizar PIN");
    } finally { setSaving(false); }
  }

  async function remove() {
    if (!confirm("Remover PIN de administrador?")) return;
    try {
      await clearAdminPinRpc(current);
      toast.success("PIN removido");
      setHasPin(false); setCurrent("");
    } catch (e) {
      toast.error(e instanceof Error && e.message.includes("current pin") ? "PIN atual incorreto" : "Erro ao remover PIN");
    }
  }

  async function sendRecovery() {
    if (!user?.email) return;
    const { error } = await supabase.auth.resetPasswordForEmail(user.email, {
      redirectTo: `${window.location.origin}/auth`,
    });
    if (error) toast.error(error.message);
    else toast.success("E-mail de recuperação enviado para " + user.email);
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="rounded-2xl border border-border bg-card p-5">
        <h3 className="text-lg font-bold">PIN de administrador</h3>
        <p className="mt-1 text-xs text-muted-foreground">{hasPin ? "PIN ativo. Pode alterar ou remover a qualquer momento." : "Defina um PIN para bloquear o acesso ao painel."}</p>
        <div className="mt-4 space-y-2">
          {hasPin && (
            <input value={current} onChange={(e) => setCurrent(e.target.value)} placeholder="PIN atual" type="password" inputMode="numeric" className={inputCls} />
          )}
          <input value={next} onChange={(e) => setNext(e.target.value)} placeholder={hasPin ? "Novo PIN" : "PIN (mínimo 4 dígitos)"} type="password" inputMode="numeric" className={inputCls} />
          <input value={confirm2} onChange={(e) => setConfirm2(e.target.value)} placeholder="Confirmar PIN" type="password" inputMode="numeric" className={inputCls} />
        </div>
        <div className="mt-4 flex gap-2">
          <button onClick={save} disabled={saving} className="rounded-xl bg-[var(--brand-blue)] px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50">
            {hasPin ? "Alterar PIN" : "Definir PIN"}
          </button>
          {hasPin && (
            <button onClick={remove} className="rounded-xl border border-destructive text-destructive px-4 py-2 text-sm font-semibold hover:bg-destructive/10">Remover PIN</button>
          )}
        </div>
      </div>
      <div className="rounded-2xl border border-border bg-card p-5">
        <h3 className="text-lg font-bold">Recuperação de conta</h3>
        <p className="mt-1 text-xs text-muted-foreground">Se esquecer o PIN ou palavra-passe, enviamos um link seguro para o e-mail da conta.</p>
        <div className="mt-3 rounded-xl bg-muted p-3 text-sm">
          <span className="text-xs text-muted-foreground">E-mail da conta</span>
          <div className="font-semibold">{user?.email}</div>
        </div>
        <button onClick={sendRecovery} className="mt-4 rounded-xl bg-[var(--brand-green)] px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">
          Enviar e-mail de recuperação
        </button>
        <p className="mt-3 text-xs text-muted-foreground">
          Também disponível em <Link to="/auth" className="underline">/auth</Link> ("Esqueci-me da palavra-passe").
        </p>
      </div>
    </div>
  );
}

function ProductsAdmin() {
  const { data: products, refetch, isLoading } = useProducts();
  const { data: categories } = useCategories();
  const [editing, setEditing] = useState<Product | null>(null);
  const [creating, setCreating] = useState(false);

  return (
    <div>
      <div className="mb-3 flex justify-end">
        <button
          onClick={() => setCreating(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand-green)] px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
        ><Plus className="h-4 w-4" /> Novo produto</button>
      </div>
      {isLoading ? (
        <p className="text-muted-foreground">A carregar...</p>
      ) : !products || products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-10 text-center text-muted-foreground">
          Sem produtos ainda. Clique em "Novo produto" para começar.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/40 text-left">
              <tr>
                <th className="p-3">Produto</th>
                <th className="p-3">Categoria</th>
                <th className="p-3">Preço</th>
                <th className="p-3">Stock</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="border-b border-border last:border-0">
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <img src={p.image} alt="" className="h-10 w-10 rounded-lg object-cover" />
                      <span className="font-semibold">{p.name}</span>
                    </div>
                  </td>
                  <td className="p-3 text-muted-foreground">{p.category}</td>
                  <td className="p-3 font-semibold text-[var(--brand-blue)]">{formatKz(p.price)}</td>
                  <td className="p-3">{p.stock}</td>
                  <td className="p-3">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => setEditing(p)} className="grid h-8 w-8 place-items-center rounded-md hover:bg-muted"><Pencil className="h-4 w-4" /></button>
                      <button
                        onClick={async () => {
                          if (!confirm(`Apagar "${p.name}"?`)) return;
                          const { error } = await supabase.from("products").delete().eq("id", p.id);
                          if (error) toast.error(error.message);
                          else { toast.success("Produto apagado"); refetch(); }
                        }}
                        className="grid h-8 w-8 place-items-center rounded-md text-destructive hover:bg-destructive/10"
                      ><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {(editing || creating) && (
        <ProductForm
          product={editing}
          categories={categories ?? []}
          onClose={() => { setEditing(null); setCreating(false); }}
          onSaved={() => { setEditing(null); setCreating(false); refetch(); }}
        />
      )}
    </div>
  );
}

function ProductForm({
  product, categories, onClose, onSaved,
}: {
  product: Product | null;
  categories: DbCategory[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const [name, setName] = useState(product?.name ?? "");
  const [category, setCategory] = useState(product?.category ?? categories[0]?.slug ?? "");
  const [price, setPrice] = useState(product?.price?.toString() ?? "0");
  const [oldPrice, setOldPrice] = useState(product?.oldPrice?.toString() ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [image, setImage] = useState(product?.image ?? "");
  const [images, setImages] = useState<string[]>(product?.images ?? (product?.image ? [product.image] : []));
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [video, setVideo] = useState(product?.video ?? "");
  const [stock, setStock] = useState(product?.stock?.toString() ?? "0");
  const [featured, setFeatured] = useState(product?.featured ?? false);
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    try {
      const cleaned = images.map((s) => s.trim()).filter(Boolean);
      const payload = {
        name: name.trim(),
        category_slug: category || null,
        price: Number(price) || 0,
        old_price: oldPrice ? Number(oldPrice) : null,
        description: description.trim(),
        image: image.trim() || cleaned[0] || null,
        images: cleaned,
        video: video.trim() || null,
        stock: Number(stock) || 0,
        featured,
        active: true,
      };
      if (!payload.name) { toast.error("Nome obrigatório"); setSaving(false); return; }
      if (product) {
        const { error } = await supabase.from("products").update(payload).eq("id", product.id);
        if (error) throw error;
        toast.success("Produto atualizado");
      } else {
        const { error } = await supabase.from("products").insert(payload);
        if (error) throw error;
        toast.success("Produto criado");
      }
      onSaved();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erro ao guardar");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-2xl overflow-hidden rounded-2xl bg-card shadow-xl">
        <div className="border-b border-border p-4"><h2 className="text-lg font-bold">{product ? "Editar produto" : "Novo produto"}</h2></div>
        <div className="max-h-[70vh] space-y-3 overflow-y-auto p-4 text-sm">
          <Field label="Nome"><input value={name} onChange={(e) => setName(e.target.value)} className={inputCls} /></Field>
          <Field label="Categoria">
            <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputCls}>
              {categories.map((c) => <option key={c.slug} value={c.slug}>{c.icon} {c.name}</option>)}
            </select>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Preço (Kz)"><input type="number" value={price} onChange={(e) => setPrice(e.target.value)} className={inputCls} /></Field>
            <Field label="Preço antigo (opcional)"><input type="number" value={oldPrice} onChange={(e) => setOldPrice(e.target.value)} className={inputCls} /></Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Stock"><input type="number" value={stock} onChange={(e) => setStock(e.target.value)} className={inputCls} /></Field>
            <Field label="Destaque">
              <label className="flex h-11 items-center gap-2 rounded-xl border border-border bg-background px-3">
                <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
                <span>Mostrar em destaque</span>
              </label>
            </Field>
          </div>
          <Field label="Galeria de imagens">
            <div className="space-y-2">
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {images.map((url, i) => (
                  <div key={url + i} className="group relative overflow-hidden rounded-lg border border-border bg-muted">
                    <img src={url} alt="" className="h-24 w-full object-cover" />
                    <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/60 p-1 text-[10px] text-white opacity-0 transition-opacity group-hover:opacity-100">
                      <button type="button" onClick={() => setImage(url)} className="rounded bg-white/20 px-1.5 py-0.5 font-bold">{image === url ? "Principal" : "Definir principal"}</button>
                      <button type="button" onClick={() => setImages(images.filter((_, j) => j !== i))} className="rounded bg-red-500 px-1.5 py-0.5"><X className="h-3 w-3" /></button>
                    </div>
                    {image === url && <span className="absolute left-1 top-1 rounded bg-[var(--brand-green)] px-1.5 py-0.5 text-[9px] font-bold text-white">PRINCIPAL</span>}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                  className="grid h-24 w-full place-items-center rounded-lg border-2 border-dashed border-border text-xs font-semibold text-muted-foreground hover:border-[var(--brand-blue)] hover:text-[var(--brand-blue)] disabled:opacity-50"
                >
                  <div className="flex flex-col items-center gap-1">
                    <Upload className="h-5 w-5" />
                    {uploading ? "A enviar..." : "Adicionar"}
                  </div>
                </button>
                <input
                  ref={fileRef} type="file" accept="image/*" multiple hidden
                  onChange={async (e) => {
                    const files = Array.from(e.target.files ?? []);
                    if (files.length === 0) return;
                    setUploading(true);
                    try {
                      const urls: string[] = [];
                      for (const f of files) urls.push(await uploadImage(f, "products"));
                      const next = [...images, ...urls];
                      setImages(next);
                      if (!image && urls[0]) setImage(urls[0]);
                      toast.success(`${urls.length} imagem(ns) enviada(s)`);
                    } catch (err) {
                      toast.error(err instanceof Error ? err.message : "Erro ao enviar");
                    } finally { setUploading(false); e.target.value = ""; }
                  }}
                />
              </div>
              <div>
                <span className="mb-1 block text-xs text-muted-foreground">Ou colar URL da imagem principal</span>
                <input value={image} onChange={(e) => setImage(e.target.value)} placeholder="https://..." className={inputCls} />
              </div>
            </div>
          </Field>
          <Field label="Vídeo (URL, opcional)"><input value={video} onChange={(e) => setVideo(e.target.value)} placeholder="https://..." className={inputCls} /></Field>
          <Field label="Descrição">
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} className={inputCls + " h-auto py-2"} />
          </Field>
        </div>
        <div className="flex justify-end gap-2 border-t border-border p-4">
          <button onClick={onClose} className="rounded-xl border border-border bg-card px-4 py-2 text-sm font-semibold hover:bg-muted">Cancelar</button>
          <button onClick={save} disabled={saving} className="rounded-xl bg-[var(--brand-blue)] px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50">
            {saving ? "A guardar..." : "Guardar"}
          </button>
        </div>
      </div>
    </div>
  );
}

function CategoriesAdmin() {
  const { data: categories, refetch, isLoading } = useCategories();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [icon, setIcon] = useState("");

  async function add() {
    if (!name || !slug) { toast.error("Nome e slug obrigatórios"); return; }
    const { error } = await supabase.from("categories").insert({ name, slug: slug.toLowerCase().replace(/\s+/g, "-"), icon });
    if (error) toast.error(error.message);
    else { toast.success("Categoria criada"); setName(""); setSlug(""); setIcon(""); refetch(); }
  }

  return (
    <div>
      <div className="mb-4 grid grid-cols-1 gap-2 rounded-2xl border border-border bg-card p-4 sm:grid-cols-[1fr_1fr_120px_auto]">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome" className={inputCls} />
        <input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="slug (ex: brinquedos)" className={inputCls} />
        <input value={icon} onChange={(e) => setIcon(e.target.value)} placeholder="Emoji 🛍️" className={inputCls} />
        <button onClick={add} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--brand-green)] px-4 py-2 font-semibold text-primary-foreground hover:opacity-90"><Plus className="h-4 w-4" /> Adicionar</button>
      </div>
      {isLoading ? <p>A carregar...</p> : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/40 text-left">
              <tr><th className="p-3">Categoria</th><th className="p-3">Slug</th><th className="p-3"></th></tr>
            </thead>
            <tbody>
              {(categories ?? []).map((c) => (
                <tr key={c.id} className="border-b border-border last:border-0">
                  <td className="p-3 font-semibold">{c.icon} {c.name}</td>
                  <td className="p-3 text-muted-foreground">{c.slug}</td>
                  <td className="p-3 text-right">
                    <button
                      onClick={async () => {
                        if (!confirm(`Apagar categoria "${c.name}"?`)) return;
                        const { error } = await supabase.from("categories").delete().eq("id", c.id);
                        if (error) toast.error(error.message);
                        else { toast.success("Apagada"); refetch(); }
                      }}
                      className="grid h-8 w-8 place-items-center rounded-md text-destructive hover:bg-destructive/10"
                    ><Trash2 className="h-4 w-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const inputCls = "h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-[var(--brand-blue)]";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}