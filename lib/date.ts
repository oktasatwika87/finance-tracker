export function getTimezone(): string {
  return process.env.APP_TIMEZONE ?? 'Asia/Jakarta';
}

export function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}
