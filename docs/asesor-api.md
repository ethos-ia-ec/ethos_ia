# API de las herramientas del asesor de titulación

Funciones serverless de Python en `api/` (Vercel sirve `api/<archivo>.py` en `/api/<archivo>`). No chocan con `pages/api/` (allí solo está `/api/asesor/normativa`).

## Reglas comunes

- Solo `POST`. Otro método → `405`.
- Cabecera obligatoria `Authorization: Bearer <access_token de Supabase>`. Se valida contra `GET {NEXT_PUBLIC_SUPABASE_URL}/auth/v1/user`. Si falta o no es válido → `401`. Si Supabase no responde → `503`.
- Cuerpo de 4 MB como máximo → si se pasa, `413`.
- Herramientas que reciben .docx: el cuerpo es el **archivo crudo** (no multipart), con `Content-Type: application/vnd.openxmlformats-officedocument.wordprocessingml.document`. El servidor comprueba que sea un zip con `word/document.xml` y que no pase de 50 MB descomprimido (o 2000 partes). Si no es un .docx → `400`. Si descomprimido es demasiado grande → `413`.
- Todo se procesa en memoria. No se guarda nada.
- Los errores llegan siempre así: `{"error": "mensaje en español"}`. Códigos: 400, 401, 405, 413, 422, 500, 503.
- Los archivos generados llegan como `{"nombre": str, "mime": str, "base64": str}`.

Ejemplo de llamada desde el frontend:

```js
const { data: { session } } = await supabase.auth.getSession();
const r = await fetch('/api/asesor_apa?desde=2021&hasta=2026', {
  method: 'POST',
  headers: { Authorization: `Bearer ${session.access_token}`, 'Content-Type': file.type },
  body: file,
});
const json = await r.json(); // r.ok ? resultado : json.error
```

## POST /api/asesor_apa

Revisa el documento con APA 7. Parámetros opcionales en la URL: `desde` y `hasta` (años, enteros). Las fuentes fuera de ese rango salen como advertencia.

Respuesta 200:

```json
{
  "aprobado": false,
  "resumen": {"referencias": 3, "citas": 3, "referencias_citadas": 1, "errores": 4, "advertencias": 1},
  "hallazgos": [
    {"tipo": "anio_distinto", "severidad": "error", "fragmento": "(Pérez, 2020)",
     "sugerencia": "El año no coincide con la referencia (2021); corrige uno de los dos.", "ubicacion": "Cuerpo del texto"}
  ],
  "informe": {"nombre": "informe_apa.txt", "mime": "text/plain; charset=utf-8", "base64": "..."}
}
```

`severidad` vale `error` o `advertencia`. `ubicacion` vale `Cuerpo del texto`, `Lista de referencias` o `Documento`.

Valores de `tipo`: `sin_lista_referencias`, `referencia_no_reconocida`, `referencia_duplicada`, `orden_alfabetico`, `doi_formato`, `recuperado_de_doi`, `anio_fuera_de_rango`, `sin_sangria_francesa`, `sin_cursiva`, `et_al_innecesario`, `falta_et_al`, `dos_autores`, `anio_distinto`, `cita_sin_referencia`, `ampersand_en_texto`, `referencia_sin_cita`.

## POST /api/asesor_liviana

Devuelve una copia del documento sin imágenes, dibujos, objetos incrustados ni fuentes incrustadas. Conserva el texto, las tablas, las ecuaciones y los cuadros de texto.

Respuesta 200:

```json
{
  "bytes_antes": 2483112, "bytes_despues": 38211, "reduccion_pct": 98.5, "imagenes_quitadas": 1,
  "archivo": {"nombre": "documento_liviano.docx",
              "mime": "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "base64": "..."}
}
```

## POST /api/asesor_coherencia

Respuesta 200:

```json
{
  "estado_general": "falla",
  "secciones": [
    {"seccion": "Estructura", "estado": "falla", "detalles": ["Falta la sección «Metodología»."]},
    {"seccion": "Resumen", "estado": "advertencia", "detalles": ["El resumen tiene 120 palabras (máximo 250)."]},
    {"seccion": "Citas y referencias", "estado": "ok", "detalles": ["5 referencias, 7 citas, 5 citadas."]},
    {"seccion": "Numeración", "estado": "ok", "detalles": ["Referencias y Anexos sin numerar."]}
  ]
}
```

`estado` vale `ok`, `advertencia` o `falla`. Las secciones llegan siempre en ese orden.

## POST /api/asesor_matriz

Cuerpo `application/json`:

```json
{
  "decision": "Base de datos",
  "criterios": [{"id": "c1", "nombre": "Rendimiento", "peso": 60}, {"id": "c2", "nombre": "Costo", "peso": 40}],
  "alternativas": [
    {"id": "pg", "nombre": "PostgreSQL",
     "puntajes": {"c1": {"valor": 5, "fuente": "https://doi.org/10.1145/123"}, "c2": {"valor": 5, "fuente": "10.1145/456"}}}
  ]
}
```

Reglas: los pesos deben sumar 100. Se necesitan entre 3 y 20 alternativas y como máximo 20 criterios. Cada alternativa lleva un puntaje por criterio: un número de 1 a 5 y una fuente con DOI. Si algo no se cumple → `422`, con todos los problemas juntos en `error`.

Respuesta 200:

```json
{
  "ganadora": {"id": "pg", "nombre": "PostgreSQL", "puntaje": 5.0},
  "top3": [{"id": "pg", "nombre": "PostgreSQL", "puntaje": 5.0}],
  "ranking": [{"id": "pg", "nombre": "PostgreSQL", "puntaje": 5.0}],
  "estable": true,
  "sensibilidad": [{"criterio": "c1", "variacion_pct": -20, "nueva_ganadora": "my"}],
  "excel": {"nombre": "matriz_decision.xlsx", "mime": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "base64": "..."},
  "adr": {"nombre": "ADR.docx", "mime": "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "base64": "..."}
}
```

El puntaje va sobre 5. En `sensibilidad` aparecen los cambios de ganadora al mover cada peso ±20 %. Si la lista está vacía, `estable` es `true`.
