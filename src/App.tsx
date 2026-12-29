import React, { useEffect, useMemo, useState } from 'react';
import {
  ACCRUAL_TYPE_META,
  AccrualType,
  INITIAL_INPUTS,
  SimulatorInputs,
  applyAdjustmentMonths,
  buildTAccounts,
  daysInMonthUTC,
  formatDateShort,
  formatYen,
  getCurrentAdjustmentMonths,
  getDefaultAccountForType,
  getFiscalYearEndDate,
  parseDateUTC,
  runSimulation,
} from './lib/accounting';
import { InputPanel } from './components/InputPanel';
import { JournalFlowView } from './components/JournalFlowView';
import { TAccountView } from './components/TAccountView';
import { ExplainView } from './components/ExplainView';

type PageId = 'journals' | 'accounts' | 'explain' | 'settings';

const PAGE_TABS: { id: PageId; label: string }[] = [
  { id: 'journals', label: '仕訳' },
  { id: 'accounts', label: '勘定' },
  { id: 'explain', label: '説明' },
  { id: 'settings', label: '設定' },
];

const ACCRUAL_TABS: AccrualType[] = [
  'prepaid',
  'accruedExpense',
  'accruedRevenue',
  'unearned',
];

const PLAY_INTERVAL_MS = 2200;

export default function App() {
  const [page, setPage] = useState<PageId>('journals');
  const [inputs, setInputs] = useState<SimulatorInputs>(INITIAL_INPUTS);
  const [activeStep, setActiveStep] = useState<number>(2);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const sim = useMemo(() => runSimulation(inputs), [inputs]);
  const tAccounts = useMemo(
    () => buildTAccounts(sim, activeStep),
    [sim, activeStep]
  );

  // Playback timer
  useEffect(() => {
    if (!isPlaying) return;
    if (activeStep >= 5) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setActiveStep((prev) => {
        const next = Math.min(5, prev + 1);
        if (next >= 5) {
          setIsPlaying(false);
        }
        return next;
      });
    }, PLAY_INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [isPlaying, activeStep]);

  const handleInputsChange = (next: SimulatorInputs) => {
    setInputs(next);
  };

  const handleSwitchType = (nextType: AccrualType) => {
    if (nextType === inputs.type) return;
    setIsPlaying(false);

    const oldCat = ACCRUAL_TYPE_META[inputs.type].category;
    const newCat = ACCRUAL_TYPE_META[nextType].category;

    let nextBase = inputs.baseAccount;
    if (oldCat !== newCat) {
      const mapped =
        newCat === 'revenue'
          ? inputs.baseAccount.replace(/^支払/, '受取')
          : inputs.baseAccount.replace(/^受取/, '支払');
      nextBase =
        mapped === '受取保険料' ? getDefaultAccountForType(nextType) : mapped;
    }

    let nextCashDate = inputs.cashDate;
    const startObj = parseDateUTC(inputs.startDate);
    const cashObj = parseDateUTC(inputs.cashDate);
    if (startObj && cashObj) {
      let fyEnd = getFiscalYearEndDate(
        startObj.getUTCFullYear(),
        inputs.fiscalYearEndMonth,
        inputs.fiscalYearEndDay
      );
      if (fyEnd < startObj) {
        fyEnd = getFiscalYearEndDate(
          startObj.getUTCFullYear() + 1,
          inputs.fiscalYearEndMonth,
          inputs.fiscalYearEndDay
        );
      }
      if (nextType === 'prepaid' || nextType === 'unearned') {
        if (cashObj > startObj) {
          nextCashDate = inputs.startDate;
        }
      } else if (cashObj <= fyEnd) {
        nextCashDate = inputs.endDate;
      }
    }

    setInputs({
      ...inputs,
      type: nextType,
      baseAccount: nextBase,
      cashDate: nextCashDate,
    });
    setActiveStep(2);
  };

  const handleApplyPreset = (presetInputs: Partial<SimulatorInputs>) => {
    setIsPlaying(false);
    setInputs({
      ...INITIAL_INPUTS,
      ...presetInputs,
    });
    setActiveStep(2);
  };

  const handleResetAll = () => {
    setIsPlaying(false);
    setInputs(INITIAL_INPUTS);
    setActiveStep(2);
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
    } else {
      if (activeStep >= 5) {
        setActiveStep(0);
      }
      setIsPlaying(true);
    }
  };

  const handleSelectStep = (step: number) => {
    setIsPlaying(false);
    setActiveStep(step);
  };

  const handleResetStep = () => {
    setIsPlaying(false);
    setActiveStep(0);
  };

  const handlePrevStep = () => {
    setIsPlaying(false);
    setActiveStep((prev) => Math.max(0, prev - 1));
  };

  const handleNextStep = () => {
    setIsPlaying(false);
    setActiveStep((prev) => Math.min(5, prev + 1));
  };

  const handleChangeFiscalMonth = (month: number) => {
    setIsPlaying(false);
    setInputs((prev) => {
      const maxDay = daysInMonthUTC(2026, month);
      const nextDay =
        prev.fiscalYearEndDay >= 28
          ? maxDay
          : Math.min(prev.fiscalYearEndDay, maxDay);
      return {
        ...prev,
        fiscalYearEndMonth: month,
        fiscalYearEndDay: nextDay,
      };
    });
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#0F172A] flex flex-col">
      {/* Top Bar (3-zone contract: Wordmark — 5 concise page links — Reset) */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setPage('journals')}
            className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            経過勘定シミュレーター
          </button>

          <nav
            aria-label="ページ切替"
            className="hidden md:flex items-center gap-6 text-sm"
          >
            {PAGE_TABS.map((tab) => {
              const active = page === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPage(tab.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`py-4 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-slate-900 text-slate-900 font-bold'
                      : 'border-transparent text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={handleResetAll}
            className="h-9 px-3.5 text-xs font-bold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            初期値に戻す
          </button>
        </div>

        {/* Mobile single-row page navigation */}
        <nav
          aria-label="ページ切替（モバイル）"
          className="md:hidden grid grid-cols-4 border-t border-slate-100 bg-white"
        >
          {PAGE_TABS.map((tab) => {
            const active = page === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPage(tab.id)}
                aria-current={active ? 'page' : undefined}
                className={`h-10 text-xs border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'border-slate-900 text-slate-900 font-bold'
                    : 'border-transparent text-slate-500'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-5 flex flex-col gap-4">
        {/* Compact 4 Accrual Type Switcher */}
        <div
          role="tablist"
          aria-label="経過勘定の種類"
          className="grid grid-cols-4 gap-1 p-1 bg-slate-200/70 rounded-lg"
        >
          {ACCRUAL_TABS.map((tabType) => {
            const meta = ACCRUAL_TYPE_META[tabType];
            const isActive = inputs.type === tabType;
            return (
              <button
                key={tabType}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSwitchType(tabType)}
                className={`h-9 px-2 text-xs sm:text-sm rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-slate-900 text-white font-bold shadow-xs'
                    : 'text-slate-700 hover:bg-white/70'
                }`}
              >
                {meta.label}
              </button>
            );
          })}
        </div>

        {/* Active Page View */}
        {page === 'journals' && (
          <JournalFlowView
            sim={sim}
            activeStep={activeStep}
            isPlaying={isPlaying}
            onSelectStep={handleSelectStep}
            onTogglePlay={handleTogglePlay}
            onReset={handleResetStep}
            onPrev={handlePrevStep}
            onNext={handleNextStep}
            onChangeAdjustMonths={(m) => {
              setIsPlaying(false);
              setInputs((prev) => applyAdjustmentMonths(prev, m));
            }}
            onChangeFiscalMonth={handleChangeFiscalMonth}
            onNavigate={setPage}
          />
        )}

        {page === 'accounts' && (
          <TAccountView
            sim={sim}
            tAccounts={tAccounts}
            activeStep={activeStep}
            isPlaying={isPlaying}
            onSelectStep={handleSelectStep}
            onTogglePlay={handleTogglePlay}
            onReset={handleResetStep}
            onPrev={handlePrevStep}
            onNext={handleNextStep}
          />
        )}

        {page === 'explain' && (
          <ExplainView
            sim={sim}
            onChangeFiscalMonth={handleChangeFiscalMonth}
          />
        )}

        {page === 'settings' && (
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_420px] gap-5 items-start">
            <InputPanel
              inputs={inputs}
              effectiveMonthly={sim.effectiveMonthlyAmount}
              effectiveTotal={sim.effectiveTotalAmount}
              contractMonthWeight={sim.contractMonthWeight}
              currentAdjustMonths={getCurrentAdjustmentMonths(sim)}
              errors={sim.errors}
              onChange={handleInputsChange}
              onChangeAdjustMonths={(m) => {
                setIsPlaying(false);
                setInputs((prev) => applyAdjustmentMonths(prev, m));
              }}
              onApplyPreset={handleApplyPreset}
            />

            {/* Live single-line journal preview on the Settings page */}
            <section
              aria-label="仕訳プレビュー"
              className="bg-white border border-slate-200 rounded-xl overflow-hidden lg:sticky lg:top-20"
            >
              <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-slate-900">
                  反映結果（仕訳プレビュー）
                </h2>
                <button
                  type="button"
                  onClick={() => setPage('journals')}
                  className="text-xs font-bold text-blue-800 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  仕訳画面へ →
                </button>
              </div>

              {sim.isValid ? (
                <>
                  <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 grid grid-cols-3 gap-2 text-center">
                    <div>
                      <div className="text-[11px] text-slate-500">契約総額</div>
                      <div className="text-xs sm:text-sm font-mono font-bold tabular-nums text-slate-900">
                        {formatYen(sim.effectiveTotalAmount)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-blue-800">当期分</div>
                      <div className="text-xs sm:text-sm font-mono font-bold tabular-nums text-blue-800">
                        {formatYen(sim.currentPeriodAmount)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-amber-800">翌期以降</div>
                      <div className="text-xs sm:text-sm font-mono font-bold tabular-nums text-amber-800">
                        {formatYen(sim.subsequentPeriodAmount)}
                      </div>
                    </div>
                  </div>

                  <div className="divide-y divide-slate-100">
                    {sim.journalSteps.map((s) => (
                      <div key={s.stepNumber} className="px-3.5 py-2.5">
                        <div className="flex items-baseline justify-between text-[11px] text-slate-500 mb-1">
                          <span className="font-bold text-slate-700">
                            STEP {s.stepNumber} · {s.shortTitle}
                          </span>
                          <span className="font-mono tabular-nums">
                            {s.date ? formatDateShort(s.date) : '取引なし'}
                          </span>
                        </div>
                        {s.hasEntry && s.debit && s.credit ? (
                          <div className="overflow-x-auto">
                            <div className="grid grid-cols-[minmax(0,1fr)_auto_auto_minmax(0,1fr)_auto] items-baseline gap-x-2 whitespace-nowrap text-xs">
                              <span className="font-bold text-slate-900">
                                {s.debit.account}
                              </span>
                              <span className="font-mono font-bold tabular-nums text-blue-900 text-right">
                                {s.debit.amount.toLocaleString('ja-JP')}
                              </span>
                              <span className="font-bold text-slate-900 px-1 text-center text-sm">
                                ／
                              </span>
                              <span className="font-bold text-slate-900">
                                {s.credit.account}
                              </span>
                              <span className="font-mono font-bold tabular-nums text-amber-900 text-right">
                                {s.credit.amount.toLocaleString('ja-JP')}
                              </span>
                            </div>
                          </div>
                        ) : (
                          <div className="text-xs text-slate-400">
                            仕訳なし
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="p-4 text-xs text-red-700">
                  入力値を確認してください。
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-6">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>経過勘定シミュレーター · 日商簿記3級 学習用</span>
          <span>ブラウザ内のみで計算（サーバー・外部通信なし）</span>
        </div>
      </footer>
    </div>
  );
}
