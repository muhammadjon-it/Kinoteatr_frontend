import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// Синфҳои Tailwind-ро барои компонентҳои Shadcn якҷо мекунад.
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
