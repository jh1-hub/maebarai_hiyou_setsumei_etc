import React from 'react';
import {
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import {
  SimulationResult,
  TAccountState,
  formatDateShort,
  formatYen,
} from '../lib/accounting';
import { AutoFitContainer } from './AutoFitContainer';

interface TAccountViewProps {
  sim: SimulationResult;
  tAccounts: TAccountState[];
  activeStep: number;
  isPlaying: boolean;
  onSelectStep: (step: number) => void;
  onTogglePlay: () => void;
  onReset: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export const TAccountView: React.FC<TAccountViewProps> = ({
  sim,
  tAccounts,
  activeStep,
  isPlaying,
  onSelectStep,
  onTogglePlay,
  onReset,
  onPrev,
  onNext,
}) => {
  if (!sim.isValid) {
    return (
      <section className="bg-white border border-slate-200 rounded-xl p-5">
        <h2 className="text-base font-bold text-slate-900 mb-2">T勘定</h2>
        <p className="text-sm text-slate-500">
          設定ページで有効な条件を入力すると、仕訳と連動したT勘定が表示されます。
        </p>
      </section>
    );
  }

  const isYear2 = activeStep >= 3;
  const currentStepObj =
    activeStep >= 1 && activeStep <= 5 ? sim.journalSteps[activeStep - 1] : null;

  return (
    <section
      aria-label="T勘定"
      className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-4"
    >
      {/* Header + playback bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="flex flex-wrap items-baseline gap-2.5">
          <h2 className="text-base font-bold text-slate-900">T勘定</h2>
          <span className="text-xs text-slate-500">
            {activeStep === 0
              ? '開始前（記入なし）'
              : `STEP ${activeStep} 時点 · ${
                  isYear2 ? '翌期（2年目）' : '当期（1年目）'
                }`}
          </span>
        </div>

        <div
          role="group"
          aria-label="ステップ操作"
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

      {/* Single-row step selector */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
        <button
          type="button"
          onClick={() => onSelectStep(0)}
          className={`px-2 py-1.5 rounded-md border text-[11px] text-center whitespace-nowrap cursor-pointer ${
            activeStep === 0
              ? 'bg-slate-900 text-white border-slate-900 font-bold'
              : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
          }`}
        >
          開始前
        </button>
        {sim.journalSteps.map((s) => (
          <button
            key={s.stepNumber}
            type="button"
            onClick={() => onSelectStep(s.stepNumber)}
            className={`px-2 py-1.5 rounded-md border text-[11px] text-center whitespace-nowrap truncate cursor-pointer ${
              activeStep === s.stepNumber
                ? 'bg-blue-700 text-white border-blue-700 font-bold'
                : activeStep > s.stepNumber
                ? 'bg-blue-50 text-blue-900 border-blue-200 hover:bg-blue-100'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            S{s.stepNumber} {s.shortTitle}
          </button>
        ))}
      </div>

      {/* Current journal reference: meta line + single-line entry */}
      <div className="bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 flex flex-col gap-1">
        {currentStepObj ? (
          <>
            <div className="flex flex-wrap items-baseline justify-between gap-2 text-[11px] text-slate-500">
              <span className="font-bold text-slate-800">
                STEP {currentStepObj.stepNumber} · {currentStepObj.title} ·{' '}
                {isYear2 ? '翌期（損益リセット・資産負債は繰越）' : '当期'}
              </span>
              <span className="font-mono tabular-nums">
                {currentStepObj.date ? formatDateShort(currentStepObj.date) : '取引なし'}
              </span>
            </div>
            {currentStepObj.hasEntry &&
            currentStepObj.debit &&
            currentStepObj.credit ? (
              <AutoFitContainer minWidth={420}>
                <div className="grid grid-cols-[minmax(0,1fr)_auto_auto_minmax(0,1fr)_auto] items-baseline gap-x-3 whitespace-nowrap text-[15px] sm:text-base">
                  <span className="font-bold text-slate-900">
                    {currentStepObj.debit.account}
                  </span>
                  <span className="font-mono font-bold tabular-nums text-blue-900 text-right">
                    {currentStepObj.debit.amount.toLocaleString('ja-JP')}
                  </span>
                  <span className="font-bold text-slate-900 px-2 text-center text-base sm:text-lg">
                    ／
                  </span>
                  <span className="font-bold text-slate-900">
                    {currentStepObj.credit.account}
                  </span>
                  <span className="font-mono font-bold tabular-nums text-amber-900 text-right">
                    {currentStepObj.credit.amount.toLocaleString('ja-JP')}
                  </span>
                </div>
              </AutoFitContainer>
            ) : (
              <span className="text-xs text-slate-500">
                この時点では仕訳なし（{currentStepObj.transactionLabel}）
              </span>
            )}
          </>
        ) : (
          <span className="text-xs text-slate-600">
            開始前 — ステップを進めると仕訳がT勘定へ転記されます。
          </span>
        )}
      </div>

      {/* 3 T-Accounts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {tAccounts.map((acc) => {
          const maxRows = Math.max(acc.debits.length, acc.credits.length, 1);

          return (
            <div
              key={acc.accountName}
              className="flex flex-col bg-slate-50/60 border border-slate-200 rounded-lg p-4"
            >
              <div className="flex items-baseline justify-between gap-2 pb-2">
                <h3 className="text-sm font-bold text-slate-900">
                  {acc.accountName}
                </h3>
                <span className="text-xs text-slate-500">
                  {acc.natureLabel}
                </span>
              </div>

              {acc.resetNotice && (
                <p className="text-[11px] text-blue-800 mb-2">
                  {acc.resetNotice}
                </p>
              )}

              <div className="border-t-2 border-slate-900">
                <div className="grid grid-cols-2 border-b border-slate-200 text-[11px] font-bold text-slate-500">
                  <div className="py-1 pr-2 border-r-2 border-slate-900 text-left">
                    借方（左）
                  </div>
                  <div className="py-1 pl-2 text-right">貸方（右）</div>
                </div>

                <div className="min-h-[6.5rem] flex flex-col">
                  {Array.from({ length: maxRows }, (_, idx) => {
                    const d = acc.debits[idx];
                    const c = acc.credits[idx];
                    return (
                      <div
                        key={idx}
                        className="grid grid-cols-2 text-xs border-b border-slate-100 last:border-b-0"
                      >
                        <div
                          className={`py-2 pr-2 border-r-2 border-slate-900 flex flex-col gap-0.5 ${
                            d?.isCurrentStep
                              ? 'bg-blue-100/80 -ml-1 pl-1 rounded-l'
                              : d?.isCarryForward
                              ? 'bg-amber-50'
                              : ''
                          }`}
                        >
                          {d ? (
                            <>
                              <div className="flex items-center justify-between gap-1 text-[11px] text-slate-500">
                                <span className="truncate">{d.label}</span>
                                <span className="font-mono shrink-0">
                                  {d.date}
                                </span>
                              </div>
                              <div className="font-mono font-bold tabular-nums text-slate-900 text-right">
                                {formatYen(d.amount)}
                              </div>
                            </>
                          ) : (
                            <span className="text-transparent select-none">
                              —
                            </span>
                          )}
                        </div>

                        <div
                          className={`py-2 pl-2 flex flex-col gap-0.5 ${
                            c?.isCurrentStep
                              ? 'bg-amber-100/80 -mr-1 pr-1 rounded-r'
                              : c?.isCarryForward
                              ? 'bg-amber-50'
                              : ''
                          }`}
                        >
                          {c ? (
                            <>
                              <div className="flex items-center justify-between gap-1 text-[11px] text-slate-500">
                                <span className="truncate">{c.label}</span>
                                <span className="font-mono shrink-0">
                                  {c.date}
                                </span>
                              </div>
                              <div className="font-mono font-bold tabular-nums text-slate-900 text-right">
                                {formatYen(c.amount)}
                              </div>
                            </>
                          ) : (
                            <span className="text-transparent select-none">
                              —
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="grid grid-cols-2 border-t border-slate-400 text-xs pt-2 mt-1">
                  <div className="pr-2 border-r-2 border-slate-900 flex items-baseline justify-between gap-1">
                    <span className="text-[11px] text-slate-500">借方計</span>
                    <span className="font-mono font-semibold tabular-nums text-slate-800">
                      {formatYen(acc.debitTotal)}
                    </span>
                  </div>
                  <div className="pl-2 flex items-baseline justify-between gap-1">
                    <span className="text-[11px] text-slate-500">貸方計</span>
                    <span className="font-mono font-semibold tabular-nums text-slate-800">
                      {formatYen(acc.creditTotal)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-3 pt-2 border-t border-slate-200 flex items-center justify-between text-xs">
                <span className="text-slate-600">差引残高</span>
                <span
                  className={`font-mono font-bold tabular-nums ${
                    acc.balanceSide === 'debit'
                      ? 'text-blue-800'
                      : acc.balanceSide === 'credit'
                      ? 'text-amber-800'
                      : 'text-slate-600'
                  }`}
                >
                  {acc.balanceLabel}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
