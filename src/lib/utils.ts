import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const tryNumberFormatter = new Intl.NumberFormat("tr-TR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatTRY(value: number): string {
  if (!Number.isFinite(value)) return `${tryNumberFormatter.format(0)} TL`;
  return `${tryNumberFormatter.format(value)} TL`;
}
