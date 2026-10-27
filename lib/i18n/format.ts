/**
 * Filling in a line's blanks. Lines are written once as templates:
 *   "How far, {name}"                                         one blank
 *   "{count, one {# entry} other {# entries}}"                 a plural (`#` stands for the number)
 * The same blanks must appear in every language's version of a line (the checks enforce it).
 */
export type Params = Record<string, string | number>;

const PLURAL = /\{(\w+),\s*one\s*\{([^{}]*)\}\s*other\s*\{([^{}]*)\}\s*\}/g;
const BLANK = /\{(\w+)\}/g;

export function interpolate(template: string, params: Params = {}): string {
  return template
    .replace(PLURAL, (_, name: string, one: string, other: string) => {
      const n = Number(params[name]);
      return (n === 1 ? one : other).replace(/#/g, name in params ? String(params[name]) : "");
    })
    .replace(BLANK, (whole, name: string) => (name in params ? String(params[name]) : whole));
}

/** The names of the blanks in a template, once each (plural names included). */
export function blanksOf(template: string): string[] {
  const names = new Set<string>();
  for (const m of template.matchAll(PLURAL)) names.add(m[1]);
  for (const m of template.replace(PLURAL, "").matchAll(BLANK)) names.add(m[1]);
  return [...names];
}
