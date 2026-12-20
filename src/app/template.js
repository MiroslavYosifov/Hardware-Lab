import { esc } from '../engines/shared/markup.js';

// Double braces escape text and quoted attributes. Triple braces are reserved
// for HTML produced by our own components, never notes or translated text.
export function renderTemplate(source, fields) {
  return source.replace(/\{\{\{(\w+)\}\}\}|\{\{(\w+)\}\}/g, (_, html, text) => {
    const key = html ?? text;
    if (!Object.hasOwn(fields, key)) throw new Error('Missing template field ' + key);
    return html ? fields[key] : esc(fields[key]);
  });
}
