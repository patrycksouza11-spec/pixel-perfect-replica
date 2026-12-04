import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie,
} from "recharts";
import {
  ArrowUpRight,
  TrendingUp,
  Wallet,
  CircleDollarSign,
  Clock3,
  Receipt,
  ChartNoAxesCombined,
  Percent,
  Landmark,
  ChevronRight,
  CalendarDays,
  Filter,
  Download,
  Layers,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Badge,
  LeagueBadge,
  Heading,
  Panel,
  Metric,
  Occupancy,
  QuickActions,
  Filters,
} from "./shared";
import { useDemo } from "./store";
import {
  money,
  summarize,
  commercialValue,
  finalPrice,
  round,
  customers,
  outstanding,
} from "@/services/demo-service";
const chartTooltip = {
  backgroundColor: "var(--card)",
  border: "1px solid var(--border)",
  borderRadius: "6px",
  color: "var(--foreground)",
  fontSize: "11px",
};
export function Dashboard() {
  const { breaks, spots, expenses } = useDemo();
  const [league, setLeague] = useState("all");
  const [breakId, setBreakId] = useState("all");
  const [range, setRange] = useState("all");
  const filtered = breaks.filter(
    (b) =>
      (league === "all" || b.league === league) &&
      (breakId === "all" || b.id === Number(breakId)) &&
      (range !== "open" || b.status === "Lista aberta"),
  );
  const ids = new Set(filtered.map((b) => b.id));
  const selectedSpots = spots.filter((s) => ids.has(s.breakId));
  const selectedExpenses = expenses.filter((e) =>
    e.breakId === null
      ? league === "all" && breakId === "all" && range === "all"
      : ids.has(e.breakId),
  );
  const totals = summarize(filtered, selectedSpots, selectedExpenses);
  const revenueData = filtered.map((b) => ({
    name: `#${String(b.id).padStart(3, "0")}`,
    receita: round(
      selectedSpots
        .filter((s) => s.breakId === b.id)
        .reduce((sum, s) => sum + commercialValue(s), 0),
    ),
    despesas: round(
      expenses
        .filter(
          (e) =>
            e.breakId === b.id && !["Aporte", "Receita extra", "Retirada"].includes(e.category),
        )
        .reduce((sum, e) => sum + e.amount, 0),
    ),
  }));
  const profits = revenueData.map((b) => ({ name: b.name, lucro: round(b.receita - b.despesas) }));
  const expenseData = ["Compra de caixa", "Insumos", "Frete", "Embalagem", "Taxas", "Outros"]
    .map((name, index) => ({
      name,
      value: selectedExpenses
        .filter((e) =>
          index === 5
            ? ![
                "Compra de caixa",
                "Insumos",
                "Frete",
                "Embalagem",
                "Taxas",
                "Aporte",
                "Receita extra",
                "Retirada",
              ].includes(e.category)
            : e.category === name,
        )
        .reduce((sum, e) => sum + e.amount, 0),
      color:
        [
          "var(--primary)",
          "var(--info)",
          "var(--success)",
          "var(--warning)",
          "var(--danger)",
          "var(--muted-foreground)",
        ][index] ?? "var(--primary)",
    }))
    .filter((e) => e.value > 0);
  const pendingCustomers = [...new Set([...customers, ...selectedSpots.map(s => s.customer).filter(Boolean)])]
    .map((c) => ({
      name: c,
      value: round(
        selectedSpots.filter((s) => s.customer === c).reduce((sum, s) => sum + outstanding(s), 0),
      ),
      count: selectedSpots.filter((s) => s.customer === c && outstanding(s) > 0).length,
    }))
    .filter((c) => c.value > 0)
    .sort((a, b) => b.value - a.value);
  function exportReport() {
    const rows = [
      ["Indicador", "Valor"],
      ["Receita potencial", totals.potential],
      ["Receita reservada", totals.reserved],
      ["Total recebido", totals.received],
      ["A receber", totals.pending],
      ["Custos e despesas", totals.costs],
      ["Lucro potencial", totals.profit],
      ["Saldo operacional", totals.balance],
    ];
    const url = URL.createObjectURL(
      new Blob(["\uFEFF" + rows.map((r) => r.join(";")).join("\n")], {
        type: "text/csv;charset=utf-8",
      }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "cariocards-resumo.csv";
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <>
      <Heading
        title="Visão geral"
        subtitle="O jogo em números. Acompanhe cada detalhe da sua operação."
      >
        <QuickActions />
      </Heading>
      <div className="filters">
        <div className="filter-group">
          <Filter size={14} className="text-muted-foreground" />
          <Filters league={league} onLeague={setLeague} breakId={breakId} onBreak={setBreakId} />
        </div>
        <div className="filter-group">
          <CalendarDays size={13} className="text-muted-foreground" />
          <select
            className="control"
            aria-label="Período da visão geral"
            value={range}
            onChange={(e) => setRange(e.target.value)}
          >
            <option value="all">Toda a operação</option>
            <option value="open">Em andamento</option>
          </select>
          <Button variant="ghost" size="sm" onClick={exportReport}>
            <Download /> Exportar
          </Button>
        </div>
      </div>
      <div className="kpi-grid">
        <Metric
          title="Receita potencial"
          value={money(totals.potential)}
          detail={`${selectedSpots.filter((s) => !["Uso próprio", "Cancelado"].includes(s.status)).length} spots na operação`}
          icon={TrendingUp}
          highlight
          tone="text-primary"
        />
        <Metric
          title="Receita reservada"
          value={money(totals.reserved)}
          detail={`${totals.potential ? ((totals.reserved / totals.potential) * 100).toFixed(1).replace(".", ",") : 0}% da receita potencial`}
          icon={Wallet}
        />
        <Metric
          title="Total recebido"
          value={money(totals.received)}
          detail="Pagamentos confirmados"
          icon={CircleDollarSign}
          tone="text-success"
        />
        <Metric
          title="A receber"
          value={money(totals.pending)}
          detail="Saldo de reservas em aberto"
          icon={Clock3}
          tone="text-warning"
        />
        <Metric
          title="Custos e despesas"
          value={money(totals.costs)}
          detail="Custos reais da operação"
          icon={Receipt}
        />
        <Metric
          title="Lucro potencial"
          value={money(totals.profit)}
          detail="Receita potencial − custos reais"
          icon={ChartNoAxesCombined}
          tone="text-success"
        />
        <Metric
          title="Margem projetada"
          value={`${totals.margin.toFixed(2).replace(".", ",")}%`}
          detail="Sobre a receita potencial"
          icon={Percent}
        />
        <Metric
          title="Saldo operacional"
          value={money(totals.balance)}
          detail="Recebido − despesas realizadas"
          icon={Landmark}
          tone={totals.balance < 0 ? "text-danger" : "text-success"}
        />
      </div>
      <div className="chart-row">
        <Panel
          title="Receita × despesas"
          subtitle="Comparativo por break"
          action={<span className="small-label">BRL</span>}
        >
          <div className="chart-area">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData} margin={{ left: 0, right: 14, top: 8, bottom: 0 }}>
                <defs>
                  <linearGradient id="revenue-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.15} />
                    <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--chart-grid)" vertical={false} strokeDasharray="3 4" />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "var(--muted-foreground)", fontSize: 9 }}
                  axisLine={false}
                  tickLine={false}
                  dy={8}
                />
                <YAxis
                  tick={{ fill: "var(--muted-foreground)", fontSize: 9 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${Number(v) / 1000}k`}
                  width={35}
                />
                <Tooltip contentStyle={chartTooltip} formatter={(v) => money(Number(v))} />
                <Area
                  isAnimationActive={false}
                  name="Receita reservada"
                  type="monotone"
                  dataKey="receita"
                  stroke="var(--primary)"
                  strokeWidth={2.5}
                  fill="url(#revenue-fill)"
                  dot={{ r: 3, fill: "var(--primary)", strokeWidth: 0 }}
                />
                <Area
                  isAnimationActive={false}
                  name="Despesas"
                  type="monotone"
                  dataKey="despesas"
                  stroke="var(--info)"
                  strokeWidth={2}
                  fill="transparent"
                  strokeDasharray="5 4"
                  dot={{ r: 2, fill: "var(--info)", strokeWidth: 0 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-legend">
            <span>
              <i className="legend-dot legend-revenue" /> Receita reservada
            </span>
            <span>
              <i className="legend-dot legend-expense" /> Despesas reais
            </span>
          </div>
        </Panel>
        <Panel title="Lucro por break" subtitle="Receita reservada − custos">
          <div className="chart-area">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={profits} margin={{ left: -12, right: 8, top: 8, bottom: 0 }}>
                <CartesianGrid stroke="var(--chart-grid)" vertical={false} strokeDasharray="3 4" />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "var(--muted-foreground)", fontSize: 9 }}
                  axisLine={false}
                  tickLine={false}
                  dy={8}
                />
                <YAxis
                  tick={{ fill: "var(--muted-foreground)", fontSize: 9 }}
                  axisLine={false}
                  tickLine={false}
                  width={45}
                />
                <Tooltip contentStyle={chartTooltip} formatter={(v) => money(Number(v))} />
                <Bar
                  isAnimationActive={false}
                  name="Lucro"
                  dataKey="lucro"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={28}
                >
                  {profits.map((p, i) => (
                    <Cell
                      key={p.name}
                      fill={
                        p.lucro < 0
                          ? "var(--danger)"
                          : i === 0
                            ? "var(--primary)"
                            : "var(--success)"
                      }
                      fillOpacity={i === 0 ? 1 : 0.8}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-legend">
            <span>
              <i className="legend-dot legend-supply" /> Resultado por break
            </span>
          </div>
        </Panel>
        <Panel title="Distribuição de despesas" subtitle="Custos reais por categoria">
          <div className="donut-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  isAnimationActive={false}
                  data={expenseData}
                  innerRadius={54}
                  outerRadius={67}
                  dataKey="value"
                  stroke="var(--card)"
                  strokeWidth={4}
                  paddingAngle={2}
                >
                  {expenseData.map((e) => (
                    <Cell key={e.name} fill={e.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={chartTooltip} formatter={(v) => money(Number(v))} />
              </PieChart>
            </ResponsiveContainer>
            <div className="donut-center">
              <span>Total de despesas</span>
              <strong>{money(totals.costs)}</strong>
            </div>
          </div>
          <div className="expense-legend">
            {expenseData.slice(0, 4).map((e) => (
              <div key={e.name}>
                <span>
                  <i className="legend-dot" style={{ background: e.color }} />
                  {e.name}
                </span>
                <span>
                  {totals.costs ? ((e.value / totals.costs) * 100).toFixed(1).replace(".", ",") : 0}
                  %
                </span>
              </div>
            ))}
          </div>
        </Panel>
      </div>
      <Panel
        className="table-section"
        title="Breaks recentes"
        subtitle="Sua operação, break por break"
        action={
          <Button variant="link" size="sm" asChild>
            <Link to="/breaks">
              Ver todos <ArrowUpRight />
            </Link>
          </Button>
        }
      >
        <div className="data-table-wrap mt-4">
          <table className="data-table">
            <thead>
              <tr>
                <th>BREAK / PRODUTO</th>
                <th>LIGA</th>
                <th>STATUS</th>
                <th>OCUPAÇÃO</th>
                <th>RECEITA RESERVADA</th>
                <th>A RECEBER</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {[...filtered].reverse().map((b) => {
                const bs = spots.filter((s) => s.breakId === b.id);
                return (
                  <tr key={b.id}>
                    <td>
                      <Link
                        to="/breaks/$id"
                        params={{ id: String(b.id) }}
                        className="font-semibold"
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
                    <td className="font-medium">
                      {money(bs.reduce((sum, s) => sum + commercialValue(s), 0))}
                    </td>
                    <td
                      className={
                        bs.some((s) => outstanding(s) > 0)
                          ? "text-warning"
                          : "text-muted-foreground"
                      }
                    >
                      {money(bs.reduce((sum, s) => sum + outstanding(s), 0))}
                    </td>
                    <td>
                      <Button variant="ghost" size="icon" title="Abrir break" asChild>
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
          {filtered.length === 0 && (
            <div className="empty">Nenhum break encontrado para estes filtros.</div>
          )}
        </div>
      </Panel>
      <div className="bottom-row">
        <Panel
          title="Pagamentos pendentes"
          action={<span className="badge warning">{money(totals.pending)}</span>}
        >
          <div className="mt-3">
            {pendingCustomers.slice(0, 3).map((c) => (
              <div className="list-row" key={c.name}>
                <div className="flex items-center gap-10">
                  <div className="flex items-center gap-9">
                    <div className="avatar">{c.name.slice(0, 2).toUpperCase()}</div>
                    <div>
                      {c.name}
                      <small>{c.count} spots com saldo em aberto</small>
                    </div>
                  </div>
                </div>
                <div className="text-warning font-medium">{money(c.value)}</div>
              </div>
            ))}
            {pendingCustomers.length === 0 && (
              <div className="empty">Todos os pagamentos estão em dia.</div>
            )}
            <div className="px-5 py-3">
              <Button asChild size="sm" variant="link">
                <Link to="/pagamentos">
                  Gerenciar pagamentos <ArrowUpRight />
                </Link>
              </Button>
            </div>
          </div>
        </Panel>
        <Panel
          title="Spots disponíveis"
          action={
            <span className="badge info">
              {selectedSpots.filter((s) => s.status === "Disponível").length} disponíveis
            </span>
          }
        >
          <div className="mt-3">
            {filtered
              .filter((b) => spots.some((s) => s.breakId === b.id && s.status === "Disponível"))
              .map((b) => (
                <div className="list-row" key={b.id}>
                  <div className="flex items-center gap-3">
                    <div className="metric-icon text-primary">
                      <Layers size={15} />
                    </div>
                    <div>
                      Break #{String(b.id).padStart(3, "0")} <LeagueBadge league={b.league} />
                      <small>
                        {
                          spots.filter((s) => s.breakId === b.id && s.status === "Disponível")
                            .length
                        }{" "}
                        spots ·{" "}
                        {money(
                          spots
                            .filter((s) => s.breakId === b.id && s.status === "Disponível")
                            .reduce((sum, s) => sum + finalPrice(s), 0),
                        )}{" "}
                        em oportunidades
                      </small>
                    </div>
                  </div>
                  <Button asChild size="icon" variant="ghost" title="Ver spots do break">
                    <Link to="/breaks/$id" params={{ id: String(b.id) }}>
                      <ChevronRight />
                    </Link>
                  </Button>
                </div>
              ))}
            {!selectedSpots.some((s) => s.status === "Disponível") && (
              <div className="empty">Nenhum spot disponível neste filtro.</div>
            )}
            <div className="px-5 py-3">
              <Button asChild size="sm" variant="link">
                <Link to="/spots">
                  Ver todos os spots <ArrowUpRight />
                </Link>
              </Button>
            </div>
          </div>
        </Panel>
      </div>
    </>
  );
}
