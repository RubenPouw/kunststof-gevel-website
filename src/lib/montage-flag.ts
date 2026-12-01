/**
 * Tijdelijke schakelaar voor het montageblok in de winkelwagen.
 * `MONTAGE_ENABLED` ontbreekt, is leeg, of is iets anders dan false/0: aan.
 * `false` en `0` (hoofdletter maakt niet uit): uit.
 */
export function montageEnabled(env: NodeJS.ProcessEnv = process.env) {
  const raw = env.MONTAGE_ENABLED?.trim().toLowerCase();
  if (!raw) return true;
  return raw !== "false" && raw !== "0";
}
