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

/* The refresh notice (design.md § The release and the refresh notice). */
/** Its gap above the window's bottom edge, a phone's home bar added to it. */
export const FLOAT_GAP = 16;
/** Its least distance from either side of the page column. */
export const SIDE_INSET = 10;
/** How far it rises as it comes in. */
export const RISE = 8;
/** Its layer: above the docked panes (40), below the bar (60). */
export const NOTICE_LAYER = 50;

export type LeftState = 'open' | 'compact';
export type RightState = 'open' | 'compact' | 'hidden';

export function initialLeft(stored: string | null): LeftState {
  return stored === 'compact' ? 'compact' : 'open';
}

export function initialRight(stored: string | null, roomy: boolean): RightState {
  if (stored === 'open' || stored === 'compact' || stored === 'hidden') return stored;
  return roomy ? 'open' : 'compact';
}
