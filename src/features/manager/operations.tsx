import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  LayoutGrid,
  List,
  Search,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Copy,
  Plus,
  Wallet,
  CircleDollarSign,
  Receipt,
  TrendingUp,
  Clock3,
  Download,
  Filter,
  Layers,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useDemo } from "./store";
import {
  Heading,
  Panel,
  Metric,
  Badge,
  LeagueBadge,
  Occupancy,
  Filters,
  QuickActions,
  ActionModal,
  EditSpot,
} from "./shared";
import {
  money,
  summarize,
  commercialValue,
  finalPrice,
  outstanding,
  paymentStatus,
  categories,
  round,
  provisions,
  csvCell,
  type Spot,
} from "@/services/demo-service";
export function BreaksPage() {
  const { breaks, spots, expenses } = useDemo();
  const [view, setView] = useState("table");
  const [league, setLeague] = useState("all");
  const [breakId, setBreakId] = useState("all");
  const [search, setSearch] = useState("");
  const filtered = breaks.filter(
    (b) =>
      (league === "all" || b.league === league) &&
      (breakId === "all" || b.id === Number(breakId)) &&
      `${b.name} ${b.id} ${b.status}`.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <>
      <Heading title="Breaks" subtitle="Da abertura da lista ao último card. Tudo sob controle.">
        <QuickActions />
      </Heading>
      <div className="filters">
        <Filters league={league} onLeague={setLeague} breakId={breakId} onBreak={setBreakId} />
        <div className="filter-group">
          <div className="relative">
            <Search size={13} className="absolute left-3 top-2.5 text-muted-foreground" />
            <input
              className="control pl-8"
              placeholder="Buscar break..."
              aria-label="Buscar break"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button
            variant={view === "table" ? "secondary" : "ghost"}
            size="icon"
            aria-label="Visualização em tabela"
            onClick={() => setView("table")}
          >
            <List />
          </Button>
          <Button
            variant={view === "cards" ? "secondary" : "ghost"}
            size="icon"
            aria-label="Visualização em cards"
            onClick={() => setView("cards")}
          >
            <LayoutGrid />
          </Button>
        </div>
      </div>
      {view === "cards" ? (
        <div className="break-cards">
          {filtered.map((b) => {
            const bs = spots.filter((s) => s.breakId === b.id);
            const t = summarize(
              [b],
              bs,
              expenses.filter((e) => e.breakId === b.id),
            );
            return (
              <div className="panel break-card" key={b.id}>
                <div className="flex items-center justify-between">
                  <LeagueBadge league={b.league} />
                  <Badge>{b.status}</Badge>
                </div>
                <p className="mt-5 text-primary text-xs font-semibold">
                  BREAK #{String(b.id).padStart(3, "0")}
                </p>
                <h2>{b.name}</h2>
                <Occupancy
                  count={
                    bs.filter((s) => ["Reservado", "Vendido", "Uso próprio"].includes(s.status))
                      .length
                  }
                  total={b.total}
                />
                <div className="mt-5 flex justify-between text-xs">
                  <span className="text-muted-foreground">Receita reservada</span>
                  <strong>{money(t.reserved)}</strong>
                </div>
                <div className="mt-3 flex justify-between text-xs">
                  <span className="text-muted-foreground">A receber</span>
                  <span className="text-warning">{money(t.pending)}</span>
                </div>
                <Button asChild variant="outline" className="mt-6 w-full">
                  <Link to="/breaks/$id" params={{ id: String(b.id) }}>
                    Abrir break <ArrowUpRight />
                  </Link>
                </Button>
              </div>
            );
          })}
        </div>
      ) : (
        <Panel title="Todos os breaks" subtitle={`${filtered.length} breaks encontrados`}>
          <div className="data-table-wrap mt-4">
            <table className="data-table">
              <thead>
                <tr>
                  <th>BREAK / PRODUTO</th>
                  <th>LIGA</th>
                  <th>STATUS</th>
                  <th>SPOTS</th>
                  <th>RECEITA</th>
                  <th>CUSTOS</th>
                  <th>RESULTADO</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {filtered.map((b) => {
                  const bs = spots.filter((s) => s.breakId === b.id);
                  const t = summarize(
                    [b],
                    bs,
                    expenses.filter((e) => e.breakId === b.id),
                  );
                  return (
                    <tr key={b.id}>
                      <td>
                        <Link
                          className="font-semibold"
                          to="/breaks/$id"
                          params={{ id: String(b.id) }}
                        >
                          Break #{String(b.id).padStart(3, "0")}
                        </Link>
                        <p className="table-title">{b.name}</p>
                      </td>
                      <td>
                        <LeagueBadge league={b.league} />
                      </td>
                      <td>
                        <Badge>{b.status}</Badge>
                      </td>
                      <td>
                        <Occupancy
                          count={
                            bs.filter((s) =>
                              ["Reservado", "Vendido", "Uso próprio"].includes(s.status),
                            ).length
                          }
                          total={b.total}
                        />
                      </td>
                      <td>{money(t.reserved)}</td>
                      <td>{money(t.costs)}</td>
                      <td className={t.profit >= 0 ? "text-success" : "text-danger"}>
                        {money(t.profit)}
                      </td>
                      <td>
                        <Button asChild variant="ghost" size="icon" title="Abrir break">
                          <Link to="/breaks/$id" params={{ id: String(b.id) }}>
                            <ChevronRight />
                          </Link>
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Panel>
      )}
      {filtered.length === 0 && <div className="empty">Nenhum break encontrado.</div>}
    </>
  );
}
export function BreakDetail({ id }: { id: string }) {
  const { breaks, spots, expenses, setPrices, updateBreakStatus } = useDemo();
  const [priceText, setPriceText] = useState<string | null>(null);
  const b = breaks.find((x) => x.id === Number(id));
  if (!b)
    return (
      <>
        <Heading
          title="Break não encontrado"
          subtitle="Este break não está disponível na demonstração."
        />
        <Button asChild variant="outline">
          <Link to="/breaks">Voltar aos breaks</Link>
        </Button>
      </>
    );
  const bs = spots.filter((s) => s.breakId === b.id);
  const t = summarize(
    [b],
    bs,
    expenses.filter((e) => e.breakId === b.id),
  );
  return (
    <>
      <Button asChild variant="link" size="sm" className="mb-4 pl-0">
        <Link to="/breaks">
          <ChevronLeft /> Voltar aos breaks
        </Link>
      </Button>
      <Heading title={`Break #${String(b.id).padStart(3, "0")}`} subtitle={b.name}>
        <LeagueBadge league={b.league} />
        <Badge>{b.status}</Badge>
        <select aria-label="Status do break" className="control" value={b.status} onChange={e=>updateBreakStatus(b.id,e.target.value)}>{["Lista aberta","Lista fechada","Concluído"].map(s=><option key={s}>{s}</option>)}</select>
        <QuickActions compact />
      </Heading>
      <div className="kpi-grid mb-6">
        <Metric
          title="Receita potencial"
          value={money(t.potential)}
          detail={`${b.total} spots`}
          icon={TrendingUp}
          tone="text-primary"
        />
        <Metric
          title="Total recebido"
          value={money(t.received)}
          detail="Pagamentos confirmados"
          icon={Wallet}
          tone="text-success"
        />
        <Metric
          title="A receber"
          value={money(t.pending)}
          detail="Reservas em aberto"
          icon={Clock3}
          tone="text-warning"
        />
        <Metric
          title="Custos do break"
          value={money(t.costs)}
          detail={`Lucro potencial: ${money(t.profit)}`}
          icon={Receipt}
        />
      </div>
      <Panel title="Dados do produto e precificação" subtitle="Valores em reais · edição em lote antes das reservas">
        <div className="p-4 grid gap-3">
          <p>Caixas: {b.boxCount ?? "—"} · Cards: {b.cardCount || "—"} · Autógrafos garantidos: {b.guaranteedAutos ?? "—"}</p>
          {b.checklist && <p className="break-all">Checklist: {b.checklist}</p>}
          {priceText === null ? <Button variant="outline" disabled={bs.some(s => s.status !== "Disponível" || s.received > 0)} onClick={() => setPriceText(bs.map(s => s.price.toFixed(2)).join("\n"))}>Editar todos os preços</Button> :
            <form className="grid gap-2" onSubmit={e => {
              e.preventDefault();
              try {
                const lines=priceText.split(/\r?\n/);
                if (lines.length !== bs.length || lines.some(x=>!x.trim()||!/^\d+([.,]\d{1,2})?$/.test(x.trim()))) throw new Error("Informe um preço válido por linha.");
                setPrices(b.id,Object.fromEntries(bs.map((s,i)=>[s.id,Number(lines[i]!.trim().replace(",","."))])));
                setPriceText(null);toast.success("Preços atualizados");
              } catch(err){toast.error(err instanceof Error?err.message:"Preços inválidos");}
            }}>
              <p className="text-sm">Um preço por linha, na ordem dos times abaixo. Ajuste os times de maior demanda individualmente.</p>
              <div className="grid grid-cols-2 gap-2">
                <pre className="text-xs whitespace-pre-wrap leading-6">{bs.map(s=>s.team).join("\n")}</pre>
                <textarea className="control w-full leading-6" rows={bs.length} value={priceText} onChange={e=>setPriceText(e.target.value)} />
              </div>
              <p>Receita informada: {money(priceText.split(/\r?\n/).reduce((sum,x)=>sum+(Number(x.replace(",","."))||0),0))}</p>
              <div className="flex gap-2"><Button type="submit">Salvar preços</Button><Button type="button" variant="outline" onClick={()=>setPriceText(null)}>Cancelar</Button></div>
            </form>}
        </div>
      </Panel>
      <SpotTable fixedBreakId={b.id} />
    </>
  );
}
async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success("Mensagem copiada para o WhatsApp");
  } catch {
    toast.error("Não foi possível copiar. Permita o acesso à área de transferência.");
  }
}
export function SpotTable({ fixedBreakId }: { fixedBreakId?: number }) {
  const { breaks, spots } = useDemo();
  const [league, setLeague] = useState("all");
  const [breakId, setBreakId] = useState(fixedBreakId ? String(fixedBreakId) : "all");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [payment, setPayment] = useState("all");
  const [sort, setSort] = useState("team");
  const [editing, setEditing] = useState<Spot | null>(null);
  const [page, setPage] = useState(1);
  const filtered = spots
    .filter((s) => {
      const b = breaks.find((b) => b.id === s.breakId);
      return (
        (league === "all" || b?.league === league) &&
        (breakId === "all" || s.breakId === Number(breakId)) &&
        (status === "all" || s.status === status) &&
        (payment === "all" || paymentStatus(s) === payment) &&
        `${s.team} ${s.customer}`.toLowerCase().includes(search.toLowerCase())
      );
    })
    .sort((a, b) =>
      sort === "price"
        ? finalPrice(b) - finalPrice(a)
        : sort === "pending"
          ? outstanding(b) - outstanding(a)
          : a.team.localeCompare(b.team),
    );
  const pages = Math.max(1, Math.ceil(filtered.length / 12));
  const current = Math.min(page, pages);
  const visible = filtered.slice((current - 1) * 12, current * 12);
  function copyAvailable() {
    const list = spots.filter(
      (s) =>
        s.status === "Disponível" &&
        (breakId === "all" || s.breakId === Number(breakId)) &&
        (league === "all" || breaks.find((b) => b.id === s.breakId)?.league === league),
    );
    void copyText(
      `🏀 CARIOCARDS · Spots disponíveis\n${list.map((s) => `Break #${String(s.breakId).padStart(3, "0")} · ${s.team}: ${money(finalPrice(s))}`).join("\n") || "Nenhum spot disponível."}`,
    );
  }
  return (
    <>
      <div className="filters">
        <div className="filter-group">
          {!fixedBreakId && (
            <Filters
              league={league}
              onLeague={(v) => {
                setLeague(v);
                setPage(1);
              }}
              breakId={breakId}
              onBreak={(v) => {
                setBreakId(v);
                setPage(1);
              }}
            />
          )}
          <select
            className="control"
            aria-label="Status da reserva"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="all">Todas as reservas</option>
            {["Disponível", "Reservado", "Vendido", "Uso próprio", "Cancelado"].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
          <select
            className="control"
            aria-label="Status do pagamento"
            value={payment}
            onChange={(e) => {
              setPayment(e.target.value);
              setPage(1);
            }}
          >
            <option value="all">Todos os pagamentos</option>
            {["Não pago", "Parcial", "Pago"].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </div>
        <Button variant="outline" size="sm" onClick={copyAvailable}>
          <Copy /> Lista para WhatsApp
        </Button>
      </div>
      <Panel
        title="Spots"
        subtitle={`${filtered.length} spots encontrados`}
        action={
          <div className="filter-group">
            <input
              className="control"
              placeholder="Buscar time ou cliente..."
              aria-label="Buscar time ou cliente"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
            <select
              className="control"
              aria-label="Ordenar spots"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="team">Time A–Z</option>
              <option value="price">Maior preço</option>
              <option value="pending">Maior saldo</option>
            </select>
          </div>
        }
      >
        <div className="data-table-wrap mt-4">
          <table className="data-table">
            <thead>
              <tr>
                <th>TIME / BREAK</th>
                <th>PREÇO ORIGINAL</th>
                <th>DESCONTO</th>
                <th>PREÇO FINAL</th>
                <th>CLIENTE</th>
                <th>RESERVA</th>
                <th>PAGAMENTO</th>
                <th>RECEBIDO</th>
                <th>SALDO</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {visible.map((s) => (
                <tr key={s.id}>
                  <td className="font-medium">
                    {s.team}
                    <p className="table-title">Break #{String(s.breakId).padStart(3, "0")}</p>
                  </td>
                  <td>{money(s.price)}</td>
                  <td className="text-muted-foreground">{money(s.discount)}</td>
                  <td>{money(finalPrice(s))}</td>
                  <td>{s.customer || "—"}</td>
                  <td>
                    <Badge>{s.status}</Badge>
                  </td>
                  <td>
                    <Badge>{paymentStatus(s)}</Badge>
                  </td>
                  <td className="text-success">{money(s.received)}</td>
                  <td className="text-warning">{money(outstanding(s))}</td>
                  <td>
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label={`Editar ${s.team}`}
                      title="Editar spot"
                      onClick={() => setEditing(s)}
                    >
                      <Pencil />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {visible.length === 0 && <div className="empty">Nenhum spot encontrado.</div>}
        </div>
        <div className="flex justify-between items-center p-4 text-[10px] text-muted-foreground">
          <span>
            {filtered.length
              ? `${(current - 1) * 12 + 1}–${Math.min(current * 12, filtered.length)} de ${filtered.length}`
              : "0 spots"}
          </span>
          <div className="flex items-center gap-2">
            <Button
              size="icon"
              variant="ghost"
              aria-label="Página anterior"
              disabled={current === 1}
              onClick={() => setPage(current - 1)}
            >
              <ChevronLeft />
            </Button>
            <span>
              {current} / {pages}
            </span>
            <Button
              size="icon"
              variant="ghost"
              aria-label="Próxima página"
              disabled={current === pages}
              onClick={() => setPage(current + 1)}
            >
              <ChevronRight />
            </Button>
          </div>
        </div>
      </Panel>
      <EditSpot spot={editing} close={() => setEditing(null)} />
    </>
  );
}
export function SpotsPage() {
  return (
    <>
      <Heading title="Spots" subtitle="Times, reservas e pagamentos. Cada spot no seu lugar.">
        <QuickActions compact />
      </Heading>
      <SpotTable />
    </>
  );
}
export function PaymentsPage() {
  const { spots, breaks, payments, undoPayment } = useDemo();
  const [search, setSearch] = useState("");
  const [method, setMethod] = useState("all");
  const [kind, setKind] = useState<"payment" | null>(null);
  const pending = spots.filter(
    (s) =>
      outstanding(s) > 0 &&
      `${s.customer} ${s.team}`.toLowerCase().includes(search.toLowerCase()) &&
      (method === "all" || s.method === method),
  );
  const pendingTotal = round(pending.reduce((sum, s) => sum + outstanding(s), 0));
  return (
    <>
      <Heading title="Pagamentos" subtitle="Receba com clareza. Acompanhe cada saldo em aberto.">
        <Button onClick={() => setKind("payment")} size="sm">
          <Plus /> Registrar pagamento
        </Button>
      </Heading>
      <div className="kpi-grid mb-6">
        <Metric
          title="Total recebido"
          value={money(spots.reduce((sum, s) => sum + (commercialValue(s) ? s.received : 0), 0))}
          detail="Pagamentos confirmados"
          icon={Wallet}
          tone="text-success"
        />
        <Metric
          title="A receber"
          value={money(pendingTotal)}
          detail={`${pending.length} spots neste filtro`}
          icon={Clock3}
          tone="text-warning"
        />
        <Metric
          title="Clientes com saldo"
          value={String(new Set(pending.map((s) => s.customer)).size)}
          detail="Clientes de demonstração"
          icon={CircleDollarSign}
        />
        <Metric
          title="Spots quitados"
          value={String(spots.filter((s) => commercialValue(s) > 0 && outstanding(s) === 0).length)}
          detail="Sem pendências financeiras"
          icon={TrendingUp}
        />
      </div>
      <div className="filters">
        <input
          className="control"
          placeholder="Buscar cliente ou time..."
          aria-label="Buscar pagamento"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="control"
          aria-label="Forma de pagamento"
          value={method}
          onChange={(e) => setMethod(e.target.value)}
        >
          <option value="all">Todas as formas</option>
          <option>PIX</option>
          <option>Cartão</option>
          <option>Dinheiro</option>
          <option>Transferência</option>
        </select>
      </div>
      <Panel title="Pagamentos pendentes" subtitle="Saldos por cliente e spot">
        <div className="data-table-wrap mt-4">
          <table className="data-table">
            <thead>
              <tr>
                <th>CLIENTE / TIME</th>
                <th>BREAK</th>
                <th>FORMA</th>
                <th>VALOR TOTAL</th>
                <th>RECEBIDO</th>
                <th>A RECEBER</th>
                <th>STATUS</th>
                <th>COBRANÇA</th>
              </tr>
            </thead>
            <tbody>
              {pending.map((s) => (
                <tr key={s.id}>
                  <td className="font-medium">
                    {s.customer}
                    <p className="table-title">{s.team}</p>
                  </td>
                  <td>
                    #{String(s.breakId).padStart(3, "0")}{" "}
                    <LeagueBadge league={breaks.find((b) => b.id === s.breakId)?.league ?? "NBA"} />
                  </td>
                  <td>{s.method}</td>
                  <td>{money(finalPrice(s))}</td>
                  <td className="text-success">{money(s.received)}</td>
                  <td className="text-warning">{money(outstanding(s))}</td>
                  <td>
                    <Badge>{paymentStatus(s)}</Badge>
                  </td>
                  <td>
                    <Button
                      size="icon"
                      variant="ghost"
                      title="Copiar cobrança"
                      aria-label={`Copiar cobrança de ${s.customer} ${s.team}`}
                      onClick={() =>
                        void copyText(
                          `Olá, ${s.customer}! Seu spot ${s.team} no Break #${String(s.breakId).padStart(3, "0")} da CARIOCARDS tem um saldo de ${money(outstanding(s))}. Vamos confirmar seu pagamento?`,
                        )
                      }
                    >
                      <Copy />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {pending.length === 0 && (
            <div className="empty">Nenhum pagamento pendente neste filtro.</div>
          )}
        </div>
      </Panel>
      <Panel title="Histórico de pagamentos" subtitle="Novos lançamentos da V2 · valores iniciais da demonstração não têm histórico">
        <div className="data-table-wrap mt-4"><table className="data-table">
          <thead><tr><th>DATA</th><th>CLIENTE</th><th>FORMA</th><th>SPOTS</th><th>VALOR</th><th>TAXA</th><th>STATUS</th><th>AÇÃO</th></tr></thead>
          <tbody>{[...payments].reverse().map(p=><tr key={p.id}><td>{p.date}</td><td>{p.customer}</td><td>{p.method}</td><td>{p.allocations.length}</td><td>{money(p.amount)}</td><td>{money(p.fee)}</td><td>{p.reversed?"Estornado":"Confirmado"}</td><td>{!p.reversed && <Button size="sm" variant="outline" onClick={()=>{
            if(!window.confirm("Registrar estorno interno? Isso não devolve dinheiro ao cliente. A taxa permanece como despesa."))return;
            try{undoPayment(p.id);toast.success("Estorno interno registrado");}catch(e){toast.error(e instanceof Error?e.message:"Não foi possível estornar");}
          }}>Estornar</Button>}</td></tr>)}</tbody>
        </table>{payments.length===0&&<div className="empty">Nenhum novo pagamento registrado.</div>}</div>
      </Panel>
      <ActionModal kind={kind} close={() => setKind(null)} />
    </>
  );
}
export function FinancePage() {
  const { breaks, spots, expenses, settings } = useDemo();
  const [category, setCategory] = useState("all");
  const [scope, setScope] = useState("all");
  const [kind, setKind] = useState<"expense" | null>(null);
  const totals = summarize(breaks, spots, expenses);
  const filtered = expenses.filter(
    (e) =>
      (category === "all" || e.category === category) &&
      (scope === "all" || (scope === "general" ? e.breakId === null : e.breakId !== null)),
  );
  const exportExpenses = () => {
    const csv =
      "\uFEFFData;Descrição;Categoria;Break;Valor\n" +
      filtered
        .map((e) =>
          [
            e.date,
            csvCell(e.description),
            csvCell(e.category),
            e.breakId ?? "Geral",
            e.amount.toFixed(2).replace(".", ","),
          ].join(";"),
        )
        .join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "cariocards-despesas.csv";
    a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <>
      <Heading title="Financeiro" subtitle="Uma visão clara dos custos e do resultado da operação.">
        <Button variant="outline" size="sm" onClick={exportExpenses}>
          <Download /> Exportar
        </Button>
        <Button size="sm" onClick={() => setKind("expense")}>
          <Plus /> Registrar despesa
        </Button>
      </Heading>
      <div className="kpi-grid mb-6">
        <Metric
          title="Custos e despesas"
          value={money(totals.costs)}
          detail="Despesas efetivamente realizadas"
          icon={Receipt}
        />
        <Metric
          title="Custos dos breaks"
          value={money(
            expenses
              .filter(
                (e) =>
                  e.breakId !== null &&
                  !["Aporte", "Retirada", "Receita extra"].includes(e.category),
              )
              .reduce((sum, e) => sum + e.amount, 0),
          )}
          detail="Vinculados a um break"
          icon={Layers}
        />
        <Metric
          title="Lucro potencial"
          value={money(totals.profit)}
          detail="Sem deduzir provisões novamente"
          icon={TrendingUp}
          tone="text-success"
        />
        <Metric
          title="Saldo operacional"
          value={money(totals.balance)}
          detail="Recebimentos + aportes − saídas"
          icon={Wallet}
          tone={totals.balance < 0 ? "text-danger" : "text-success"}
        />
      </div>
      <div className="filters">
        <div className="filter-group">
          <Filter size={14} className="text-muted-foreground" />
          <select
            className="control"
            aria-label="Categoria de despesa"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="all">Todas as categorias</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <select
            className="control"
            aria-label="Vínculo da despesa"
            value={scope}
            onChange={(e) => setScope(e.target.value)}
          >
            <option value="all">Toda a operação</option>
            <option value="break">Custos de breaks</option>
            <option value="general">Operação geral</option>
          </select>
        </div>
        <span className="small-label">
          {filtered.length} lançamentos · {money(filtered.reduce((sum, e) => sum + e.amount, 0))}
        </span>
      </div>
      <Panel title="Lançamentos financeiros" subtitle="Custos reais, aportes e movimentações">
        <div className="data-table-wrap mt-4">
          <table className="data-table">
            <thead>
              <tr>
                <th>DATA</th>
                <th>DESCRIÇÃO</th>
                <th>CATEGORIA</th>
                <th>VÍNCULO</th>
                <th>VALOR</th>
                <th>STATUS</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((e) => (
                <tr key={e.id}>
                  <td className="text-muted-foreground">{e.date}</td>
                  <td className="font-medium">{e.description}</td>
                  <td>{e.category}</td>
                  <td>
                    {e.breakId ? `Break #${String(e.breakId).padStart(3, "0")}` : "Operação geral"}
                  </td>
                  <td>{money(e.amount)}</td>
                  <td>
                    <Badge>Pago</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <div className="empty">Nenhum lançamento encontrado.</div>}
        </div>
      </Panel>
      <div className="bottom-row">
        <Panel title="Provisões estimadas" subtitle="Estimativas separadas das despesas realizadas">
          <div className="mt-3">
            <div className="list-row">
              <span>Insumos operacionais</span>
              <span>{settings.supplies}%</span>
            </div>
            <div className="list-row">
              <span>Taxas de pagamento</span>
              <span>{settings.paymentFees}%</span>
            </div>
            <div className="list-row">
              <strong>Provisão total · {round(settings.supplies + settings.paymentFees)}%</strong>
              <strong className="text-primary">{money(provisions(totals.potential, settings))}</strong>
            </div>
            <p className="px-5 pb-5 pt-3 text-[10px] text-muted-foreground">
              Estimativa sobre a receita potencial. Não compõe os custos reais nem é descontada
              novamente do resultado.
            </p>
          </div>
        </Panel>
        <Panel title="Taxas e condições" subtitle="Parâmetros financeiros da operação">
          <div className="mt-3">
            <div className="list-row">
              <span>Taxa PIX</span>
              <span className="text-success">{settings.pixFee}%</span>
            </div>
            <div className="list-row">
              <span>Cartão em até 3 parcelas · máximo do vendedor</span>
              <span>{settings.cardFee}%</span>
            </div>
            <div className="list-row">
              <span>Despesas gerais realizadas</span>
              <strong>
                {money(
                  expenses
                    .filter(
                      (e) =>
                        e.breakId === null &&
                        !["Aporte", "Retirada", "Receita extra"].includes(e.category),
                    )
                    .reduce((sum, e) => sum + e.amount, 0),
                )}
              </strong>
            </div>
            <div className="px-5 py-3">
              <Button variant="link" size="sm" asChild>
                <Link to="/configuracoes">
                  Ver configurações <ArrowUpRight />
                </Link>
              </Button>
            </div>
          </div>
        </Panel>
      </div>
      <ActionModal kind={kind} close={() => setKind(null)} />
    </>
  );
}
