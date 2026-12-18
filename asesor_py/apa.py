"""Verificación APA 7 (citas ↔ referencias, DOI, orden, formato) adaptada del plugin de investigación."""
import base64
import io
import re

import unicodedata

TITULOS_REF = ("referencias", "referencias bibliográficas", "referencias bibliograficas", "bibliografía", "bibliografia",
               "references", "lista de referencias")
TITULOS_FIN = ("anexo", "anexos", "apéndice", "apendice", "apéndices", "appendix", "anexos y transparencia")
AÑO = r"(?:1[89]\d\d|20\d\d)[a-z]?"
NO_AUTORES = {"tabla", "figura", "nota", "parte", "actividad", "pregunta", "escenario", "anexo", "enero", "febrero", "marzo",
              "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre", "q", "n", "p",
              "periodo", "período", "año", "desde", "hasta", "entre", "total", "prisma", "scopus", "versión", "version"}


def normal(texto):
    t = unicodedata.normalize("NFKD", texto.lower())
    t = "".join(c for c in t if not unicodedata.combining(c)).replace("ø", "o")
    return re.sub(r"[^a-z0-9 ]", "", t).strip()


def clave_orden(ref_texto):
    """Orden APA 7 (9.44–9.46): letra por letra dentro del apellido del primer autor, sin espacios ni signos
    («da Silva» se ordena como «dasilva»); «nada precede a algo» (Loft antes que Loftus); luego el resto."""
    apellido, _, resto = ref_texto.partition(",")
    return (normal(apellido).replace(" ", ""), normal(resto).replace(" ", ""))


# ------------------------------------------------------------------ lectura
def leer_docx(ruta):
    import docx
    d = docx.Document(ruta)
    parrafos = []
    for p in d.paragraphs:
        indent = p.paragraph_format.first_line_indent
        parrafos.append({"texto": p.text, "francesa": bool(indent is not None and indent < 0),
                         "cursiva": any(r.italic for r in p.runs if r.text.strip())})
    tablas = [" ".join(c.text for c in fila.cells) for t in d.tables for fila in t.rows]
    return parrafos, tablas


def separar(parrafos, titulo_ref=None):
    """Devuelve (cuerpo, referencias) según el título de la lista de referencias."""
    titulos = (titulo_ref.lower(),) if titulo_ref else TITULOS_REF
    inicio = None
    for i, p in enumerate(parrafos):
        if p["texto"].strip().lower().rstrip(":") in titulos:
            inicio = i
    if inicio is None:
        return parrafos, []
    fin = len(parrafos)
    for j in range(inicio + 1, len(parrafos)):
        t = p = parrafos[j]["texto"].strip().lower()
        if any(t.startswith(x) for x in TITULOS_FIN) and len(t) < 60:
            fin = j
            break
    return parrafos[:inicio] + parrafos[fin:], parrafos[inicio + 1:fin]


# ------------------------------------------------------------------ referencias
def analizar_referencia(texto):
    m = re.match(rf"^(.+?)\s\(({AÑO}|s\.\s?f\.|n\.\s?d\.|en prensa|in press)(?:,[^)]*)?\)\.", texto.strip())
    if not m:
        return None
    autores_txt, anio = m.group(1), m.group(2)
    pares = re.findall(r"([^,&]+?),\s((?:[A-ZÁÉÍÓÚÑ][a-záéíóú]?\.[\s-]?)+)", autores_txt.replace(" & ", ", "))
    apellidos = [a.strip() for a, _ in pares] or [autores_txt.split(",")[0].strip()]
    n_autores = len(pares) if pares else 1
    if "..." in autores_txt or "…" in autores_txt:
        n_autores = max(n_autores, 21)
    return {"texto": texto.strip(), "apellidos": apellidos, "primer": apellidos[0], "anio": anio, "n_autores": n_autores}


# ------------------------------------------------------------------ citas
def extraer_citas(cuerpo):
    """Citas parentéticas y narrativas: lista de dicts con autor principal, año, forma y texto."""
    citas = []
    for m in re.finditer(r"\(([^()]*?\d{4}[a-z]?[^()]*)\)", cuerpo):
        for item in m.group(1).split(";"):
            item = item.strip()
            mm = re.match(rf"^(?:véase\s+|ver\s+|como se citó en\s+)?(.+?),\s*({AÑO}(?:,\s*{AÑO})*|s\.\s?f\.|en prensa)(?:,.*)?$", item)
            if mm:
                for anio in re.findall(AÑO + r"|s\.\s?f\.|en prensa", mm.group(2)):
                    citas.append({"autores": mm.group(1).strip(), "anio": anio, "forma": "parentética", "texto": f"({item})"})
    for m in re.finditer(PATRON_NARRATIVA, cuerpo):
        autores = _sin_palabras_iniciales(m.group(1))
        if autores:
            citas.append({"autores": autores, "anio": m.group(2), "forma": "narrativa", "texto": f"{autores} ({m.group(2)})"})
    return citas


NOMBRE = r"[A-ZÁÉÍÓÚÑØ][\w'’\-]+(?: [A-ZÁÉÍÓÚÑØ][\w'’\-]+)*"
AUTOR = r"(?:(?:[Dd][ae]|[Dd]el|[Vv]an|[Vv]on|[Dd][iu]) )?" + NOMBRE
PATRON_NARRATIVA = (rf"({AUTOR}(?:, {AUTOR})*(?:,? (?:y|&) {AUTOR})?(?: et al\.)?) "
                    rf"\(({AÑO}|s\.\s?f\.|en prensa)(?:, p{{1,2}}\. ?[\d–\-]+)?\)")
PALABRAS_INICIALES = {"segun", "tambien", "para", "como", "en", "por", "con", "sin", "los", "las", "el", "la", "lo", "al",
                      "del", "de", "ademas", "asi", "asimismo", "mientras", "aunque", "ya", "y", "e", "que", "cuando", "donde",
                      "igualmente", "finalmente", "luego", "despues", "antes", "un", "una", "este", "esta", "estos", "estas",
                      "dicho", "dicha", "su", "sus", "si", "no", "mas", "entre", "sobre", "tras", "hacia", "porque", "pues",
                      "and", "the", "of", "in", "by", "as", "while", "although", "according", "to"}


def _sin_palabras_iniciales(autores):
    """Quita palabras comunes que el patrón toma por apellidos al inicio de la oración («Según Pérez» → «Pérez»)."""
    tokens = autores.split(" ")
    while tokens and normal(tokens[0]) in PALABRAS_INICIALES:
        tokens.pop(0)
    return " ".join(tokens).strip(" ,")


def _coincide(cita_autores, ref):
    ca = normal(cita_autores)
    return any(normal(a) and (normal(a) in ca or ca.startswith(normal(a).split()[-1])) for a in ref["apellidos"][:1]) or \
        normal(ref["primer"]).split()[-1] in ca.split()


# ------------------------------------------------------------------ verificación (hallazgos estructurados)
def _h(lista, tipo, severidad, fragmento, sugerencia, ubicacion):
    lista.append({"tipo": tipo, "severidad": severidad, "fragmento": fragmento[:200],
                  "sugerencia": sugerencia, "ubicacion": ubicacion})


def verificar(parrafos, tablas, desde=None, hasta=None, titulo_ref=None):
    cuerpo_p, refs_p = separar(parrafos, titulo_ref)
    cuerpo = "\n".join(p["texto"] for p in cuerpo_p) + "\n" + "\n".join(tablas)
    hs, info = [], {}
    R, T = "Lista de referencias", "Cuerpo del texto"

    refs = []
    for p in refs_p:
        if not p["texto"].strip():
            continue
        r = analizar_referencia(p["texto"])
        if r:
            r.update({"francesa": p["francesa"], "cursiva": p["cursiva"]})
            refs.append(r)
        else:
            _h(hs, "referencia_no_reconocida", "advertencia", p["texto"].strip(),
               "Revisa que siga el formato «Apellido, A. (año). Título…».", R)
    if not refs_p:
        _h(hs, "sin_lista_referencias", "error", "", "Agrega el título «Referencias» antes de la lista.", "Documento")

    vistas = set()
    for r in refs:
        clave = normal(r["texto"])[:120]
        if clave in vistas:
            _h(hs, "referencia_duplicada", "error", r["texto"], "Elimina la referencia repetida.", R)
        vistas.add(clave)
    claves = [clave_orden(r["texto"]) for r in refs]
    for a, b, r in zip(claves, claves[1:], refs[1:]):
        if b < a:
            _h(hs, "orden_alfabetico", "error", r["texto"],
               "Ordena alfabéticamente por el apellido del primer autor; esta va antes de la anterior.", R)

    for r in refs:
        if re.search(r"\b(?:doi:\s*10\.|dx\.doi\.org|http://doi\.org)", r["texto"], re.I):
            _h(hs, "doi_formato", "error", r["texto"], "Escribe el DOI como https://doi.org/10.xxxx/…", R)
        if re.search(r"(Recuperado de|Retrieved from)\s+https?://doi", r["texto"], re.I):
            _h(hs, "recuperado_de_doi", "advertencia", r["texto"], "Quita «Recuperado de» delante del DOI.", R)
        anio = re.match(r"\d{4}", r["anio"])
        if anio and ((desde and int(anio.group()) < desde) or (hasta and int(anio.group()) > hasta)):
            _h(hs, "anio_fuera_de_rango", "advertencia", r["texto"],
               f"La fuente está fuera del rango {desde}–{hasta}; considera una más reciente.", R)
        if r["francesa"] is False:
            _h(hs, "sin_sangria_francesa", "advertencia", r["texto"], "Aplica sangría francesa de 1,27 cm.", R)
        if r["cursiva"] is False:
            _h(hs, "sin_cursiva", "advertencia", r["texto"],
               "Pon en cursiva el nombre de la revista y el volumen, o el título del libro.", R)

    citas = [c for c in extraer_citas(cuerpo) if normal(c["autores"]).split()[:1] and
             normal(c["autores"]).split()[0] not in NO_AUTORES and not c["autores"].isupper()]
    citadas = set()
    for c in citas:
        candidatas = [r for r in refs if _coincide(c["autores"], r)]
        mismas = [r for r in candidatas if r["anio"].rstrip("abcdefgh") == c["anio"].rstrip("abcdefgh") and
                  (r["anio"] == c["anio"] or not c["anio"][-1:].isalpha())]
        if mismas:
            r = mismas[0]
            citadas.add(r["texto"])
            if "et al" in c["autores"] and r["n_autores"] <= 2:
                _h(hs, "et_al_innecesario", "advertencia", c["texto"],
                   f"La obra tiene {r['n_autores']} autor(es): nombra a todos en lugar de «et al.».", T)
            if "et al" not in c["autores"] and r["n_autores"] >= 3:
                _h(hs, "falta_et_al", "advertencia", c["texto"],
                   "Con 3 o más autores usa «et al.» desde la primera cita.", T)
            if r["n_autores"] == 2 and "et al" not in c["autores"] and not re.search(r"\s(y|&)\s", c["autores"]):
                _h(hs, "dos_autores", "advertencia", c["texto"], "Con dos autores nombra a ambos.", T)
        elif candidatas:
            _h(hs, "anio_distinto", "error", c["texto"],
               f"El año no coincide con la referencia ({candidatas[0]['anio']}); corrige uno de los dos.", T)
        else:
            _h(hs, "cita_sin_referencia", "advertencia", c["texto"],
               "Agrega la referencia a la lista o revisa el apellido (puede ser falsa alarma).", T)
        if re.search(r"\s&\s", c["autores"]) and c["forma"] == "narrativa":
            _h(hs, "ampersand_en_texto", "advertencia", c["texto"], "En el texto en español se escribe «y», no «&».", T)
    for r in refs:
        if r["texto"] not in citadas:
            _h(hs, "referencia_sin_cita", "error", r["texto"], "Cítala en el texto o elimínala de la lista.", R)

    vistos, unicos = set(), []
    for h in hs:
        k = (h["tipo"], h["fragmento"])
        if k not in vistos:
            vistos.add(k)
            unicos.append(h)
    info = {"referencias": len(refs), "citas": len(citas), "referencias_citadas": len(citadas)}
    return unicos, info


def _entero(v):
    try:
        return int(v) if v not in (None, "") else None
    except (TypeError, ValueError):
        return None


def analizar(datos, desde=None, hasta=None):
    parrafos, tablas = leer_docx(io.BytesIO(datos))
    hallazgos, info = verificar(parrafos, tablas, _entero(desde), _entero(hasta))
    errores = sum(h["severidad"] == "error" for h in hallazgos)
    resumen = {**info, "errores": errores, "advertencias": len(hallazgos) - errores}
    lineas = ["VERIFICACIÓN APA 7", "",
              f"Referencias: {info['referencias']} · Citas: {info['citas']} · Citadas: {info['referencias_citadas']}",
              f"Errores: {errores} · Advertencias: {resumen['advertencias']}", ""]
    for h in hallazgos:
        lineas += [f"[{h['severidad'].upper()}] {h['tipo']} — {h['ubicacion']}",
                   f"  Fragmento: {h['fragmento']}", f"  Sugerencia: {h['sugerencia']}", ""]
    informe = base64.b64encode("\n".join(lineas).encode("utf-8")).decode()
    return {"aprobado": errores == 0, "resumen": resumen, "hallazgos": hallazgos,
            "informe": {"nombre": "informe_apa.txt", "mime": "text/plain; charset=utf-8", "base64": informe}}
