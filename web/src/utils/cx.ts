export type ClassValue = string | false | null | undefined;

/** Junta classes condicionais, ignorando valores falsos. */
export function cx(...classes: ClassValue[]): string {
  return classes.filter(Boolean).join(' ');
}
