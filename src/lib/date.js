export function isValidDateInput(value) {
  return !Number.isNaN(Date.parse(value));
}

export function toIsoDate(value) {
  return new Date(value).toISOString();
}

export function startOfMonth(dateValue) {
  const date = new Date(dateValue);
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
}

export function formatMonthKey(dateValue) {
  const date = new Date(dateValue);
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  return `${date.getUTCFullYear()}-${month}`;
}
