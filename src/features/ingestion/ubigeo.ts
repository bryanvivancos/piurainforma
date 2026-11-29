/**
 * Static UBIGEO map for the Piura department (INEI codes, verified 2026-11-28 against
 * the INEI column of github.com/jmcastagnetto/ubigeo-peru-aumentado).
 *
 * Rules (decision D3): a district also assigns its province; a name equal to a province
 * assigns only the province; ambiguous names and common words never get a code.
 */

export type Province = { code: string; name: string };
export type District = { code: string; name: string; aliases?: string[] };

export const PROVINCES: Province[] = [
  { code: "2001", name: "Piura" },
  { code: "2002", name: "Ayabaca" },
  { code: "2003", name: "Huancabamba" },
  { code: "2004", name: "Morropón" },
  { code: "2005", name: "Paita" },
  { code: "2006", name: "Sullana" },
  { code: "2007", name: "Talara" },
  { code: "2008", name: "Sechura" },
];

const DISTRICTS: District[] = [
  { code: "200101", name: "Piura" },
  { code: "200104", name: "Castilla" },
  { code: "200105", name: "Catacaos" },
  { code: "200107", name: "Cura Mori" },
  { code: "200108", name: "El Tallán" },
  { code: "200109", name: "La Arena" },
  { code: "200110", name: "La Unión" },
  { code: "200111", name: "Las Lomas" },
  { code: "200114", name: "Tambogrande", aliases: ["tambo grande"] },
  { code: "200115", name: "Veintiséis de Octubre", aliases: ["26 de octubre"] },
  { code: "200201", name: "Ayabaca" },
  { code: "200202", name: "Frías" },
  { code: "200203", name: "Jililí" },
  { code: "200204", name: "Lagunas" },
  { code: "200205", name: "Montero" },
  { code: "200206", name: "Pacaipampa" },
  { code: "200207", name: "Paimas" },
  { code: "200208", name: "Sapillica" },
  { code: "200209", name: "Sícchez" },
  { code: "200210", name: "Suyo" },
  { code: "200301", name: "Huancabamba" },
  { code: "200302", name: "Canchaque" },
  { code: "200303", name: "El Carmen de la Frontera" },
  { code: "200304", name: "Huarmaca" },
  { code: "200305", name: "Lalaquiz" },
  { code: "200306", name: "San Miguel de El Faique", aliases: ["el faique"] },
  { code: "200307", name: "Sondor" },
  { code: "200308", name: "Sondorillo" },
  { code: "200401", name: "Chulucanas" },
  { code: "200402", name: "Buenos Aires" },
  { code: "200403", name: "Chalaco" },
  { code: "200404", name: "La Matanza" },
  { code: "200405", name: "Morropón" },
  { code: "200406", name: "Salitral" },
  { code: "200407", name: "San Juan de Bigote" },
  { code: "200408", name: "Santa Catalina de Mossa" },
  { code: "200409", name: "Santo Domingo" },
  { code: "200410", name: "Yamango" },
  { code: "200501", name: "Paita" },
  { code: "200502", name: "Amotape" },
  { code: "200503", name: "Arenal" },
  { code: "200504", name: "Colán" },
  { code: "200505", name: "La Huaca" },
  { code: "200506", name: "Tamarindo" },
  { code: "200507", name: "Vichayal" },
  { code: "200601", name: "Sullana" },
  { code: "200602", name: "Bellavista" },
  { code: "200603", name: "Ignacio Escudero" },
  { code: "200604", name: "Lancones" },
  { code: "200605", name: "Marcavelica" },
  { code: "200606", name: "Miguel Checa" },
  { code: "200607", name: "Querecotillo" },
  { code: "200608", name: "Salitral" },
  { code: "200701", name: "Pariñas" },
  { code: "200702", name: "El Alto" },
  { code: "200703", name: "La Brea" },
  { code: "200704", name: "Lobitos" },
  { code: "200705", name: "Los Órganos" },
  { code: "200706", name: "Máncora" },
  { code: "200801", name: "Sechura" },
  { code: "200802", name: "Bellavista de la Unión" },
  { code: "200803", name: "Bernal" },
  { code: "200804", name: "Cristo Nos Valga" },
  { code: "200805", name: "Vice" },
  { code: "200806", name: "Rinconada Llicuar" },
];

/** Names that never receive a code: ambiguous places or common words. */
const EXCLUDED = new Set([
  "piura", "salitral", "bellavista", "el bosque",
  "lagunas", "suyo", "frias", "vice", "el alto", "progreso",
  "buenos aires", "arenal", "montero", "bernal",
]);

export function normalizePlaceName(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

const provinceByName = new Map(PROVINCES.map((p) => [normalizePlaceName(p.name), p.code]));

const districtByName = new Map<string, string>();
for (const d of DISTRICTS) {
  for (const name of [d.name, ...(d.aliases ?? [])]) {
    districtByName.set(normalizePlaceName(name), d.code);
  }
}

/** Districts that can actually be assigned, for the location filter. */
export const ASSIGNABLE_DISTRICTS: District[] = DISTRICTS.filter((d) => {
  const key = normalizePlaceName(d.name);
  return !EXCLUDED.has(key) && !provinceByName.has(key);
});

export function resolveUbigeos(locations: readonly string[]): string[] {
  const codes = new Set<string>();
  for (const location of locations) {
    const key = normalizePlaceName(location);
    if (EXCLUDED.has(key)) continue;
    const province = provinceByName.get(key);
    if (province) {
      codes.add(province);
      continue;
    }
    const district = districtByName.get(key);
    if (district) {
      codes.add(district.slice(0, 4));
      codes.add(district);
    }
  }
  return [...codes].sort();
}
