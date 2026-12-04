import { describe, it, expect } from "vitest";
import {
  initialBreaks,
  initialSpots,
  initialExpenses,
  summarize,
  commercialValue,
  outstanding,
  provisions,
  financialSettings,
  createBreakSpots,
  allocatePayment,
  recordPayment,
  reversePayment,
  applyPrices,
  csvCell,
  type Spot,
} from "./demo-service";
const sample: Spot = {
  id: 1,
  breakId: 1,
  team: "Time",
  price: 120,
  discount: 20,
  customer: "Cliente",
  status: "Reservado",
  received: 40,
  method: "PIX",
};
describe("Financial rules", () => {
  it("matches all eight requested executive totals", () => {
    const t = summarize(initialBreaks, initialSpots, initialExpenses);
    expect(t.potential).toBe(14963.25);
    expect(t.reserved).toBe(14483.25);
    expect(t.received).toBe(8712.25);
    expect(t.pending).toBe(5771);
    expect(t.costs).toBe(13368.04);
    expect(t.profit).toBe(1595.21);
    expect(Number(t.margin.toFixed(2))).toBe(10.66);
    expect(t.balance).toBe(-4655.79);
  });
  it("excludes own-use spots from commercial revenue", () => {
    expect(commercialValue({ ...sample, status: "Uso próprio" })).toBe(0);
    const t = summarize([], [{ ...sample, status: "Uso próprio" }], []);
    expect(t.potential).toBe(0);
    expect(t.received).toBe(0);
  });
  it("applies discount and subtracts payments for the outstanding balance", () => {
    expect(commercialValue(sample)).toBe(100);
    expect(outstanding(sample)).toBe(60);
  });
  it("keeps PIX fee at zero", () => expect(financialSettings.pixFee).toBe(0));
  it("limits the seller-paid three-installment card fee to seven percent", () =>
    expect(financialSettings.cardFee).toBe(7));
  it("provisions 1.5 percent for supplies", () => expect(financialSettings.supplies).toBe(1.5));
  it("provisions 2.5 percent for payment fees", () =>
    expect(financialSettings.paymentFees).toBe(2.5));
  it("totals four percent provisions without counting them as actual expenses", () => {
    expect(provisions(1000)).toBe(40);
    expect(summarize([], [sample], []).costs).toBe(0);
    expect(summarize([], [sample], []).profit).toBe(100);
  });
  it("payment updates flow into executive totals", () => {
    const next = initialSpots.map((s, i) => (i === 100 ? { ...s, received: s.received + 10 } : s));
    const before = summarize(initialBreaks, initialSpots, initialExpenses);
    const after = summarize(initialBreaks, next, initialExpenses);
    expect(after.received).toBe(before.received + 10);
    expect(after.pending).toBe(before.pending - 10);
  });
  it("separates capital and withdrawals from costs", () => {
    const t = summarize(
      [],
      [],
      [
        {
          id: 1,
          description: "Aporte",
          category: "Aporte",
          breakId: null,
          amount: 100,
          date: "02/12/2026",
        },
        {
          id: 2,
          description: "Retirada",
          category: "Retirada",
          breakId: null,
          amount: 30,
          date: "02/12/2026",
        },
      ],
    );
    expect(t.costs).toBe(0);
    expect(t.balance).toBe(70);
  });
  it("preserves the four requested break records", () => {
    expect(initialBreaks.map((b) => [b.id, b.total, b.occupied, b.costs])).toEqual([
      [1, 30, 30, 2483.26],
      [2, 32, 32, 5699.25],
      [3, 30, 30, 1982.19],
      [4, 30, 26, 2434.31],
    ]);
  });
});

describe("V2 operational rules", () => {
  it("creates all NBA and NFL teams and preserves the exact target in cents", () => {
    for (const b of [initialBreaks[0]!, initialBreaks[1]!]) {
      const spots = createBreakSpots({...b, potential: 3900.01});
      expect(spots).toHaveLength(b.league === "NBA" ? 30 : 32);
      expect(new Set(spots.map(s => s.team)).size).toBe(spots.length);
      expect(Math.round(spots.reduce((sum,s) => sum + s.price,0)*100)).toBe(390001);
      expect(spots.every(s => s.status === "Disponível")).toBe(true);
    }
  });
  it("allocates a partial payment across spots without exceeding their balances", () => {
    const second = {...sample,id:2,received:0};
    const next = allocatePayment([sample,second],[1,2],80,"PIX");
    expect(next.map(s => s.received)).toEqual([100,20]);
    expect(next.map(outstanding)).toEqual([0,80]);
  });
  it("rejects excessive payments and mixed customers", () => {
    expect(() => allocatePayment([sample],[1],61,"PIX")).toThrow();
    expect(() => allocatePayment([sample,{...sample,id:2,customer:"Outro"}],[1,2],50,"PIX")).toThrow();
  });
});

describe("V2 ledger and pricing", () => {
  it("records exact allocations and reverses a payment without changing unrelated spots", () => {
    const second = {...sample,id:2,received:0};
    const next = recordPayment([sample,second],[1,2],80,"Cartão",5.6,1,"04/12/2026");
    expect(next.payment.allocations).toEqual([{spotId:1,amount:60},{spotId:2,amount:20}]);
    expect(next.payment.fee).toBe(5.6);
    expect(reversePayment(next.spots,next.payment).map(s=>s.received)).toEqual([40,0]);
    expect(()=>reversePayment(next.spots,{...next.payment,reversed:true})).toThrow();
  });
  it("rejects invalid fee and protects reserved spots from bulk edits", () => {
    expect(()=>recordPayment([sample],[1],40,"PIX",41,1,"04/12/2026")).toThrow();
    expect(()=>applyPrices([sample],1,{1:200})).toThrow();
    const available = {...sample,status:"Disponível" as const,received:0};
    expect(applyPrices([available],1,{1:199.99})[0]!.price).toBe(199.99);
  });
});

describe("V2 validation edge cases", () => {
  it("rejects duplicate and unknown spot IDs", () => {
    expect(() => allocatePayment([sample],[1,1],10,"PIX")).toThrow();
    expect(() => allocatePayment([sample],[1,999],10,"PIX")).toThrow();
  });
  it("retains cents in exact split and accepts editable provisions", () => {
    expect(provisions(1000,{pixFee:0,cardFee:7,supplies:1.5,paymentFees:4})).toBe(55);
    const spots = createBreakSpots({...initialBreaks[0]!,potential:100.01});
    expect(Math.round(spots.reduce((sum,s)=>sum+s.price,0)*100)).toBe(10001);
  });
  it("escapes spreadsheet formula-like input and separators", () => {
    expect(csvCell("=1+1")).toBe("\"'=1+1\"");
    expect(csvCell("a;b")).toBe("\"a;b\"");
  });
});
