# Contrato de ingesta

Integración entre el recopilador [`piura-incident-collector`](https://github.com/yumikodev/piura-incident-collector) y Piura Informa.

## Flujo

Recopilador (programado por su autor, cada 20 min aprox.) → `POST /api/ingestion/articles` → Postgres → web.

Este repositorio no incluye el recopilador: solo recibe, valida y guarda las noticias.

## Petición

`POST /api/ingestion/articles`, con `Authorization: Bearer <INGESTION_API_TOKEN>` y `Content-Type: application/json`.

```json
{
  "articles": [
    {
      "id": "synthetic-1",
      "data": {
        "title": "Ejemplo: lluvias intensas acumulan agua en zonas bajas",
        "postUrl": "https://eltiempo.pe/local/ejemplo-sintetico-lluvias-intensas/",
        "published": "2026-11-28",
        "leader": "Ejemplo sintético: lluvias intensas acumulan agua en zonas bajas de la ciudad.",
        "author": "",
        "image": "https://media.eltiempo.pe/ejemplo/lluvia-1.webp"
      },
      "relevanceScore": 7,
      "matchedCategories": ["CLIMA_LLUVIAS", "INUNDACIONES_HIDROLOGIA"],
      "matchedKeywords": ["lluvias", "cuencas ciegas"],
      "locations": ["piura", "castilla"]
    }
  ]
}
```

Por compatibilidad, también se acepta un arreglo de artículos sin el objeto `articles`.

| Campo | Regla |
|---|---|
| `data.title` | Obligatorio, no vacío. |
| `data.postUrl` | Obligatorio. URL `https` de un medio registrado (dominio o subdominio). Es la clave de deduplicación. |
| `data.published` | `YYYY-MM-DD` si no hay hora (recomendado), ISO 8601 con zona si la hay, `""` o `null`. `T00:00:00.000Z` se trata como fecha sin hora. Años de 1900 a 2100. |
| `data.leader`, `data.author`, `data.image` | Opcionales. El extracto se recorta a 300 caracteres. La imagen solo se guarda si es `https` y del dominio del medio. |
| `relevanceScore` | Entero de 0 a 10 000. Relevancia temática, no gravedad. |
| `matchedCategories`, `matchedKeywords`, `locations` | Opcionales (`[]`). Como máximo 20 categorías y 50 elementos en las demás listas. |
| `id` | Informativo. No se usa para deduplicar porque no es estable. |
| Otros campos | Se ignoran. |

Límites: 1 MB por petición y 200 artículos por lote.

## Respuesta

`200` cuando el lote se procesa, aunque haya artículos rechazados:

```json
{ "received": 2, "inserted": 1, "updated": 0, "rejected": [{ "index": 1, "reason": "data.title: title is required" }] }
```

- Un artículo inválido se rechaza solo, sin afectar al resto del lote.
- Repetir una URL actualiza la noticia; nunca la duplica. Un valor vacío no borra uno existente, y la fecha de recopilación no cambia.

| Error | Causa |
|---|---|
| `401 unauthorized` | Falta el token o no es válido. |
| `413 payload_too_large` | El cuerpo supera 1 MB. |
| `400 invalid_json` / `invalid_envelope` / `too_many_articles` | El cuerpo no es JSON, no tiene la forma esperada o trae más de 200 artículos. |
| `500 ingestion_failed` | Error interno. Se puede reintentar: la operación es idempotente. |
