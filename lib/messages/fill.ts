/** Puts values into a line's blanks: fill("{n} of {days}", { n: 5, days: 31 }) is "5 of 31". Unknown blanks are left as they are. */
export const fill = (line: string, values: Record<string, string | number>): string => line.replace(/\{(\w+)\}/g, (whole, name: string) => (name in values ? String(values[name]) : whole));
