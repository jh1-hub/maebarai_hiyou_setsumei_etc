import React from 'react';
import {
  SimulationResult,
  allocateProportionally,
  daysInMonthUTC,
  formatDateJP,
  formatDateShort,
  formatMonthsJP,
  formatYen,
  parseDateUTC,
  computeOverlapDays,
} from '../lib/accounting';

function formatDurationPhrase(months: number): string {
  const r = Math.round(months * 10) / 10;
  if (Math.abs(r - 12) < 0.05) return '1年分（12か月分）';
  if (Math.abs(r - 6) < 0.05) return '半年分（6か月分）';
  if (Math.abs(r - 24) < 0.05) return '2年分（24か月分）';
  return `${formatMonthsJP(months)}分`;
}

interface MonthBreakdownItem {
  key: string;
  year: number;
  month: number; // 1..12
  periodIndex: number; // 0 = 当期, 1 = 翌期, 2 = 翌々期
  periodLabel: string;
  daysCovered: number;
  daysInMonth: number;
  isPartial: boolean;
  estimatedAmount: number;
}

function buildMonthBlocks(sim: SimulationResult): MonthBreakdownItem[] {
  if (!sim.isValid) return [];
  const start = parseDateUTC(sim.inputs.startDate)!;
  const end = parseDateUTC(sim.inputs.endDate)!;
  const blocks: MonthBreakdownItem[] = [];

  let cy = start.getUTCFullYear();
  let cm = start.getUTCMonth() + 1;
  const ey = end.getUTCFullYear();
  const em = end.getUTCMonth() + 1;

  // Limit display to max 24 individual month cards (safe for 24-month contracts)
  let guard = 0;
  while ((cy < ey || (cy === ey && cm <= em)) && guard < 36) {
    guard += 1;
    const dim = daysInMonthUTC(cy, cm);
    const mStart = new Date(Date.UTC(cy, cm - 1, 1));
    const mEnd = new Date(Date.UTC(cy, cm - 1, dim));
    const ov = computeOverlapDays(start, end, mStart, mEnd);

    if (ov) {
      // Determine which fiscal period owns the majority/start of this month (split if fyEnd falls mid-month)
      const matchedSegments = sim.fiscalPeriods
        .map((p) => {
          const ps = parseDateUTC(p.startDate)!;
          const pe = parseDateUTC(p.endDate)!;
          const segOv = computeOverlapDays(ov.start, ov.end, ps, pe);
          return segOv ? { period: p, days: segOv.days } : null;
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);

      for (const seg of matchedSegments) {
        blocks.push({
          key: `${cy}-${cm}-${seg.period.index}`,
          year: cy,
          month: cm,
          periodIndex: seg.period.index,
          periodLabel: seg.period.label,
          daysCovered: seg.days,
          daysInMonth: dim,
          isPartial: seg.days < dim,
          estimatedAmount: 0,
        });
      }
    }

    cm += 1;
    if (cm > 12) {
      cm = 1;
      cy += 1;
    }
  }

  // Allocate exact integer yen per fiscal period so 當期 tiles sum to currentPeriodAmount
  // and 翌期以降 tiles sum to subsequentPeriodAmount.
  const weightOf = (b: MonthBreakdownItem) =>
    sim.inputs.calcMethod === 'daily'
      ? b.daysCovered
      : b.daysCovered / b.daysInMonth;

  const periodIndices = Array.from(new Set(blocks.map((b) => b.periodIndex)));
  for (const pIdx of periodIndices) {
    const seg = sim.timelineSegments.find((s) => s.periodIndex === pIdx);
    const targetAmt =
      seg?.amount ?? (pIdx === 0 ? sim.currentPeriodAmount : 0);
    const groupBlocks = blocks.filter((b) => b.periodIndex === pIdx);
    const allocated = allocateProportionally(
      targetAmt,
      groupBlocks.map(weightOf)
    );
    groupBlocks.forEach((b, i) => {
      b.estimatedAmount = allocated[i] ?? 0;
    });
  }

  return blocks;
}

interface MonthGridCalculatorProps {
  sim: SimulationResult;
  onChangeFiscalMonth?: (month: number) => void;
}

export const MonthGridCalculator: React.FC<MonthGridCalculatorProps> = ({
  sim,
  onChangeFiscalMonth,
}) => {
  if (!sim.isValid) return null;

  const meta = sim.meta;
  const isDeferral = meta.group === '繰延';
  const plTerm = meta.category === 'expense' ? '費用' : '収益';
  const blocks = buildMonthBlocks(sim);
  const fyEndStr = sim.fiscalPeriods[0].endDate;
  const fy1MonthLabel = `${sim.inputs.fiscalYearEndMonth}月${sim.inputs.fiscalYearEndDay}日`;
  const fy2StartStr = sim.fiscalPeriods[1].startDate;

  // Group blocks into 当期 vs 翌期以降 for crystal-clear reading
  const currentBlocks = blocks.filter((b) => b.periodIndex === 0);
  const laterBlocks = blocks.filter((b) => b.periodIndex >= 1);

  const curMonthsCount = currentBlocks.reduce(
    (s, b) => s + b.daysCovered / b.daysInMonth,
    0
  );
  const laterMonthsCount = laterBlocks.reduce(
    (s, b) => s + b.daysCovered / b.daysInMonth,
    0
  );
  const curDaysCount = currentBlocks.reduce((s, b) => s + b.daysCovered, 0);
  const laterDaysCount = laterBlocks.reduce((s, b) => s + b.daysCovered, 0);

  const targetAccrualAmount = sim.initialAdjustingAmount;
  const targetAccrualName = sim.initialAdjustingAccountName;
  const isDaily = sim.inputs.calcMethod === 'daily';

  const formatMonthRange = (arr: MonthBreakdownItem[]) => {
    if (arr.length === 0) return '該当なし';
    const first = arr[0];
    const last = arr[arr.length - 1];
    if (first.key === last.key) {
      return `${first.year}年${first.month}月`;
    }
    return `${first.year}年${first.month}月〜${last.year}年${last.month}月`;
  };

  const renderTile = (b: MonthBreakdownItem) => {
    const isCurrent = b.periodIndex === 0;
    const isHighlightedAsAccrual = isDeferral ? !isCurrent : isCurrent;
    return (
      <div
        key={b.key}
        className={`rounded-md border px-2 py-2 flex flex-col items-center justify-center gap-0.5 min-w-[3.75rem] ${
          isCurrent
            ? isHighlightedAsAccrual
              ? 'bg-blue-100 border-blue-600 text-blue-950'
              : 'bg-blue-50 border-blue-300 text-blue-950'
            : isHighlightedAsAccrual
            ? 'bg-amber-100 border-amber-600 text-amber-950'
            : 'bg-amber-50 border-amber-300 text-amber-950'
        }`}
      >
        <span className="text-[10px] font-mono opacity-75 leading-none">
          {String(b.year).slice(2)}年
        </span>
        <span className="text-xs font-bold leading-tight whitespace-nowrap">
          {b.month}月
        </span>
        <span className="text-[10px] font-bold leading-tight whitespace-nowrap">
          {isDeferral
            ? isCurrent
              ? '当期分'
              : meta.shortLabel
            : isCurrent
            ? meta.shortLabel
            : '翌期分'}
        </span>
        <span className="text-[10px] font-mono tabular-nums opacity-85 leading-none mt-0.5">
          {b.estimatedAmount.toLocaleString('ja-JP')}
        </span>
        {b.isPartial && (
          <span className="text-[9px] font-mono opacity-70 leading-none">
            ({b.daysCovered}日)
          </span>
        )}
      </div>
    );
  };

  return (
    <section
      aria-label="決算日と前払・未払の計算方法"
      className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-5"
    >
      {/* STEP 0: Clear Premise — When & How Much in a Lump Sum */}
      <div className="bg-slate-50 border border-slate-300 rounded-lg p-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-sm sm:text-base font-bold text-slate-900">
            まず前提：今回の取引
          </h2>
          <span className="text-xs text-slate-600">
            {isDeferral
              ? `${meta.cashVerb}方式：まとめて前${meta.cashVerb === '支払' ? '払い' : '受け'}`
              : `${meta.cashVerb}方式：まとめて後${meta.cashVerb === '支払' ? '払い' : '受け'}`}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-white border border-slate-200 rounded-md px-3 py-2.5">
            <div className="text-[11px] text-slate-500">
              いつ{isDeferral ? `${meta.cashVerb}したか` : `${meta.cashVerb}する予定か`}
            </div>
            <div className="text-sm font-mono font-bold tabular-nums text-slate-900 mt-0.5">
              {formatDateJP(sim.inputs.cashDate)}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-md px-3 py-2.5">
            <div className="text-[11px] text-slate-500">
              何分をまとめてか（対象期間）
            </div>
            <div className="text-sm font-bold text-slate-900 mt-0.5">
              {formatDurationPhrase(sim.contractMonthWeight)}
            </div>
            <div className="text-[11px] font-mono tabular-nums text-slate-500">
              {formatDateShort(sim.inputs.startDate)}〜
              {formatDateShort(sim.inputs.endDate)}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-md px-3 py-2.5">
            <div className="text-[11px] text-slate-500">
              いくらまとめてか
            </div>
            <div className="text-sm font-mono font-bold tabular-nums text-slate-900 mt-0.5">
              {formatYen(sim.effectiveTotalAmount)}
            </div>
            <div className="text-[11px] text-slate-500">
              {sim.settlementAccount}で
              {meta.cashVerb}（1か月あたり {formatYen(sim.effectiveMonthlyAmount)}）
            </div>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">
          {isDeferral ? (
            <>
              <strong>{formatDateJP(sim.inputs.cashDate)}</strong>に、
              <strong>{formatDurationPhrase(sim.contractMonthWeight)}</strong>の
              {sim.baseAccount}{' '}
              <strong className="font-mono">
                {formatYen(sim.effectiveTotalAmount)}
              </strong>{' '}
              を{sim.settlementAccount}から
              <strong>
                まとめて前{meta.cashVerb === '支払' ? '払い' : '受け'}
              </strong>
              しました。このまとめて{meta.cashVerb}したお金を、下の
              <strong>決算日（{fy1MonthLabel}）</strong>
              で切ってみると内訳が分かります。
            </>
          ) : (
            <>
              <strong>
                {formatDateShort(sim.inputs.startDate)}〜
                {formatDateShort(sim.inputs.endDate)}
              </strong>
              （<strong>{formatDurationPhrase(sim.contractMonthWeight)}</strong>
              ）の{sim.baseAccount}{' '}
              <strong className="font-mono">
                {formatYen(sim.effectiveTotalAmount)}
              </strong>{' '}
              を、<strong>{formatDateJP(sim.inputs.cashDate)}</strong>に
              <strong>
                まとめて後{meta.cashVerb === '支払' ? '払い' : '受け'}
              </strong>
              する契約です。まだ1円も動いていませんが、下の
              <strong>決算日（{fy1MonthLabel}）</strong>
              までの分を数えると内訳が分かります。
            </>
          )}
        </p>
      </div>

      {/* Prominent Fiscal Year-End Header */}
      <div className="flex flex-col rounded-lg overflow-hidden border border-slate-900">
        <div className="bg-slate-900 text-white px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="text-xs text-slate-300">切る位置の基準</span>
            <span className="text-base sm:text-lg font-bold tracking-tight">
              決算日：{fy1MonthLabel}
            </span>
            <span className="text-xs text-slate-300 font-mono tabular-nums">
              （当期末 {formatDateShort(fyEndStr)} ／ 翌期首{' '}
              {formatDateShort(fy2StartStr)}）
            </span>
          </div>

          {onChangeFiscalMonth && (
            <label className="flex items-center gap-2 text-xs whitespace-nowrap">
              <span className="text-slate-300">決算月を変更</span>
              <select
                value={sim.inputs.fiscalYearEndMonth}
                onChange={(e) => onChangeFiscalMonth(Number(e.target.value))}
                className="h-8 px-2 text-xs font-bold bg-white text-slate-900 rounded cursor-pointer"
              >
                {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                  <option key={m} value={m}>
                    {m}月末決算
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

        <div className="grid grid-cols-3 divide-x divide-slate-200 bg-white text-center px-1 py-2.5">
          <div>
            <div className="text-[11px] text-blue-800">
              当期分（{isDaily ? `${curDaysCount}日` : formatMonthsJP(curMonthsCount)}）
            </div>
            <div className="text-sm sm:text-base font-mono font-bold tabular-nums text-blue-900">
              {formatYen(sim.currentPeriodAmount)}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-amber-800">
              翌期以降（{isDaily ? `${laterDaysCount}日` : formatMonthsJP(laterMonthsCount)}）
            </div>
            <div className="text-sm sm:text-base font-mono font-bold tabular-nums text-amber-900">
              {formatYen(sim.subsequentPeriodAmount)}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-600">
              {targetAccrualAmount > 0
                ? `決算整理（${targetAccrualName}）`
                : '決算整理'}
            </div>
            <div className="text-sm sm:text-base font-mono font-bold tabular-nums text-slate-900">
              {targetAccrualAmount > 0 ? formatYen(targetAccrualAmount) : '不要（0円）'}
            </div>
          </div>
        </div>
      </div>

      {/* Month-by-month visual grid split right at the fiscal year-end line */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-base font-bold text-slate-900">
            まとめて{meta.cashVerb}する{' '}
            {formatYen(sim.effectiveTotalAmount)} の内訳（1か月ごと）
          </h3>
          <span className="text-xs text-slate-500">
            {formatDurationPhrase(sim.contractMonthWeight)}の内訳
          </span>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-stretch gap-3">
          {/* 当期 group */}
          <div
            className={`rounded-lg border p-3 flex flex-col gap-2.5 lg:flex-1 ${
              !isDeferral
                ? 'bg-blue-50/60 border-blue-400'
                : 'bg-slate-50/70 border-blue-200'
            }`}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
              <span className="font-bold text-blue-900">
                ① 決算日（{fy1MonthLabel}）まで ＝ 当期
                {!isDeferral && '（ここが未払・未収）'}
              </span>
              <span className="font-mono font-bold tabular-nums text-blue-900">
                {isDaily
                  ? `${curDaysCount}日`
                  : formatMonthsJP(curMonthsCount)}{' '}
                ／ {formatYen(sim.currentPeriodAmount)}
              </span>
            </div>

            {currentBlocks.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {currentBlocks.map((b) => renderTile(b))}
              </div>
            ) : (
              <div className="text-xs text-slate-500 py-2">
                当期に属する月はありません（0円）
              </div>
            )}
          </div>

          {/* Unmistakable Fiscal Year-End Cut Divider */}
          <div className="flex lg:flex-col items-center justify-center gap-1.5 shrink-0 py-1 lg:px-1">
            <div className="flex-1 lg:flex-none lg:h-full w-full lg:w-0 border-t-2 lg:border-t-0 lg:border-l-2 border-dashed border-slate-900" />
            <span className="text-[11px] font-bold text-slate-900 bg-slate-100 border border-slate-400 rounded px-2 py-0.5 whitespace-nowrap">
              決算日 {sim.inputs.fiscalYearEndMonth}/{sim.inputs.fiscalYearEndDay}
            </span>
            <div className="flex-1 lg:flex-none lg:h-full w-full lg:w-0 border-t-2 lg:border-t-0 lg:border-l-2 border-dashed border-slate-900" />
          </div>

          {/* 翌期以降 group */}
          <div
            className={`rounded-lg border p-3 flex flex-col gap-2.5 lg:flex-[1.5] ${
              isDeferral
                ? 'bg-amber-50/70 border-amber-400'
                : 'bg-slate-50/70 border-amber-200'
            }`}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
              <span className="font-bold text-amber-950">
                ② 決算日（{fy1MonthLabel}）より後 ＝ 翌期以降
                {isDeferral && '（ここが前払・前受）'}
              </span>
              <span className="font-mono font-bold tabular-nums text-amber-950">
                {isDaily
                  ? `${laterDaysCount}日`
                  : formatMonthsJP(laterMonthsCount)}{' '}
                ／ {formatYen(sim.subsequentPeriodAmount)}
              </span>
            </div>

            {laterBlocks.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {laterBlocks.map((b) => renderTile(b))}
              </div>
            ) : (
              <div className="text-xs text-slate-500 py-2">
                翌期以降に属する月はありません（0円）
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Step-by-step arithmetic walkthrough ("こうやって計算します") */}
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 flex flex-col gap-3">
        <h3 className="text-sm font-bold text-slate-900">
          {targetAccrualAmount > 0
            ? `${targetAccrualName}（${formatYen(
                targetAccrualAmount
              )}）の計算手順`
            : '今回の計算手順'}
        </h3>

        <ol className="flex flex-col gap-2 text-xs sm:text-sm text-slate-800">
          <li className="flex gap-2.5">
            <span className="font-mono font-bold text-slate-900 shrink-0">
              1.
            </span>
            <span>
              まず<strong>決算日（{fy1MonthLabel}）</strong>
              に線を引いて、契約期間を「決算日まで（当期）」と「決算日より後（翌期以降）」の2つに分けます。
            </span>
          </li>

          <li className="flex gap-2.5">
            <span className="font-mono font-bold text-slate-900 shrink-0">
              2.
            </span>
            <span>
              {isDeferral ? (
                <>
                  <strong>{meta.label}</strong>は、もう{meta.cashVerb}
                  した金額のうち<strong>「決算日より後」</strong>の分です。上の図の右側（
                  {formatMonthRange(laterBlocks)}）を数えると、
                  <strong className="text-amber-900 font-mono">
                    {isDaily
                      ? `${laterDaysCount}日分`
                      : formatMonthsJP(laterMonthsCount)}
                  </strong>
                  あります。
                </>
              ) : (
                <>
                  <strong>{meta.label}</strong>は、まだ{meta.cashVerb}
                  していない金額のうち<strong>「決算日まで」</strong>に発生した分です。上の図の左側（
                  {formatMonthRange(currentBlocks)}）を数えると、
                  <strong className="text-blue-900 font-mono">
                    {isDaily
                      ? `${curDaysCount}日分`
                      : formatMonthsJP(curMonthsCount)}
                  </strong>
                  あります。
                </>
              )}
            </span>
          </li>

          <li className="flex gap-2.5">
            <span className="font-mono font-bold text-slate-900 shrink-0">
              3.
            </span>
            <span className="tabular-nums">
              {(() => {
                const targetDays = isDeferral ? laterDaysCount : curDaysCount;
                const targetMonths = isDeferral
                  ? laterMonthsCount
                  : curMonthsCount;
                if (isDaily) {
                  const exactDaily =
                    (sim.effectiveTotalAmount * targetDays) /
                    Math.max(1, sim.contractTotalDays);
                  const hasRounding =
                    Math.abs(exactDaily - targetAccrualAmount) > 1e-6;
                  return (
                    <>
                      日割で計算すると：
                      <strong className="font-mono">
                        {formatYen(sim.effectiveTotalAmount)} × {targetDays}日 ÷{' '}
                        {sim.contractTotalDays}日 ＝{' '}
                        {formatYen(targetAccrualAmount)}
                      </strong>
                      {hasRounding && '（端数調整あり）'}
                      （これが <strong>{targetAccrualName}</strong> の金額です）
                    </>
                  );
                }

                const monthlyProduct =
                  sim.effectiveMonthlyAmount * targetMonths;
                const useTotalFormula =
                  sim.inputs.amountInputMode === 'total' ||
                  Math.abs(monthlyProduct - targetAccrualAmount) > 1e-6;

                if (useTotalFormula) {
                  const exactMonthly =
                    (sim.effectiveTotalAmount * targetMonths) /
                    Math.max(1e-9, sim.contractMonthWeight);
                  const hasRounding =
                    Math.abs(exactMonthly - targetAccrualAmount) > 1e-6;
                  return (
                    <>
                      総額から按分して計算すると：
                      <strong className="font-mono">
                        {formatYen(sim.effectiveTotalAmount)} ×{' '}
                        {formatMonthsJP(targetMonths)} ÷{' '}
                        {formatMonthsJP(sim.contractMonthWeight)} ＝{' '}
                        {formatYen(targetAccrualAmount)}
                      </strong>
                      {hasRounding && '（端数調整あり）'}
                      （これが <strong>{targetAccrualName}</strong> の金額です）
                    </>
                  );
                }

                return (
                  <>
                    1か月分の金額を掛けると：
                    <strong className="font-mono">
                      {formatYen(sim.effectiveMonthlyAmount)}／月 ×{' '}
                      {formatMonthsJP(targetMonths)} ＝{' '}
                      {formatYen(targetAccrualAmount)}
                    </strong>
                    （これが <strong>{targetAccrualName}</strong> の金額です）
                  </>
                );
              })()}
            </span>
          </li>

          <li className="flex gap-2.5 pt-2 border-t border-slate-200 text-xs text-slate-700">
            <span className="font-mono font-bold text-slate-900 shrink-0">
              確認
            </span>
            <span className="tabular-nums">
              {isDeferral ? (
                <>
                  {meta.cashVerb}総額{' '}
                  <strong className="font-mono">
                    {formatYen(sim.effectiveTotalAmount)}
                  </strong>{' '}
                  − {targetAccrualName}{' '}
                  <strong className="font-mono">
                    {formatYen(targetAccrualAmount)}
                  </strong>{' '}
                  ＝ 当期の{plTerm}{' '}
                  <strong className="font-mono text-blue-900">
                    {formatYen(sim.currentPeriodAmount)}
                  </strong>
                  （左側の{isDaily ? `${curDaysCount}日` : formatMonthsJP(curMonthsCount)}分と一致！）
                </>
              ) : (
                <>
                  期中{meta.cashVerb}額 <strong className="font-mono">0円</strong>{' '}
                  ＋ {targetAccrualName}{' '}
                  <strong className="font-mono">
                    {formatYen(targetAccrualAmount)}
                  </strong>{' '}
                  ＝ 当期の{plTerm}{' '}
                  <strong className="font-mono text-blue-900">
                    {formatYen(sim.currentPeriodAmount)}
                  </strong>
                  （翌期にまとめて{meta.cashVerb}する{' '}
                  {formatYen(sim.effectiveTotalAmount)} のうち、当期分だけ先取りして計上！）
                </>
              )}
            </span>
          </li>
        </ol>
      </div>
    </section>
  );
};
