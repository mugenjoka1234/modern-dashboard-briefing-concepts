import type { PaymentLinkItem } from '../../data/mock-data'

interface Props {
  links: PaymentLinkItem[]
}

function fmt(n: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(n)
}

export default function PaymentLinkPerformanceSection({ links }: Props) {
  if (!links || links.length === 0) return null

  const activeLinks = links.filter(l => l.lastUsed !== null)
  const deadLinks = links.filter(l => l.lastUsed === null)
  const firstDeadLink = deadLinks[0] ?? null

  const getDot = (link: PaymentLinkItem) => {
    if (link.lastUsed === null) return 'bg-red-400'
    if (link.usesThisWeek > 0) return 'bg-green-400'
    return 'bg-amber-400'
  }

  return (
    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
        <p className="text-sm font-semibold text-gray-700">Payment link performance</p>
      </div>
      <div className="px-4 py-2">
        {activeLinks.map(link => (
          <div key={link.id} className="flex items-center gap-2 py-2.5 border-b border-gray-50 last:border-0">
            <span className={`h-1.5 w-1.5 rounded-full flex-none ${getDot(link)}`} />
            <p className="flex-1 text-sm text-gray-700 truncate min-w-0">{link.name}</p>
            {link.usesThisWeek > 0 && <span className="text-xs bg-gray-100 text-gray-500 rounded-full px-2 py-0.5 flex-none">{link.usesThisWeek}×</span>}
            <p className="text-sm font-semibold text-gray-900 flex-none ml-1">{fmt(link.revenueThisWeek)}</p>
            {link.usesThisWeek === 0 && link.lastUsed !== null && <p className="text-xs text-gray-400 flex-none ml-1">{link.lastUsed}</p>}
          </div>
        ))}
      </div>
      {deadLinks.length > 0 && (
        <>
          <div className="px-4 py-2 border-t border-gray-100">
            <p className="text-xs text-gray-400 mb-2">Not used this period</p>
            {deadLinks.map(link => (
              <div key={link.id} className="flex items-center gap-2 py-2.5 opacity-60">
                <span className={`h-1.5 w-1.5 rounded-full flex-none ${getDot(link)}`} />
                <p className="flex-1 text-sm text-gray-500 truncate min-w-0">{link.name}</p>
                <span className="text-xs bg-red-50 text-red-600 rounded px-1.5 py-0.5 flex-none">Dead link</span>
                <button className="text-xs text-indigo-600 flex-none ml-1">Test link</button>
              </div>
            ))}
          </div>
          {firstDeadLink && (
            <div className="mx-4 mb-4 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2.5">
              <p className="text-xs text-amber-800 leading-snug">
                <span className="font-semibold">{firstDeadLink.name}</span> has never been used. Check that the link is working and that you've shared it.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  )
}
