/* The look: light / dark / system, and a colour tone for the top bar and the
   left pane. */

export type Mode = 'system' | 'light' | 'dark';

export const MODES: readonly { id: Mode; name: string; icon: 'system' | 'sun' | 'moon' }[] = [
  { id: 'system', name: 'System', icon: 'system' },
  { id: 'light', name: 'Light', icon: 'sun' },
  { id: 'dark', name: 'Dark', icon: 'moon' },
];

/** What `data-theme` on <html> means: anything but light or dark is the system's. */
export function readMode(value: string | null | undefined): Mode {
  return value === 'light' || value === 'dark' ? value : 'system';
}

/** The theme button steps system, light, dark, system. */
export function nextMode(m: Mode): Mode {
  const i = MODES.findIndex(x => x.id === m);
  return (MODES[(i + 1) % MODES.length] ?? MODES[0]!).id;
}

export function isDark(m: Mode, systemIsDark: boolean): boolean {
  return m === 'system' ? systemIsDark : m === 'dark';
}

export interface Tone {
  /** '' is Plain: no tone. */
  id: string;
  name: string;
  /** The two colours of its swatch in settings. */
  sw?: readonly [string, string];
  /** The colour under the gradient, and the browser's theme-color. */
  color?: string;
  image?: string;
}

export const TONES: readonly Tone[] = [
  {id:'', name:'Plain'},
  {id:'aurora', name:'Aurora', sw:['#6d28d9','#0694a2'], color:'#0b0f19',
    image:'radial-gradient(1100px 650px at 5% -10%, rgba(109,40,217,.50), transparent 60%), radial-gradient(1000px 600px at 100% 0%, rgba(6,148,162,.45), transparent 60%), radial-gradient(1000px 700px at 50% 115%, rgba(16,185,129,.22), transparent 60%)'},
  {id:'slate-teal', name:'Slate teal', sw:['#0f2027','#2c5364'], color:'#1b3540',
    image:'linear-gradient(160deg, #0f2027 0%, #1b3540 50%, #2c5364 100%)'},
  {id:'nordic-night', name:'Nordic night', sw:['#0a1628','#1b3a66'], color:'#11264a',
    image:'linear-gradient(180deg, #0a1628 0%, #11264a 55%, #1b3a66 100%)'},
  {id:'ember', name:'Ember', sw:['#2a1730','#c2500f'], color:'#2a1730',
    image:'radial-gradient(1200px 700px at 100% 110%, rgba(234,88,12,.35), transparent 60%), linear-gradient(135deg, #17141f 0%, #2a1730 55%, #3d1d24 100%)'},
  {id:'forest', name:'Forest', sw:['#0c1a14','#1d4430'], color:'#12301f',
    image:'linear-gradient(165deg, #0c1a14 0%, #12301f 55%, #1d4430 100%)'},
  {id:'graphite', name:'Graphite', sw:['#3a3f47','#121417'], color:'#17191d',
    image:'radial-gradient(900px 500px at 50% -10%, rgba(255,255,255,.08), transparent 70%), linear-gradient(180deg, #1c1f24 0%, #121417 100%)'}
];

/** The tone with this id; null for Plain, for nothing, and for a name that is not a tone. */
export function toneOf(id: string | null | undefined): Tone | null {
  return (id && TONES.find(t => t.id === id)) || null;
}

export const PAGE_LIGHT = '#f9f9f9';
export const PAGE_DARK = '#0b0b0b';

/** The colour a browser paints its own bars with. */
export function themeColor(tone: Tone | null, dark: boolean): string {
  return tone?.color ?? (dark ? PAGE_DARK : PAGE_LIGHT);
}
