/**
 * Pauze voor fase 2. De calculator, het productblok en het winkelwagenblok
 * blijven in de code, maar zijn uit tot deze vlag expliciet aan staat.
 * Leeg, ontbrekend, false of 0: uit. `true` of `1`: aan.
 */
export function completeGevelEnabled(env: NodeJS.ProcessEnv = process.env) {
  const raw = env.COMPLETE_GEVEL_ENABLED?.trim().toLowerCase();
  return raw === "true" || raw === "1";
}
