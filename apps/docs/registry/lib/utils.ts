import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Voeg Tailwind-klassen samen en los conflicten op (laatste wint). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
