import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  BarChart3,
  CheckCircle2,
  Clock,
  FileDown,
  FileSpreadsheet,
  FileText,
  Truck,
  Package,
  Trash2,
  XCircle,
} from "lucide-react";
import {
  deleteOrder,
  markReportGenerated,
  statusLabel,
  updateOrderStatus,
  updateOrderLogistics,
  type LogisticsStatus,
  useOrders,
  type Order,
  type OrderStatus,
} from "@/lib/orders";
import {
  buildOrderDocx,
  customerWhatsappLink,
  downloadDocx,
  openDocx,
  printOrderReport,
  shareDocx,
  whatsappOrderMessage,
} from "@/lib/sale-docx";
import { exportSalesPdf, exportSalesXlsx, summarize, topProducts } from "@/lib/reports";
import { formatKz } from "@/lib/store";
import { AdminOrderInbox } from "@/components/AdminOrderInbox";
import { AdminChatInbox } from "@/components/AdminChatInbox";

type RangeKey = "7" | "30" | "90" | "all";

const ranges: { key: RangeKey; label: string }[] = [
  { key: "7", label: "7 dias" },
  { key: "30", label: "30 dias" },
  { key: "90", label: "90 dias" },
  { key: "all", label: "Tudo" },
];

const statusStyle: Record<OrderStatus, string> = {
  pendente: "bg-amber-100 text-amber-800",
  paga: "bg-emerald-100 text-emerald-800",
  cancelada: "bg-red-100 text-red-700",
};

export function AdminDashboard() {
  const { data: orders = [], isLoading, refetch } = useOrders();
  const [range, setRange] = useState<RangeKey>("30");
  const [filter, setFilter] = useState<"todas" | OrderStatus>("todas");
  const [busy, setBusy] = useState(false);

  const periodLabel = range === "all" ? "Todo o histórico" : `Últimos ${range} dias`;

  const inRange = useMemo(() => {
    if (range === "all") return orders;
    const limit = Date.now() - Number(range) * 86400000;
    return orders.filter((o) => new Date(o.created_at).getTime() >= limit);
  }, [orders, range]);

  const s = summarize(inRange);
  const tops = topProducts(inRange, 5);
  const visible = filter === "todas" ? inRange : inRange.filter((o) => o.status === filter);

  async function setStatus(o: Order, status: OrderStatus) {
    try {
      await updateOrderStatus(o.id, status);
      toast.success(`Encomenda ${o.code} marcada como ${statusLabel[status].toLowerCase()}`);
      refetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erro ao atualizar");
    }
  }

  async function remove(o: Order) {
    if (!confirm(`Apagar a encomenda ${o.code}?`)) return;
    try {
      await deleteOrder(o.id);
      toast.success("Encomenda apagada");
      refetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erro ao apagar");
    }
  }

  async function exportar(kind: "pdf" | "xlsx") {
    if (inRange.length === 0) {
      toast.error("Sem encomendas neste período");
      return;
    }
    setBusy(true);
    try {
      const name =
        kind === "pdf"
          ? await exportSalesPdf(inRange, periodLabel)
          : await exportSalesXlsx(inRange, periodLabel);
      toast.success("Relatório gerado", { description: name });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erro ao gerar relatório");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <AdminChatInbox />
      <AdminOrderInbox />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-border bg-card p-1">
          {ranges.map((r) => (
            <button
              key={r.key}
              onClick={() => setRange(r.key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${range === r.key ? "bg-[var(--brand-blue)] text-primary-foreground" : "hover:bg-muted"}`}
            >
              {r.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => exportar("pdf")}
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand-blue)] px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50"
          >
            <FileText className="h-4 w-4" /> Relatório PDF
          </button>
          <button
            onClick={() => exportar("xlsx")}
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand-green)] px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50"
          >
            <FileSpreadsheet className="h-4 w-4" /> Relatório Excel
          </button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={<Package className="h-4 w-4" />} label="Encomendas" value={String(s.total)} hint={periodLabel} />
        <Stat icon={<Clock className="h-4 w-4" />} label="Pendentes" value={String(s.pending)} hint={formatKz(s.pendingRevenue)} />
        <Stat icon={<CheckCircle2 className="h-4 w-4" />} label="Pagas" value={String(s.paid)} hint={formatKz(s.paidRevenue)} />
        <Stat icon={<XCircle className="h-4 w-4" />} label="Canceladas" value={String(s.cancelled)} hint="Não contam na receita" />
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-5">
          <h3 className="text-sm font-bold text-muted-foreground">Receita total (sem canceladas)</h3>
          <p className="mt-1 text-3xl font-black text-[var(--brand-blue)]">{formatKz(s.totalRevenue)}</p>
          <p className="mt-1 text-xs text-muted-foreground">Ticket médio das pagas: {formatKz(s.avgTicket)}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold text-muted-foreground">
            <BarChart3 className="h-4 w-4" /> Produtos mais vendidos
          </h3>
          {tops.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">Ainda sem vendas neste período.</p>
          ) : (
            <ul className="mt-2 space-y-1 text-sm">
              {tops.map((t) => (
                <li key={t.name} className="flex justify-between gap-3">
                  <span className="line-clamp-1">{t.qty}× {t.name}</span>
                  <span className="font-semibold">{formatKz(t.revenue)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="inline-flex flex-wrap rounded-xl border border-border bg-card p-1">
        {(["todas", "pendente", "paga", "cancelada"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize ${filter === f ? "bg-[var(--brand-blue)] text-primary-foreground" : "hover:bg-muted"}`}
          >
            {f === "todas" ? "Todas" : statusLabel[f]}
          </button>
        ))}
      </div>

      {isLoading ? (
        <p className="text-muted-foreground">A carregar encomendas...</p>
      ) : visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-10 text-center text-muted-foreground">
          Sem encomendas para mostrar.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/40 text-left">
              <tr>
                <th className="p-3">Código</th>
                <th className="p-3">Cliente</th>
                <th className="p-3">Itens</th>
                <th className="p-3">Total</th>
                <th className="p-3">Estado</th>
                <th className="p-3">Relatório</th>
                <th className="p-3">Logística</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {visible.map((o) => (
                <tr key={o.id} className="border-b border-border last:border-0 align-top">
                  <td className="p-3">
                    <div className="font-semibold">{o.code}</div>
                    <div className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleString("pt-PT")}</div>
                    {o.traffic_source && <div className="mt-1 text-xs font-semibold text-primary">Origem: {o.traffic_source}</div>}
                  </td>
                  <td className="p-3">
                    <div className="font-semibold">{o.customer_name}</div>
                    <div className="text-xs text-muted-foreground">{o.customer_phone}</div>
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {o.items.map((i, idx) => <div key={idx}>{i.qty}× {i.name}</div>)}
                  </td>
                  <td className="p-3 font-semibold text-[var(--brand-blue)]">{formatKz(o.total)}</td>
                  <td className="p-3">
                    <span className={`rounded-full px-2 py-1 text-xs font-bold ${statusStyle[o.status]}`}>{statusLabel[o.status]}</span>
                  </td>
                  <td className="p-3">
                    <ReportCell key={`${o.id}-${o.status}`} order={o} onGenerated={() => refetch()} />
                  </td>
                  <td className="p-3"><OrderLogisticsCell order={o} onSaved={() => refetch()} /></td>
                  <td className="p-3">
                    <div className="flex flex-wrap justify-end gap-1">
                      {o.status !== "paga" && (
                        <button onClick={() => setStatus(o, "paga")} className="rounded-lg border border-border px-2 py-1 text-xs font-semibold hover:bg-muted">Marcar paga</button>
                      )}
                      {o.status !== "pendente" && (
                        <button onClick={() => setStatus(o, "pendente")} className="rounded-lg border border-border px-2 py-1 text-xs font-semibold hover:bg-muted">Pendente</button>
                      )}
                      {o.status !== "cancelada" && (
                        <button onClick={() => setStatus(o, "cancelada")} className="rounded-lg border border-border px-2 py-1 text-xs font-semibold hover:bg-muted">Cancelar</button>
                      )}
                      <button onClick={() => remove(o)} aria-label="Apagar" className="grid h-7 w-7 place-items-center rounded-md text-destructive hover:bg-destructive/10">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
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

const logisticsLabels: Record<LogisticsStatus, string> = {
  aguardando: "Aguardando",
  preparando: "A preparar",
  enviado: "Enviado",
  entregue: "Entregue",
};

function OrderLogisticsCell({ order, onSaved }: { order: Order; onSaved: () => void }) {
  const [status, setStatus] = useState<LogisticsStatus>(order.logistics_status ?? "aguardando");
  const [carrier, setCarrier] = useState(order.carrier ?? "");
  const [tracking, setTracking] = useState(order.tracking_code ?? "");
  const [notes, setNotes] = useState(order.logistics_notes ?? "");
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    try {
      await updateOrderLogistics(order.id, {
        logistics_status: status,
        carrier: carrier.trim() || null,
        tracking_code: tracking.trim() || null,
        logistics_notes: notes.trim() || null,
      });
      toast.success(`Logística da encomenda ${order.code} atualizada`);
      onSaved();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao guardar logística");
    } finally {
      setSaving(false);
    }
  }

  const input = "h-8 w-full rounded-md border border-border bg-background px-2 text-xs outline-none focus:border-primary";
  return (
    <div className="w-48 space-y-1.5">
      <label className="sr-only" htmlFor={`logistics-${order.id}`}>Estado logístico</label>
      <select id={`logistics-${order.id}`} value={status} onChange={(event) => setStatus(event.target.value as LogisticsStatus)} className={input}>
        {Object.entries(logisticsLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select>
      <input value={carrier} onChange={(event) => setCarrier(event.target.value)} placeholder="Transportadora" aria-label={`Transportadora ${order.code}`} className={input} />
      <input value={tracking} onChange={(event) => setTracking(event.target.value)} placeholder="Código de rastreio" aria-label={`Código de rastreio ${order.code}`} className={input} />
      <input value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Nota logística" aria-label={`Nota logística ${order.code}`} className={input} />
      <button onClick={save} disabled={saving} className="inline-flex items-center gap-1 rounded-md bg-primary px-2 py-1 text-xs font-semibold text-primary-foreground disabled:opacity-50">
        <Truck className="h-3.5 w-3.5" /> {saving ? "A guardar..." : logisticsLabels[status]}
      </button>
    </div>
  );
}

function ReportCell({ order, onGenerated }: { order: Order; onGenerated: () => void }) {
  const [busy, setBusy] = useState(false);
  const [doc, setDoc] = useState<{ blob: Blob; filename: string } | null>(null);
  const generated = Boolean(order.report_generated_at) || Boolean(doc);

  async function ensure() {
    if (doc) return doc;
    const built = await buildOrderDocx(order);
    setDoc(built);
    if (!order.report_generated_at) {
      try {
        await markReportGenerated(order.id, built.filename);
        onGenerated();
      } catch {
        /* mantém o documento mesmo sem registo */
      }
    }
    return built;
  }

  async function run(action: "open" | "download" | "whatsapp" | "print" | "generate") {
    if (busy) return;
    setBusy(true);
    try {
      if (action === "print") {
        await ensure();
        if (!printOrderReport(order)) toast.error("Permita as janelas emergentes para imprimir");
        return;
      }
      const built = await ensure();
      if (action === "generate") {
        toast.success("RELATÓRIO DA COMPRA GERADO", { description: built.filename });
      } else if (action === "open") {
        openDocx(built.blob);
      } else if (action === "download") {
        downloadDocx(built.blob, built.filename);
      } else {
        const shared = await shareDocx(built.blob, built.filename, whatsappOrderMessage(order));
        if (!shared) {
          downloadDocx(built.blob, built.filename);
          window.open(customerWhatsappLink(order), "_blank");
          toast.info("Documento descarregado — anexe-o na conversa do WhatsApp");
        }
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erro no relatório");
    } finally {
      setBusy(false);
    }
  }

  const btn = "rounded-lg border border-border px-2 py-1 text-xs font-semibold hover:bg-muted disabled:opacity-50";

  if (!generated) {
    return (
      <button onClick={() => run("generate")} disabled={busy} className="inline-flex items-center gap-1 rounded-lg bg-[var(--brand-blue)] px-2 py-1 text-xs font-semibold text-primary-foreground disabled:opacity-50">
        <FileDown className="h-3.5 w-3.5" /> {busy ? "A gerar..." : "Gerar Word"}
      </button>
    );
  }

  return (
    <div className="space-y-1">
      <div className="text-[11px] font-black uppercase text-emerald-700">Relatório da compra gerado</div>
      <div className="flex flex-wrap gap-1">
        <button onClick={() => run("open")} disabled={busy} className={btn}>Abrir</button>
        <button onClick={() => run("download")} disabled={busy} className={btn}>Baixar Word</button>
        <button onClick={() => run("whatsapp")} disabled={busy} className={btn}>WhatsApp</button>
        <button onClick={() => run("print")} disabled={busy} className={btn}>Imprimir</button>
      </div>
    </div>
  );
}

function Stat({ icon, label, value, hint }: { icon: React.ReactNode; label: string; value: string; hint: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-[var(--brand-blue)]/10 text-[var(--brand-blue)]">{icon}</span>
        {label}
      </div>
      <p className="mt-2 text-2xl font-black">{value}</p>
      <p className="text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}
