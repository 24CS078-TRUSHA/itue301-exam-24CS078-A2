// Appointments store the date at midnight UTC so two bookings for the same
// calendar day compare equal in the clash check.

// "2026-12-10" -> Date(2026-12-10T00:00:00Z). Returns null for malformed/impossible dates (e.g. 2026-02-31).
function toUtcMidnight(str) {
  if (typeof str !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return null;
  const [y, m, d] = str.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const valid = dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
  return valid ? dt : null;
}

// Today's calendar date (server local time) expressed as midnight UTC.
function todayUtcMidnight() {
  const n = new Date();
  return new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()));
}

module.exports = { toUtcMidnight, todayUtcMidnight };
