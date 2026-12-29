import React from 'react';
import {
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import {
  JournalStep,
  SimulationResult,
  formatDateJP,
  formatDateShort,
  formatYen,
  getCurrentAdjustmentMonths,
} from '../lib/accounting';
import { AutoFitContainer } from './AutoFitContainer';

interface JournalFlowViewProps {
  sim: SimulationResult;
  activeStep: number; // 0..5
  isPlaying: boolean;
  onSelectStep: (step: number) => void;
  onTogglePlay: () => void;
  onReset: () => void;
  onPrev: () => void;
  onNext: () => void;
  onChangeAdjustMonths: (months: number) => void;
  onChangeFiscalMonth: (month: number) => void;
  onNavigate?: (
    page: 'journals' | 'accounts' | 'explain' | 'settings'
  ) => void;
}

export const JournalFlowView: React.FC<JournalFlowViewProps> = ({
  sim,
  activeStep,
  isPlaying,
  onSelectStep,
  onTogglePlay,
  onReset,
  onPrev,
  onNext,
  onChangeAdjustMonths,
  onChangeFiscalMonth,
  onNavigate,
}) => {
  if (!sim.isValid) {
    return (
      <section className="bg-white border border-slate-200 rounded-xl p-5">
        <h2 className="text-base font-bold text-slate-900 mb-2">仕訳一覧</h2>
        <p className="text-sm text-red-700 mb-3">
          入力内容に不備があります。設定ページで有効な日付と金額を入力してください。
        </p>
        {onNavigate && (
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="h-9 px-4 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
          >
            設定ページを開く
          </button>
        )}
      </section>
    );
  }

  const currentJournal: JournalStep | null =
    activeStep >= 1 && activeStep <= 5 ? sim.journalSteps[activeStep - 1] : null;

  const durationMonths = Math.max(2, Math.round(sim.contractMonthWeight));
  const maxAdjustMonths = Math.min(11, durationMonths - 1);
  const currentAdjustMonths = getCurrentAdjustmentMonths(sim);

  return (
    <div className="flex flex-col gap-4">
      {/* Emphasized Problem Premise Banner (大前提) */}
      <section
        aria-label="問題文の大前提"
        className="bg-blue-50/80 border-2 border-slate-900 rounded-xl px-4 sm:px-6 py-4 flex flex-col gap-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <span className="text-xs font-bold tracking-wide text-slate-900 bg-white border border-slate-900 rounded px-2 py-0.5">
            今回の前提（問題文）
          </span>
          <div className="flex flex-wrap items-center gap-2 bg-slate-900 text-white rounded-md px-3 py-1.5">
            <span className="text-sm sm:text-base font-bold tracking-tight tabular-nums whitespace-nowrap">
              決算日：{sim.inputs.fiscalYearEndMonth}月{sim.inputs.fiscalYearEndDay}日
            </span>
            <select
              aria-label="決算月を変更"
              value={sim.inputs.fiscalYearEndMonth}
              onChange={(e) => onChangeFiscalMonth(Number(e.target.value))}
              className="h-7 px-2 text-xs font-bold bg-white text-slate-900 rounded cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-400"
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                <option key={m} value={m}>
                  {m}月末決算
                </option>
              ))}
            </select>
            {sim.inputs.fiscalYearEndMonth !== 3 && (
              <button
                type="button"
                onClick={() => onChangeFiscalMonth(3)}
                className="h-7 px-2 text-[11px] font-bold bg-white/15 hover:bg-white/25 text-white border border-white/30 rounded whitespace-nowrap cursor-pointer"
              >
                3月末にする
              </button>
            )}
            {sim.inputs.fiscalYearEndMonth === 3 && (
              <button
                type="button"
                onClick={() => onChangeFiscalMonth(12)}
                className="h-7 px-2 text-[11px] font-bold bg-white/15 hover:bg-white/25 text-white border border-white/30 rounded whitespace-nowrap cursor-pointer"
              >
                12月末にする
              </button>
            )}
          </div>
        </div>

        <p className="text-base sm:text-lg font-bold text-slate-950 leading-relaxed">
          {sim.meta.group === '繰延' ? (
            <>
              <span className="font-mono tabular-nums underline decoration-2 decoration-slate-900/40 underline-offset-4">
                {formatDateJP(sim.inputs.cashDate)}
              </span>
              に、
              <span>
                {Math.abs(sim.contractMonthWeight - 12) < 0.05
                  ? '1年分（12か月）'
                  : Math.abs(sim.contractMonthWeight - 6) < 0.05
                  ? '半年分（6か月）'
                  : Math.abs(sim.contractMonthWeight - 24) < 0.05
                  ? '2年分（24か月）'
                  : `${Math.round(sim.contractMonthWeight)}か月分`}
              </span>
              の{sim.baseAccount}{' '}
              <span className="font-mono tabular-nums text-blue-950 underline decoration-2 decoration-blue-700/50 underline-offset-4">
                {formatYen(sim.effectiveTotalAmount)}
              </span>{' '}
              を{sim.settlementAccount}から
              <span>
                まとめて前{sim.meta.cashVerb === '支払' ? '払い' : '受け'}
              </span>
              しました。
            </>
          ) : (
            <>
              <span className="font-mono tabular-nums">
                {formatDateShort(sim.inputs.startDate)}〜
                {formatDateShort(sim.inputs.endDate)}
              </span>
              （
              <span>
                {Math.abs(sim.contractMonthWeight - 12) < 0.05
                  ? '1年分'
                  : Math.abs(sim.contractMonthWeight - 6) < 0.05
                  ? '半年分'
                  : Math.abs(sim.contractMonthWeight - 24) < 0.05
                  ? '2年分'
                  : `${Math.round(sim.contractMonthWeight)}か月分`}
              </span>
              ）の{sim.baseAccount}{' '}
              <span className="font-mono tabular-nums text-blue-950 underline decoration-2 decoration-blue-700/50 underline-offset-4">
                {formatYen(sim.effectiveTotalAmount)}
              </span>{' '}
              を、
              <span className="font-mono tabular-nums underline decoration-2 decoration-slate-900/40 underline-offset-4">
                {formatDateJP(sim.inputs.cashDate)}
              </span>
              に
              <span>
                まとめて後{sim.meta.cashVerb === '支払' ? '払い' : '受け'}
              </span>
              する契約です。
            </>
          )}
        </p>

        <div className="pt-2.5 border-t border-slate-900/15 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 tabular-nums">
            <span className="font-bold text-blue-900">
              当期分：
              <span className="font-mono text-sm">
                {formatYen(sim.currentPeriodAmount)}
              </span>
            </span>
            <span aria-hidden="true" className="text-slate-400">
              ／
            </span>
            <span className="font-bold text-amber-900">
              翌期以降分：
              <span className="font-mono text-sm">
                {formatYen(sim.subsequentPeriodAmount)}
              </span>
            </span>
            <span aria-hidden="true" className="text-slate-400 hidden sm:inline">
              ·
            </span>
            <span className="text-slate-700">
              対象期間 {formatDateShort(sim.inputs.startDate)}〜
              {formatDateShort(sim.inputs.endDate)}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {maxAdjustMonths >= 1 && (
              <label className="flex items-center gap-1.5 whitespace-nowrap">
                <span className="font-bold text-slate-800">
                  {sim.meta.shortLabel}月数
                </span>
                <select
                  value={Math.min(
                    Math.max(0, currentAdjustMonths),
                    maxAdjustMonths
                  )}
                  onChange={(e) => onChangeAdjustMonths(Number(e.target.value))}
                  className="h-8 px-2 text-xs font-bold bg-white border border-slate-400 rounded text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
                >
                  {currentAdjustMonths === 0 && (
                    <option value={0}>0か月</option>
                  )}
                  {Array.from({ length: maxAdjustMonths }, (_, i) => i + 1).map(
                    (m) => (
                      <option key={m} value={m}>
                        {m}か月
                      </option>
                    )
                  )}
                </select>
              </label>
            )}
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('settings')}
                className="h-8 px-2.5 text-xs font-bold text-slate-900 bg-white border border-slate-400 hover:bg-slate-100 rounded whitespace-nowrap shrink-0 cursor-pointer"
              >
                詳細設定
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Primary Journal List: Meta on top line, Journal Entry strictly 1 line underneath */}
      <section
        aria-label="仕訳一覧"
        className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
      >
        <div className="px-4 py-3 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-baseline gap-2.5">
            <h2 className="text-base font-bold text-slate-900">仕訳一覧</h2>
            <span className="text-xs text-slate-500">
              クリックでステップ切替
            </span>
          </div>

          <div
            role="group"
            aria-label="アニメーション操作"
            className="flex flex-wrap items-center gap-1.5"
          >
            <button
              type="button"
              onClick={onReset}
              className="h-8 px-2.5 inline-flex items-center gap-1 text-[11px] text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span>リセット</span>
            </button>
            <button
              type="button"
              onClick={onPrev}
              disabled={activeStep <= 0}
              className="h-8 px-2.5 inline-flex items-center gap-1 text-[11px] text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed rounded-md whitespace-nowrap shrink-0 cursor-pointer"
            >
              <SkipBack className="w-3 h-3" aria-hidden="true" />
              <span>前へ</span>
            </button>
            <button
              type="button"
              onClick={onTogglePlay}
              className="h-8 px-3 inline-flex items-center gap-1 text-[11px] font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-md whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isPlaying ? (
                <>
                  <Pause className="w-3 h-3" aria-hidden="true" />
                  <span>停止</span>
                </>
              ) : (
                <>
                  <Play className="w-3 h-3" aria-hidden="true" />
                  <span>再生</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onNext}
              disabled={activeStep >= 5}
              className="h-8 px-2.5 inline-flex items-center gap-1 text-[11px] text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed rounded-md whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>次へ</span>
              <SkipForward className="w-3 h-3" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Clean 2-part rows wrapped in AutoFitContainer so wide lines auto-shrink to fit */}
        <AutoFitContainer minWidth={480}>
          <div className="divide-y divide-slate-200">
            {sim.journalSteps.map((step) => {
              const isSelected = activeStep === step.stepNumber;
              const isPast = activeStep > step.stepNumber;
              return (
                <div
                  key={step.stepNumber}
                  onClick={() => onSelectStep(step.stepNumber)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectStep(step.stepNumber);
                    }
                  }}
                  className={`px-4 sm:px-5 py-3.5 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-blue-50/80'
                      : isPast
                      ? 'bg-slate-50/40 hover:bg-slate-50'
                      : 'bg-white hover:bg-slate-50/70'
                  }`}
                >
                  {/* Metadata line (separate from journal line!) */}
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 mb-1.5 text-xs">
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <span
                        className={`font-mono font-bold tabular-nums ${
                          isSelected ? 'text-blue-800' : 'text-slate-600'
                        }`}
                      >
                        STEP {step.stepNumber}
                      </span>
                      <span className="font-bold text-slate-800">
                        {step.title}
                      </span>
                      <span className="text-slate-400">·</span>
                      <span
                        className={
                          step.fiscalYearIndex === 0
                            ? 'text-blue-800'
                            : 'text-amber-800'
                        }
                      >
                        {step.fiscalYearIndex === 0
                          ? '当期（1年目）'
                          : '翌期（2年目）'}
                      </span>
                    </div>
                    <span className="font-mono tabular-nums text-slate-500">
                      {step.date ? formatDateShort(step.date) : '取引なし'}
                    </span>
                  </div>

                  {/* Journal Entry: STRICT SINGLE HORIZONTAL LINE, larger readable size */}
                  {step.hasEntry && step.debit && step.credit ? (
                    <div className="grid grid-cols-[minmax(0,1fr)_auto_auto_minmax(0,1fr)_auto] items-baseline gap-x-3 whitespace-nowrap text-[15px] sm:text-base">
                      <span className="font-bold text-slate-900">
                        {step.debit.account}
                      </span>
                      <span className="font-mono font-bold tabular-nums text-blue-900 text-right">
                        {step.debit.amount.toLocaleString('ja-JP')}
                      </span>
                      <span className="font-bold text-slate-900 px-2 text-center text-base sm:text-lg">
                        ／
                      </span>
                      <span className="font-bold text-slate-900">
                        {step.credit.account}
                      </span>
                      <span className="font-mono font-bold tabular-nums text-amber-900 text-right">
                        {step.credit.amount.toLocaleString('ja-JP')}
                      </span>
                    </div>
                  ) : (
                    <div className="text-xs text-slate-500">
                      この時点では仕訳なし（{step.transactionLabel}）
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </AutoFitContainer>

        {/* Selected-step concise reason + Balance check */}
        <div
          key={`note-${activeStep}`}
          className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex flex-col gap-2 animate-entry-in"
        >
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            {activeStep === 0 ? (
              <>
                <strong>開始前：</strong>
                仕訳の行をクリックするか「再生」を押すと、金額の動きと説明が表示されます。
              </>
            ) : (
              <>
                <strong className="text-slate-900">
                  STEP {activeStep}のポイント：
                </strong>
                {currentJournal?.explanation}
              </>
            )}
          </p>
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 border-t border-slate-200 pt-2">
            <span className="tabular-nums">
              貸借合計：借方{' '}
              <strong className="font-mono text-slate-700">
                {formatYen(sim.totalDebits)}
              </strong>{' '}
              ／ 貸方{' '}
              <strong className="font-mono text-slate-700">
                {formatYen(sim.totalCredits)}
              </strong>{' '}
              （{sim.isBalanced ? '一致' : '不一致'}）
            </span>
            {onNavigate && (
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('explain')}
                  className="font-bold text-blue-800 hover:underline whitespace-nowrap cursor-pointer"
                >
                  説明・図解を見る →
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('accounts')}
                  className="font-bold text-slate-700 hover:underline whitespace-nowrap cursor-pointer"
                >
                  T勘定で見る →
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
