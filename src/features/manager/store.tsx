import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import {
  initialBreaks, initialSpots, initialExpenses, customers, financialSettings,
  createBreakSpots, recordPayment, reversePayment, applyPrices, round,
  type Break, type Spot, type Expense, type Payment, type FinancialSettings,
} from "@/services/demo-service";
type DemoData = {
  breaks: Break[]; spots: Spot[]; expenses: Expense[]; payments: Payment[];
  extraCustomers: string[]; shipments: Record<string,string>; tracking: Record<string,string>;
  benefits: Record<string,boolean>; settings: FinancialSettings;
  photoRequests: Record<string,boolean>;
};
const initial = (): DemoData => ({
  breaks: initialBreaks, spots: initialSpots, expenses: initialExpenses, payments: [],
  extraCustomers: [], shipments: {}, tracking: {}, benefits: {}, photoRequests: {}, settings: {...financialSettings},
});
const storageKey = "cariocards-demo-v2";
type Store = DemoData & {
  updateSpot: (spot: Spot) => void;
  registerPayment: (ids: number[], amount: number, method: string, fee?: number) => void;
  undoPayment: (id: number) => void;
  addBreak: (b: Omit<Break, "id">) => void;
  addExpense: (expense: Omit<Expense, "id">) => void;
  setPrices: (breakId: number, prices: Record<number,number>) => void;
  addCustomer: (name: string) => void;
  updateShipment: (name: string, status: string, tracking: string) => void;
  toggleBenefit: (name: string) => void;
  togglePhotoRequest: (name: string) => void;
  updateBreakStatus: (id: number, status: string) => void;
  updateSettings: (settings: FinancialSettings) => void;
  storageError: boolean;
  reset: () => void;
};
const Context = createContext<Store | null>(null);
const nextId = (items: {id:number}[]) => Math.max(0,...items.map(x => x.id))+1;
export function DemoProvider({ children }: { children: ReactNode }) {
  const [data,setData] = useState<DemoData>(initial);
  const [ready,setReady] = useState(false);
  const [storageError,setStorageError] = useState(false);
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const saved = JSON.parse(raw) as DemoData;
        if (!Array.isArray(saved.breaks) || !Array.isArray(saved.spots) || !Array.isArray(saved.expenses) || !Array.isArray(saved.payments)) throw new Error("Dados inválidos");
        setData({...initial(),...saved});
      }
    } catch { setStorageError(true); }
    setReady(true);
  },[]);
  useEffect(() => {
    if (!ready || storageError) return;
    try { window.localStorage.setItem(storageKey,JSON.stringify(data)); }
    catch { setStorageError(true); }
  },[data,ready,storageError]);
  const value: Store = {
    ...data, storageError,
    updateSpot: (spot) => setData(prev => ({...prev,spots:prev.spots.map(s=>s.id===spot.id?spot:s)})),
    registerPayment: (ids,amount,method,fee=0) => {
      const {spots,payment} = recordPayment(data.spots,ids,amount,method,fee,nextId(data.payments),new Date().toLocaleDateString("pt-BR"));
      const expenses = [...data.expenses];
      if (payment.fee > 0) {
        // Actual fee entered by the administrator, not a provision.
        const groups = new Map<number,number>();
        for (const a of payment.allocations) {
          const bid = spots.find(s=>s.id===a.spotId)!.breakId;
          groups.set(bid,round((groups.get(bid)??0)+a.amount));
        }
        let remaining = Math.round(payment.fee*100);
        const total = Math.round(payment.fee*100);
        [...groups].forEach(([breakId,gross],i) => {
          const cents = i===groups.size-1 ? remaining : Math.min(remaining,Math.round(total*gross/payment.amount));
          remaining-=cents;
          if(cents>0) expenses.push({id:nextId(expenses),description:`Taxa efetiva · pagamento #${payment.id}`,category:"Taxas",breakId,amount:cents/100,date:payment.date});
        });
      }
      setData(prev => ({...prev,spots,payments:[...prev.payments,payment],expenses}));
    },
    undoPayment: (id) => {
      const payment = data.payments.find(p=>p.id===id);
      if (!payment) throw new Error("Pagamento não encontrado.");
      const spots = reversePayment(data.spots,payment);
      setData(prev=>({...prev,spots,payments:prev.payments.map(p=>p.id===id?{...p,reversed:true}:p)}));
    },
    addExpense: (expense) => setData(prev=>({...prev,expenses:[...prev.expenses,{...expense,id:nextId(prev.expenses)}]})),
    addBreak: (b) => {
      const nextBreak={...b,id:nextId(data.breaks)};
      const nextSpots=createBreakSpots(nextBreak);
      setData(prev=>({...prev,breaks:[...prev.breaks,nextBreak],spots:[...prev.spots,...nextSpots],
        expenses:b.costs>0?[...prev.expenses,{id:nextId(prev.expenses),description:`Compra de caixas · Break #${nextBreak.id}`,category:"Compra de caixa",breakId:nextBreak.id,amount:b.costs,date:b.date}]:prev.expenses}));
    },
    setPrices: (breakId,prices) => {
      const spots=applyPrices(data.spots,breakId,prices);
      setData(prev=>({...prev,spots}));
    },
    addCustomer: (name) => {
      const normalized=name.trim();
      if (!normalized || [...customers,...data.extraCustomers,...data.spots.map(s=>s.customer)].some(n=>n.toLowerCase()===normalized.toLowerCase())) throw new Error("Nome inválido ou cliente existente.");
      setData(prev=>({...prev,extraCustomers:[...prev.extraCustomers,normalized]}));
    },
    updateShipment: (name,status,tracking) => setData(prev=>({...prev,shipments:{...prev.shipments,[name]:status},tracking:{...prev.tracking,[name]:tracking}})),
    toggleBenefit: (name) => setData(prev=>({...prev,benefits:{...prev.benefits,[name]:!prev.benefits[name]}})),
    togglePhotoRequest: (name) => setData(prev=>({...prev,photoRequests:{...prev.photoRequests,[name]:!prev.photoRequests[name]}})),
    updateBreakStatus: (id,status) => setData(prev=>({...prev,breaks:prev.breaks.map(b=>b.id===id?{...b,status}:b)})),
    updateSettings: (settings) => {
      if(Object.values(settings).some(v=>!Number.isFinite(v)||v<0||v>100)||settings.supplies+settings.paymentFees>100) throw new Error("Percentuais inválidos.");
      setData(prev=>({...prev,settings}));
    },
    reset: () => {setData(initial());setStorageError(false);},
  };
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useDemo() {
  const context = useContext(Context);
  if (!context) throw new Error("Ambiente de demonstração indisponível");
  return context;
}
