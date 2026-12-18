"""Matriz de decisión ponderada con sensibilidad, Excel y ADR; adaptada de matriz_decision.py del plugin."""
import base64
import io
import re
from datetime import date

import docx
from openpyxl import Workbook
from openpyxl.styles import Font

from .seguridad import ErrorAPI

DOI = re.compile(r"10\.\d{4,9}/\S+")
VARIACION = 0.20
MIN_ALTERNATIVAS = 3
MAX_ALTERNATIVAS, MAX_CRITERIOS = 20, 20


def _validar(d):
    e = []
    crit, alts = d.get("criterios"), d.get("alternativas")
    if not isinstance(crit, list) or not crit or not isinstance(alts, list):
        raise ErrorAPI(422, "Se requieren las listas «criterios» y «alternativas».")
    if len(crit) > MAX_CRITERIOS or len(alts) > MAX_ALTERNATIVAS:
        raise ErrorAPI(422, f"Máximo {MAX_CRITERIOS} criterios y {MAX_ALTERNATIVAS} alternativas.")
    try:
        total = sum(float(c["peso"]) for c in crit)
        ids = [str(c["id"]) for c in crit] + [str(a["id"]) for a in alts]
        [str(x["nombre"]) for x in crit + alts]
    except (KeyError, TypeError, ValueError):
        raise ErrorAPI(422, "Cada criterio necesita id, nombre y peso; cada alternativa, id y nombre.")
    if len(set(ids)) != len(ids):
        e.append("Hay identificadores repetidos.")
    if abs(total - 100) > 1e-6:
        e.append(f"Los pesos suman {total:g}; deben sumar 100.")
    if len(alts) < MIN_ALTERNATIVAS:
        e.append(f"Se necesitan al menos {MIN_ALTERNATIVAS} alternativas.")
    for a in alts:
        for c in crit:
            celda = (a.get("puntajes") or {}).get(c["id"])
            nombre = f"{a['nombre']} × {c['nombre']}"
            if not isinstance(celda, dict):
                e.append(f"{nombre}: sin puntaje.")
                continue
            v = celda.get("valor")
            if isinstance(v, bool) or not isinstance(v, (int, float)) or not 1 <= v <= 5:
                e.append(f"{nombre}: el puntaje debe estar entre 1 y 5.")
            if not DOI.search(str(celda.get("fuente", ""))):
                e.append(f"{nombre}: la fuente debe incluir un DOI (10.xxxx/...).")
    if e:
        raise ErrorAPI(422, " ".join(e))


def _puntajes(d, pesos):
    return {a["id"]: sum(pesos[c] * a["puntajes"][c]["valor"] for c in pesos) / 100 for a in d["alternativas"]}


def _sensibilidad(d, base, g0):
    cambios = []
    for cid in base:
        for f in (1 - VARIACION, 1 + VARIACION):
            nuevo = dict(base)
            nuevo[cid] = base[cid] * f
            resto = sum(v for k, v in base.items() if k != cid)
            if resto:
                for k in nuevo:
                    if k != cid:
                        nuevo[k] = base[k] * (100 - nuevo[cid]) / resto
            p = _puntajes(d, nuevo)
            g = max(p, key=p.get)
            if g != g0:
                cambios.append({"criterio": cid, "variacion_pct": round((f - 1) * 100), "nueva_ganadora": g})
    return cambios


def _celda(v):
    """Neutraliza inyección de fórmulas: openpyxl guarda como fórmula todo texto que empieza con '='."""
    v = str(v)
    return "'" + v if v[:1] in ("=", "+", "-", "@", "\t", "\r") else v


def _b64(b, nombre, mime):
    return {"nombre": nombre, "mime": mime, "base64": base64.b64encode(b).decode()}


def calcular(d):
    _validar(d)
    base = {c["id"]: float(c["peso"]) for c in d["criterios"]}
    p = _puntajes(d, base)
    nombres = {a["id"]: a["nombre"] for a in d["alternativas"]}
    ranking = sorted(d["alternativas"], key=lambda a: (-p[a["id"]], a["nombre"]))
    filas = [{"id": a["id"], "nombre": a["nombre"], "puntaje": round(p[a["id"]], 3)} for a in ranking]
    g = filas[0]
    cambios = _sensibilidad(d, base, g["id"])
    decision = str(d.get("decision", "Decisión tecnológica"))[:200]

    wb = Workbook()
    ws = wb.active
    ws.title = "Matriz"
    ws.append([_celda(decision)])
    ws["A1"].font = Font(bold=True)
    ws.append(["Alternativa"] + [_celda(f"{c['nombre']} ({c['peso']:g} %)") for c in d["criterios"]] + ["Puntaje (sobre 5)"])
    for a in ranking:
        ws.append([_celda(a["nombre"])] + [a["puntajes"][c["id"]]["valor"] for c in d["criterios"]] + [round(p[a["id"]], 3)])
    fu = wb.create_sheet("Fuentes")
    fu.append(["Alternativa", "Criterio", "Puntaje", "Fuente"])
    for a in d["alternativas"]:
        for c in d["criterios"]:
            celda = a["puntajes"][c["id"]]
            fu.append([_celda(a["nombre"]), _celda(c["nombre"]), celda["valor"], _celda(str(celda["fuente"])[:500])])
    xb = io.BytesIO()
    wb.save(xb)

    adr = docx.Document()
    adr.add_heading(f"ADR: {decision}", 1)
    adr.add_paragraph(f"Fecha: {date.today().isoformat()} · Estado: Aceptada")
    adr.add_heading("Decisión", 2)
    adr.add_paragraph(f"Se elige {g['nombre']} con un puntaje ponderado de {g['puntaje']} sobre 5.")
    adr.add_heading("Alternativas evaluadas", 2)
    t = adr.add_table(rows=1, cols=2)
    t.rows[0].cells[0].text, t.rows[0].cells[1].text = "Alternativa", "Puntaje"
    for f in filas:
        r = t.add_row().cells
        r[0].text, r[1].text = f["nombre"], str(f["puntaje"])
    adr.add_heading("Criterios", 2)
    for c in d["criterios"]:
        adr.add_paragraph(f"{c['nombre']}: {c['peso']:g} %", style="List Bullet")
    adr.add_heading("Análisis de sensibilidad", 2)
    adr.add_paragraph("La ganadora se mantiene al variar cada peso ±20 %." if not cambios else
                      "Decisión sensible: " + "; ".join(
                          f"con {c['criterio']} {c['variacion_pct']:+d} % gana {nombres[c['nueva_ganadora']]}"
                          for c in cambios) + ".")
    adr.add_heading("Consecuencias", 2)
    adr.add_paragraph(f"El proyecto adopta {g['nombre']}; las alternativas descartadas quedan documentadas en la matriz.")
    ab = io.BytesIO()
    adr.save(ab)

    return {"ganadora": g, "top3": filas[:3], "ranking": filas, "estable": not cambios, "sensibilidad": cambios,
            "excel": _b64(xb.getvalue(), "matriz_decision.xlsx",
                          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"),
            "adr": _b64(ab.getvalue(), "ADR.docx",
                        "application/vnd.openxmlformats-officedocument.wordprocessingml.document")}
