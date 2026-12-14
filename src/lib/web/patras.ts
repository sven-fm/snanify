/* The Patras tab's one piece of logic outside the stores: whether a path
   segment names a real calendar day, "YYYY-MM-DD". Anything else under
   /patras/ is a 404, before any store is read. */

const SHAPE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

export function isDayParam(s: string): boolean {
  if (!SHAPE.test(s)) return false;
  const [y, m, d] = s.split("-").map(Number);
  const at = new Date(Date.UTC(y, m - 1, d, 12));
  return at.getUTCFullYear() === y && at.getUTCMonth() === m - 1 && at.getUTCDate() === d;
}
