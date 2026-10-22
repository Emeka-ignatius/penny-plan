import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";


export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getInitials(name: string): string {
  const words = name.trim().split(" ");

  if (words.length >= 2) {
       const firstInitial = words[0].charAt(0);
       const secondInitial = words[1].charAt(0);
       return `${firstInitial}${secondInitial}`;
  }

  return words[0].charAt(0);
}
