export type League = "NBA" | "NFL" | "Futebol";
export type Reservation = "Disponível" | "Reservado" | "Vendido" | "Uso próprio" | "Cancelado";
export type Break = {
  id: number;
  league: League;
  name: string;
  status: string;
  total: number;
  occupied: number;
  potential: number;
  reserved: number;
  received: number;
  costs: number;
  date: string;
  boxCount?: number;
  cardCount?: number;
  guaranteedAutos?: number;
  checklist?: string;
};
export type Spot = {
  id: number;
  breakId: number;
  team: string;
  price: number;
  discount: number;
  customer: string;
  status: Reservation;
  received: number;
  method: string;
};
export type Expense = {
  id: number;
  description: string;
  category: string;
  breakId: number | null;
  amount: number;
  date: string;
};
export type Payment = {
  id: number;
  customer: string;
  date: string;
  method: string;
  amount: number;
  fee: number;
  allocations: { spotId: number; amount: number }[];
  reversed?: boolean;
};
export type FinancialSettings = { pixFee: number; cardFee: number; supplies: number; paymentFees: number };
export const csvCell = (value: string) => '"' + (/^[\s]*[=+\-@]/.test(value) ? "'"+value : value).replace(/"/g,'""') + '"';
export const money = (value: number) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export const round = (value: number) => Math.round(value * 100) / 100;
export const finalPrice = (spot: Spot) => Math.max(0, round(spot.price - spot.discount));
export const commercialValue = (spot: Spot) =>
  ["Reservado", "Vendido"].includes(spot.status) ? finalPrice(spot) : 0;
export const outstanding = (spot: Spot) =>
  Math.max(0, round(commercialValue(spot) - spot.received));
export const paymentStatus = (spot: Spot) =>
  !["Reservado", "Vendido"].includes(spot.status) ? "Não pago" : spot.received >= finalPrice(spot) ? "Pago" : spot.received > 0 ? "Parcial" : "Não pago";
export const financialSettings: FinancialSettings = { pixFee: 0, cardFee: 7, supplies: 1.5, paymentFees: 2.5 };
export const provisions = (revenue: number, settings = financialSettings) =>
  round((revenue * (settings.supplies + settings.paymentFees)) / 100);
export const initialBreaks: Break[] = [
  {
    id: 1,
    league: "NBA",
    name: "Topps Flagship Basketball 2026/27 Jumbo",
    status: "Concluído",
    total: 30,
    occupied: 30,
    potential: 3221.75,
    reserved: 3221.75,
    received: 3221.75,
    costs: 2483.26,
    date: "18/11/2026",
  },
  {
    id: 2,
    league: "NFL",
    name: "Topps Chrome Football 2026 Jumbo + Heritage Mega",
    status: "Lista fechada",
    total: 32,
    occupied: 32,
    potential: 6351.25,
    reserved: 6351.25,
    received: 3355.25,
    costs: 5699.25,
    date: "25/11/2026",
  },
  {
    id: 3,
    league: "NBA",
    name: "Topps Flagship Basketball 2026/27 Hobby",
    status: "Concluído",
    total: 30,
    occupied: 30,
    potential: 2065.25,
    reserved: 2065.25,
    received: 2065.25,
    costs: 1982.19,
    date: "28/11/2026",
  },
  {
    id: 4,
    league: "NBA",
    name: "Topps Flagship Basketball 2026/27 Jumbo",
    status: "Lista aberta",
    total: 30,
    occupied: 26,
    potential: 3325,
    reserved: 2845,
    received: 70,
    costs: 2434.31,
    date: "02/12/2026",
  },
];
export const customers = [
  "Gabriel M.",
  "Lucas R.",
  "Rafael S.",
  "Bruno C.",
  "Pedro A.",
  "Matheus L.",
  "Felipe T.",
  "André P.",
];
const nba = [
  "Atlanta Hawks",
  "Boston Celtics",
  "Brooklyn Nets",
  "Charlotte Hornets",
  "Chicago Bulls",
  "Cleveland Cavaliers",
  "Dallas Mavericks",
  "Denver Nuggets",
  "Detroit Pistons",
  "Golden State Warriors",
  "Houston Rockets",
  "Indiana Pacers",
  "LA Clippers",
  "Los Angeles Lakers",
  "Memphis Grizzlies",
  "Miami Heat",
  "Milwaukee Bucks",
  "Minnesota Timberwolves",
  "New Orleans Pelicans",
  "New York Knicks",
  "Oklahoma City Thunder",
  "Orlando Magic",
  "Philadelphia 76ers",
  "Phoenix Suns",
  "Portland Trail Blazers",
  "Sacramento Kings",
  "San Antonio Spurs",
  "Toronto Raptors",
  "Utah Jazz",
  "Washington Wizards",
];
const nfl = [
  "Arizona Cardinals",
  "Atlanta Falcons",
  "Baltimore Ravens",
  "Buffalo Bills",
  "Carolina Panthers",
  "Chicago Bears",
  "Cincinnati Bengals",
  "Cleveland Browns",
  "Dallas Cowboys",
  "Denver Broncos",
  "Detroit Lions",
  "Green Bay Packers",
  "Houston Texans",
  "Indianapolis Colts",
  "Jacksonville Jaguars",
  "Kansas City Chiefs",
  "Las Vegas Raiders",
  "Los Angeles Chargers",
  "Los Angeles Rams",
  "Miami Dolphins",
  "Minnesota Vikings",
  "New England Patriots",
  "New Orleans Saints",
  "New York Giants",
  "New York Jets",
  "Philadelphia Eagles",
  "Pittsburgh Steelers",
  "San Francisco 49ers",
  "Seattle Seahawks",
  "Tampa Bay Buccaneers",
  "Tennessee Titans",
  "Washington Commanders",
];
export const teamsForLeague = (league: League): readonly string[] =>
  league === "NBA" ? nba : league === "NFL" ? nfl : [];
const split = (total: number, count: number, index: number) => {
  const cents = Math.round(total * 100);
  return (Math.floor(cents / count) + (index < cents % count ? 1 : 0)) / 100;
};
export function createBreakSpots(b: Break): Spot[] {
  const teams = teamsForLeague(b.league);
  if (!Number.isInteger(b.total) || b.total < 1 || b.total > 99 ||
      (teams.length > 0 && b.total !== teams.length) ||
      !Number.isFinite(b.potential) || b.potential < b.total / 100) {
    throw new Error("Quantidade de spots ou receita inválida.");
  }
  return Array.from({ length: b.total }, (_, i) => ({
    id: b.id * 100 + i,
    breakId: b.id,
    team: teams[i] ?? `Time ${i + 1}`,
    price: split(b.potential, b.total, i),
    discount: 0,
    customer: "",
    status: "Disponível",
    received: 0,
    method: "PIX",
  }));
}
export function allocatePayment(spots: Spot[], ids: number[], amount: number, method: string): Spot[] {
  const selected = spots.filter((s) => ids.includes(s.id)).sort((a,b) => a.id-b.id);
  const customer = selected[0]?.customer;
  const cents = Math.round(amount * 100);
  const max = selected.reduce((sum,s) => sum + Math.round(outstanding(s)*100), 0);
  if (!Number.isFinite(amount) || cents <= 0 || cents > max ||
      selected.length === 0 || selected.length !== ids.length || ids.length !== new Set(ids).size ||
      !customer?.trim() || selected.some(s => s.customer !== customer || outstanding(s) <= 0)) {
    throw new Error("Selecione spots pendentes de um mesmo cliente e informe um valor válido.");
  }
  let remaining = cents;
  const updates = new Map<number, Spot>();
  for (const spot of selected) {
    const allocated = Math.min(remaining, Math.round(outstanding(spot)*100));
    if (allocated > 0) {
      updates.set(spot.id, {...spot, received: round(spot.received + allocated/100), method});
      remaining -= allocated;
    }
  }
  return spots.map(s => updates.get(s.id) ?? s);
}
export function recordPayment(spots: Spot[], ids: number[], amount: number, method: string, fee: number, id: number, date: string) {
  if (!Number.isFinite(fee) || fee < 0 || round(fee) > round(amount)) throw new Error("Taxa inválida.");
  const next = allocatePayment(spots, ids, amount, method);
  const allocations = next.flatMap((s, i) => {
    const delta = round(s.received - spots[i]!.received);
    return delta > 0 ? [{spotId: s.id, amount: delta}] : [];
  });
  const payment: Payment = { id, customer: next.find(s => s.id === allocations[0]!.spotId)!.customer, date, method, amount: round(amount), fee: round(fee), allocations };
  return { spots: next, payment };
}
export function reversePayment(spots: Spot[], payment: Payment): Spot[] {
  if (payment.reversed) throw new Error("Pagamento já estornado.");
  const allocations = new Map(payment.allocations.map(a => [a.spotId,a.amount]));
  for (const [id,amount] of allocations) {
    const spot = spots.find(s => s.id === id);
    if (!spot || spot.customer !== payment.customer || spot.received < amount) throw new Error("Confira as reservas antes do estorno.");
  }
  return spots.map(s => allocations.has(s.id) ? {...s, received: round(s.received - allocations.get(s.id)!)} : s);
}
export function applyPrices(spots: Spot[], breakId: number, prices: Record<number, number>): Spot[] {
  const selected = spots.filter(s => s.breakId === breakId);
  if (!selected.length || selected.some(s => s.status !== "Disponível" || s.received > 0 ||
      !Number.isFinite(prices[s.id]) || prices[s.id]! < 0)) throw new Error("A edição em lote exige todos os spots disponíveis e preços válidos.");
  return spots.map(s => s.breakId === breakId ? {...s, price: round(prices[s.id]!), discount: 0} : s);
}
export const initialSpots: Spot[] = initialBreaks.flatMap((b) =>
  Array.from({ length: b.total }, (_, i) => ({
    id: b.id * 100 + i,
    breakId: b.id,
    team: (b.league === "NFL" ? nfl : nba)[i] ?? `Time ${i + 1}`,
    price: i < b.occupied ? split(b.reserved, b.occupied, i) : 120,
    discount: 0,
    customer: i < b.occupied ? (customers[i % customers.length] ?? "") : "",
    status: i < b.occupied ? "Reservado" : "Disponível",
    received: i < b.occupied ? split(b.received, b.occupied, i) : 0,
    method: i % 3 === 0 ? "Cartão" : "PIX",
  })),
);
export const initialExpenses: Expense[] = [
  ...initialBreaks.map((b) => ({
    id: b.id,
    description: `Caixas e custos · Break #${String(b.id).padStart(3, "0")}`,
    category: "Compra de caixa",
    breakId: b.id,
    amount: b.costs,
    date: b.date,
  })),
  {
    id: 5,
    description: "Materiais de proteção e organização",
    category: "Insumos",
    breakId: null,
    amount: 329.03,
    date: "20/11/2026",
  },
  {
    id: 6,
    description: "Fretes da operação",
    category: "Frete",
    breakId: null,
    amount: 280,
    date: "26/11/2026",
  },
  {
    id: 7,
    description: "Embalagens para envio",
    category: "Embalagem",
    breakId: null,
    amount: 160,
    date: "28/11/2026",
  },
];
export const categories = [
  "Compra de caixa",
  "Insumos",
  "Frete",
  "Impostos",
  "Embalagem",
  "Taxas",
  "Outros custos",
  "Aporte",
  "Retirada",
  "Receita extra",
];
export function summarize(breaks: Break[], spots: Spot[], expenses: Expense[]) {
  const potential = round(
    spots.reduce(
      (sum, s) => sum + (["Uso próprio", "Cancelado"].includes(s.status) ? 0 : finalPrice(s)),
      0,
    ),
  );
  const reserved = round(spots.reduce((sum, s) => sum + commercialValue(s), 0));
  const received = round(
    spots.reduce((sum, s) => sum + (commercialValue(s) > 0 ? s.received : 0), 0),
  );
  const costs = round(
    expenses
      .filter((e) => !["Aporte", "Receita extra", "Retirada"].includes(e.category))
      .reduce((sum, e) => sum + e.amount, 0),
  );
  const inflows = expenses
    .filter((e) => ["Aporte", "Receita extra"].includes(e.category))
    .reduce((s, e) => s + e.amount, 0);
  const withdrawals = expenses
    .filter((e) => e.category === "Retirada")
    .reduce((s, e) => s + e.amount, 0);
  return {
    potential,
    reserved,
    received,
    pending: round(reserved - received),
    costs,
    profit: round(potential - costs),
    margin: potential ? ((potential - costs) / potential) * 100 : 0,
    balance: round(received + inflows - costs - withdrawals),
    breaks: breaks.length,
  };
}
export const pageMeta = (title: string) => ({
  meta: [
    { title: `${title} | CARIOCARDS Manager` },
    {
      name: "description",
      content: `${title}: gestão de breaks esportivos, spots e finanças da CARIOCARDS. Ambiente de demonstração.`,
    },
    { property: "og:title", content: `${title} | CARIOCARDS Manager` },
    { property: "og:description", content: "Gestão de breaks NBA, NFL e futebol em um só lugar." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ],
});
