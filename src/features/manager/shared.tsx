import { type ReactNode, type FormEvent, useState } from "react";
import { Plus, Wallet, Receipt, ArrowUpRight, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useDemo } from "./store";
import {
  categories,
  money,
  commercialValue,
  outstanding,
  finalPrice,
  teamsForLeague,
  round,
  type Spot,
  type League,
} from "@/services/demo-service";
import { toast } from "sonner";
export function Badge({ children }: { children: string }) {
  const color = ["Concluído", "Pago", "Vendido", "Entregue"].includes(children)
    ? "success"
    : ["Lista aberta", "Parcial", "Reservado", "Pendente"].includes(children)
      ? "warning"
      : ["Lista fechada", "Disponível", "Em preparação"].includes(children)
        ? "info"
        : "neutral";
  return <span className={`badge ${color}`}>{children}</span>;
}
export function LeagueBadge({ league }: { league: string }) {
  return <span className={`league-badge ${league === "NFL" ? "nfl" : ""}`}>{league}</span>;
}
export function Heading({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      <div className="actions">{children}</div>
    </div>
  );
}
export function Panel({
  title,
  subtitle,
  action,
  children,
  className = "",
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`panel ${className}`}>
      <div className="panel-head">
        <div>
          <h2>{title}</h2>
          {subtitle && <p className="panel-sub">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
export function Metric({
  title,
  value,
  detail,
  icon: Icon,
  tone = "",
  highlight = false,
}: {
  title: string;
  value: string;
  detail: string;
  icon: LucideIcon;
  tone?: string;
  highlight?: boolean;
}) {
  return (
    <div className={`metric ${highlight ? "highlight" : ""}`}>
      <div className="metric-title">
        <span>{title}</span>
        <span className={`metric-icon ${tone}`}>
          <Icon size={14} />
        </span>
      </div>
      <div className={`metric-value ${tone}`}>{value}</div>
      <div className="metric-detail">
        {highlight && <ArrowUpRight size={11} />} {detail}
      </div>
    </div>
  );
}
export function Occupancy({ count, total }: { count: number; total: number }) {
  return (
    <div className="occupancy">
      <div className="progress-track">
        <progress max={total || 1} value={count} aria-label="Ocupação dos spots" />
      </div>
      <span>
        {count}
        <span className="text-muted-foreground">/{total}</span>
      </span>
    </div>
  );
}
export function Field({
  label,
  children,
  full = false,
}: {
  label: string;
  children: ReactNode;
  full?: boolean;
}) {
  return (
    <label className={`field ${full ? "full" : ""}`}>
      <span>{label}</span>
      {children}
    </label>
  );
}
export function Filters({
  league,
  onLeague,
  breakId,
  onBreak,
}: {
  league: string;
  onLeague: (v: string) => void;
  breakId: string;
  onBreak: (v: string) => void;
}) {
  const { breaks } = useDemo();
  return (
    <div className="filter-group">
      <select
        aria-label="Filtrar por liga"
        className="control"
        value={league}
        onChange={(e) => {
          onLeague(e.target.value);
          onBreak("all");
        }}
      >
        <option value="all">Todas as ligas</option>
        <option>NBA</option>
        <option>NFL</option>
        <option>Futebol</option>
      </select>
      <select
        aria-label="Filtrar por break"
        className="control"
        value={breakId}
        onChange={(e) => onBreak(e.target.value)}
      >
        <option value="all">Todos os breaks</option>
        {breaks
          .filter((b) => league === "all" || b.league === league)
          .map((b) => (
            <option value={b.id} key={b.id}>
              Break #{String(b.id).padStart(3, "0")}
            </option>
          ))}
      </select>
    </div>
  );
}
export function QuickActions({ compact = false }: { compact?: boolean }) {
  const [kind, setKind] = useState<"break" | "payment" | "expense" | null>(null);
  return (
    <>
      <Button size="sm" variant="outline" onClick={() => setKind("expense")}>
        <Receipt /> {compact ? "Despesa" : "Registrar despesa"}
      </Button>
      <Button size="sm" variant="outline" onClick={() => setKind("payment")}>
        <Wallet /> {compact ? "Pagamento" : "Registrar pagamento"}
      </Button>
      <Button size="sm" onClick={() => setKind("break")}>
        <Plus /> Novo break
      </Button>
      <ActionModal kind={kind} close={() => setKind(null)} />
    </>
  );
}
export function ActionModal({
  kind,
  close,
}: {
  kind: "break" | "payment" | "expense" | null;
  close: () => void;
}) {
  const { breaks, spots, settings, addBreak, addExpense, registerPayment } = useDemo();
  const [error, setError] = useState("");
  const [league, setLeague] = useState<League>("NBA");
  const [customer, setCustomer] = useState("");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const pendingCustomers = [...new Set(spots.filter(s => outstanding(s) > 0 && s.customer.trim()).map(s => s.customer))].sort();
  const activeCustomer = pendingCustomers.includes(customer) ? customer : (pendingCustomers[0] ?? "");
  const pendingSpots = spots.filter(s => s.customer === activeCustomer && outstanding(s) > 0);
  const selectedSpots = pendingSpots.filter(s => selectedIds.includes(s.id));
  const selectedTotal = round(selectedSpots.reduce((sum,s) => sum + outstanding(s),0));
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const amount = Number(data.get("amount"));
    const date = new Date().toLocaleDateString("pt-BR");
    if (kind === "break") {
      const total = teamsForLeague(league).length || Number(data.get("total"));
      if (!Number.isInteger(total) || total < 1 || total > 99 || !Number.isFinite(amount) || amount < total / 100) {
        setError("Informe de 1 a 99 spots e receita suficiente para todos os spots.");
        return;
      }
      const cost = Number(data.get("cost") || 0);
      if (!Number.isFinite(cost) || cost < 0) { setError("Custo inválido."); return; }
      addBreak({
        name: String(data.get("name")).trim(),
        boxCount: Number(data.get("boxes") || 1),
        cardCount: Number(data.get("cards") || 0),
        guaranteedAutos: Number(data.get("autos") || 0),
        checklist: String(data.get("checklist") || "").trim(),
        league,
        status: "Lista aberta",
        total,
        occupied: 0,
        potential: amount,
        reserved: 0,
        received: 0,
        costs: round(cost),
        date,
      });
    } else if (kind === "expense") {
      if (amount <= 0) {
        setError("Informe um valor positivo.");
        return;
      }
      addExpense({
        description: String(data.get("description")),
        category: String(data.get("category")),
        breakId: data.get("breakId") === "general" ? null : Number(data.get("breakId")),
        amount,
        date,
      });
    } else if (kind === "payment") {
      try {
        registerPayment(selectedSpots.map(s => s.id), amount, String(data.get("method")), Number(data.get("fee") || 0));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Pagamento inválido.");
        return;
      }
    }
    toast.success(
      kind === "break"
        ? "Break criado na demonstração"
        : kind === "payment"
          ? "Pagamento registrado"
          : "Despesa registrada",
    );
    setError("");
    setSelectedIds([]);
    setCustomer("");
    close();
  }
  const title =
    kind === "break"
      ? "Novo break"
      : kind === "payment"
        ? "Registrar pagamento"
        : "Registrar despesa";
  return (
    <Dialog
      open={kind !== null}
      onOpenChange={(open) => {
        if (!open) {
          setError("");
          setSelectedIds([]);
          setCustomer("");
          close();
        }
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            Dados fictícios · salvos somente neste navegador.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-5" key={kind}>
          <div className="form-grid">
            {kind === "break" ? (
              <>
                <Field label="Nome do produto" full>
                  <input name="name" className="control" required />
                </Field>
                <Field label="Caixas (quantidade)"><input name="boxes" className="control" type="number" min="1" step="1" defaultValue="1" required /></Field>
                <Field label="Cards estimados"><input name="cards" className="control" type="number" min="0" step="1" defaultValue="0" /></Field>
                <Field label="Autógrafos garantidos"><input name="autos" className="control" type="number" min="0" step="1" defaultValue="0" /></Field>
                <Field label="Custo total já pago (R$)"><input name="cost" className="control" type="number" min="0" step="0.01" defaultValue="0" /></Field>
                <Field label="Checklist (URL ou referência)" full><input name="checklist" className="control" /></Field>
                <Field label="Liga">
                  <select name="league" className="control" value={league} onChange={e => setLeague(e.target.value as League)}>
                    <option>NBA</option>
                    <option>NFL</option>
                    <option>Futebol</option>
                  </select>
                </Field>
                <Field label="Quantidade de spots">
                  <input
                    name="total"
                    className="control"
                    type="number"
                    min="1"
                    max="99"
                    key={league}
                    defaultValue={teamsForLeague(league).length || 30}
                    readOnly={teamsForLeague(league).length > 0}
                    required
                  />
                </Field>
              </>
            ) : kind === "payment" ? (
              <>
                <Field label="Cliente" full>
                  <select className="control" value={activeCustomer} onChange={e => {setCustomer(e.target.value);setSelectedIds([]);}} required>
                    {pendingCustomers.map(name => <option key={name}>{name}</option>)}
                  </select>
                </Field>
                <Field label="Spots pendentes" full>
                  <div className="grid gap-2">
                    <Button type="button" size="sm" variant="outline" onClick={() => setSelectedIds(pendingSpots.map(s => s.id))}>Selecionar todos</Button>
                    <div className="grid gap-2 max-h-48 overflow-y-auto">
                      {pendingSpots.map(s => <label key={s.id} className="flex gap-2 items-center text-sm">
                        <input type="checkbox" checked={selectedIds.includes(s.id)} onChange={e => setSelectedIds(prev => e.target.checked ? [...prev,s.id] : prev.filter(id => id !== s.id))}/>
                        #{String(s.breakId).padStart(3,"0")} · {s.team} · {money(outstanding(s))}
                      </label>)}
                    </div>
                    <p className="text-sm">Total selecionado: {money(selectedTotal)}. Pagamentos parciais são distribuídos por ordem de break e spot.</p>
                  </div>
                </Field>
                <Field label="Forma de pagamento">
                  <select name="method" className="control">
                    <option>PIX</option>
                    <option>Cartão</option>
                    <option>Dinheiro</option>
                    <option>Transferência</option>
                  </select>
                </Field>
                <Field label="Taxa efetivamente cobrada (R$)"><input name="fee" className="control" type="number" min="0" step="0.01" defaultValue="0" /><small>Referência PIX: {settings.pixFee}% · cartão: {settings.cardFee}%. Informe a taxa real, sem duplicar provisões.</small></Field>
              </>
            ) : (
              <>
                <Field label="Descrição" full>
                  <input name="description" className="control" required />
                </Field>
                <Field label="Categoria">
                  <select name="category" className="control">
                    {categories.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Vincular ao break">
                  <select name="breakId" className="control">
                    <option value="general">Operação geral</option>
                    {breaks.map((b) => (
                      <option key={b.id} value={b.id}>
                        Break #{String(b.id).padStart(3, "0")}
                      </option>
                    ))}
                  </select>
                </Field>
              </>
            )}
            <Field label={kind === "break" ? "Receita potencial (R$)" : "Valor (R$)"}>
              <input
                name="amount"
                className="control"
                type="number"
                min="0.01"
                step="0.01"
                required
              />
            </Field>
          </div>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="outline" type="button" onClick={close}>
              Cancelar
            </Button>
            <Button type="submit">{kind === "payment" ? "Confirmar pagamento" : "Salvar"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
export function EditSpot({ spot, close }: { spot: Spot | null; close: () => void }) {
  const { updateSpot, extraCustomers, spots } = useDemo();
  const [error, setError] = useState("");
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!spot) return;
    const data = new FormData(e.currentTarget);
    const next: Spot = {
      ...spot,
      price: Number(data.get("price")),
      discount: Number(data.get("discount")),
      customer: String(data.get("customer")).trim(),
      status: String(data.get("status")) as Spot["status"],
    };
    if (
      !Number.isFinite(next.price) || !Number.isFinite(next.discount) || next.price < 0 || next.discount < 0 ||
      (spot.received > 0 && next.customer !== spot.customer) ||
      next.discount > next.price ||
      (commercialValue(next) > 0 && next.received > finalPrice(next)) ||
      (["Disponível", "Cancelado", "Uso próprio"].includes(next.status) && next.received > 0)
    ) {
      setError(
        "O preço final não pode ser menor que o valor recebido. Spots com pagamento devem manter uma reserva comercial.",
      );
      return;
    }
    if (["Reservado", "Vendido"].includes(next.status) && !next.customer.trim()) {
      setError("Informe o cliente da reserva.");
      return;
    }
    updateSpot(next);
    toast.success("Spot atualizado");
    setError("");
    close();
  };
  return (
    <Dialog
      open={!!spot}
      onOpenChange={(o) => {
        if (!o) {
          setError("");
          close();
        }
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Editar spot · {spot?.team}</DialogTitle>
          <DialogDescription>Reserva, preço e cliente do spot de demonstração.</DialogDescription>
        </DialogHeader>
        {spot && (
          <form onSubmit={submit} className="grid gap-5" key={spot.id}>
            <div className="form-grid">
              <Field label="Preço original (R$)">
                <input
                  className="control"
                  name="price"
                  type="number"
                  min="0"
                  step="0.01"
                  defaultValue={spot.price}
                  required
                />
              </Field>
              <Field label="Desconto (R$)">
                <input
                  className="control"
                  name="discount"
                  type="number"
                  min="0"
                  step="0.01"
                  defaultValue={spot.discount}
                  required
                />
              </Field>
              <Field label="Cliente" full>
                <input name="customer" className="control" list="spot-customers" defaultValue={spot.customer} />
                <datalist id="spot-customers">{[...new Set([...extraCustomers,...spots.map(s=>s.customer).filter(Boolean)])].map(n=><option key={n} value={n}/>)}</datalist>
              </Field>
              <Field label="Status da reserva" full>
                <select name="status" className="control" defaultValue={spot.status}>
                  {["Disponível", "Reservado", "Vendido", "Uso próprio", "Cancelado"].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </Field>
            </div>
            {error && (
              <p role="alert" className="form-error">
                {error}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <Button variant="outline" type="button" onClick={close}>
                Cancelar
              </Button>
              <Button type="submit">Salvar alterações</Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
