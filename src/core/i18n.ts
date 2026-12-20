import { createInstance } from 'i18next';
import type { Language } from '../types/course';

export const LANGS: Language[] = ['bg', 'en'];
export const LANG_NAMES = { bg: 'Български', en: 'English' };
let current: Language = 'bg';
const missing = new Set<string>();
let keyMode = false;

// Course keys are flat and include both dots and colons. The existing lesson
// engines also rely on single-brace placeholders and literal mathematical text.
const messages = createInstance();
void messages.init({
  lng: current,
  fallbackLng: false,
  resources: {},
  initAsync: false,
  showSupportNotice: false,
  keySeparator: false,
  nsSeparator: false,
  interpolation: { prefix: '{', suffix: '}', escapeValue: false, skipOnVariables: true },
});
export const lang = () => current;
export const other = (l: Language = current): Language => (l === 'bg' ? 'en' : 'bg');
export function setLang(l: Language) {
  if (!LANGS.includes(l)) throw Error('Unknown language ' + l);
  current = l;
  missing.clear();
  if (typeof document !== 'undefined') document.documentElement.lang = l;
}
export function register(l: Language, prefix: string, obj: Record<string, string>) {
  messages.addResources(
    l,
    'translation',
    Object.fromEntries(Object.entries(obj).map(([k, v]) => [prefix + k, v])),
  );
}
export const has = (key: string, l = current) =>
  messages.getResource(l, 'translation', key) !== undefined;
export function t(key: string, args?: Record<string, unknown>): string {
  if (keyMode) return args ? key + JSON.stringify(args) : key;
  const lng = has(key) ? current : other();
  if (lng !== current) {
    if (!has(key, lng)) return key;
    missing.add(key);
  }
  const value: string = messages.getResource(lng, 'translation', key);
  return args
    ? value.replace(/\{(\w+)\}/g, (token, k) => (Object.hasOwn(args, k) ? String(args[k]) : token))
    : value;
}
export const scoped = (prefix: string) => (key: string, args?: Record<string, unknown>) =>
  t(prefix + key, args);
export const missingKeys = () => [...missing];
export const clearMissing = () => missing.clear();
export const decimalSep = () => (current === 'bg' ? ',' : '.');
export const collator = () => new Intl.Collator(current, { numeric: true });
export const setKeyMode = (enabled: boolean) => {
  keyMode = enabled;
};
