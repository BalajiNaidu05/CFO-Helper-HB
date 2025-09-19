import { create } from 'zustand';

export type ScenarioInputs = {
  monthlyBurn: number; // base operating spend per month
  marketingExtra: number; // extra marketing spend per month
  engineersToHire: number; // number of engineers to add
  priceIncreasePct: number; // price increase percentage
  avgEngineerCost: number; // fully-loaded monthly cost per engineer
  startingCash: number; // starting cash balance
  baseMonthlyRevenue: number; // current monthly revenue
  // Fest-only ticketing
  ticketsPerDay?: number; // expected tickets sold per day
  ticketPrice?: number; // price per ticket
};

export type ScenarioResultPoint = {
  monthIndex: number;
  cash: number;
  revenue: number;
  expenses: number;
};

export type ScenarioResult = {
  points: ScenarioResultPoint[];
  runwayMonths: number; // months until cash < 0
  monthlyProfit: number; // last month profit estimate
};

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function simulateScenario(inputs: ScenarioInputs, periods: number = 12, opts?: { mode?: Mode }): ScenarioResult {
  const points: ScenarioResultPoint[] = [];
  const priceMultiplier = 1 + clamp(inputs.priceIncreasePct, -0.9, 10) / 100;
  const isFest = opts?.mode === 'fest';
  const monthlyRevenue = isFest
    ? (inputs.ticketsPerDay ?? 0) * (inputs.ticketPrice ?? 0) * 30 * priceMultiplier
    : inputs.baseMonthlyRevenue * priceMultiplier;
  const engineerCost = inputs.avgEngineerCost * inputs.engineersToHire;
  const monthlyExpenses = inputs.monthlyBurn + inputs.marketingExtra + engineerCost;

  let cash = inputs.startingCash;
  let runway = periods;

  for (let i = 0; i < periods; i++) {
    const revenue = isFest ? monthlyRevenue / 30 : monthlyRevenue;
    const expenses = isFest ? monthlyExpenses / 30 : monthlyExpenses;
    cash += revenue - expenses;
    points.push({ monthIndex: i + 1, cash, revenue, expenses });
    if (runway === periods && cash < 0) {
      runway = i + 1;
      break;
    }
  }

  const last = points[points.length - 1] ?? { cash: inputs.startingCash, revenue: monthlyRevenue, expenses: monthlyExpenses } as ScenarioResultPoint;
  return {
    points,
    runwayMonths: cash < 0 ? runway : points.length,
    monthlyProfit: last.revenue - last.expenses,
  };
}

type UsageCounters = {
  scenariosRun: number;
  reportsExported: number;
};

type BillingEvent = {
  type: 'scenario' | 'report';
  timestamp: number;
};

export type Mode = 'fest' | 'small' | 'large';

type StoreState = {
  inputs: ScenarioInputs;
  months: number;
  usage: UsageCounters;
  billingEvents: BillingEvent[];
  mode: Mode;
  setInput: <K extends keyof ScenarioInputs>(key: K, value: ScenarioInputs[K]) => void;
  setMonths: (m: number) => void;
  incrementScenario: () => void;
  incrementReport: () => void;
  setMode: (mode: Mode) => void;
};

export const useCfoStore = create<StoreState>((set) => ({
  inputs: {
    monthlyBurn: 200000,
    marketingExtra: 0,
    engineersToHire: 0,
    priceIncreasePct: 0,
    avgEngineerCost: 180000,
    startingCash: 1200000,
    baseMonthlyRevenue: 250000,
    ticketsPerDay: 0,
    ticketPrice: 0,
  },
  months: 12,
  usage: { scenariosRun: 0, reportsExported: 0 },
  billingEvents: [],
  mode: 'small',
  setInput: (key, value) => set((s) => ({ inputs: { ...s.inputs, [key]: value } })),
  setMonths: (m) => set(() => ({ months: clamp(m, 0, 60) })),
  incrementScenario: () => set((s) => ({
    usage: { ...s.usage, scenariosRun: s.usage.scenariosRun + 1 },
    billingEvents: [...s.billingEvents, { type: 'scenario', timestamp: Date.now() }],
  })),
  incrementReport: () => set((s) => ({
    usage: { ...s.usage, reportsExported: s.usage.reportsExported + 1 },
    billingEvents: [...s.billingEvents, { type: 'report', timestamp: Date.now() }],
  })),
  setMode: (mode) => set(() => {
    // Presets for different organizations
    const presets: Record<Mode, ScenarioInputs> = {
      fest: {
        startingCash: 100000,
        baseMonthlyRevenue: 0,
        monthlyBurn: 30000,
        marketingExtra: 10000,
        engineersToHire: 0,
        avgEngineerCost: 60000,
        priceIncreasePct: 0,
        ticketsPerDay: 200,
        ticketPrice: 200,
      },
      small: {
        startingCash: 1200000,
        baseMonthlyRevenue: 250000,
        monthlyBurn: 200000,
        marketingExtra: 0,
        engineersToHire: 0,
        avgEngineerCost: 180000,
        priceIncreasePct: 0,
        ticketsPerDay: 0,
        ticketPrice: 0,
      },
      large: {
        startingCash: 25000000,
        baseMonthlyRevenue: 5000000,
        monthlyBurn: 4200000,
        marketingExtra: 200000,
        engineersToHire: 4,
        avgEngineerCost: 250000,
        priceIncreasePct: 0,
        ticketsPerDay: 0,
        ticketPrice: 0,
      },
    };
    return { mode, inputs: presets[mode] };
  }),
}));


