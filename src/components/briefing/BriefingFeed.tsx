import BriefingItem from './BriefingItem'
import type { BriefingFixture } from '../../fixtures/briefing-fixtures'

interface Props {
  fixture: BriefingFixture
  pinnedIds: Set<string>
  onPin: (id: string) => void
}

export default function BriefingFeed({ fixture, pinnedIds, onPin }: Props) {
  return (
    <div className="flex-1 overflow-hidden flex flex-col">
      <div className="text-[6.5px] text-gray-300 text-center py-[5px] px-3 tracking-[0.04em]">
        {fixture.syncLine}
      </div>
      <div className="flex-1 overflow-y-auto">
        {fixture.items.map(item => (
          <BriefingItem
            key={item.id}
            item={item}
            isPinned={pinnedIds.has(item.id)}
            onPin={onPin}
          />
        ))}
      </div>
    </div>
  )
}
