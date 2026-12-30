const pluralize = (count: number, unit: string): string =>
  `${count} ${unit}${count === 1 ? "" : "s"}`;

/** The wait in words, rounded up to whole minutes: "1 minute", "1 hour 30 minutes". */
export function formatRetryWait(retryAfterSeconds: number): string {
  const totalMinutes = Math.max(1, Math.ceil(retryAfterSeconds / 60));
  if (totalMinutes <= 60) return pluralize(totalMinutes, "minute");

  const hours = pluralize(Math.floor(totalMinutes / 60), "hour");
  const minutes = totalMinutes % 60;
  return minutes === 0 ? hours : `${hours} ${pluralize(minutes, "minute")}`;
}
