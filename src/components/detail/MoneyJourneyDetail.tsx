import { useState } from 'react'
import type { PayoutData, SalesData } from '../../data/mock-data'

interface Props {
  payout: PayoutData
  sales: SalesData
}

function fmt(n: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n)
}

type RowKind = 'regular' | 'indented' | 'section' | 'subtotal' | 'final' | 'divider'

interface LedgerRow {
  kind: RowKind
  label?: string
  amount?: number
}

type ViewMode = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I' | 'J' | 'overview'

export default function MoneyJourneyDetail({ payout, sales }: Props) {
  const s = payout.settlement
  const totalPayments = s.cardPayments + s.cashPayments
  const netPayments = totalPayments - s.refunds
  const addedToBalance = netPayments - s.cashPayments - s.processingFees
  const endingBalance = s.startingBalance + s.pending

  // New computed value: portion of next deposit from prior batch period
  const priorPeriodGross = Math.max(0, payout.nextPayoutGross - sales.todayTotal)

  const [viewMode, setViewMode] = useState<ViewMode>('A')
  const [summaryExpanded, setSummaryExpanded] = useState(false)

  const rows: LedgerRow[] = [
    { kind: 'regular',  label: 'Starting Balance',                    amount: s.startingBalance },
    { kind: 'divider' },
    { kind: 'section',  label: 'Total Payments',                      amount: totalPayments },
    { kind: 'indented', label: 'Card Payments',                       amount: s.cardPayments },
    ...(s.cashPayments > 0
      ? [{ kind: 'indented' as RowKind, label: 'Cash Payments',       amount: s.cashPayments }]
      : []),
    { kind: 'divider' },
    { kind: 'regular',  label: 'Refunds',                             amount: -s.refunds },
    { kind: 'divider' },
    { kind: 'section',  label: 'Net Payments',                        amount: netPayments },
    { kind: 'divider' },
    ...(s.cashPayments > 0
      ? [{ kind: 'regular' as RowKind, label: 'Cash (not deposited)', amount: -s.cashPayments }]
      : []),
    { kind: 'regular',  label: `Processing Fees (${s.feeRateLabel})`, amount: -s.processingFees },
    { kind: 'divider' },
    { kind: 'section',  label: 'Added to Balance',                    amount: addedToBalance },
    ...(s.deposited > 0
      ? [{ kind: 'indented' as RowKind, label: 'Deposited',           amount: s.deposited }]
      : []),
    { kind: 'indented', label: 'Pending',                             amount: s.pending },
    { kind: 'divider' },
    { kind: 'final',    label: 'Ending Balance',                      amount: endingBalance },
  ]

  const renderLedgerRows = (rowList: LedgerRow[], compact = false) =>
    rowList.map((row, i) => {
      if (row.kind === 'divider') {
        return <div key={i} className="border-b border-gray-100 mx-5" />
      }

      const isNegative = (row.amount ?? 0) < 0
      const isZero = row.amount === 0

      if (row.kind === 'final') {
        return (
          <div key={i} className={`flex items-center justify-between px-5 ${compact ? 'py-2' : 'py-3.5'} bg-gray-50`}>
            <span className={`${compact ? 'text-xs' : 'text-sm'} font-bold text-gray-900`}>{row.label}</span>
            <span className={`${compact ? 'text-xs' : 'text-sm'} font-bold text-gray-900`}>{fmt(row.amount ?? 0)}</span>
          </div>
        )
      }

      if (row.kind === 'section') {
        return (
          <div key={i} className={`flex items-center justify-between px-5 ${compact ? 'py-1.5' : 'py-3'}`}>
            <span className={`${compact ? 'text-xs' : 'text-sm'} font-bold text-gray-900`}>{row.label}</span>
            <span className={`${compact ? 'text-xs' : 'text-sm'} font-bold text-gray-900`}>{fmt(row.amount ?? 0)}</span>
          </div>
        )
      }

      if (row.kind === 'indented') {
        return (
          <div key={i} className={`flex items-center justify-between pl-10 pr-5 ${compact ? 'py-1.5' : 'py-2.5'}`}>
            <span className={`${compact ? 'text-xs' : 'text-sm'} text-gray-500`}>{row.label}</span>
            <span className={`${compact ? 'text-xs' : 'text-sm'} text-gray-600`}>{fmt(row.amount ?? 0)}</span>
          </div>
        )
      }

      return (
        <div key={i} className={`flex items-center justify-between px-5 ${compact ? 'py-1.5' : 'py-3'}`}>
          <span className={`${compact ? 'text-xs' : 'text-sm'} text-gray-700`}>{row.label}</span>
          <span className={`${compact ? 'text-xs' : 'text-sm'} ${isNegative ? 'text-red-600' : isZero ? 'text-gray-400' : 'text-gray-900'}`}>
            {fmt(row.amount ?? 0)}
          </span>
        </div>
      )
    })

  const salesTotal = s.cardPayments + s.cashPayments
  const deductions = s.processingFees + s.cashPayments

  interface RunningRow {
    label: string
    amount: number
    isNeg: boolean
    isBold: boolean
    balance: number | null
    indent: boolean
  }

  const buildRunningRows = (): RunningRow[] => {
    const out: RunningRow[] = []
    let bal = s.startingBalance

    out.push({ label: 'Starting Balance', amount: s.startingBalance, isNeg: false, isBold: false, balance: bal, indent: false })

    bal += s.cardPayments
    out.push({ label: 'Card Payments', amount: s.cardPayments, isNeg: false, isBold: false, balance: bal, indent: false })

    if (s.cashPayments > 0) {
      bal += s.cashPayments
      out.push({ label: 'Cash Payments', amount: s.cashPayments, isNeg: false, isBold: false, balance: bal, indent: false })
    }

    if (s.refunds > 0) {
      bal -= s.refunds
      out.push({ label: 'Refunds', amount: -s.refunds, isNeg: true, isBold: false, balance: bal, indent: false })
    }

    out.push({ label: 'Net Payments', amount: netPayments, isNeg: false, isBold: true, balance: null, indent: false })

    if (s.cashPayments > 0) {
      bal -= s.cashPayments
      out.push({ label: 'Cash (not deposited)', amount: -s.cashPayments, isNeg: true, isBold: false, balance: bal, indent: false })
    }

    bal -= s.processingFees
    out.push({ label: `Fees (${s.feeRateLabel})`, amount: -s.processingFees, isNeg: true, isBold: false, balance: bal, indent: false })

    out.push({ label: 'Added to Balance', amount: addedToBalance, isNeg: false, isBold: true, balance: null, indent: false })

    if (s.deposited > 0) {
      out.push({ label: 'Deposited', amount: s.deposited, isNeg: false, isBold: false, balance: null, indent: true })
    }

    out.push({ label: 'Pending', amount: s.pending, isNeg: false, isBold: false, balance: null, indent: true })

    out.push({ label: 'Ending Balance', amount: endingBalance, isNeg: false, isBold: true, balance: endingBalance, indent: false })

    return out
  }

  // Overview card definitions
  const overviewCards: { key: ViewMode; name: string; desc: string }[] = [
    { key: 'A', name: 'Annotated Ledger', desc: 'Full audit trail, every line visible' },
    { key: 'B', name: 'Summary', desc: 'Quick answer + expandable detail' },
    { key: 'C', name: 'Running Total', desc: 'Balance after each line' },
    { key: 'D', name: 'Pipeline', desc: 'Three-stage flow: Collected → Processing → Landing' },
    { key: 'E', name: 'Waterfall', desc: 'Sales → adjustments → deposit' },
    { key: 'F', name: 'Status Tracker', desc: 'Package-tracking for your money' },
    { key: 'G', name: 'Card Stack', desc: '3 summary cards: sold, fees, depositing' },
    { key: 'H', name: 'Narrative', desc: 'Plain English explanation of your money' },
    { key: 'I', name: 'Compare', desc: "Today's Sales vs Next Deposit side-by-side" },
    { key: 'J', name: 'KPI Grid', desc: '6 key metrics at a glance' },
  ]

  const renderMiniSchematic = (key: ViewMode) => {
    switch (key) {
      case 'A':
        return (
          <div className="space-y-1">
            <div className="h-1.5 bg-gray-400 rounded w-full"/>
            <div className="h-1.5 bg-gray-300 rounded w-3/4"/>
            <div className="h-1.5 bg-gray-400 rounded w-full"/>
          </div>
        )
      case 'B':
        return (
          <div className="space-y-1">
            <div className="h-1.5 bg-gray-400 rounded w-full"/>
            <div className="h-1.5 bg-gray-300 rounded w-3/4"/>
            <div className="h-1.5 bg-gray-200 rounded w-1/2"/>
            <div className="flex items-center gap-1"><div className="h-1.5 bg-gray-400 rounded flex-1"/><div className="text-gray-300 text-[8px]">▾</div></div>
          </div>
        )
      case 'C':
        return (
          <div className="space-y-1">
            {[1,2,3].map(i => (
              <div key={i} className="flex gap-1">
                <div className="h-1.5 bg-gray-300 rounded flex-1"/>
                <div className="h-1.5 bg-gray-300 rounded w-8"/>
                <div className="h-1.5 bg-gray-400 rounded w-10"/>
              </div>
            ))}
          </div>
        )
      case 'D':
        return (
          <div className="flex items-center gap-1">
            <div className="h-6 bg-blue-200 rounded flex-1"/>
            <div className="text-gray-400 text-[8px]">→</div>
            <div className="h-6 bg-amber-200 rounded flex-1"/>
            <div className="text-gray-400 text-[8px]">→</div>
            <div className="h-6 bg-green-200 rounded flex-1"/>
          </div>
        )
      case 'E':
        return (
          <div className="flex items-end gap-0.5 h-8">
            <div className="w-1/4 h-8 bg-blue-300 rounded-t"/>
            <div className="w-1/4 h-6 bg-green-300 rounded-t"/>
            <div className="w-1/4 h-4 bg-gray-300 rounded-t"/>
            <div className="w-1/4 h-7 bg-teal-400 rounded-t"/>
          </div>
        )
      case 'F':
        return (
          <div className="flex flex-col gap-1 pl-1">
            <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-green-500"/><div className="h-0.5 bg-gray-200 flex-1 rounded"/></div>
            <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-green-500"/><div className="h-0.5 bg-gray-200 flex-1 rounded"/></div>
            <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-blue-400"/><div className="h-0.5 bg-gray-200 flex-1 rounded"/></div>
            <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full border border-gray-300"/><div className="h-0.5 bg-gray-100 flex-1 rounded"/></div>
          </div>
        )
      case 'G':
        return (
          <div className="space-y-1">
            <div className="h-5 bg-blue-100 border border-blue-200 rounded"/>
            <div className="h-5 bg-amber-100 border border-amber-200 rounded"/>
            <div className="h-5 bg-green-100 border border-green-200 rounded"/>
          </div>
        )
      case 'H':
        return (
          <div className="space-y-1">
            <div className="h-1.5 bg-gray-300 rounded w-full"/>
            <div className="h-1.5 bg-gray-300 rounded w-5/6"/>
            <div className="h-1.5 bg-gray-300 rounded w-full"/>
            <div className="h-1.5 bg-gray-200 rounded w-2/3"/>
          </div>
        )
      case 'I':
        return (
          <div className="flex gap-2 h-8">
            <div className="flex-1 space-y-1 pt-1">
              <div className="h-1.5 bg-blue-300 rounded"/>
              <div className="h-1.5 bg-blue-200 rounded w-3/4"/>
            </div>
            <div className="w-px bg-gray-300"/>
            <div className="flex-1 space-y-1 pt-1">
              <div className="h-1.5 bg-teal-400 rounded"/>
              <div className="h-1.5 bg-teal-200 rounded w-3/4"/>
            </div>
          </div>
        )
      case 'J':
        return (
          <div className="grid grid-cols-3 gap-0.5">
            <div className="h-4 bg-gray-200 rounded"/>
            <div className="h-4 bg-amber-200 rounded"/>
            <div className="h-4 bg-red-200 rounded"/>
            <div className="h-4 bg-teal-200 rounded"/>
            <div className="h-4 bg-green-200 rounded"/>
            <div className="h-4 bg-blue-200 rounded"/>
          </div>
        )
      default:
        return null
    }
  }

  return (
    <div className="pb-6">
      {/* Toolbar: period label + dropdown selector */}
      <div className="px-5 pt-4 pb-3 flex items-center justify-between gap-3">
        <p className="text-xs text-gray-400 shrink-0">{s.period}</p>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400 whitespace-nowrap">Explore layouts:</span>
          <select
            value={viewMode}
            onChange={e => setViewMode(e.target.value as ViewMode)}
            className="text-xs border border-gray-200 rounded-lg px-2 py-1 text-gray-700 bg-white focus:outline-none focus:ring-1 focus:ring-[#09757a] cursor-pointer"
          >
            <option value="A">A — Annotated Ledger</option>
            <option value="B">B — Summary</option>
            <option value="C">C — Running Total</option>
            <option value="D">D — Pipeline</option>
            <option value="E">E — Waterfall</option>
            <option value="F">F — Status Tracker</option>
            <option value="G">G — Card Stack</option>
            <option value="H">H — Narrative</option>
            <option value="I">I — Compare</option>
            <option value="J">J — KPI Grid</option>
            <option value="overview">⊞ Overview (all 10)</option>
          </select>
        </div>
      </div>

      {/* ── View A: Annotated Ledger ── */}
      {viewMode === 'A' && (
        <>
          <div className="flex items-center justify-between px-5 pb-2 border-b border-gray-200">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Line</span>
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Amount</span>
          </div>
          {renderLedgerRows(rows)}
        </>
      )}

      {/* ── View B: Summary ── */}
      {viewMode === 'B' && (
        <div>
          <div className="flex items-center justify-between px-5 pb-2 border-b border-gray-200">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Line</span>
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Amount</span>
          </div>

          <div className="flex items-center justify-between px-5 py-3">
            <span className="text-sm text-gray-700">Sales</span>
            <span className="text-sm text-gray-900">{fmt(salesTotal)}</span>
          </div>

          {s.refunds > 0 && (
            <div className="flex items-center justify-between px-5 py-3">
              <span className="text-sm text-gray-700">Refunds</span>
              <span className="text-sm text-red-600">-{fmt(s.refunds)}</span>
            </div>
          )}

          <div className="flex items-center justify-between px-5 py-3">
            <span className="text-sm text-gray-700">Deductions</span>
            <span className="text-sm text-red-600">-{fmt(deductions)}</span>
          </div>

          <div className="border-b border-gray-100 mx-5" />

          <div className="flex items-center justify-between px-5 py-3">
            <span className="text-sm font-bold text-gray-900">Net to Balance</span>
            <span className="text-sm font-bold text-gray-900">{fmt(addedToBalance)}</span>
          </div>

          {s.deposited > 0 && (
            <div className="flex items-center justify-between pl-10 pr-5 py-2">
              <span className="text-sm text-gray-500">Deposited</span>
              <span className="text-sm text-gray-600">{fmt(s.deposited)}</span>
            </div>
          )}

          <div className="flex items-center justify-between pl-10 pr-5 py-2">
            <span className="text-sm text-gray-500">Pending</span>
            <span className="text-sm text-gray-600">{fmt(s.pending)}</span>
          </div>

          <div className="border-b border-gray-100 mx-5 mt-1" />

          <button
            onClick={() => setSummaryExpanded(v => !v)}
            className="flex items-center gap-1 px-5 py-2.5 text-xs text-gray-400 hover:text-[#09757a] transition-colors w-full"
          >
            <span>See full breakdown</span>
            <span className={`transition-transform duration-200 ${summaryExpanded ? 'rotate-180' : ''}`}>▾</span>
          </button>

          {summaryExpanded && (
            <div className="border-t border-gray-100">
              {renderLedgerRows(rows, true)}
            </div>
          )}
        </div>
      )}

      {/* ── View C: Running Total ── */}
      {viewMode === 'C' && (() => {
        const runningRows = buildRunningRows()
        return (
          <>
            <div className="flex items-center px-5 pb-2 border-b border-gray-200 gap-2">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex-1">Line</span>
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider w-16 text-right">Amt</span>
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider w-20 text-right">Balance</span>
            </div>
            {runningRows.map((row, i) => {
              const isLast = row.label === 'Ending Balance'
              return (
                <div
                  key={i}
                  className={`flex items-center px-5 py-2 gap-2 ${isLast ? 'bg-gray-50' : ''} ${row.indent ? 'pl-10' : ''}`}
                >
                  <span className={`text-xs flex-1 ${row.isBold ? 'font-bold text-gray-900' : row.indent ? 'text-gray-500' : 'text-gray-700'}`}>
                    {row.label}
                  </span>
                  <span className={`text-xs w-16 text-right ${row.isBold ? 'font-bold text-gray-900' : row.isNeg ? 'text-red-600' : 'text-gray-900'}`}>
                    {fmt(row.amount)}
                  </span>
                  <span className={`text-xs w-20 text-right ${row.isBold ? 'font-bold text-gray-900' : 'text-gray-500'}`}>
                    {row.balance !== null ? fmt(row.balance) : '—'}
                  </span>
                </div>
              )
            })}
          </>
        )
      })()}

      {/* ── View D: Pipeline ── */}
      {viewMode === 'D' && (
        <div className="px-5 py-4 flex flex-col md:flex-row items-stretch gap-3">
          {/* Stage 1: Collected */}
          <div className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 mb-1">Collected</p>
            <p className="text-lg font-bold text-[#09757a]">{fmt(s.cardPayments + s.cashPayments)}</p>
            <p className="text-xs text-gray-400 mt-1">Card {fmt(s.cardPayments)}</p>
            {s.cashPayments > 0 && (
              <p className="text-xs text-gray-400 italic">Cash {fmt(s.cashPayments)} — stays with you</p>
            )}
            <p className="text-[10px] text-gray-300 mt-2">{s.period}</p>
          </div>

          {/* Arrow */}
          <div className="text-gray-300 font-bold text-lg flex items-center justify-center">→</div>

          {/* Stage 2: Processing */}
          <div className="flex-1 bg-blue-50 border border-blue-100 rounded-xl px-4 py-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 mb-1">Processing</p>
            <p className="text-lg font-bold text-blue-600">{fmt(payout.nextPayoutGross)}</p>
            <p className="text-xs text-red-500 mt-1">−{fmt(payout.nextPayoutFees)} in fees ({s.feeRateLabel})</p>
            <p className="text-xs text-gray-500">Net: {fmt(payout.nextPayoutAmount)}</p>
          </div>

          {/* Arrow */}
          <div className="text-gray-300 font-bold text-lg flex items-center justify-center">→</div>

          {/* Stage 3: Landing */}
          <div className="flex-1 bg-green-50 border border-green-100 rounded-xl px-4 py-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 mb-1">Landing</p>
            <p className="text-lg font-bold text-green-600">{fmt(payout.nextPayoutAmount)}</p>
            <p className="text-xs text-gray-500 mt-1">{payout.nextPayoutDate}</p>
            <p className="text-xs text-gray-400">Daily deposit cadence</p>
          </div>
        </div>
      )}

      {/* ── View E: Waterfall Bridge ── */}
      {viewMode === 'E' && (
        <div>
          {/* Header endpoints */}
          <div className="flex items-start justify-between px-5 py-3 border-b border-gray-100">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-gray-400">Today's Sales</p>
              <p className="text-xl font-bold text-gray-900">{fmt(sales.todayTotal)}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] uppercase tracking-wider text-gray-400">Next Deposit</p>
              <p className="text-xl font-bold text-[#09757a]">{fmt(payout.nextPayoutAmount)}</p>
            </div>
          </div>

          {/* Start value */}
          <div className="flex items-center justify-between px-5 py-2.5">
            <span className="text-sm font-bold text-gray-900">Today's sales</span>
            <span className="text-sm font-bold text-gray-900">{fmt(sales.todayTotal)}</span>
          </div>

          {/* Adjustment rows */}
          {priorPeriodGross > 0 && (
            <div className="flex items-center justify-between px-5 py-2.5 border-l-2 border-gray-100 ml-8">
              <div>
                <span className="text-xs text-green-600">+ Prior period cards</span>
                <p className="text-[10px] text-gray-400">included in this deposit</p>
              </div>
              <span className="text-xs text-green-600">{fmt(priorPeriodGross)}</span>
            </div>
          )}

          {s.cashPayments > 0 && (
            <div className="flex items-center justify-between px-5 py-2.5 border-l-2 border-gray-100 ml-8">
              <div>
                <span className="text-xs text-gray-500">Cash collected</span>
                <p className="text-[10px] text-gray-400">stays with you, not deposited</p>
              </div>
              <span className="text-xs text-gray-500">{fmt(s.cashPayments)}</span>
            </div>
          )}

          <div className="flex items-center justify-between px-5 py-2.5 border-l-2 border-gray-100 ml-8">
            <span className="text-xs text-red-500">− Processing fees</span>
            <span className="text-xs text-red-500">{fmt(-payout.nextPayoutFees)}</span>
          </div>

          <div className="border-b border-gray-200 mx-5 my-1" />

          {/* Final result */}
          <div className="flex items-start justify-between px-5 py-3">
            <div>
              <span className="text-sm font-bold text-[#09757a]">Next Deposit</span>
              <p className="text-xs text-gray-400 mt-0.5">{payout.nextPayoutDate}</p>
            </div>
            <span className="text-sm font-bold text-[#09757a]">{fmt(payout.nextPayoutAmount)}</span>
          </div>
        </div>
      )}

      {/* ── View F: Status Tracker ── */}
      {viewMode === 'F' && (
        <div className="py-2">
          {/* Stage 1: Sales captured */}
          <div className="flex gap-3 items-start px-5 py-3">
            <div className="w-6 flex-none flex justify-center">
              <div className="w-4 h-4 rounded-full bg-green-500 flex items-center justify-center mt-0.5">
                <span className="text-white text-[8px] font-bold">✓</span>
              </div>
            </div>
            <div className="flex-1 border-l border-gray-100 pl-3 pb-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-gray-900">Sales captured</p>
                <span className="text-xs font-semibold text-gray-700">{fmt(s.cardPayments + s.cashPayments)}</span>
              </div>
              <p className="text-[10px] text-gray-400 mt-0.5">{s.period}</p>
            </div>
          </div>

          {/* Stage 2: Batch closed */}
          <div className="flex gap-3 items-start px-5 py-3">
            <div className="w-6 flex-none flex justify-center">
              <div className="w-4 h-4 rounded-full bg-green-500 flex items-center justify-center mt-0.5">
                <span className="text-white text-[8px] font-bold">✓</span>
              </div>
            </div>
            <div className="flex-1 border-l border-gray-100 pl-3 pb-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-gray-900">Batch closed</p>
                <span className="text-xs text-gray-500">Midnight cutoff</span>
              </div>
              <p className="text-[10px] text-gray-400 mt-0.5">Card sales queued for settlement</p>
            </div>
          </div>

          {/* Stage 3: ACH in transit */}
          <div className="flex gap-3 items-start px-5 py-3">
            <div className="w-6 flex-none flex justify-center">
              <div className="w-4 h-4 rounded-full bg-blue-500 animate-pulse mt-0.5" />
            </div>
            <div className="flex-1 border-l border-gray-100 pl-3 pb-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-gray-900">ACH in transit</p>
                <span className="text-xs font-semibold text-blue-600">{fmt(payout.pendingBalance)}</span>
              </div>
              <p className="text-[10px] text-gray-400 mt-0.5">Being processed · 1–2 business day transfer</p>
            </div>
          </div>

          {/* Stage 4: Deposit arrives */}
          <div className="flex gap-3 items-start px-5 py-3">
            <div className="w-6 flex-none flex justify-center">
              <div className="w-4 h-4 rounded-full border-2 border-gray-300 mt-0.5" />
            </div>
            <div className="flex-1 pl-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-gray-400">Deposit arrives</p>
                <span className="text-xs font-semibold text-gray-400">{fmt(payout.nextPayoutAmount)}</span>
              </div>
              <p className="text-[10px] text-gray-300 mt-0.5">{payout.nextPayoutDate} · To your bank account</p>
            </div>
          </div>
        </div>
      )}

      {/* ── View G: Card Stack ── */}
      {viewMode === 'G' && (
        <div className="px-5 py-4 space-y-3">
          {/* Card 1: What you sold */}
          <div className="bg-white border border-gray-100 rounded-xl px-4 py-3 space-y-1 border-l-4 border-l-blue-400">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">What you sold</p>
            <p className="text-2xl font-bold text-gray-900">{fmt(s.cardPayments + s.cashPayments)}</p>
            <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-1">
              {(sales.byChannel ?? []).map((ch, i) => (
                <span key={i} className="text-xs text-gray-500 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full inline-block flex-none" style={{ backgroundColor: ch.color }} />
                  {ch.label}: {fmt(ch.amount)}
                </span>
              ))}
            </div>
            {s.cashPayments > 0 && (
              <p className="text-xs text-gray-400 mt-0.5">Cash {fmt(s.cashPayments)} stays with you</p>
            )}
          </div>

          {/* Card 2: After fees */}
          <div className="bg-white border border-gray-100 rounded-xl px-4 py-3 space-y-1 border-l-4 border-l-amber-400">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">After fees</p>
            <p className="text-2xl font-bold text-gray-900">{fmt(addedToBalance)}</p>
            <p className="text-xs text-red-500">−{fmt(s.processingFees)} processing fees ({s.feeRateLabel})</p>
            {s.refunds > 0 && (
              <p className="text-xs text-red-500">−{fmt(s.refunds)} in refunds</p>
            )}
          </div>

          {/* Card 3: What's depositing */}
          <div className="bg-white border border-gray-100 rounded-xl px-4 py-3 space-y-1 border-l-4 border-l-green-400">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">What's depositing</p>
            <p className="text-2xl font-bold text-[#09757a]">{fmt(payout.nextPayoutAmount)}</p>
            <p className="text-xs font-bold text-gray-700">{payout.nextPayoutDate}</p>
            {s.deposited > 0 && (
              <p className="text-xs text-gray-400">Already deposited: {fmt(s.deposited)}</p>
            )}
            <p className="text-xs text-gray-400">Pending: {fmt(s.pending)}</p>
          </div>
        </div>
      )}

      {/* ── View H: Narrative ── */}
      {viewMode === 'H' && (
        <div className="px-6 py-5 space-y-3">
          <p className="text-sm text-gray-700 leading-relaxed border-l-2 border-[#09757a] pl-4">
            Over the <strong className="text-gray-900">{s.period.toLowerCase()}</strong>, you collected{' '}
            <strong className="text-gray-900">{fmt(totalPayments)}</strong> in sales —{' '}
            <strong className="text-gray-900">{fmt(s.cardPayments)}</strong> by card
            {s.cashPayments > 0 ? (
              <> and <strong className="text-gray-900">{fmt(s.cashPayments)}</strong> in cash</>
            ) : null}.
          </p>

          {s.cashPayments > 0 && (
            <p className="text-sm text-gray-700 leading-relaxed border-l-2 border-[#09757a] pl-4">
              Cash stays with you and isn't deposited.
            </p>
          )}

          <p className="text-sm text-gray-700 leading-relaxed border-l-2 border-[#09757a] pl-4">
            After <strong className="text-gray-900">{fmt(s.processingFees)}</strong> in processing fees ({s.feeRateLabel}),{' '}
            <strong className="text-gray-900">{fmt(addedToBalance)}</strong> was added to your payments balance.
          </p>

          {s.deposited > 0 && (
            <p className="text-sm text-gray-700 leading-relaxed border-l-2 border-[#09757a] pl-4">
              <strong className="text-gray-900">{fmt(s.deposited)}</strong> has already been deposited.
            </p>
          )}

          <p className="text-sm text-gray-700 leading-relaxed border-l-2 border-[#09757a] pl-4">
            <strong className="text-gray-900">{fmt(s.pending)}</strong> is pending and will deposit{' '}
            <strong className="text-gray-900">{payout.nextPayoutDate}</strong>.
          </p>
        </div>
      )}

      {/* ── View I: Comparison Columns ── */}
      {viewMode === 'I' && (
        <div className="flex gap-4 px-5 py-4">
          {/* Left: Today's Sales */}
          <div className="flex-1">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 mb-1">Today's Sales</p>
            <p className="text-2xl font-bold text-gray-900">{fmt(sales.todayTotal)}</p>
            <p className="text-xs text-gray-400 mb-2">today</p>
            <div className="space-y-1">
              {(sales.byChannel ?? []).map((ch, i) => (
                <div key={i} className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1 text-gray-500">
                    <span className="w-2 h-2 rounded-full flex-none" style={{ backgroundColor: ch.color }} />
                    {ch.label}
                  </span>
                  <span className="text-gray-700">{fmt(ch.amount)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Bridge */}
          <div className="w-auto px-3 flex flex-col items-center justify-center gap-2">
            <div className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center">
              <span className="text-xs text-gray-400">vs</span>
            </div>
            <div className="text-[10px] text-gray-400 text-center leading-snug">
              <p className="font-medium text-gray-500">different because:</p>
              {priorPeriodGross > 0 && <p>Multi-day settlement</p>}
              {s.cashPayments > 0 && <p>Cash excluded</p>}
              <p>Fees netted out</p>
            </div>
          </div>

          {/* Right: Next Deposit */}
          <div className="flex-1">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 mb-1">Next Deposit</p>
            <p className="text-2xl font-bold text-[#09757a]">{fmt(payout.nextPayoutAmount)}</p>
            <p className="text-xs text-gray-400 mb-2">{payout.nextPayoutDate}</p>
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500">Gross</span>
                <span className="text-gray-700">{fmt(payout.nextPayoutGross)}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500">Fees</span>
                <span className="text-red-500">−{fmt(payout.nextPayoutFees)}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500">Period</span>
                <span className="text-gray-700">{s.period}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── View J: KPI Grid ── */}
      {viewMode === 'J' && (
        <div className="grid grid-cols-2 gap-3 px-5 py-4">
          {/* Tile 1: Total Collected */}
          <div className="bg-gray-50 border border-gray-100 rounded-xl px-3 py-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Total Collected</p>
            <p className="text-lg font-bold text-gray-700">{fmt(totalPayments)}</p>
            <p className="text-[10px] text-gray-400 mt-0.5">Last {s.period.toLowerCase()}</p>
          </div>

          {/* Tile 2: Cash Kept */}
          <div className="bg-gray-50 border border-gray-100 rounded-xl px-3 py-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Cash Kept</p>
            <p className={`text-lg font-bold ${s.cashPayments > 0 ? 'text-amber-600' : 'text-gray-400'}`}>
              {s.cashPayments > 0 ? fmt(s.cashPayments) : '—'}
            </p>
            <p className="text-[10px] text-gray-400 mt-0.5">Not deposited</p>
          </div>

          {/* Tile 3: Fees */}
          <div className="bg-gray-50 border border-gray-100 rounded-xl px-3 py-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Fees</p>
            <p className="text-lg font-bold text-red-500">−{fmt(s.processingFees)}</p>
            <p className="text-[10px] text-gray-400 mt-0.5">{s.feeRateLabel}</p>
          </div>

          {/* Tile 4: Added to Balance */}
          <div className="bg-gray-50 border border-gray-100 rounded-xl px-3 py-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Added to Balance</p>
            <p className="text-lg font-bold text-[#09757a]">{fmt(addedToBalance)}</p>
            <p className="text-[10px] text-gray-400 mt-0.5">Net card total</p>
          </div>

          {/* Tile 5: Deposited */}
          <div className="bg-gray-50 border border-gray-100 rounded-xl px-3 py-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Deposited</p>
            <p className={`text-lg font-bold ${s.deposited > 0 ? 'text-green-600' : 'text-gray-400'}`}>
              {s.deposited > 0 ? fmt(s.deposited) : '—'}
            </p>
            <p className="text-[10px] text-gray-400 mt-0.5">To bank account</p>
          </div>

          {/* Tile 6: Pending */}
          <div className="bg-gray-50 border border-gray-100 rounded-xl px-3 py-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Pending</p>
            <p className="text-lg font-bold text-blue-600">{fmt(s.pending)}</p>
            <p className="text-[10px] text-gray-400 mt-0.5">{payout.nextPayoutDate}</p>
          </div>
        </div>
      )}

      {/* ── Overview / Sitemap ── */}
      {viewMode === 'overview' && (
        <div>
          <div className="px-5 py-3 border-b border-gray-100">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">10 Layout Explorations</p>
            <p className="text-xs text-gray-400 mt-0.5">Tap any card to switch to that layout</p>
          </div>
          <div className="grid grid-cols-2 gap-3 px-4 py-4">
            {overviewCards.map(({ key, name, desc }) => (
              <div
                key={key}
                onClick={() => setViewMode(key)}
                className="bg-gray-50 border border-gray-200 rounded-xl p-3 cursor-pointer hover:border-[#09757a] hover:bg-teal-50 transition-all"
              >
                <span className="inline-flex w-5 h-5 rounded-full bg-[#09757a] text-white text-[10px] font-bold items-center justify-center mb-2">
                  {key}
                </span>
                <p className="text-xs font-semibold text-gray-900">{name}</p>
                <p className="text-[10px] text-gray-500 mt-0.5 leading-snug">{desc}</p>
                <div className="mt-2 opacity-60">
                  {renderMiniSchematic(key)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
