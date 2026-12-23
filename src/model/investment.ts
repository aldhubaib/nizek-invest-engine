/**
 * NIZEK investor participation model — venture outcome based.
 *
 * Fixed offer: KD400,000 per year for 5 years (KD2,000,000 total).
 * The investor participates in a share of NIZEK's ownership in the companies
 * created during the window.
 *
 * Venture value is NOT compounded like real estate or public equities. Each
 * annual cohort produces a small number of successful companies, and each of
 * those carries an Estimated Enterprise Value (EEV). Portfolio value is simply
 * the sum of the EEVs of every successful company. Earlier cohorts usually
 * carry a higher EEV because they have had more time to mature.
 */

/** Ownership seats. Six only. */
export const TOTAL_SEATS = 6;
export const SEAT_OWNERSHIP = 5; // % of Nizek's equity per seat
export const SEAT_QUARTERLY_COMMITMENT = 15_000; // KD per seat, per quarter, paid in advance
export const SEAT_ANNUAL_COMMITMENT = SEAT_QUARTERLY_COMMITMENT * 4; // KD per seat, per year
export const COMMITMENT_YEARS = 5;
export const STARTUPS_PER_QUARTER = 1;
export const STARTUPS_PER_YEAR = STARTUPS_PER_QUARTER * 4;
export const PLANNED_STARTUPS = STARTUPS_PER_YEAR * COMMITMENT_YEARS;
export const SEAT_MAX_COMMITMENT = SEAT_ANNUAL_COMMITMENT * COMMITMENT_YEARS;
/** Seats already reserved (1-indexed seat numbers). */
export const RESERVED_SEATS = [1, 2];
/** Seats still open to new investors. */
export const AVAILABLE_SEATS = TOTAL_SEATS - RESERVED_SEATS.length;

/**
 * Global naming rule: the six ownership positions in Nizek Venture Studio Fund A
 * are always displayed as Investor A … Investor F — never "Seat 1" or "Investor #1".
 */
export const INVESTOR_POSITIONS = [
  "Investor A",
  "Investor B",
  "Investor C",
  "Investor D",
  "Investor E",
  "Investor F",
] as const;

/** Display name for a 1-indexed ownership position. */
export function investorPosition(n: number): string {
  return INVESTOR_POSITIONS[n - 1] ?? `Investor ${n}`;
}


export const ANNUAL_COMMITMENT = SEAT_ANNUAL_COMMITMENT;
export const TOTAL_INVESTMENT = SEAT_MAX_COMMITMENT;

export interface InvestmentInputs {
  startupsPerYear: number; // startups created each year
  /** Ownership seats selected by the investor, 1..6. Each seat = 5%. */
  seats: number;
  /** Successful companies per cohort, index 0 = Year 1 cohort. */
  successesByYear: number[];
  /** Estimated enterprise value of each successful company, per cohort. */
  exitValuesByYear: number[][];
  avgNizekOwnership: number; // %
  realEstateYield: number; // % annual
  publicMarketReturn: number; // % annual
}


export interface CohortResult {
  year: number; // 1..5
  capitalInvested: number;
  startups: number;
  failures: number;
  successes: number;
  exitValue: number; // average estimated enterprise value per successful company
  exitValues: number[]; // estimated enterprise value of each successful company
  portfolioValue: number; // successes x estimated enterprise value
  nizekEquityValue: number;
  investorValue: number;
}

export interface BenchmarkResult {
  finalValue: number;
  profit: number;
  annualizedReturn: number; // %
  curve: number[];
}

export interface InvestmentResult {
  inputs: InvestmentInputs;
  seats: number;
  ownershipPercent: number;
  annualCommitment: number;
  maxCommitment: number;
  totalInvestment: number;
  totalStartups: number;
  totalSuccesses: number;
  portfolioValue: number;
  nizekEquityValue: number;
  investorValue: number;
  investorProfit: number;
  moic: number;
  irr: number; // %
  cohorts: CohortResult[];
  labels: string[];
  /** Cumulative estimated enterprise value of every cohort created so far, Y0..Y5. */
  portfolioByYear: number[];
  investorCurve: number[];
  realEstate: BenchmarkResult;
  publicMarket: BenchmarkResult;
  cashflows: number[];
}

function irrFromFlows(flows: number[]): number {
  const npv = (r: number) => flows.reduce((s, f, i) => s + f / Math.pow(1 + r, i), 0);
  let lo = -0.95;
  let hi = 10;
  if (npv(lo) < 0) return -95;
  if (npv(hi) > 0) return hi * 100;
  for (let i = 0; i < 300; i++) {
    const mid = (lo + hi) / 2;
    if (npv(mid) > 0) lo = mid;
    else hi = mid;
  }
  return ((lo + hi) / 2) * 100;
}

function benchmark(rate: number, hold: number, capital: number[]): BenchmarkResult {
  const total = capital.reduce((a, b) => a + b, 0);
  const r = rate / 100;
  const curve: number[] = [];
  let v = 0;
  for (let y = 0; y <= hold; y++) {
    // Same schedule as the investor: KD400,000 committed at the start of each
    // of the first five years, then compounded.
    const contribution = capital[y] ?? 0;
    v = v * (1 + r) + contribution;
    curve.push(v);
  }
  const finalValue = curve[curve.length - 1] ?? 0;
  const flows = Array.from({ length: hold + 1 }, (_, y) =>
    -(capital[y] ?? 0) + (y === hold ? finalValue : 0),
  );
  return {
    finalValue,
    profit: finalValue - total,
    annualizedReturn: irrFromFlows(flows),
    curve,
  };
}

export function projectInvestment(input: InvestmentInputs): InvestmentResult {
  const hold = COMMITMENT_YEARS;
  const ownership = input.avgNizekOwnership / 100;
  const seats = Math.min(Math.max(1, Math.round(input.seats ?? 1)), AVAILABLE_SEATS);
  const ownershipPercent = seats * SEAT_OWNERSHIP;
  const participation = ownershipPercent / 100;
  const annualCommitment = seats * SEAT_ANNUAL_COMMITMENT;
  const startups = Math.max(0, input.startupsPerYear);
  const capitalByYear = Array.from({ length: COMMITMENT_YEARS }, () => annualCommitment);
  const totalInvestment = capitalByYear.reduce((a, b) => a + b, 0);

  const successesFor = (year: number) =>
    Math.min(Math.max(0, input.successesByYear?.[year - 1] ?? 0), startups);


  const cohorts: CohortResult[] = Array.from({ length: COMMITMENT_YEARS }, (_, i) => {
    const year = i + 1;
    const successes = successesFor(year);
    const raw = input.exitValuesByYear?.[i] ?? [];
    const exitValues = Array.from({ length: successes }, (_, k) =>
      Math.max(0, raw[k] ?? raw[raw.length - 1] ?? 0),
    );
    const portfolioValue = exitValues.reduce((a, b) => a + b, 0);
    const exitValue = successes > 0 ? portfolioValue / successes : 0;
    const nizekEquityValue = portfolioValue * ownership;
    return {
      year,
      capitalInvested: capitalByYear[i] ?? 0,
      startups,
      failures: startups - successes,
      successes,
      exitValue,
      exitValues,
      portfolioValue,
      nizekEquityValue,
      investorValue: nizekEquityValue * participation,
    };
  });

  const portfolioValue = cohorts.reduce((s, c) => s + c.portfolioValue, 0);
  const nizekEquityValue = portfolioValue * ownership;
  const investorValue = nizekEquityValue * participation;
  const investorProfit = investorValue - totalInvestment;
  const moic = totalInvestment > 0 ? investorValue / totalInvestment : 0;

  // Cumulative estimated enterprise value of the cohorts created so far.
  const labels: string[] = [];
  const portfolioByYear: number[] = [];
  for (let t = 0; t <= hold; t++) {
    labels.push(`Y${t}`);
    portfolioByYear.push(
      cohorts.reduce((s, c) => (c.year <= t ? s + c.portfolioValue : s), 0),
    );
  }

  const investorCurve = portfolioByYear.map((v) => v * ownership * participation);

  const cashflows = Array.from({ length: hold + 1 }, (_, y) =>
    -(capitalByYear[y] ?? 0) + (y === hold ? investorValue : 0),
  );
  const irr = investorValue > 0 ? irrFromFlows(cashflows) : -100;

  return {
    inputs: input,
    seats,
    ownershipPercent,
    annualCommitment,
    maxCommitment: totalInvestment,
    totalInvestment,
    totalStartups: startups * COMMITMENT_YEARS,
    totalSuccesses: cohorts.reduce((s2, c) => s2 + c.successes, 0),
    portfolioValue,
    nizekEquityValue,
    investorValue,
    investorProfit,
    moic,
    irr,
    cohorts,
    labels,
    portfolioByYear,
    investorCurve,
    realEstate: benchmark(input.realEstateYield, hold, capitalByYear),
    publicMarket: benchmark(input.publicMarketReturn, hold, capitalByYear),
    cashflows,
  };
}

export const defaultInvestmentInputs: InvestmentInputs = {
  startupsPerYear: STARTUPS_PER_YEAR,
  seats: 1,
  successesByYear: [3, 3, 3, 3, 3],
  exitValuesByYear: [
    [5_000_000, 3_000_000, 2_000_000],
    [5_000_000, 3_000_000, 2_000_000],
    [5_000_000, 3_000_000, 2_000_000],
    [5_000_000, 3_000_000, 2_000_000],
    [5_000_000, 3_000_000, 2_000_000],
  ],
  avgNizekOwnership: 30,
  realEstateYield: 7,
  publicMarketReturn: 8,
};

export type NumericInvestmentKey = {
  [K in keyof InvestmentInputs]: InvestmentInputs[K] extends number ? K : never;
}[keyof InvestmentInputs];

export interface InvestmentControlMeta {
  key: NumericInvestmentKey;
  label: string;
  min: number;
  max: number;
  step: number;
  unit: "kd" | "percent" | "count" | "years";
  help: string;
  group: "Each year" | "Company value" | "Ownership";
}

export const investmentControls: InvestmentControlMeta[] = [
  {
    key: "startupsPerYear",
    label: "Startups built per year",
    min: 0,
    max: 20,
    step: 1,
    unit: "count",
    help: "Nizek builds one startup each quarter: four per year, 20 over five years.",
    group: "Each year",
  },
  {
    key: "avgNizekOwnership",
    label: "Average NIZEK ownership",
    min: 0,
    max: 50,
    step: 1,
    unit: "percent",
    help: "Average equity NIZEK holds in the successful companies.",
    group: "Ownership",
  },
];

/** Per-cohort assumptions, so an individual year can be tuned. */
export const cohortExitControls = Array.from({ length: COMMITMENT_YEARS }, (_, i) => ({
  index: i,
  label: `Year ${i + 1}`,
  min: 0,
  max: 100_000_000,
  step: 1_000_000,
  capitalMin: 0,
  capitalMax: 2_000_000,
  capitalStep: 10_000,
  successMin: 0,
  successMax: 10,
  successStep: 1,
  help: `Successful companies created in Year ${i + 1} and the estimated enterprise value of each.`,
}));

export const investmentGroups = ["Each year", "Company value", "Ownership"] as const;
