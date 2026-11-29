export const CATEGORIES = {
  CLIMA_LLUVIAS: "Clima y lluvias",
  FENOMENO_NINO: "Fenómeno El Niño",
  INUNDACIONES_HIDROLOGIA: "Inundaciones y ríos",
  DESASTRES_GEOLOGICOS_COSTEROS: "Huaicos, deslizamientos y oleaje",
  IMPACTO_SERVICIOS_INFRAESTRUCTURA: "Servicios e infraestructura",
  EPIDEMIAS_POST_LLUVIA: "Salud y epidemias",
} as const;

export type Category = keyof typeof CATEGORIES;

export const CATEGORY_KEYS = Object.keys(CATEGORIES) as [Category, ...Category[]];

export function categoryLabel(value: string): string | null {
  return Object.hasOwn(CATEGORIES, value) ? CATEGORIES[value as Category] : null;
}
