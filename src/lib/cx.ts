export const cx = (...c: (string | false | undefined)[]): string => c.filter(Boolean).join(" ");
