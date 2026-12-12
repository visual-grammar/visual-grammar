/* The two panes: their sizes and their states. */

/** Panes are docked from this width; they are drawers below it. */
export const WIDE = '(min-width:1280px)';
/** The right pane starts open from this width. */
export const ROOMY = '(min-width:1560px)';

export const TOP = 48;
export const LEFT = 264;
export const LEFT_COMPACT = 56;
export const RIGHT = 240;
export const RIGHT_COMPACT = 30;

export type LeftState = 'open' | 'compact';
export type RightState = 'open' | 'compact' | 'hidden';

export function initialLeft(stored: string | null): LeftState {
  return stored === 'compact' ? 'compact' : 'open';
}

export function initialRight(stored: string | null, roomy: boolean): RightState {
  if (stored === 'open' || stored === 'compact' || stored === 'hidden') return stored;
  return roomy ? 'open' : 'compact';
}
