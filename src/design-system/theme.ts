import { colors } from './colors'

function createVars<T>({ theme }: { theme: T }): { vars: T } {
  return {
    vars: Object.freeze(theme),
  }
}

export const breakpoints = ['32.5em', '48em', '62em', '75em', '107.5em']

// we declare this type so that we can use this as type hint docs
export type Space = {
  /** was index 1 */
  $4px: '4px'
  /** was index 2 */
  $8px: '8px'
  /** was index 3 */
  $12px: '12px'
  /** was index 4 */
  $16px: '16px'
  /** was index 5 */
  $20px: '20px'
  /** was index 6 */
  $24px: '24px'
  /** was index 7 */
  $32px: '32px'
  /** was index 8 */
  $40px: '40px'
  /** was index 9 */
  $48px: '48px'
  /** was index 10 */
  $56px: '56px'
  // these will be used for quick replacement of p: 1 => vars.space[1]
  // and then code can be replaced using "rename symbol"
  /** @deprecated */
  1: '4px' // eslint-disable-line
  /** @deprecated */
  2: '8px' // eslint-disable-line
  /** @deprecated */
  3: '12px' // eslint-disable-line
  /** @deprecated */
  4: '16px' // eslint-disable-line
  /** @deprecated */
  5: '20px' // eslint-disable-line
  /** @deprecated */
  6: '24px' // eslint-disable-line
  /** @deprecated */
  7: '32px' // eslint-disable-line
  /** @deprecated */
  8: '40px' // eslint-disable-line
  /** @deprecated */
  9: '48px' // eslint-disable-line
  /** @deprecated */
  10: '56px' // eslint-disable-line
}

const space: Space = {
  $4px: '4px',
  $8px: '8px',
  $12px: '12px',
  $16px: '16px',
  $20px: '20px',
  $24px: '24px',
  $32px: '32px',
  $40px: '40px',
  $48px: '48px',
  $56px: '56px',
  1: '4px', // eslint-disable-line
  2: '8px', // eslint-disable-line
  3: '12px', // eslint-disable-line
  4: '16px', // eslint-disable-line
  5: '20px', // eslint-disable-line
  6: '24px', // eslint-disable-line
  7: '32px', // eslint-disable-line
  8: '40px', // eslint-disable-line
  9: '48px', // eslint-disable-line
  10: '56px', // eslint-disable-line
}

const theme = {
  color: colors,
  fontWeights: {
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
    extrabold: 800,
    black: 900,
  },
  font: {
    sans: 'gdsherpa, Helvetica, Arial, sans-serif',
    serif:
      'gd sage, Iowan Old Style, Apple Garamond, Baskerville, Times New Roman, Droid Serif, Times, Source Serif Pro, serif, Apple Color Emoji, Segoe UI Emoji, Segoe UI Symbol',
    monospace: 'Menlo, monospace',
  },
  space,
  fontSize: {
    $10px: '0.625rem',
    $12px: '0.75rem',
    $13px: '0.8125rem',
    $14px: '0.875rem',
    $16px: '1rem',
    $18px: '1.125rem',
    $20px: '1.25rem',
    $23px: '1.4375rem',
    $24px: '1.5rem',
    $26px: '1.625rem',
    $29px: '1.8125rem',
    $32px: '2rem',
    $36px: '2.25rem',
    $40px: '2.5rem',
    $48px: '3rem',
  },
  lineHeights: {
    leading6: '1.5rem',
    leading4: '1rem',
    title: '2rem',
    // from tailwind
    none: '1',
    tight: '1.25',
    normal: '1.5',
    snug: '1.375',
    relaxed: '1.625',
    loose: '2',
  },
  mediaQuery: {
    xs: `@media screen and (min-width: ${breakpoints[0]})`,
    sm: `@media screen and (min-width: ${breakpoints[1]})`,
    md: `@media screen and (min-width: ${breakpoints[2]})`,
    lg: `@media screen and (min-width: ${breakpoints[3]})`,
    xlg: `@media screen and (min-width: ${breakpoints[4]})`,
  },
  radius: {
    default: '4px',
    sm: '2px',
    md: '4px',
    lg: '6px',
    xlg: '8px',
    xxlg: '16px',
    full: '9999px',
  },
  shadow: {
    none: '0 0 #0000',
    default: '0px 1px 2px rgba(17, 17, 17, 0.15)',
    border: 'inset 0px -1px 0px #E3E9F0',
    focus: `rgb(0 0 0 / 0%) 0px 0px 0px 0px,
            rgb(17 171 255 / 36%) 0px 0px 0px 4px,
            rgb(0 0 0 / 12%) 0px 1px 1px 0px,
            rgb(60 66 87 / 16%) 0px 0px 0px 1px,
            rgb(0 0 0 / 0%) 0px 0px 0px 0px,
            rgb(0 0 0 / 0%) 0px 0px 0px 0px,
            rgb(60 66 87 / 8%) 0px 2px 5px 0px`,
    focusRing: `#fff 0px 0px 0px 2px,
                var(--focus-ring-color, currentColor) 0px 0px 0px 3px`,
  },
} as const

export const { vars } = createVars({
  theme,
})
