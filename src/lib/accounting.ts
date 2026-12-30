export type AccrualType =
  | 'prepaid'
  | 'accruedExpense'
  | 'accruedRevenue'
  | 'unearned';

export type SettlementAccount = '現金' | '普通預金' | '当座預金';
export type CalcMethod = 'monthly' | 'daily';
export type AmountInputMode = 'monthly' | 'total';

export interface AccountMasterItem {
  id: string;
  name: string;
  category: 'expense' | 'revenue';
  accrualNames: {
    prepaid?: string;
    accruedExpense?: string;
    accruedRevenue?: string;
    unearned?: string;
  };
}

export const ACCOUNT_MASTER: AccountMasterItem[] = [
  {
    id: 'rent_expense',
    name: '支払家賃',
    category: 'expense',
    accrualNames: { prepaid: '前払家賃', accruedExpense: '未払家賃' },
  },
  {
    id: 'land_rent_expense',
    name: '支払地代',
    category: 'expense',
    accrualNames: { prepaid: '前払地代', accruedExpense: '未払地代' },
  },
  {
    id: 'insurance_expense',
    name: '支払保険料',
    category: 'expense',
    accrualNames: { prepaid: '前払保険料', accruedExpense: '未払保険料' },
  },
  {
    id: 'interest_expense',
    name: '支払利息',
    category: 'expense',
    accrualNames: { prepaid: '前払利息', accruedExpense: '未払利息' },
  },
  {
    id: 'rent_revenue',
    name: '受取家賃',
    category: 'revenue',
    accrualNames: { accruedRevenue: '未収家賃', unearned: '前受家賃' },
  },
  {
    id: 'land_rent_revenue',
    name: '受取地代',
    category: 'revenue',
    accrualNames: { accruedRevenue: '未収地代', unearned: '前受地代' },
  },
  {
    id: 'interest_revenue',
    name: '受取利息',
    category: 'revenue',
    accrualNames: { accruedRevenue: '未収利息', unearned: '前受利息' },
  },
];

export const SETTLEMENT_ACCOUNTS: SettlementAccount[] = [
  '現金',
  '普通預金',
  '当座預金',
];

export interface AccrualTypeMeta {
  id: AccrualType;
  label: string;
  shortLabel: string;
  group: '繰延' | '見越';
  category: 'expense' | 'revenue';
  bsClass: '資産' | '負債';
  cashVerb: '支払' | '受取';
  summary: string;
  formulaNote: string;
  adjustingPattern: string;
  reversingPattern: string;
}

export const ACCRUAL_TYPE_META: Record<AccrualType, AccrualTypeMeta> = {
  prepaid: {
    id: 'prepaid',
    label: '前払費用',
    shortLabel: '前払',
    group: '繰延',
    category: 'expense',
    bsClass: '資産',
    cashVerb: '支払',
    summary:
      '当期に支払った金額のうち、翌期以降に属する費用を決算整理で資産に振り替えます。',
    formulaNote: '当期費用 ＝ 期中計上額 − 決算整理額（翌期以降分）',
    adjustingPattern: '借方：前払〇〇 ／ 貸方：支払〇〇',
    reversingPattern: '借方：支払〇〇 ／ 貸方：前払〇〇',
  },
  accruedExpense: {
    id: 'accruedExpense',
    label: '未払費用',
    shortLabel: '未払',
    group: '見越',
    category: 'expense',
    bsClass: '負債',
    cashVerb: '支払',
    summary:
      '当期にすでに発生した費用のうち、まだ支払っていない金額を決算整理で計上します。',
    formulaNote: '当期費用 ＝ 期中計上額 ＋ 決算整理額（当期未払分）',
    adjustingPattern: '借方：支払〇〇 ／ 貸方：未払〇〇',
    reversingPattern: '借方：未払〇〇 ／ 貸方：支払〇〇',
  },
  accruedRevenue: {
    id: 'accruedRevenue',
    label: '未収収益',
    shortLabel: '未収',
    group: '見越',
    category: 'revenue',
    bsClass: '資産',
    cashVerb: '受取',
    summary:
      '当期にすでに発生した収益のうち、まだ受け取っていない金額を決算整理で計上します。',
    formulaNote: '当期収益 ＝ 期中計上額 ＋ 決算整理額（当期未収分）',
    adjustingPattern: '借方：未収〇〇 ／ 貸方：受取〇〇',
    reversingPattern: '借方：受取〇〇 ／ 貸方：未収〇〇',
  },
  unearned: {
    id: 'unearned',
    label: '前受収益',
    shortLabel: '前受',
    group: '繰延',
    category: 'revenue',
    bsClass: '負債',
    cashVerb: '受取',
    summary:
      '当期に受け取った金額のうち、翌期以降に属する収益を決算整理で負債に振り替えます。',
    formulaNote: '当期収益 ＝ 期中計上額 − 決算整理額（翌期以降分）',
    adjustingPattern: '借方：受取〇〇 ／ 貸方：前受〇〇',
    reversingPattern: '借方：前受〇〇 ／ 貸方：受取〇〇',
  },
};

export interface SimulatorInputs {
  type: AccrualType;
  baseAccount: string;
  amountInputMode: AmountInputMode;
  monthlyAmount: number;
  totalAmount: number;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  fiscalYearEndMonth: number; // 1-12
  fiscalYearEndDay: number; // 1-31
  cashDate: string; // YYYY-MM-DD
  settlementAccount: SettlementAccount;
  calcMethod: CalcMethod;
  renewNextYear: boolean;
}

export const INITIAL_INPUTS: SimulatorInputs = {
  type: 'prepaid',
  baseAccount: '支払家賃',
  amountInputMode: 'monthly',
  monthlyAmount: 10000,
  totalAmount: 120000,
  startDate: '2026-10-01',
  endDate: '2027-09-30',
  fiscalYearEndMonth: 12,
  fiscalYearEndDay: 31,
  cashDate: '2026-10-01',
  settlementAccount: '普通預金',
  calcMethod: 'monthly',
  renewNextYear: true,
};

export interface PresetCase {
  id: string;
  label: string;
  inputs: Partial<SimulatorInputs>;
}

export const PRESET_CASES: PresetCase[] = [
  {
    id: 'prepaid_12',
    label: '前払 12か月',
    inputs: {
      type: 'prepaid',
      baseAccount: '支払家賃',
      amountInputMode: 'monthly',
      monthlyAmount: 10000,
      totalAmount: 120000,
      startDate: '2026-10-01',
      endDate: '2027-09-30',
      fiscalYearEndMonth: 12,
      fiscalYearEndDay: 31,
      cashDate: '2026-10-01',
      settlementAccount: '普通預金',
      calcMethod: 'monthly',
      renewNextYear: true,
    },
  },
  {
    id: 'prepaid_1',
    label: '前払 1か月分',
    inputs: {
      type: 'prepaid',
      baseAccount: '支払家賃',
      amountInputMode: 'monthly',
      monthlyAmount: 10000,
      totalAmount: 120000,
      startDate: '2026-02-01',
      endDate: '2027-01-31',
      fiscalYearEndMonth: 12,
      fiscalYearEndDay: 31,
      cashDate: '2026-02-01',
      settlementAccount: '普通預金',
      calcMethod: 'monthly',
      renewNextYear: true,
    },
  },
  {
    id: 'prepaid_6',
    label: '前払 6か月',
    inputs: {
      type: 'prepaid',
      baseAccount: '支払保険料',
      amountInputMode: 'monthly',
      monthlyAmount: 10000,
      totalAmount: 60000,
      startDate: '2026-10-01',
      endDate: '2027-03-31',
      fiscalYearEndMonth: 12,
      fiscalYearEndDay: 31,
      cashDate: '2026-10-01',
      settlementAccount: '普通預金',
      calcMethod: 'monthly',
      renewNextYear: true,
    },
  },
  {
    id: 'accrued_expense_3',
    label: '未払 3か月分',
    inputs: {
      type: 'accruedExpense',
      baseAccount: '支払家賃',
      amountInputMode: 'monthly',
      monthlyAmount: 10000,
      totalAmount: 120000,
      startDate: '2026-10-01',
      endDate: '2027-09-30',
      fiscalYearEndMonth: 12,
      fiscalYearEndDay: 31,
      cashDate: '2027-09-30',
      settlementAccount: '普通預金',
      calcMethod: 'monthly',
      renewNextYear: true,
    },
  },
  {
    id: 'accrued_revenue_3',
    label: '未収 3か月分',
    inputs: {
      type: 'accruedRevenue',
      baseAccount: '受取利息',
      amountInputMode: 'monthly',
      monthlyAmount: 5000,
      totalAmount: 60000,
      startDate: '2026-10-01',
      endDate: '2027-09-30',
      fiscalYearEndMonth: 12,
      fiscalYearEndDay: 31,
      cashDate: '2027-09-30',
      settlementAccount: '普通預金',
      calcMethod: 'monthly',
      renewNextYear: true,
    },
  },
  {
    id: 'unearned_12',
    label: '前受 12か月',
    inputs: {
      type: 'unearned',
      baseAccount: '受取家賃',
      amountInputMode: 'monthly',
      monthlyAmount: 10000,
      totalAmount: 120000,
      startDate: '2026-10-01',
      endDate: '2027-09-30',
      fiscalYearEndMonth: 12,
      fiscalYearEndDay: 31,
      cashDate: '2026-10-01',
      settlementAccount: '普通預金',
      calcMethod: 'monthly',
      renewNextYear: true,
    },
  },
  {
    id: 'multi_year_24',
    label: '複数年度 24か月',
    inputs: {
      type: 'prepaid',
      baseAccount: '支払家賃',
      amountInputMode: 'monthly',
      monthlyAmount: 10000,
      totalAmount: 240000,
      startDate: '2026-10-01',
      endDate: '2028-09-30',
      fiscalYearEndMonth: 12,
      fiscalYearEndDay: 31,
      cashDate: '2026-10-01',
      settlementAccount: '普通預金',
      calcMethod: 'monthly',
      renewNextYear: false,
    },
  },
];

// --- Date utilities (UTC-based to eliminate timezone shifts) ---

const MS_PER_DAY = 86_400_000;

export function parseDateUTC(dateStr: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
  const [y, m, d] = dateStr.split('-').map(Number);
  if (m < 1 || m > 12 || d < 1 || d > 31) return null;
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (
    dt.getUTCFullYear() !== y ||
    dt.getUTCMonth() !== m - 1 ||
    dt.getUTCDate() !== d
  ) {
    return null;
  }
  return dt;
}

export function formatDateISO(dt: Date): string {
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDateJP(dateStr: string): string {
  const dt = parseDateUTC(dateStr);
  if (!dt) return dateStr;
  return `${dt.getUTCFullYear()}年${dt.getUTCMonth() + 1}月${dt.getUTCDate()}日`;
}

export function formatDateShort(dateStr: string): string {
  const dt = parseDateUTC(dateStr);
  if (!dt) return dateStr;
  return `${dt.getUTCFullYear()}/${dt.getUTCMonth() + 1}/${dt.getUTCDate()}`;
}

export function formatMonthDay(dateStr: string): string {
  const dt = parseDateUTC(dateStr);
  if (!dt) return dateStr;
  return `${dt.getUTCMonth() + 1}月${dt.getUTCDate()}日`;
}

export function addDaysUTC(dt: Date, days: number): Date {
  return new Date(dt.getTime() + days * MS_PER_DAY);
}

export function daysInMonthUTC(year: number, month1Based: number): number {
  return new Date(Date.UTC(year, month1Based, 0)).getUTCDate();
}

export function addMonthsToEndDate(startStr: string, months: number): string {
  const start = parseDateUTC(startStr);
  if (!start) return startStr;
  const targetMonthIndex = start.getUTCMonth() + months;
  const targetYear = start.getUTCFullYear() + Math.floor(targetMonthIndex / 12);
  const targetMonth = ((targetMonthIndex % 12) + 12) % 12; // 0-based
  const day = Math.min(
    start.getUTCDate(),
    daysInMonthUTC(targetYear, targetMonth + 1)
  );
  const nextAnniversary = new Date(Date.UTC(targetYear, targetMonth, day));
  return formatDateISO(addDaysUTC(nextAnniversary, -1));
}

export function shiftDateByMonths(dateStr: string, months: number): string {
  const dt = parseDateUTC(dateStr);
  if (!dt) return dateStr;
  const targetMonthIndex = dt.getUTCMonth() + months;
  const targetYear = dt.getUTCFullYear() + Math.floor(targetMonthIndex / 12);
  const targetMonth = ((targetMonthIndex % 12) + 12) % 12;
  const day = Math.min(
    dt.getUTCDate(),
    daysInMonthUTC(targetYear, targetMonth + 1)
  );
  return formatDateISO(new Date(Date.UTC(targetYear, targetMonth, day)));
}

export function diffDaysInclusive(start: Date, end: Date): number {
  if (end < start) return 0;
  return Math.round((end.getTime() - start.getTime()) / MS_PER_DAY) + 1;
}

export function computeOverlapDays(
  aStart: Date,
  aEnd: Date,
  bStart: Date,
  bEnd: Date
): { start: Date; end: Date; days: number } | null {
  const s = aStart > bStart ? aStart : bStart;
  const e = aEnd < bEnd ? aEnd : bEnd;
  if (e < s) return null;
  return { start: s, end: e, days: diffDaysInclusive(s, e) };
}

/**
 * Exact month weight of a date range [start, end] inclusive.
 * A full calendar month equals 1.0; partial months equal coveredDays / daysInMonth.
 */
export function computeMonthWeight(start: Date, end: Date): number {
  if (end < start) return 0;
  let weight = 0;
  let cursorY = start.getUTCFullYear();
  let cursorM = start.getUTCMonth() + 1; // 1-based
  const endY = end.getUTCFullYear();
  const endM = end.getUTCMonth() + 1;

  while (cursorY < endY || (cursorY === endY && cursorM <= endM)) {
    const dim = daysInMonthUTC(cursorY, cursorM);
    const mStart = new Date(Date.UTC(cursorY, cursorM - 1, 1));
    const mEnd = new Date(Date.UTC(cursorY, cursorM - 1, dim));
    const overlap = computeOverlapDays(start, end, mStart, mEnd);
    if (overlap) {
      weight += overlap.days / dim;
    }
    cursorM += 1;
    if (cursorM > 12) {
      cursorM = 1;
      cursorY += 1;
    }
  }
  return weight;
}

/**
 * Largest-remainder rounding so allocated integer amounts always sum exactly to total.
 */
export function allocateProportionally(
  total: number,
  weights: number[]
): number[] {
  const sumW = weights.reduce((a, b) => a + b, 0);
  if (sumW <= 0 || weights.length === 0) {
    return weights.map(() => 0);
  }
  const exact = weights.map((w) => (total * w) / sumW);
  const floored = exact.map((v) => Math.floor(v + 1e-9));
  let remainder = total - floored.reduce((a, b) => a + b, 0);

  const fractions = exact
    .map((v, i) => ({ i, frac: v - floored[i] }))
    .sort((a, b) => b.frac - a.frac);

  for (let k = 0; k < remainder && k < fractions.length; k++) {
    floored[fractions[k].i] += 1;
  }
  return floored;
}

export function getFiscalYearEndDate(
  year: number,
  fyMonth: number,
  fyDay: number
): Date {
  const maxDay = daysInMonthUTC(year, fyMonth);
  // Treat Feb 28/29 as true month-end so leap years (e.g. 2028-02-29) don't truncate a day
  const isFebMonthEnd = fyMonth === 2 && fyDay >= 28;
  const clampedDay = isFebMonthEnd
    ? maxDay
    : Math.min(Math.max(1, fyDay), maxDay);
  return new Date(Date.UTC(year, fyMonth - 1, clampedDay));
}

export function formatYen(amount: number): string {
  return `${Math.round(amount).toLocaleString('ja-JP')}円`;
}

export function formatSignedYen(amount: number): string {
  const rounded = Math.round(amount);
  if (rounded > 0) return `+${rounded.toLocaleString('ja-JP')}円`;
  if (rounded < 0) return `−${Math.abs(rounded).toLocaleString('ja-JP')}円`;
  return '0円';
}

export function formatMonthsJP(months: number): string {
  const rounded = Math.round(months * 100) / 100;
  if (Number.isInteger(rounded)) return `${rounded}か月`;
  return `${rounded.toFixed(1)}か月`;
}

export function getCompatibleAccounts(type: AccrualType): AccountMasterItem[] {
  const category = ACCRUAL_TYPE_META[type].category;
  return ACCOUNT_MASTER.filter((a) => a.category === category);
}

export function getAccrualAccountName(
  type: AccrualType,
  baseAccount: string
): string {
  const item = ACCOUNT_MASTER.find((a) => a.name === baseAccount);
  if (item?.accrualNames[type]) {
    return item.accrualNames[type]!;
  }
  const suffix = baseAccount.replace(/^(支払|受取)/, '');
  const prefixMap: Record<AccrualType, string> = {
    prepaid: '前払',
    accruedExpense: '未払',
    accruedRevenue: '未収',
    unearned: '前受',
  };
  return `${prefixMap[type]}${suffix}`;
}

export function getDefaultAccountForType(type: AccrualType): string {
  return ACCRUAL_TYPE_META[type].category === 'expense'
    ? '支払家賃'
    : '受取家賃';
}

// --- Simulation Output Types ---

export interface FiscalPeriod {
  index: number; // 0 = 当期(1年目), 1 = 翌期(2年目), 2 = 翌々期(3年目)...
  label: string; // '当期' | '翌期' | '翌々期'
  yearLabel: string; // '1年目' | '2年目' | '3年目'
  startDate: string;
  endDate: string;
  days: number;
}

export interface TimelineSegment {
  periodIndex: number;
  label: string;
  yearLabel: string;
  startDate: string;
  endDate: string;
  days: number;
  monthWeight: number;
  amount: number;
  ratio: number; // 0..1 of contract1
}

export interface JournalEntryLine {
  account: string;
  amount: number;
  role: 'pl' | 'accrual' | 'settlement';
}

export interface JournalStep {
  stepNumber: 1 | 2 | 3 | 4 | 5;
  title: string;
  shortTitle: string;
  fiscalYearIndex: number; // 0 = 当期, 1 = 翌期
  date: string | null;
  transactionLabel: string;
  hasEntry: boolean;
  noEntryReason?: string;
  debit: JournalEntryLine | null;
  credit: JournalEntryLine | null;
  explanation: string;
  highlightNote?: string;
  /** True if entering step 3 should trigger P&L reset & BS carry forward */
  isNewYearStart?: boolean;
  entryType?:
    | 'cash_payment'
    | 'cash_receipt'
    | 'adjust_deferral'
    | 'adjust_accrual'
    | 'reverse'
    | 'none';
  accrualAccountUsed?: string;
}

export interface FiscalYearSummary {
  index: number;
  label: string;
  yearLabel: string;
  periodStart: string;
  periodEnd: string;
  inPeriodPosted: number; // 期中計上額 (+ means expense/revenue increased)
  reversalEffect: number; // 再振替による増減額
  adjustingEffect: number; // 決算整理による増減額
  finalPLAmount: number; // 最終的な費用・収益 (当期発生額)
  endingBSAmount: number; // 翌期へ繰り越す資産・負債の金額 (絶対値)
  endingBSAccount: string | null;
  endingBSType: '資産' | '負債' | null;
  cashAmount: number; // 当年度内の実際の支払・受取額
}

export interface TAccountPosting {
  id: string;
  stepNumber: number; // 0 = 前期繰越
  date: string;
  label: string;
  amount: number;
  counterAccount: string;
  isCurrentStep: boolean;
  isCarryForward?: boolean;
}

export interface TAccountState {
  accountName: string;
  role: 'pl' | 'accrual' | 'settlement';
  natureLabel: string; // '費用' | '収益' | '資産' | '負債' | '資産（決済）'
  debits: TAccountPosting[];
  credits: TAccountPosting[];
  debitTotal: number;
  creditTotal: number;
  balance: number;
  balanceSide: 'debit' | 'credit' | 'even';
  balanceLabel: string;
  resetNotice?: string;
}

export interface ValidationError {
  field: string;
  message: string;
}

export interface SimulationResult {
  isValid: boolean;
  errors: ValidationError[];
  inputs: SimulatorInputs;
  meta: AccrualTypeMeta;
  baseAccount: string;
  accrualAccount: string;
  settlementAccount: SettlementAccount;
  contractTotalDays: number;
  contractMonthWeight: number;
  effectiveTotalAmount: number;
  effectiveMonthlyAmount: number;
  fiscalPeriods: FiscalPeriod[];
  timelineSegments: TimelineSegment[];
  currentPeriodAmount: number;
  subsequentPeriodAmount: number;
  initialAdjustingAmount: number;
  initialAdjustingAccountName: string;
  initialAdjustingBSType: '資産' | '負債' | null;
  journalSteps: JournalStep[];
  yearSummaries: FiscalYearSummary[];
  contract2Range: { startDate: string; endDate: string; cashDate: string } | null;
  isMultiYear: boolean;
  totalDebits: number;
  totalCredits: number;
  isBalanced: boolean;
  /** Note when cash timing produces a different accrual type than selected tab */
  timingNotice: string | null;
}

export function validateInputs(inputs: SimulatorInputs): ValidationError[] {
  const errors: ValidationError[] = [];
  const start = parseDateUTC(inputs.startDate);
  const end = parseDateUTC(inputs.endDate);
  const cash = parseDateUTC(inputs.cashDate);

  if (!start) {
    errors.push({ field: 'startDate', message: '有効な開始日を入力してください。' });
  }
  if (!end) {
    errors.push({ field: 'endDate', message: '有効な終了日を入力してください。' });
  }
  if (!cash) {
    errors.push({
      field: 'cashDate',
      message: '有効な支払・受取日を入力してください。',
    });
  }
  if (start && end && end < start) {
    errors.push({
      field: 'endDate',
      message: '終了日は開始日以降の日付を指定してください。',
    });
  }
  if (start && end && diffDaysInclusive(start, end) > 366 * 5) {
    errors.push({
      field: 'endDate',
      message: '契約期間は5年以内で指定してください。',
    });
  }
  if (
    inputs.amountInputMode === 'monthly' &&
    (!Number.isFinite(inputs.monthlyAmount) || inputs.monthlyAmount <= 0)
  ) {
    errors.push({
      field: 'monthlyAmount',
      message: '月額は1円以上の数値を入力してください。',
    });
  }
  if (
    inputs.amountInputMode === 'total' &&
    (!Number.isFinite(inputs.totalAmount) || inputs.totalAmount <= 0)
  ) {
    errors.push({
      field: 'totalAmount',
      message: '契約総額は1円以上の数値を入力してください。',
    });
  }
  if (inputs.monthlyAmount > 100_000_000 || inputs.totalAmount > 1_000_000_000) {
    errors.push({
      field: 'amount',
      message: '金額は10億円以下で入力してください。',
    });
  }
  if (inputs.fiscalYearEndMonth < 1 || inputs.fiscalYearEndMonth > 12) {
    errors.push({
      field: 'fiscalYearEndMonth',
      message: '決算月は1〜12月で指定してください。',
    });
  }
  if (inputs.fiscalYearEndDay < 1 || inputs.fiscalYearEndDay > 31) {
    errors.push({
      field: 'fiscalYearEndDay',
      message: '決算日は1〜31日で指定してください。',
    });
  }
  return errors;
}

function getPeriodLabel(idx: number): { label: string; yearLabel: string } {
  if (idx === 0) return { label: '当期', yearLabel: '1年目' };
  if (idx === 1) return { label: '翌期', yearLabel: '2年目' };
  if (idx === 2) return { label: '翌々期', yearLabel: '3年目' };
  return { label: `第${idx + 1}期`, yearLabel: `${idx + 1}年目` };
}

function buildBSNameFromDiff(
  category: 'expense' | 'revenue',
  baseAccount: string,
  netDiff: number
): { name: string; bsType: '資産' | '負債'; kind: AccrualType } | null {
  if (netDiff === 0) return null;
  if (category === 'expense') {
    if (netDiff > 0) {
      return {
        name: getAccrualAccountName('prepaid', baseAccount),
        bsType: '資産',
        kind: 'prepaid',
      };
    }
    return {
      name: getAccrualAccountName('accruedExpense', baseAccount),
      bsType: '負債',
      kind: 'accruedExpense',
    };
  }
  // revenue
  if (netDiff > 0) {
    return {
      name: getAccrualAccountName('unearned', baseAccount),
      bsType: '負債',
      kind: 'unearned',
    };
  }
  return {
    name: getAccrualAccountName('accruedRevenue', baseAccount),
    bsType: '資産',
    kind: 'accruedRevenue',
  };
}

function createCashEntry(
  category: 'expense' | 'revenue',
  baseAccount: string,
  settlementAccount: SettlementAccount,
  amount: number
): {
  debit: JournalEntryLine;
  credit: JournalEntryLine;
  entryType: 'cash_payment' | 'cash_receipt';
} {
  if (category === 'expense') {
    return {
      debit: { account: baseAccount, amount, role: 'pl' },
      credit: { account: settlementAccount, amount, role: 'settlement' },
      entryType: 'cash_payment',
    };
  }
  return {
    debit: { account: settlementAccount, amount, role: 'settlement' },
    credit: { account: baseAccount, amount, role: 'pl' },
    entryType: 'cash_receipt',
  };
}

function createAdjustEntry(
  category: 'expense' | 'revenue',
  baseAccount: string,
  accrualName: string,
  netDiff: number
): {
  debit: JournalEntryLine;
  credit: JournalEntryLine;
  entryType: 'adjust_deferral' | 'adjust_accrual';
} {
  const amt = Math.abs(netDiff);
  if (category === 'expense') {
    if (netDiff > 0) {
      // 前払費用: Dr 前払 / Cr 費用
      return {
        debit: { account: accrualName, amount: amt, role: 'accrual' },
        credit: { account: baseAccount, amount: amt, role: 'pl' },
        entryType: 'adjust_deferral',
      };
    }
    // 未払費用: Dr 費用 / Cr 未払
    return {
      debit: { account: baseAccount, amount: amt, role: 'pl' },
      credit: { account: accrualName, amount: amt, role: 'accrual' },
      entryType: 'adjust_accrual',
    };
  }
  // revenue
  if (netDiff > 0) {
    // 前受収益: Dr 収益 / Cr 前受
    return {
      debit: { account: baseAccount, amount: amt, role: 'pl' },
      credit: { account: accrualName, amount: amt, role: 'accrual' },
      entryType: 'adjust_deferral',
    };
  }
  // 未収収益: Dr 未収 / Cr 収益
  return {
    debit: { account: accrualName, amount: amt, role: 'accrual' },
    credit: { account: baseAccount, amount: amt, role: 'pl' },
    entryType: 'adjust_accrual',
  };
}

export function runSimulation(inputs: SimulatorInputs): SimulationResult {
  const meta = ACCRUAL_TYPE_META[inputs.type];
  const baseAccount = inputs.baseAccount;
  const accrualAccount = getAccrualAccountName(inputs.type, baseAccount);
  const errors = validateInputs(inputs);

  if (errors.length > 0) {
    return {
      isValid: false,
      errors,
      inputs,
      meta,
      baseAccount,
      accrualAccount,
      settlementAccount: inputs.settlementAccount,
      contractTotalDays: 0,
      contractMonthWeight: 0,
      effectiveTotalAmount: 0,
      effectiveMonthlyAmount: 0,
      fiscalPeriods: [],
      timelineSegments: [],
      currentPeriodAmount: 0,
      subsequentPeriodAmount: 0,
      initialAdjustingAmount: 0,
      initialAdjustingAccountName: accrualAccount,
      initialAdjustingBSType: null,
      journalSteps: [],
      yearSummaries: [],
      contract2Range: null,
      isMultiYear: false,
      totalDebits: 0,
      totalCredits: 0,
      isBalanced: true,
      timingNotice: null,
    };
  }

  const start = parseDateUTC(inputs.startDate)!;
  const end = parseDateUTC(inputs.endDate)!;
  const cash = parseDateUTC(inputs.cashDate)!;

  const contractTotalDays = diffDaysInclusive(start, end);
  const contractMonthWeight = computeMonthWeight(start, end);

  const effectiveTotalAmount =
    inputs.amountInputMode === 'monthly'
      ? Math.max(1, Math.round(inputs.monthlyAmount * contractMonthWeight))
      : Math.max(1, Math.round(inputs.totalAmount));
  const effectiveMonthlyAmount =
    inputs.amountInputMode === 'monthly'
      ? Math.round(inputs.monthlyAmount)
      : contractMonthWeight > 0
      ? Math.round(effectiveTotalAmount / contractMonthWeight)
      : 0;

  // Build Fiscal Years covering contract 1, cash date, and optional renewal
  const anchorStart = start < cash ? start : cash;
  let fy1EndYear = anchorStart.getUTCFullYear();
  let fy1End = getFiscalYearEndDate(
    fy1EndYear,
    inputs.fiscalYearEndMonth,
    inputs.fiscalYearEndDay
  );
  if (fy1End < anchorStart) {
    fy1EndYear += 1;
    fy1End = getFiscalYearEndDate(
      fy1EndYear,
      inputs.fiscalYearEndMonth,
      inputs.fiscalYearEndDay
    );
  }

  const makePeriod = (idx: number): FiscalPeriod => {
    const endYear = fy1EndYear + idx;
    const pEnd = getFiscalYearEndDate(
      endYear,
      inputs.fiscalYearEndMonth,
      inputs.fiscalYearEndDay
    );
    const prevEnd = getFiscalYearEndDate(
      endYear - 1,
      inputs.fiscalYearEndMonth,
      inputs.fiscalYearEndDay
    );
    const pStart = addDaysUTC(prevEnd, 1);
    const { label, yearLabel } = getPeriodLabel(idx);
    return {
      index: idx,
      label,
      yearLabel,
      startDate: formatDateISO(pStart),
      endDate: formatDateISO(pEnd),
      days: diffDaysInclusive(pStart, pEnd),
    };
  };

  // Optional renewal contract (only when contract1 doesn't overlap next year's cycle)
  const fy0 = makePeriod(0);
  const fy1 = makePeriod(1);
  const fy1EndDateObj = parseDateUTC(fy1.endDate)!;

  let contract2Range: {
    startDate: string;
    endDate: string;
    cashDate: string;
  } | null = null;
  if (inputs.renewNextYear) {
    const c2Start = shiftDateByMonths(inputs.startDate, 12);
    const c2End = shiftDateByMonths(inputs.endDate, 12);
    const c2Cash = shiftDateByMonths(inputs.cashDate, 12);
    const c2StartObj = parseDateUTC(c2Start)!;
    // Only add renewal if it does not overlap contract1 (e.g., <=12 month contracts)
    if (c2StartObj > end) {
      contract2Range = {
        startDate: c2Start,
        endDate: c2End,
        cashDate: c2Cash,
      };
    } else {
      // For multi-year contracts (e.g., 24m), start renewal right after contract1 ends if desired
      // Keep simple: only renew inside Year 2 if contract1 ends before or during FY2
      if (end < fy1EndDateObj) {
        const nextDay = formatDateISO(addDaysUTC(end, 1));
        const durationMonths = Math.max(1, Math.round(contractMonthWeight));
        const c2EndAlt = addMonthsToEndDate(nextDay, durationMonths);
        const offsetDays = Math.round(
          (cash.getTime() - start.getTime()) / MS_PER_DAY
        );
        const c2CashAlt = formatDateISO(
          addDaysUTC(parseDateUTC(nextDay)!, offsetDays)
        );
        contract2Range = {
          startDate: nextDay,
          endDate: c2EndAlt,
          cashDate: c2CashAlt,
        };
      }
    }
  }

  // Generate enough fiscal periods to cover contract1, cashDate, and contract2 (min 2)
  const maxDateCandidates = [end, cash];
  if (contract2Range) {
    maxDateCandidates.push(
      parseDateUTC(contract2Range.endDate)!,
      parseDateUTC(contract2Range.cashDate)!
    );
  }
  const maxDate = maxDateCandidates.reduce((a, b) => (a > b ? a : b));

  const fiscalPeriods: FiscalPeriod[] = [];
  for (let i = 0; i < 6; i++) {
    const p = makePeriod(i);
    fiscalPeriods.push(p);
    if (i >= 1 && parseDateUTC(p.endDate)! >= maxDate) {
      break;
    }
  }

  // Helper to allocate a contract across fiscalPeriods
  const allocateContract = (cStartStr: string, cEndStr: string) => {
    const cStart = parseDateUTC(cStartStr)!;
    const cEnd = parseDateUTC(cEndStr)!;
    const overlaps = fiscalPeriods.map((p) =>
      computeOverlapDays(
        cStart,
        cEnd,
        parseDateUTC(p.startDate)!,
        parseDateUTC(p.endDate)!
      )
    );
    const weights = overlaps.map((ov) => {
      if (!ov) return 0;
      return inputs.calcMethod === 'daily'
        ? ov.days
        : computeMonthWeight(ov.start, ov.end);
    });
    const amounts = allocateProportionally(effectiveTotalAmount, weights);
    return { overlaps, amounts };
  };

  const c1Alloc = allocateContract(inputs.startDate, inputs.endDate);
  const c2Alloc = contract2Range
    ? allocateContract(contract2Range.startDate, contract2Range.endDate)
    : null;

  // Timeline segments for Contract 1
  const timelineSegments: TimelineSegment[] = [];
  fiscalPeriods.forEach((p, idx) => {
    const ov = c1Alloc.overlaps[idx];
    if (!ov) return;
    timelineSegments.push({
      periodIndex: idx,
      label: p.label,
      yearLabel: p.yearLabel,
      startDate: formatDateISO(ov.start),
      endDate: formatDateISO(ov.end),
      days: ov.days,
      monthWeight: computeMonthWeight(ov.start, ov.end),
      amount: c1Alloc.amounts[idx],
      ratio: ov.days / contractTotalDays,
    });
  });

  const currentPeriodAmount = c1Alloc.amounts[0] ?? 0;
  const subsequentPeriodAmount = effectiveTotalAmount - currentPeriodAmount;
  const isMultiYear = timelineSegments.length >= 3;

  // Compute cash flow & economic expense/revenue per fiscal year
  const cashByFY = fiscalPeriods.map(() => 0);
  const econByFY = fiscalPeriods.map(() => 0);
  const cashDatesByFY: string[][] = fiscalPeriods.map(() => []);

  const findFYIndex = (dateObj: Date): number => {
    const idx = fiscalPeriods.findIndex((p) => {
      const ps = parseDateUTC(p.startDate)!;
      const pe = parseDateUTC(p.endDate)!;
      return dateObj >= ps && dateObj <= pe;
    });
    return idx >= 0 ? idx : 0;
  };

  const c1CashFY = findFYIndex(cash);
  cashByFY[c1CashFY] += effectiveTotalAmount;
  cashDatesByFY[c1CashFY].push(inputs.cashDate);

  fiscalPeriods.forEach((_, idx) => {
    econByFY[idx] += c1Alloc.amounts[idx] ?? 0;
  });

  if (contract2Range && c2Alloc) {
    const c2CashObj = parseDateUTC(contract2Range.cashDate)!;
    const c2CashFY = findFYIndex(c2CashObj);
    cashByFY[c2CashFY] += effectiveTotalAmount;
    cashDatesByFY[c2CashFY].push(contract2Range.cashDate);
    fiscalPeriods.forEach((_, idx) => {
      econByFY[idx] += c2Alloc.amounts[idx] ?? 0;
    });
  }

  // Cumulative net difference at each FY end: positive = paid/received in advance, negative = unpaid/unreceived
  const endingDiffByFY: number[] = [];
  let runCash = 0;
  let runEcon = 0;
  for (let i = 0; i < fiscalPeriods.length; i++) {
    runCash += cashByFY[i];
    runEcon += econByFY[i];
    endingDiffByFY.push(runCash - runEcon);
  }

  const diffY1 = endingDiffByFY[0] ?? 0;
  const diffY2 = endingDiffByFY[1] ?? 0;
  const bsY1 = buildBSNameFromDiff(meta.category, baseAccount, diffY1);
  const bsY2 = buildBSNameFromDiff(meta.category, baseAccount, diffY2);

  // Timing notice if user picked e.g. prepaid tab but moved payment date after FY1 end
  let timingNotice: string | null = null;
  if (bsY1 && bsY1.kind !== inputs.type) {
    timingNotice = `現在の支払・受取日（${formatDateJP(
      inputs.cashDate
    )}）では、当期末は「${bsY1.name}（${bsY1.bsType}）」として整理されます。`;
  } else if (diffY1 === 0) {
    timingNotice =
      '契約期間と支払・受取日が当期内で完結しているため、当期末の決算整理仕訳は不要です。';
  }

  // --- Build the 5 Journal Steps ---
  const journalSteps: JournalStep[] = [];
  const fy0EndStr = fy0.endDate;
  const fy1StartStr = fy1.startDate;
  const fy1EndStr = fy1.endDate;
  const cashVerb = meta.cashVerb;

  // STEP 1: 期中の取引 (FY1 cash event)
  if (cashByFY[0] > 0) {
    const step1Amt = cashByFY[0];
    const cashEntry = createCashEntry(
      meta.category,
      baseAccount,
      inputs.settlementAccount,
      step1Amt
    );
    const sameYearAll = subsequentPeriodAmount === 0;
    journalSteps.push({
      stepNumber: 1,
      title: '期中の取引',
      shortTitle: '期中',
      fiscalYearIndex: 0,
      date: cashDatesByFY[0][0],
      transactionLabel:
        meta.category === 'expense'
          ? `${baseAccount}を${inputs.settlementAccount}で支払`
          : `${baseAccount}を${inputs.settlementAccount}で受取`,
      hasEntry: true,
      debit: cashEntry.debit,
      credit: cashEntry.credit,
      entryType: cashEntry.entryType,
      explanation: sameYearAll
        ? `契約期間がすべて当期に収まっているため、${formatYen(
            step1Amt
          )}全額を当期の${baseAccount}として記録します。`
        : `${formatDateJP(
            inputs.startDate
          )}〜${formatDateJP(inputs.endDate)}の分として${formatYen(
            step1Amt
          )}を${cashVerb}したため、いったん全額を${baseAccount}に計上します。このままでは翌期以降の分（${formatYen(
            subsequentPeriodAmount
          )}）まで当期の損益に含まれてしまいます。`,
    });
  } else {
    journalSteps.push({
      stepNumber: 1,
      title: '期中の取引',
      shortTitle: '期中',
      fiscalYearIndex: 0,
      date: null,
      transactionLabel: `${baseAccount}の${cashVerb}なし（当期中）`,
      hasEntry: false,
      debit: null,
      credit: null,
      entryType: 'none',
      noEntryReason: `実際の${cashVerb}日は翌期以降（${formatDateJP(
        inputs.cashDate
      )}）のため、当期中の仕訳はありません。`,
      explanation: `お金の動きがまだ起きていないため、期中の時点では${baseAccount}は0円のままです。しかし実際には当期分のサービスはすでに発生しています（${formatYen(
        currentPeriodAmount
      )}）。`,
    });
  }

  // STEP 2: 決算整理仕訳 (FY1 end)
  if (bsY1 && diffY1 !== 0) {
    const adj1 = createAdjustEntry(meta.category, baseAccount, bsY1.name, diffY1);
    const abs1 = Math.abs(diffY1);
    const isDeferral = adj1.entryType === 'adjust_deferral';
    journalSteps.push({
      stepNumber: 2,
      title: '決算整理仕訳',
      shortTitle: '決算整理',
      fiscalYearIndex: 0,
      date: fy0EndStr,
      transactionLabel: isDeferral
        ? `翌期以降分を${bsY1.name}へ振替`
        : `当期発生の未${cashVerb}分を${bsY1.name}として計上`,
      hasEntry: true,
      debit: adj1.debit,
      credit: adj1.credit,
      entryType: adj1.entryType,
      accrualAccountUsed: bsY1.name,
      explanation: isDeferral
        ? `当期中に計上した${formatYen(
            cashByFY[0]
          )}のうち、翌期以降に属する${formatYen(
            abs1
          )}を${baseAccount}から減らし、${bsY1.bsType}（${
            bsY1.name
          }）へ振り替えます。これにより当期の${baseAccount}は正しい${formatYen(
            econByFY[0]
          )}になります。`
        : `当期にすでに発生している${formatYen(
            econByFY[0]
          )}がまだ${cashVerb}されていないため、${baseAccount}に${formatYen(
            abs1
          )}を追加計上し、相手勘定に${bsY1.bsType}（${
            bsY1.name
          }）を記録します。これにより当期の${baseAccount}は正しい${formatYen(
            econByFY[0]
          )}になります。`,
      highlightNote: `当期確定額：${baseAccount} ${formatYen(
        econByFY[0]
      )} ／ 繰越${bsY1.bsType}：${bsY1.name} ${formatYen(abs1)}`,
    });
  } else {
    journalSteps.push({
      stepNumber: 2,
      title: '決算整理仕訳',
      shortTitle: '決算整理',
      fiscalYearIndex: 0,
      date: fy0EndStr,
      transactionLabel: '決算整理の必要なし',
      hasEntry: false,
      debit: null,
      credit: null,
      entryType: 'none',
      noEntryReason: `当期の${cashVerb}額と当期発生額がどちらも${formatYen(
        econByFY[0]
      )}で一致しているため、決算整理仕訳は不要です。`,
      explanation: `翌期へ繰り延べる金額も、当期に見越し計上する金額も0円です。`,
    });
  }

  // STEP 3: 翌期首の再振替仕訳 (FY2 start)
  if (bsY1 && diffY1 !== 0) {
    const adj1 = createAdjustEntry(meta.category, baseAccount, bsY1.name, diffY1);
    const abs1 = Math.abs(diffY1);
    journalSteps.push({
      stepNumber: 3,
      title: '翌期首の再振替仕訳',
      shortTitle: '再振替',
      fiscalYearIndex: 1,
      date: fy1StartStr,
      isNewYearStart: true,
      transactionLabel: `${bsY1.name}の逆仕訳（再振替）`,
      hasEntry: true,
      debit: adj1.credit,
      credit: adj1.debit,
      entryType: 'reverse',
      accrualAccountUsed: bsY1.name,
      explanation:
        adj1.entryType === 'adjust_deferral'
          ? `前年度末に資産・負債へ繰り延べた${bsY1.name}（${formatYen(
              abs1
            )}）を、翌期の${baseAccount}へ戻します。前年度の確定済み損益には影響しません。`
          : `前年度末に計上した${bsY1.name}（${formatYen(
              abs1
            )}）を逆仕訳で取り消し、${baseAccount}をマイナス（${formatSignedYen(
              -abs1
            )}）でスタートさせます。あとから翌期にまとめて${cashVerb}したときに、前期分が自動で相殺されて二重計上を防げます。`,
      highlightNote: `損益勘定（${baseAccount}）は0円にリセットし、${bsY1.name}（${formatYen(
        abs1
      )}）のみ前期繰越します。`,
    });
  } else {
    journalSteps.push({
      stepNumber: 3,
      title: '翌期首の再振替仕訳',
      shortTitle: '再振替',
      fiscalYearIndex: 1,
      date: fy1StartStr,
      isNewYearStart: true,
      transactionLabel: '再振替の必要なし',
      hasEntry: false,
      debit: null,
      credit: null,
      entryType: 'none',
      noEntryReason: '前期末に決算整理仕訳を行っていないため、再振替仕訳もありません。',
      explanation: '翌期はすべての勘定が0円からスタートします。',
    });
  }

  // STEP 4: 翌期の取引・決済 (FY2 cash event)
  if (cashByFY[1] > 0) {
    const step4Amt = cashByFY[1];
    const cashEntry2 = createCashEntry(
      meta.category,
      baseAccount,
      inputs.settlementAccount,
      step4Amt
    );
    const hasPriorAccrual = bsY1 && diffY1 < 0;
    const isSettlementOfContract1 = c1CashFY === 1;
    const step4Date = cashDatesByFY[1][0];
    const multiCashCount = cashDatesByFY[1].length;

    let label =
      meta.category === 'expense'
        ? `${baseAccount}を${inputs.settlementAccount}で支払`
        : `${baseAccount}を${inputs.settlementAccount}で受取`;
    if (isSettlementOfContract1 && multiCashCount === 1) {
      label = `契約分の${baseAccount}を${inputs.settlementAccount}で${cashVerb}（決済）`;
    } else if (!isSettlementOfContract1 && inputs.renewNextYear) {
      label = `契約更新分の${baseAccount}を${inputs.settlementAccount}で${cashVerb}`;
    } else if (multiCashCount >= 2) {
      label = `前契約の決済・更新分の${baseAccount}を${cashVerb}`;
    }

    journalSteps.push({
      stepNumber: 4,
      title: '翌期の取引・決済',
      shortTitle: '翌期取引',
      fiscalYearIndex: 1,
      date: step4Date,
      transactionLabel: label,
      hasEntry: true,
      debit: cashEntry2.debit,
      credit: cashEntry2.credit,
      entryType: cashEntry2.entryType,
      explanation: hasPriorAccrual
        ? `実際に${formatYen(
            step4Amt
          )}を${cashVerb}したため、全額を${baseAccount}に記帳します。STEP 3の再振替で前期分（${formatYen(
            Math.abs(diffY1)
          )}）が反対側に記録されているため、差額の${formatYen(
            Math.max(0, step4Amt - Math.abs(diffY1))
          )}だけが翌期分として残ります。`
        : `翌期に更新契約分として${formatYen(
            step4Amt
          )}を${cashVerb}したため、いったん全額を${baseAccount}に計上します。`,
    });
  } else {
    journalSteps.push({
      stepNumber: 4,
      title: '翌期の取引・決済',
      shortTitle: '翌期取引',
      fiscalYearIndex: 1,
      date: null,
      transactionLabel: `翌期中の${cashVerb}なし`,
      hasEntry: false,
      debit: null,
      credit: null,
      entryType: 'none',
      noEntryReason: isMultiYear
        ? '複数年度契約の期間中であり、翌期中の新たな支払・受取はありません。'
        : inputs.renewNextYear
        ? '翌期中の支払・受取は発生していません。'
        : '契約更新をしない設定のため、翌期中の新たな支払・受取はありません。',
      explanation: isMultiYear
        ? `前期首から引き継いだ${baseAccount}のうち、翌期に属する分だけを残すため次の決算整理に進みます。`
        : `STEP 3の再振替で戻された金額がそのまま翌期の${baseAccount}となります。`,
    });
  }

  // STEP 5: 翌期末の決算整理仕訳 (FY2 end)
  if (bsY2 && diffY2 !== 0) {
    const adj2 = createAdjustEntry(meta.category, baseAccount, bsY2.name, diffY2);
    const abs2 = Math.abs(diffY2);
    const isDeferral2 = adj2.entryType === 'adjust_deferral';
    journalSteps.push({
      stepNumber: 5,
      title: '翌期末の決算整理仕訳',
      shortTitle: '翌期末整理',
      fiscalYearIndex: 1,
      date: fy1EndStr,
      transactionLabel: isDeferral2
        ? `翌々期以降分を${bsY2.name}へ振替`
        : `翌期発生の未${cashVerb}分を${bsY2.name}として計上`,
      hasEntry: true,
      debit: adj2.debit,
      credit: adj2.credit,
      entryType: adj2.entryType,
      accrualAccountUsed: bsY2.name,
      explanation: isDeferral2
        ? `翌期末の時点でまだ期間が到来していない${formatYen(
            abs2
          )}を${bsY2.name}（${bsY2.bsType}）へ繰り延べます。これにより2年目の${baseAccount}は正しい${formatYen(
            econByFY[1]
          )}になります。`
        : `翌期に発生したもののまだ${cashVerb}されていない${formatYen(
            abs2
          )}を${bsY2.name}（${bsY2.bsType}）として見越し計上します。これにより2年目の${baseAccount}は正しい${formatYen(
            econByFY[1]
          )}になります。`,
      highlightNote: `2年目確定額：${baseAccount} ${formatYen(
        econByFY[1]
      )} ／ 翌々期繰越：${bsY2.name} ${formatYen(abs2)}`,
    });
  } else {
    journalSteps.push({
      stepNumber: 5,
      title: '翌期末の決算整理仕訳',
      shortTitle: '翌期末整理',
      fiscalYearIndex: 1,
      date: fy1EndStr,
      transactionLabel: '翌期末の決算整理なし',
      hasEntry: false,
      debit: null,
      credit: null,
      entryType: 'none',
      noEntryReason: `2年目の末日時点で未処理の繰延・見越額は0円のため、決算整理仕訳は不要です。`,
      explanation: `2年目の${baseAccount}は正しい発生額（${formatYen(
        econByFY[1]
      )}）に一致しています。`,
    });
  }

  // --- Year Summaries (FY1, FY2, and FY3 if contract spans 3 years) ---
  const yearSummaries: FiscalYearSummary[] = fiscalPeriods.map((p, idx) => {
    const prevDiff = idx === 0 ? 0 : endingDiffByFY[idx - 1];
    const currDiff = endingDiffByFY[idx];
    const bsInfo = buildBSNameFromDiff(meta.category, baseAccount, currDiff);

    // Effect on P&L account:
    // For deferral (prevDiff > 0): reversal adds +prevDiff to P&L.
    // For accrual (prevDiff < 0): reversal subtracts |prevDiff| from P&L (i.e. +prevDiff).
    // Note: in both expense and revenue, reversalEffect = prevDiff!
    // Check:
    //   Prepaid: prevDiff=+90k -> reversal Dr 支払家賃 90k -> +90k
    //   Unearned: prevDiff=+90k -> reversal Cr 受取家賃 90k -> +90k
    //   Accrued Expense: prevDiff=-30k -> reversal Cr 支払家賃 30k -> -30k
    //   Accrued Revenue: prevDiff=-30k -> reversal Dr 受取家賃 30k -> -30k
    // And adjustingEffect = -currDiff!
    // Check:
    //   Final P&L = cashByFY + prevDiff - currDiff = econByFY (always exact!)
    const inPeriodPosted = cashByFY[idx];
    const reversalEffect = idx === 0 ? 0 : prevDiff;
    const adjustingEffect = -currDiff;
    const finalPLAmount = econByFY[idx];

    return {
      index: idx,
      label: p.label,
      yearLabel: p.yearLabel,
      periodStart: p.startDate,
      periodEnd: p.endDate,
      inPeriodPosted,
      reversalEffect,
      adjustingEffect,
      finalPLAmount,
      endingBSAmount: Math.abs(currDiff),
      endingBSAccount: bsInfo ? bsInfo.name : null,
      endingBSType: bsInfo ? bsInfo.bsType : null,
      cashAmount: cashByFY[idx],
    };
  });

  // Verify Debit === Credit across all generated journal steps
  const totalDebits = journalSteps.reduce(
    (sum, s) => sum + (s.debit?.amount ?? 0),
    0
  );
  const totalCredits = journalSteps.reduce(
    (sum, s) => sum + (s.credit?.amount ?? 0),
    0
  );

  return {
    isValid: true,
    errors: [],
    inputs,
    meta,
    baseAccount,
    accrualAccount,
    settlementAccount: inputs.settlementAccount,
    contractTotalDays,
    contractMonthWeight,
    effectiveTotalAmount,
    effectiveMonthlyAmount,
    fiscalPeriods,
    timelineSegments,
    currentPeriodAmount,
    subsequentPeriodAmount,
    initialAdjustingAmount: Math.abs(diffY1),
    initialAdjustingAccountName: bsY1 ? bsY1.name : accrualAccount,
    initialAdjustingBSType: bsY1 ? bsY1.bsType : null,
    journalSteps,
    yearSummaries,
    contract2Range,
    isMultiYear,
    totalDebits,
    totalCredits,
    isBalanced: totalDebits === totalCredits,
    timingNotice,
  };
}

/**
 * Generates T-Account states directly from the journal steps up to `activeStep` (0..5).
 * When `activeStep >= 3`, P&L accounts reset to 0 for Year 2 and Balance Sheet accrual
 * accounts carry forward the Year 1 ending balance as `前期繰越`.
 */
export function buildTAccounts(
  sim: SimulationResult,
  activeStep: number
): TAccountState[] {
  if (!sim.isValid) return [];

  const accrualName = sim.initialAdjustingAccountName;
  const plName = sim.baseAccount;
  const settlementName = sim.settlementAccount;

  const isInYear2 = activeStep >= 3;

  // Determine accrual nature label
  const step2 = sim.journalSteps[1];
  const step5 = sim.journalSteps[4];
  const activeAccrualAccount =
    step5?.accrualAccountUsed && activeStep >= 5 && !step2?.accrualAccountUsed
      ? step5.accrualAccountUsed
      : accrualName;

  const isAssetAccrual =
    activeAccrualAccount.startsWith('前払') ||
    activeAccrualAccount.startsWith('未収');

  const createEmpty = (
    accountName: string,
    role: 'pl' | 'accrual' | 'settlement',
    natureLabel: string
  ): TAccountState => ({
    accountName,
    role,
    natureLabel,
    debits: [],
    credits: [],
    debitTotal: 0,
    creditTotal: 0,
    balance: 0,
    balanceSide: 'even',
    balanceLabel: '0円',
  });

  const plAccount = createEmpty(
    plName,
    'pl',
    sim.meta.category === 'expense' ? '費用' : '収益'
  );
  const accAccount = createEmpty(
    activeAccrualAccount,
    'accrual',
    isAssetAccrual ? '資産' : '負債'
  );
  const cashAccount = createEmpty(
    settlementName,
    'settlement',
    '資産（決済）'
  );

  const mapByName = new Map<string, TAccountState>();
  mapByName.set(plName, plAccount);
  mapByName.set(activeAccrualAccount, accAccount);
  mapByName.set(settlementName, cashAccount);

  const postLine = (
    accountName: string,
    side: 'debit' | 'credit',
    posting: TAccountPosting
  ) => {
    let target = mapByName.get(accountName);
    if (!target) {
      // Fallback if Year 2 switches between e.g. 前払 and 未払
      target = createEmpty(
        accountName,
        'accrual',
        accountName.startsWith('前払') || accountName.startsWith('未収')
          ? '資産'
          : '負債'
      );
      mapByName.set(accountName, target);
    }
    if (side === 'debit') {
      target.debits.push(posting);
    } else {
      target.credits.push(posting);
    }
  };

  if (!isInYear2) {
    // Year 1: apply steps 1..min(activeStep, 2)
    for (const s of sim.journalSteps) {
      if (s.stepNumber > activeStep || s.fiscalYearIndex !== 0 || !s.hasEntry) {
        continue;
      }
      const isCurrent = s.stepNumber === activeStep;
      const dateStr = s.date ? formatMonthDay(s.date) : '期中';
      if (s.debit && s.credit) {
        postLine(s.debit.account, 'debit', {
          id: `s${s.stepNumber}-d`,
          stepNumber: s.stepNumber,
          date: dateStr,
          label: s.shortTitle,
          amount: s.debit.amount,
          counterAccount: s.credit.account,
          isCurrentStep: isCurrent,
        });
        postLine(s.credit.account, 'credit', {
          id: `s${s.stepNumber}-c`,
          stepNumber: s.stepNumber,
          date: dateStr,
          label: s.shortTitle,
          amount: s.credit.amount,
          counterAccount: s.debit.account,
          isCurrentStep: isCurrent,
        });
      }
    }
  } else {
    // Year 2: P&L resets to 0! BS accrual account carries forward Year 1 ending balance.
    plAccount.resetNotice = '翌期首のため前年の残高は0円にリセット';
    cashAccount.resetNotice = '前期までの残高は省略しています';
    const y1Summary = sim.yearSummaries[0];
    if (y1Summary && y1Summary.endingBSAmount > 0 && y1Summary.endingBSAccount) {
      const carrySide: 'debit' | 'credit' =
        y1Summary.endingBSType === '資産' ? 'debit' : 'credit';
      const y2StartDate = sim.fiscalPeriods[1]
        ? formatMonthDay(sim.fiscalPeriods[1].startDate)
        : '翌期首';
      postLine(y1Summary.endingBSAccount, carrySide, {
        id: 'carry-forward',
        stepNumber: 0,
        date: y2StartDate,
        label: '前期繰越',
        amount: y1Summary.endingBSAmount,
        counterAccount: '前期繰越',
        isCurrentStep: false,
        isCarryForward: true,
      });
    }

    // Apply steps 3..activeStep
    for (const s of sim.journalSteps) {
      if (s.stepNumber < 3 || s.stepNumber > activeStep || !s.hasEntry) {
        continue;
      }
      const isCurrent = s.stepNumber === activeStep;
      const dateStr = s.date ? formatMonthDay(s.date) : '翌期';
      if (s.debit && s.credit) {
        postLine(s.debit.account, 'debit', {
          id: `s${s.stepNumber}-d`,
          stepNumber: s.stepNumber,
          date: dateStr,
          label: s.shortTitle,
          amount: s.debit.amount,
          counterAccount: s.credit.account,
          isCurrentStep: isCurrent,
        });
        postLine(s.credit.account, 'credit', {
          id: `s${s.stepNumber}-c`,
          stepNumber: s.stepNumber,
          date: dateStr,
          label: s.shortTitle,
          amount: s.credit.amount,
          counterAccount: s.debit.account,
          isCurrentStep: isCurrent,
        });
      }
    }
  }

  // Compute totals and balances
  const allAccounts = Array.from(mapByName.values());
  for (const acc of allAccounts) {
    acc.debitTotal = acc.debits.reduce((sum, p) => sum + p.amount, 0);
    acc.creditTotal = acc.credits.reduce((sum, p) => sum + p.amount, 0);
    const diff = acc.debitTotal - acc.creditTotal;
    acc.balance = Math.abs(diff);
    if (diff > 0) {
      acc.balanceSide = 'debit';
      acc.balanceLabel = `借方残高 ${formatYen(acc.balance)}`;
    } else if (diff < 0) {
      acc.balanceSide = 'credit';
      acc.balanceLabel = `貸方残高 ${formatYen(acc.balance)}`;
    } else {
      acc.balanceSide = 'even';
      acc.balanceLabel = '残高 0円';
    }
  }

  // Keep consistent display order: 費用/収益 → 経過勘定 → 決済勘定
  const plList = allAccounts.filter((a) => a.role === 'pl');
  const accrualList = allAccounts.filter((a) => a.role === 'accrual');
  const cashList = allAccounts.filter((a) => a.role === 'settlement');
  return [...plList, ...accrualList, ...cashList];
}

/**
 * Computes the new startDate/endDate/cashDate so that exactly `targetMonths`
 * are deferred (for prepaid/unearned) or accrued (for accruedExpense/accruedRevenue)
 * across the current fiscal year-end while keeping the contract duration intact.
 */
export function applyAdjustmentMonths(
  inputs: SimulatorInputs,
  targetMonths: number
): SimulatorInputs {
  const startObj = parseDateUTC(inputs.startDate);
  const endObj = parseDateUTC(inputs.endDate);
  const durationMonths =
    startObj && endObj && endObj >= startObj
      ? Math.max(2, Math.round(computeMonthWeight(startObj, endObj)))
      : 12;

  const clamped = Math.min(Math.max(1, Math.round(targetMonths)), durationMonths - 1);
  const anchorYear = startObj ? startObj.getUTCFullYear() : 2026;
  // Determine the fiscal year end belonging to this year's cycle
  const fyEnd = getFiscalYearEndDate(
    anchorYear,
    inputs.fiscalYearEndMonth,
    inputs.fiscalYearEndDay
  );
  // If start was already after fyEnd, use next year's fyEnd
  const effectiveFyEnd =
    startObj && fyEnd < startObj
      ? getFiscalYearEndDate(
          anchorYear + 1,
          inputs.fiscalYearEndMonth,
          inputs.fiscalYearEndDay
        )
      : fyEnd;
  const fy2Start = addDaysUTC(effectiveFyEnd, 1);
  const fy2StartStr = formatDateISO(fy2Start);

  const isDeferral = inputs.type === 'prepaid' || inputs.type === 'unearned';
  const offsetBack = isDeferral ? durationMonths - clamped : clamped;
  const newStart = shiftDateByMonths(fy2StartStr, -offsetBack);
  const newEnd = addMonthsToEndDate(newStart, durationMonths);
  const newCash = isDeferral ? newStart : newEnd;

  return normalizeCashDate({
    ...inputs,
    startDate: newStart,
    endDate: newEnd,
    cashDate: newCash,
  });
}

export interface AllowedCashDateRange {
  fyStart: string;
  fyEnd: string;
  min?: string;
  max?: string;
  label: string;
}

/**
 * Returns the valid cashDate range matching the selected accrual tab (`inputs.type`).
 * "当期末" is the first fiscal year-end on or after `startDate`.
 * - 前払費用・前受収益: [当期首, 当期末]
 * - 未払費用・未収収益: [当期末の翌日, ∞)
 */
export function getAllowedCashDateRange(
  inputs: Pick<
    SimulatorInputs,
    'type' | 'startDate' | 'fiscalYearEndMonth' | 'fiscalYearEndDay'
  >
): AllowedCashDateRange | null {
  const startObj = parseDateUTC(inputs.startDate);
  if (!startObj) return null;

  let fyEndYear = startObj.getUTCFullYear();
  let fyEndObj = getFiscalYearEndDate(
    fyEndYear,
    inputs.fiscalYearEndMonth,
    inputs.fiscalYearEndDay
  );
  if (fyEndObj < startObj) {
    fyEndYear += 1;
    fyEndObj = getFiscalYearEndDate(
      fyEndYear,
      inputs.fiscalYearEndMonth,
      inputs.fiscalYearEndDay
    );
  }
  const prevFyEndObj = getFiscalYearEndDate(
    fyEndYear - 1,
    inputs.fiscalYearEndMonth,
    inputs.fiscalYearEndDay
  );
  const fyStartObj = addDaysUTC(prevFyEndObj, 1);
  const fyNextStartObj = addDaysUTC(fyEndObj, 1);

  const fyStart = formatDateISO(fyStartObj);
  const fyEnd = formatDateISO(fyEndObj);
  const fyNextStart = formatDateISO(fyNextStartObj);

  const isDeferral = inputs.type === 'prepaid' || inputs.type === 'unearned';
  if (isDeferral) {
    return {
      fyStart,
      fyEnd,
      min: fyStart,
      max: fyEnd,
      label: `選べる範囲：${formatDateShort(fyStart)}〜${formatDateShort(fyEnd)}（当期中）`,
    };
  }
  return {
    fyStart,
    fyEnd,
    min: fyNextStart,
    label: `選べる範囲：${formatDateShort(fyNextStart)}以降（当期末の翌日以降）`,
  };
}

/**
 * Automatically adjusts `cashDate` when it falls outside the range allowed
 * for the selected accrual type relative to the current fiscal year.
 * - 前払費用・前受収益 -> `startDate`
 * - 未払費用・未収収益 -> `endDate` (or `当期末の翌日` if `endDate <= 当期末`)
 */
export function normalizeCashDate(inputs: SimulatorInputs): SimulatorInputs {
  const range = getAllowedCashDateRange(inputs);
  const cashObj = parseDateUTC(inputs.cashDate);
  if (!range || !cashObj) return inputs;

  const fyStartObj = parseDateUTC(range.fyStart)!;
  const fyEndObj = parseDateUTC(range.fyEnd)!;
  const fyNextStartObj = addDaysUTC(fyEndObj, 1);
  const isDeferral = inputs.type === 'prepaid' || inputs.type === 'unearned';

  if (isDeferral) {
    if (cashObj < fyStartObj || cashObj > fyEndObj) {
      return {
        ...inputs,
        cashDate: inputs.startDate,
      };
    }
    return inputs;
  }

  // Accrued (未払費用・未収収益): must be on or after 当期末 + 1 day
  if (cashObj < fyNextStartObj) {
    const endObj = parseDateUTC(inputs.endDate);
    const nextCash =
      endObj && endObj >= fyNextStartObj
        ? inputs.endDate
        : formatDateISO(fyNextStartObj);
    return {
      ...inputs,
      cashDate: nextCash,
    };
  }
  return inputs;
}

/**
 * Returns the approximate integer months currently deferred/accrued at FY1 end.
 */
export function getCurrentAdjustmentMonths(sim: SimulationResult): number {
  if (!sim.isValid || sim.timelineSegments.length < 2) return 0;
  const isDeferral =
    sim.inputs.type === 'prepaid' || sim.inputs.type === 'unearned';
  if (isDeferral) {
    const laterMonths = sim.timelineSegments
      .filter((s) => s.periodIndex >= 1)
      .reduce((sum, s) => sum + s.monthWeight, 0);
    return Math.round(laterMonths);
  }
  const currentMonths = sim.timelineSegments
    .filter((s) => s.periodIndex === 0)
    .reduce((sum, s) => sum + s.monthWeight, 0);
  return Math.round(currentMonths);
}

