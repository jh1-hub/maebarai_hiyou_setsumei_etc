import React from 'react';
import {
  SimulationResult,
  formatYen,
} from '../lib/accounting';
import { MonthGridCalculator } from './MonthGridCalculator';

interface ExplainViewProps {
  sim: SimulationResult;
  onChangeFiscalMonth: (month: number) => void;
}

export const ExplainView: React.FC<ExplainViewProps> = ({
  sim,
  onChangeFiscalMonth,
}) => {
  if (!sim.isValid) {
    return (
      <section className="bg-white border border-slate-200 rounded-xl p-5">
        <h2 className="text-base font-bold text-slate-900 mb-2">説明</h2>
        <p className="text-sm text-slate-500">
          設定ページで有効な条件を入力すると、計算の考え方と内訳が表示されます。
        </p>
      </section>
    );
  }

  const plTerm = sim.meta.category === 'expense' ? '費用' : '収益';
  const isAccrued =
    sim.inputs.type === 'accruedExpense' ||
    sim.inputs.type === 'accruedRevenue';
  const y1 = sim.yearSummaries[0];
  const y2 = sim.yearSummaries[1];

  return (
    <div className="flex flex-col gap-5">
      {/* Core visual: Premise -> Fiscal Year-End -> Month tiles -> 3-step math */}
      <MonthGridCalculator
        sim={sim}
        onChangeFiscalMonth={onChangeFiscalMonth}
      />

      {/* Minimal 2-3 line annual result summary (replaces entire Comparison page) */}
      <section
        aria-label="各年度の確定額"
        className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-3"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-sm font-bold text-slate-900">
            結果：{sim.baseAccount}の各年度の確定額
          </h2>
          <span className="text-xs text-slate-500 tabular-nums">
            決算日 {sim.inputs.fiscalYearEndMonth}月{sim.inputs.fiscalYearEndDay}日基準（仕訳・勘定・設定にも連動）
          </span>
        </div>

        <div className="divide-y divide-slate-100 text-sm">
          {sim.yearSummaries.map((yr) => (
            <div
              key={yr.index}
              className="py-2 flex flex-wrap items-baseline justify-between gap-2"
            >
              <span className="font-bold text-slate-800">
                {yr.yearLabel}（{yr.label}）
              </span>
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-0.5 tabular-nums">
                <span className="font-mono font-bold text-blue-900">
                  {formatYen(yr.finalPLAmount)}
                </span>
                <span className="text-xs text-slate-500">
                  {yr.endingBSAmount > 0 && yr.endingBSAccount
                    ? `翌期繰越 ${yr.endingBSAccount} ${formatYen(
                        yr.endingBSAmount
                      )}`
                    : '繰越なし'}
                </span>
              </div>
            </div>
          ))}
        </div>

        {isAccrued && y1 && y2 && y1.endingBSAmount > 0 && (
          <p className="pt-2 border-t border-slate-100 text-xs text-slate-600 leading-relaxed">
            翌期首の再振替仕訳により、翌期にまとめて
            {formatYen(y2.inPeriodPosted)}を{sim.meta.cashVerb}
            したときに1年目の{plTerm}（{formatYen(y1.endingBSAmount)}
            ）が二重計上されるのを防ぎます。
          </p>
        )}
      </section>
    </div>
  );
};
