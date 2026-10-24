// Gabung class name, buang yang kosong. Cukup buat nyusun utility Tailwind.
export function cn(
  ...parts: Array<string | false | null | undefined>
): string {
  return parts.filter(Boolean).join(' ');
}
