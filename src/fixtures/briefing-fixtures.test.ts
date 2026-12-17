import { describe, it, expect } from 'vitest'
import { ALL_FIXTURES, type PersonaId, type TimeState } from './briefing-fixtures'

const PERSONA_IDS: PersonaId[] = ['devon', 'rosa', 'marcus', 'taylor', 'jamie']
const TIME_STATES: TimeState[] = ['am', 'pm', 'eve']

describe('briefing-fixtures', () => {
  it('has exactly 15 fixtures (5 personas × 3 time states)', () => {
    expect(ALL_FIXTURES).toHaveLength(15)
  })

  it('has one fixture for every persona+time combination', () => {
    for (const personaId of PERSONA_IDS) {
      for (const timeState of TIME_STATES) {
        const match = ALL_FIXTURES.find(f => f.personaId === personaId && f.timeState === timeState)
        expect(match, `missing ${personaId}/${timeState}`).toBeDefined()
      }
    }
  })

  it('every fixture has at least one feed item', () => {
    for (const f of ALL_FIXTURES) {
      expect(f.items.length, `${f.personaId}/${f.timeState} has no items`).toBeGreaterThan(0)
    }
  })

  it('every feed item with alerts has valid variant', () => {
    const validVariants = ['red', 'yellow', 'green', 'dim']
    for (const f of ALL_FIXTURES) {
      for (const item of f.items) {
        for (const alert of item.alerts ?? []) {
          expect(validVariants, `invalid variant in ${f.personaId}/${f.timeState}`).toContain(alert.variant)
        }
      }
    }
  })
})
