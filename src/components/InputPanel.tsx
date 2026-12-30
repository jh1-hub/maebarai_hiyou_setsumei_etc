import React, { useEffect, useState } from 'react';
import {
  ACCRUAL_TYPE_META,
  AllowedCashDateRange,
  PRESET_CASES,
  SETTLEMENT_ACCOUNTS,
  SimulatorInputs,
  ValidationError,
  addMonthsToEndDate,
  computeMonthWeight,
  daysInMonthUTC,
  formatMonthsJP,
  formatYen,
  getAccrualAccountName,
  getAllowedCashDateRange,
  getCompatibleAccounts,
  normalizeCashDate,
  parseDateUTC,
} from '../lib/accounting';

function isYearAtLeast1900(dateStr: string): boolean {
  const dt = parseDateUTC(dateStr);
  return dt !== null && dt.getUTCFullYear() >= 1900;
}

function isWithinAllowedCashRange(
  dateStr: string,
  range: AllowedCashDateRange | null
): boolean {
  if (!range) return true;
  const dt = parseDateUTC(dateStr);
  if (!dt) return false;
  if (range.min) {
    const minDt = parseDateUTC(range.min);
    if (minDt && dt < minDt) return false;
  }
  if (range.max) {
    const maxDt = parseDateUTC(range.max);
    if (maxDt && dt > maxDt) return false;
  }
  return true;
}

interface InputPanelProps {
  inputs: SimulatorInputs;
  effectiveMonthly: number;
  effectiveTotal: number;
  contractMonthWeight: number;
  currentAdjustMonths: number;
  errors: ValidationError[];
  onChange: (next: SimulatorInputs) => void;
  onChangeAdjustMonths: (months: number) => void;
  onApplyPreset: (presetInputs: Partial<SimulatorInputs>) => void;
}

const DURATION_OPTIONS = [3, 6, 12, 24] as const;

export const InputPanel: React.FC<InputPanelProps> = ({
  inputs,
  effectiveMonthly,
  effectiveTotal,
  contractMonthWeight,
  currentAdjustMonths,
  errors,
  onChange,
  onChangeAdjustMonths,
  onApplyPreset,
}) => {
  const compatibleAccounts = getCompatibleAccounts(inputs.type);
  const autoAccrualAccount = getAccrualAccountName(
    inputs.type,
    inputs.baseAccount
  );
  const meta = ACCRUAL_TYPE_META[inputs.type];
  const allowedCashRange = getAllowedCashDateRange(inputs);

  // Local drafts so typing a 4-digit year digit-by-digit never triggers premature clamping
  const [startDateDraft, setStartDateDraft] = useState(inputs.startDate);
  const [endDateDraft, setEndDateDraft] = useState(inputs.endDate);
  const [cashDateDraft, setCashDateDraft] = useState(inputs.cashDate);

  useEffect(() => {
    setStartDateDraft(inputs.startDate);
  }, [inputs.startDate]);

  useEffect(() => {
    setEndDateDraft(inputs.endDate);
  }, [inputs.endDate]);

  useEffect(() => {
    setCashDateDraft(inputs.cashDate);
  }, [inputs.cashDate]);

  const getFieldError = (field: string) =>
    errors.find((e) => e.field === field)?.message;

  const updateStartDate = (newStart: string) => {
    const startObj = parseDateUTC(newStart);
    const oldStart = parseDateUTC(inputs.startDate);
    const oldEnd = parseDateUTC(inputs.endDate);
    let nextEnd = inputs.endDate;
    if (startObj && oldStart && oldEnd && oldEnd >= oldStart) {
      const approxMonths = Math.max(
        1,
        Math.round(computeMonthWeight(oldStart, oldEnd))
      );
      nextEnd = addMonthsToEndDate(newStart, approxMonths);
    }
    const nextCash =
      inputs.cashDate === inputs.startDate
        ? newStart
        : inputs.cashDate === inputs.endDate
        ? nextEnd
        : inputs.cashDate;
    onChange({
      ...inputs,
      startDate: newStart,
      endDate: nextEnd,
      cashDate: nextCash,
    });
  };

  const applyDurationMonths = (months: number) => {
    const newEnd = addMonthsToEndDate(inputs.startDate, months);
    const newTotal =
      inputs.amountInputMode === 'monthly'
        ? Math.round(inputs.monthlyAmount * months)
        : inputs.totalAmount;
    const newMonthly =
      inputs.amountInputMode === 'total'
        ? Math.round(inputs.totalAmount / months)
        : inputs.monthlyAmount;
    const nextCash =
      inputs.cashDate === inputs.endDate ? newEnd : inputs.cashDate;

    onChange({
      ...inputs,
      endDate: newEnd,
      cashDate: nextCash,
      monthlyAmount: newMonthly,
      totalAmount: newTotal,
    });
  };

  const handleMonthlyChange = (raw: string) => {
    const num = Number(raw);
    const weight = contractMonthWeight > 0 ? contractMonthWeight : 12;
    onChange({
      ...inputs,
      amountInputMode: 'monthly',
      monthlyAmount: Number.isNaN(num) ? 0 : num,
      totalAmount: Number.isNaN(num) ? 0 : Math.round(num * weight),
    });
  };

  const handleTotalChange = (raw: string) => {
    const num = Number(raw);
    const weight = contractMonthWeight > 0 ? contractMonthWeight : 12;
    onChange({
      ...inputs,
      amountInputMode: 'total',
      totalAmount: Number.isNaN(num) ? 0 : num,
      monthlyAmount: Number.isNaN(num) ? 0 : Math.round(num / weight),
    });
  };

  const handleFiscalMonthChange = (month: number) => {
    const maxDay = daysInMonthUTC(2026, month);
    // Keep end-of-month if previously set to >= 28
    const nextDay =
      inputs.fiscalYearEndDay >= 28
        ? maxDay
        : Math.min(inputs.fiscalYearEndDay, maxDay);
    onChange({
      ...inputs,
      fiscalYearEndMonth: month,
      fiscalYearEndDay: nextDay,
    });
  };

  const currentDurationRounded = Math.round(contractMonthWeight);
  const isExactStandardDuration = (m: number) =>
    Math.abs(contractMonthWeight - m) < 0.05;

  const maxFyDay = daysInMonthUTC(2026, inputs.fiscalYearEndMonth);

  const commitStartDate = (raw: string) => {
    if (isYearAtLeast1900(raw)) {
      updateStartDate(raw);
    } else if (raw === '') {
      onChange({ ...inputs, startDate: '' });
    } else {
      setStartDateDraft(inputs.startDate);
    }
  };

  const commitEndDate = (raw: string) => {
    if (isYearAtLeast1900(raw)) {
      onChange({ ...inputs, endDate: raw });
    } else if (raw === '') {
      onChange({ ...inputs, endDate: '' });
    } else {
      setEndDateDraft(inputs.endDate);
    }
  };

  const commitCashDate = (raw: string) => {
    const normalized = normalizeCashDate({ ...inputs, cashDate: raw });
    setCashDateDraft(normalized.cashDate);
    onChange(normalized);
  };

  return (
    <section
      aria-label="条件設定"
      className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-5"
    >
      <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-slate-100">
        <h2 className="text-base font-bold text-slate-900">条件設定</h2>
        <span className="text-xs text-slate-500 whitespace-nowrap">
          変更すると即座に再計算
        </span>
      </div>

      {/* Presets */}
      <div className="flex flex-col gap-2">
        <span className="text-xs font-bold text-slate-600">よく使う例</span>
        <div className="flex flex-wrap gap-1.5">
          {PRESET_CASES.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onApplyPreset(preset.inputs)}
              className="px-2.5 py-1.5 text-xs font-normal text-slate-700 bg-slate-50 hover:bg-slate-100 active:bg-slate-200 border border-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Account selection */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-bold text-slate-700">
            勘定科目（{meta.category === 'expense' ? '費用' : '収益'}）
          </span>
          <select
            value={inputs.baseAccount}
            onChange={(e) =>
              onChange({ ...inputs, baseAccount: e.target.value })
            }
            className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
          >
            {compatibleAccounts.map((acc) => (
              <option key={acc.id} value={acc.name}>
                {acc.name}
              </option>
            ))}
          </select>
        </label>

        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-bold text-slate-700">
            対応する経過勘定科目
          </span>
          <div className="h-10 px-3 flex items-center justify-between bg-slate-50 border border-slate-200 rounded-lg text-sm">
            <span className="font-bold text-slate-900">
              {autoAccrualAccount}
            </span>
            <span className="text-xs text-slate-500">{meta.bsClass}</span>
          </div>
        </div>
      </div>

      {/* Amount inputs (Monthly / Total linked) */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-slate-700">金額</span>
          <div
            role="group"
            aria-label="金額入力方式"
            className="flex items-center p-0.5 bg-slate-100 rounded-md"
          >
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...inputs,
                  amountInputMode: 'monthly',
                  monthlyAmount: effectiveMonthly,
                  totalAmount: effectiveTotal,
                })
              }
              className={`px-2.5 py-1 text-xs rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                inputs.amountInputMode === 'monthly'
                  ? 'bg-white text-slate-900 font-bold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              月額基準
            </button>
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...inputs,
                  amountInputMode: 'total',
                  monthlyAmount: effectiveMonthly,
                  totalAmount: effectiveTotal,
                })
              }
              className={`px-2.5 py-1 text-xs rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                inputs.amountInputMode === 'total'
                  ? 'bg-white text-slate-900 font-bold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              総額基準
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="flex flex-col gap-1">
            <span className="text-xs text-slate-600">月額（円）</span>
            <input
              type="number"
              min={1}
              step={1000}
              value={
                inputs.amountInputMode === 'monthly'
                  ? inputs.monthlyAmount || ''
                  : effectiveMonthly
              }
              onChange={(e) => handleMonthlyChange(e.target.value)}
              className={`w-full h-10 px-3 text-sm font-mono tabular-nums rounded-lg border focus:outline-none focus:ring-2 focus:ring-blue-600 ${
                inputs.amountInputMode === 'monthly'
                  ? 'bg-white border-slate-300 text-slate-900 font-medium'
                  : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs text-slate-600">契約総額（円）</span>
            <input
              type="number"
              min={1}
              step={1000}
              value={
                inputs.amountInputMode === 'total'
                  ? inputs.totalAmount || ''
                  : effectiveTotal
              }
              onChange={(e) => handleTotalChange(e.target.value)}
              className={`w-full h-10 px-3 text-sm font-mono tabular-nums rounded-lg border focus:outline-none focus:ring-2 focus:ring-blue-600 ${
                inputs.amountInputMode === 'total'
                  ? 'bg-white border-slate-300 text-slate-900 font-medium'
                  : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}
            />
          </label>
        </div>
        {(getFieldError('monthlyAmount') ||
          getFieldError('totalAmount') ||
          getFieldError('amount')) && (
          <p className="text-xs text-red-700">
            {getFieldError('monthlyAmount') ||
              getFieldError('totalAmount') ||
              getFieldError('amount')}
          </p>
        )}
        <p className="text-xs text-slate-500 tabular-nums">
          換算：{formatYen(effectiveMonthly)}／月 ×{' '}
          {formatMonthsJP(contractMonthWeight)} ＝{' '}
          <strong className="text-slate-700 font-bold">
            {formatYen(effectiveTotal)}
          </strong>
        </p>
      </div>

      {/* Contract period */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-slate-700">契約期間</span>
          <span className="text-xs text-slate-500 tabular-nums">
            {formatMonthsJP(contractMonthWeight)}
          </span>
        </div>

        <div className="grid grid-cols-4 gap-1.5">
          {DURATION_OPTIONS.map((m) => {
            const active = isExactStandardDuration(m);
            return (
              <button
                key={m}
                type="button"
                onClick={() => applyDurationMonths(m)}
                className={`h-9 text-xs rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900 font-bold'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                }`}
              >
                {m}か月
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <label className="flex flex-col gap-1">
            <span className="text-xs text-slate-600">開始日</span>
            <input
              type="date"
              value={startDateDraft}
              onChange={(e) => {
                const val = e.target.value;
                setStartDateDraft(val);
                if (isYearAtLeast1900(val)) {
                  updateStartDate(val);
                }
              }}
              onBlur={(e) => commitStartDate(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  commitStartDate(startDateDraft);
                }
              }}
              className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs text-slate-600">終了日</span>
            <input
              type="date"
              value={endDateDraft}
              onChange={(e) => {
                const val = e.target.value;
                setEndDateDraft(val);
                if (isYearAtLeast1900(val)) {
                  onChange({ ...inputs, endDate: val });
                }
              }}
              onBlur={(e) => commitEndDate(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  commitEndDate(endDateDraft);
                }
              }}
              className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </label>
        </div>
        {(getFieldError('startDate') || getFieldError('endDate')) && (
          <p className="text-xs text-red-700">
            {getFieldError('startDate') || getFieldError('endDate')}
          </p>
        )}

        {/* Quick adjustment-months picker (including 1 month!) */}
        {(() => {
          const maxAdj = Math.min(11, Math.max(1, currentDurationRounded - 1));
          if (currentDurationRounded < 2) return null;
          return (
            <div className="pt-2 border-t border-slate-100 flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-700">
                  {meta.label}の月数（決算をまたぐ月数）
                </span>
                <span className="text-xs font-mono text-slate-600 tabular-nums">
                  {currentAdjustMonths}か月
                </span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min={1}
                  max={maxAdj}
                  step={1}
                  value={Math.min(Math.max(1, currentAdjustMonths), maxAdj)}
                  onChange={(e) => onChangeAdjustMonths(Number(e.target.value))}
                  className="flex-1 accent-blue-700 cursor-pointer"
                  aria-label={`${meta.label}の月数`}
                />
                <select
                  value={Math.min(Math.max(1, currentAdjustMonths), maxAdj)}
                  onChange={(e) => onChangeAdjustMonths(Number(e.target.value))}
                  className="h-9 px-2 text-xs font-bold bg-white border border-slate-300 rounded-md text-slate-900 cursor-pointer shrink-0"
                >
                  {Array.from({ length: maxAdj }, (_, i) => i + 1).map((m) => (
                    <option key={m} value={m}>
                      {m}か月
                    </option>
                  ))}
                </select>
              </div>
              <p className="text-[11px] text-slate-500">
                1か月〜{maxAdj}か月まで選ぶと、開始日・終了日・{meta.cashVerb}日を自動調整します。
              </p>
            </div>
          );
        })()}
      </div>

      {/* Fiscal year-end & Cash date */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 border-t border-slate-100">
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-bold text-slate-700">決算日</span>
          <div className="flex items-center gap-2">
            <select
              aria-label="決算月"
              value={inputs.fiscalYearEndMonth}
              onChange={(e) => handleFiscalMonthChange(Number(e.target.value))}
              className="flex-1 h-10 px-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                <option key={m} value={m}>
                  {m}月
                </option>
              ))}
            </select>
            <select
              aria-label="決算日"
              value={Math.min(inputs.fiscalYearEndDay, maxFyDay)}
              onChange={(e) =>
                onChange({
                  ...inputs,
                  fiscalYearEndDay: Number(e.target.value),
                })
              }
              className="flex-1 h-10 px-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              {Array.from({ length: maxFyDay }, (_, i) => i + 1).map((d) => (
                <option key={d} value={d}>
                  {d}日
                </option>
              ))}
            </select>
          </div>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-bold text-slate-700">
            {meta.cashVerb}日（現金・預金の動き）
          </span>
          <input
            type="date"
            value={cashDateDraft}
            min={allowedCashRange?.min}
            max={allowedCashRange?.max}
            onChange={(e) => {
              const val = e.target.value;
              setCashDateDraft(val);
              if (
                isYearAtLeast1900(val) &&
                isWithinAllowedCashRange(val, allowedCashRange)
              ) {
                onChange({ ...inputs, cashDate: val });
              }
            }}
            onBlur={(e) => commitCashDate(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                commitCashDate(cashDateDraft);
              }
            }}
            className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          {allowedCashRange && (
            <p className="text-[11px] text-slate-500 tabular-nums">
              {allowedCashRange.label}
            </p>
          )}
          {getFieldError('cashDate') && (
            <p className="text-xs text-red-700">{getFieldError('cashDate')}</p>
          )}
        </label>
      </div>

      {/* Settlement account & Quick cash date hint */}
      <div className="flex flex-col gap-2">
        <span className="text-xs font-bold text-slate-700">決済勘定科目</span>
        <div className="grid grid-cols-3 gap-1.5">
          {SETTLEMENT_ACCOUNTS.map((acc) => {
            const active = inputs.settlementAccount === acc;
            return (
              <button
                key={acc}
                type="button"
                onClick={() =>
                  onChange({ ...inputs, settlementAccount: acc })
                }
                className={`h-9 text-xs rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900 font-bold'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                }`}
              >
                {acc}
              </button>
            );
          })}
        </div>
      </div>

      {/* Allocation method & Renewal toggle */}
      <div className="flex flex-col gap-3 pt-3 border-t border-slate-100">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-bold text-slate-700">按分計算方式</span>
          <div
            role="group"
            aria-label="按分計算方式"
            className="flex items-center p-0.5 bg-slate-100 rounded-md"
          >
            <button
              type="button"
              onClick={() => onChange({ ...inputs, calcMethod: 'monthly' })}
              className={`px-3 py-1.5 text-xs rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                inputs.calcMethod === 'monthly'
                  ? 'bg-white text-slate-900 font-bold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              月割計算
            </button>
            <button
              type="button"
              onClick={() => onChange({ ...inputs, calcMethod: 'daily' })}
              className={`px-3 py-1.5 text-xs rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                inputs.calcMethod === 'daily'
                  ? 'bg-white text-slate-900 font-bold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              日割計算
            </button>
          </div>
        </div>

        <label className="flex items-center justify-between gap-3 cursor-pointer select-none py-1">
          <div className="flex flex-col">
            <span className="text-xs font-bold text-slate-700">
              2年目の契約更新
            </span>
            <span className="text-xs text-slate-500">
              {currentDurationRounded > 12
                ? '長期契約のため翌年も契約が継続します'
                : inputs.renewNextYear
                ? '同じ条件で更新する'
                : '更新しない（1回のみ）'}
            </span>
          </div>
          <input
            type="checkbox"
            checked={inputs.renewNextYear}
            onChange={(e) =>
              onChange({ ...inputs, renewNextYear: e.target.checked })
            }
            className="w-5 h-5 accent-blue-700 rounded cursor-pointer shrink-0"
          />
        </label>
      </div>
    </section>
  );
};
