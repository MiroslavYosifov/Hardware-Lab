import { decimalSep } from '../../core/i18n';
import { joined, type Markup } from './markup';

export const num = (n: number | string) => String(n).padStart(2, '0');
/** n items from f(i), joined: a string for text, siblings for markup. */
export const arr = (n: number, f: (i: number) => Markup) =>
  joined(Array.from({ length: n }, (_, i) => f(i)));
export const hex = (n: number, len = 2) => '0x' + n.toString(16).toUpperCase().padStart(len, '0');
export const fmt = (n: number, d = 2) => Number(n.toFixed(d)).toString().replace('.', decimalSep());
