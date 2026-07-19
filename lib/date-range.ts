export function todayRange() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { start: start.toISOString(), end: end.toISOString() };
}

export function daysAgoRange(days: number) {
  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - days);
  start.setHours(0, 0, 0, 0);
  return { start: start.toISOString(), end: end.toISOString() };
}

/** Buckets ISO timestamps into day-labeled counts/sums for the last `days` days (oldest first). */
export function bucketByDay<T>(
  rows: T[],
  getDate: (row: T) => string,
  getValue: (row: T) => number,
  days: number
) {
  const buckets = new Map<string, number>();
  const labels: string[] = [];

  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  cursor.setDate(cursor.getDate() - (days - 1));

  for (let i = 0; i < days; i++) {
    const key = cursor.toISOString().slice(0, 10);
    buckets.set(key, 0);
    labels.push(key);
    cursor.setDate(cursor.getDate() + 1);
  }

  for (const row of rows) {
    const key = getDate(row).slice(0, 10);
    if (buckets.has(key)) {
      buckets.set(key, (buckets.get(key) ?? 0) + getValue(row));
    }
  }

  return labels.map((key) => ({
    date: key,
    value: buckets.get(key) ?? 0,
  }));
}
