"""Control de coherencia de un documento de titulación, adaptado de verificar_coherencia.py del plugin.

En la web solo se recibe el .docx (sin artefactos ni PDF), así que se revisan: estructura, resumen,
citas ↔ referencias (con la verificación APA) y numeración de Referencias/Anexos.
"""
import io
import re
import unicodedata

import docx

from . import apa

SECCIONES_REQUERIDAS = {
    "Introducción": ("introduccion",),
    "Objetivos": ("objetivos", "objetivo general"),
    "Metodología": ("metodologia", "materiales y metodos", "metodo"),
    "Resultados": ("resultados", "desarrollo y resultados"),
    "Conclusiones": ("conclusiones", "conclusiones y recomendaciones"),
    "Referencias": ("referencias", "bibliografia", "referencias bibliograficas"),
}
MAX_PALABRAS_RESUMEN = 250
PALABRAS_CLAVE = (3, 6)


def _norm(s):
    s = "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn").lower()
    return re.sub(r"\s+", " ", s).strip(" .:")


def _sin_numero(s):
    return re.sub(r"^(cap[ií]tulo\s+)?[\divxlc]+[.)\-\s]+(\d+[.\s])*", "", s, flags=re.I).strip()


def _titulos(doc):
    out = []
    for p in doc.paragraphs:
        t = p.text.strip()
        estilo = (p.style.name if p.style is not None else "").lower()
        if t and ("heading" in estilo or "título" in estilo or "titulo" in estilo or len(t) < 60):
            numerado = p._p.pPr is not None and p._p.pPr.numPr is not None
            out.append((t, _norm(_sin_numero(t)), numerado or bool(re.match(r"^[\divxlc]+[.)\s]", t, re.I))))
    return out


def _seccion(nombre, estado, detalles):
    return {"seccion": nombre, "estado": estado, "detalles": detalles}


def analizar(datos):
    doc = docx.Document(io.BytesIO(datos))
    titulos = _titulos(doc)
    normales = {n for _, n, _ in titulos}
    secciones = []

    faltan = [s for s, alias in SECCIONES_REQUERIDAS.items() if not any(a in normales for a in alias)]
    secciones.append(_seccion("Estructura", "falla" if faltan else "ok",
                              [f"Falta la sección «{s}»." for s in faltan] or ["Están todas las secciones básicas."]))

    pars = [p.text.strip() for p in doc.paragraphs]
    det, estado = [], "ok"
    idx = next((i for i, t in enumerate(pars) if _norm(t) in ("resumen", "abstract")), None)
    if idx is None:
        estado, det = "advertencia", ["No se encontró la sección «Resumen»."]
    else:
        texto = next((t for t in pars[idx + 1:] if t and not _norm(t).startswith("palabras clave")), "")
        n = len(texto.split())
        det.append(f"El resumen tiene {n} palabras (máximo {MAX_PALABRAS_RESUMEN}).")
        if n > MAX_PALABRAS_RESUMEN:
            estado = "advertencia"
    clave = next((t for t in pars if _norm(t).startswith("palabras clave")), "")
    if clave:
        k = [x for x in re.split(r"[,;]", clave.split(":", 1)[-1]) if x.strip()]
        det.append(f"{len(k)} palabras clave (se esperan entre {PALABRAS_CLAVE[0]} y {PALABRAS_CLAVE[1]}).")
        if not PALABRAS_CLAVE[0] <= len(k) <= PALABRAS_CLAVE[1]:
            estado = "advertencia"
    else:
        estado = "advertencia"
        det.append("No se encontraron las palabras clave.")
    secciones.append(_seccion("Resumen", estado, det))

    hallazgos, info = apa.verificar(*apa.leer_docx(io.BytesIO(datos)))
    graves = [h for h in hallazgos if h["tipo"] in ("referencia_sin_cita", "anio_distinto", "sin_lista_referencias")]
    leves = [h for h in hallazgos if h["tipo"] == "cita_sin_referencia"]
    det = [f"{info['referencias']} referencias, {info['citas']} citas, {info['referencias_citadas']} citadas."]
    det += [f"{h['sugerencia']} → {h['fragmento']}" for h in graves + leves]
    secciones.append(_seccion("Citas y referencias", "falla" if graves else "advertencia" if leves else "ok", det))

    numerados = [t for t, n, num in titulos if num and n in ("referencias", "bibliografia", "anexos", "anexo")]
    secciones.append(_seccion("Numeración", "falla" if numerados else "ok",
                              [f"«{t}» no debe llevar número." for t in numerados] or
                              ["Referencias y Anexos sin numerar."]))

    estados = [s["estado"] for s in secciones]
    general = "falla" if "falla" in estados else "advertencia" if "advertencia" in estados else "ok"
    return {"estado_general": general, "secciones": secciones}
