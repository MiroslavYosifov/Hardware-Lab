export const href = (...parts: (string | null | undefined)[]) => '#/' + parts.filter(Boolean).join('/');
