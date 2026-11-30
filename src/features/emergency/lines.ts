/**
 * National emergency lines (phone numbers confirmed in press and official gazette sources, 2026-11-30).
 * Pending, not published until verified with an official source:
 * - Alerta Piura district emergency directory link.
 * - Oficina Defensorial Piura evacuation contact (call + WhatsApp).
 */
export const EMERGENCY_LINES = [
  { number: "115", name: "Defensa Civil (INDECI)" },
  { number: "116", name: "Bomberos del Perú" },
  { number: "105", name: "Policía Nacional" },
  { number: "106", name: "SAMU (urgencias médicas)" },
] as const;

export const telHref = (number: string) => `tel:${number}`;
