import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function partition<T>(
    items: T[],
    predicate: (item: T) => boolean
): [T[], T[]] {
    const matched: T[] = [];
    const unmatched: T[] = [];

    for (const item of items) {
        (predicate(item) ? matched : unmatched).push(item);
    }

    return [matched, unmatched];
}
