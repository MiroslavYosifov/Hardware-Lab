import { decimalSep } from '../../core/i18n.js';
const num = n => String(n).padStart(2, '0'),
  arr = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join(''),
  hex = (n, len = 2) => '0x' + n.toString(16).toUpperCase().padStart(len, '0'),
  fmt = (n, d = 2) => Number(n.toFixed(d)).toString().replace('.', decimalSep());
export { num, arr, hex, fmt };
