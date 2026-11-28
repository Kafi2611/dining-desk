// The one place that says what time it is now.
// Normal runs: the real time. Only the e2e run sets E2E_FIXED_NOW (for example 2026-11-28T12:00:00+06:00),
// so the browser tests do not depend on the 11:00 PM cutoff.
export function now(): Date {
  const fixed = process.env.E2E_FIXED_NOW;
  if (fixed) {
    const date = new Date(fixed);
    if (!Number.isNaN(date.getTime())) return date;
  }
  return new Date();
}
