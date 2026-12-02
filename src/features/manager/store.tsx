import { createContext, useContext, useState, type ReactNode } from "react";
import {
  initialBreaks,
  initialSpots,
  initialExpenses,
  type Break,
  type Spot,
  type Expense,
} from "@/services/demo-service";
type Store = {
  breaks: Break[];
  spots: Spot[];
  expenses: Expense[];
  updateSpot: (spot: Spot) => void;
  addBreak: (b: Omit<Break, "id">) => void;
  addExpense: (expense: Omit<Expense, "id">) => void;
  reset: () => void;
};
const Context = createContext<Store | null>(null);
export function DemoProvider({ children }: { children: ReactNode }) {
  const [breaks, setBreaks] = useState(initialBreaks);
  const [spots, setSpots] = useState(initialSpots);
  const [expenses, setExpenses] = useState(initialExpenses);
  const value: Store = {
    breaks,
    spots,
    expenses,
    updateSpot: (spot) => setSpots((prev) => prev.map((s) => (s.id === spot.id ? spot : s))),
    addExpense: (expense) =>
      setExpenses((prev) => [
        ...prev,
        { ...expense, id: Math.max(0, ...prev.map((e) => e.id)) + 1 },
      ]),
    addBreak: (b) => {
      const id = Math.max(0, ...breaks.map((x) => x.id)) + 1;
      setBreaks((prev) => [...prev, { ...b, id }]);
      setSpots((prev) => [
        ...prev,
        ...Array.from({ length: b.total }, (_, i): Spot => ({
          id: id * 100 + i,
          breakId: id,
          team: `Time ${i + 1}`,
          price: Math.round((b.potential / b.total) * 100) / 100,
          discount: 0,
          customer: "",
          status: "Disponível",
          received: 0,
          method: "PIX",
        })),
      ]);
    },
    reset: () => {
      setBreaks(initialBreaks);
      setSpots(initialSpots);
      setExpenses(initialExpenses);
    },
  };
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useDemo() {
  const context = useContext(Context);
  if (!context) throw new Error("Ambiente de demonstração indisponível");
  return context;
}
