const ts = (): string => new Date().toISOString().replace('T', ' ').slice(0, 19);

/** Minimal timestamped logger; output shows in local runs and CI logs. */
export const log = {
  info: (msg: string): void => console.log(`[${ts()}] INFO  ${msg}`),
  warn: (msg: string): void => console.warn(`[${ts()}] WARN  ${msg}`),
  error: (msg: string): void => console.error(`[${ts()}] ERROR ${msg}`),
  step: (msg: string): void => console.log(`[${ts()}]   ↳ ${msg}`),
};
