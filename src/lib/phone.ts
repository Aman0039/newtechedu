export const PHONE_HELP = "Enter a 10-digit mobile number, such as 98765 43210";

/** Accepts common ways of writing an Indian mobile number and returns one format, or null. */
export function cleanPhone(value: string): string | null {
  const digits = value.replace(/[\s()-]/g, "").replace(/^(?:\+91|0091|91(?=\d{10}$)|0(?=\d{10}$))/, "");
  return /^[6-9]\d{9}$/.test(digits) ? `+91${digits}` : null;
}
