import { createContext, useContext, useState, type ReactNode } from "react";
import {
  initialBreaks,
  initialSpots,
  initialExpenses,
  createBreakSpots,
  allocatePayment,
  type Break,
  type Spot,
  type Expense,
} from "@/services/demo-service";
type Store = {
  breaks: Break[];
  spots: Spot[];
  expenses: Expense[];
  updateSpot: (spot: Spot) => void;
  registerPayment: (ids: number[], amount: number, method: string) => void;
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
    registerPayment: (ids, amount, method) => setSpots(allocatePayment(spots, ids, amount, method)),
    addExpense: (expense) =>
      setExpenses((prev) => [
        ...prev,
        { ...expense, id: Math.max(0, ...prev.map((e) => e.id)) + 1 },
      ]),
    addBreak: (b) => {
      const id = Math.max(0, ...breaks.map((x) => x.id)) + 1;
      const nextBreak = { ...b, id };
      const nextSpots = createBreakSpots(nextBreak);
      setBreaks((prev) => [...prev, nextBreak]);
      setSpots((prev) => [...prev, ...nextSpots]);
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
