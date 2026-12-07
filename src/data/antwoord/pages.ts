import type { AntwoordPage } from "./types";
import { voorbeeldAntwoord } from "./voorbeeld";

export const antwoordPages: readonly AntwoordPage[] = [voorbeeldAntwoord];

export function listPublishedAntwoordPages() {
  return antwoordPages.filter((page) => page.published);
}

export function getPublishedAntwoordPage(slug: string) {
  return listPublishedAntwoordPages().find((page) => page.slug === slug) ?? null;
}
