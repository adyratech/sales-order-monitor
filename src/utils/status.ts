export type StatusTone = 'open' | 'invoiced' | 'delivered' | 'cancelled' | 'neutral';

const TONES: Record<string, StatusTone> = {
  'open order': 'open',
  invoiced: 'invoiced',
  delivered: 'delivered',
  cancelled: 'cancelled',
};

/** A status the app does not know still shows, in a neutral colour. */
export const statusTone = (status: string): StatusTone =>
  TONES[status.trim().toLowerCase()] ?? 'neutral';
