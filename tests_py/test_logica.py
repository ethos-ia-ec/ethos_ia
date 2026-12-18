import base64
import io
import zipfile

import docx
import openpyxl
import pytest

from asesor_py import apa, coherencia, liviana, matriz, seguridad


# ---------------- seguridad
def test_docx_valido_pasa(docx_apa_con_errores):
    seguridad.validar_docx(docx_apa_con_errores)


@pytest.mark.parametrize("contenido", [b"no es zip", b"PK\x03\x04basura"])
def test_docx_invalido(contenido):
    with pytest.raises(seguridad.ErrorAPI) as e:
        seguridad.validar_docx(contenido)
    assert e.value.status == 400


def test_zip_sin_document_xml():
    b = io.BytesIO()
    with zipfile.ZipFile(b, "w") as z:
        z.writestr("hola.txt", "x")
    with pytest.raises(seguridad.ErrorAPI):
        seguridad.validar_docx(b.getvalue())


def test_zip_bomba():
    b = io.BytesIO()
    with zipfile.ZipFile(b, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("word/document.xml", "<a/>")
        z.writestr("word/media/bomba.bin", b"\0" * (seguridad.MAX_DESCOMPRIMIDO + 1))
    assert len(b.getvalue()) < seguridad.MAX_BYTES
    with pytest.raises(seguridad.ErrorAPI) as e:
        seguridad.validar_docx(b.getvalue())
    assert e.value.status == 413


# ---------------- APA
def test_apa_detecta_errores_conocidos(docx_apa_con_errores):
    r = apa.analizar(docx_apa_con_errores)
    tipos = {h["tipo"] for h in r["hallazgos"]}
    assert {"anio_distinto", "referencia_sin_cita", "doi_formato", "orden_alfabetico"} <= tipos
    for h in r["hallazgos"]:
        assert set(h) == {"tipo", "severidad", "fragmento", "sugerencia", "ubicacion"}
        assert h["severidad"] in ("error", "advertencia")
    assert r["resumen"]["errores"] >= 4
    assert r["aprobado"] is False
    informe = base64.b64decode(r["informe"]["base64"]).decode("utf-8")
    assert "Alba" in informe


# ---------------- versión liviana
def test_liviana_quita_imagen_y_conserva_texto(docx_con_imagen):
    r = liviana.aligerar(docx_con_imagen)
    salida = base64.b64decode(r["archivo"]["base64"])
    assert r["bytes_despues"] < r["bytes_antes"] / 2
    assert r["imagenes_quitadas"] == 1
    d = docx.Document(io.BytesIO(salida))
    assert "Texto que debe conservarse." in [p.text for p in d.paragraphs]
    assert d.tables[0].cell(0, 0).text == "celda A"
    assert not [n for n in zipfile.ZipFile(io.BytesIO(salida)).namelist() if n.startswith("word/media/")]


# ---------------- coherencia
def test_coherencia_documento_completo(docx_tesis_completa):
    r = coherencia.analizar(docx_tesis_completa)
    estados = {s["seccion"]: s["estado"] for s in r["secciones"]}
    assert estados["Estructura"] == "ok"
    assert estados["Citas y referencias"] == "ok"
    assert r["estado_general"] in ("ok", "advertencia")


def test_coherencia_documento_incompleto(docx_tesis_incompleta):
    r = coherencia.analizar(docx_tesis_incompleta)
    estados = {s["seccion"]: s["estado"] for s in r["secciones"]}
    assert estados["Estructura"] == "falla"
    assert estados["Citas y referencias"] == "falla"
    assert estados["Numeración"] == "falla"
    assert r["estado_general"] == "falla"


# ---------------- matriz
def test_matriz_ganadora(matriz_valida):
    r = matriz.calcular(matriz_valida)
    assert r["ganadora"]["id"] == "pg"
    assert [a["id"] for a in r["top3"]] == ["pg", "my", "mg"]
    assert r["top3"][0]["puntaje"] == 5.0
    wb = openpyxl.load_workbook(io.BytesIO(base64.b64decode(r["excel"]["base64"])))
    assert wb.active["A1"].value
    adr = docx.Document(io.BytesIO(base64.b64decode(r["adr"]["base64"])))
    assert any("PostgreSQL" in p.text for p in adr.paragraphs)


def test_matriz_pesos_invalidos(matriz_valida):
    matriz_valida["criterios"][0]["peso"] = 50
    with pytest.raises(seguridad.ErrorAPI) as e:
        matriz.calcular(matriz_valida)
    assert e.value.status == 422
    assert "100" in e.value.mensaje


def test_matriz_puntaje_fuera_de_rango_y_sin_doi(matriz_valida):
    matriz_valida["alternativas"][0]["puntajes"]["c1"] = {"valor": 7, "fuente": "blog"}
    with pytest.raises(seguridad.ErrorAPI) as e:
        matriz.calcular(matriz_valida)
    assert "1 y 5" in e.value.mensaje and "DOI" in e.value.mensaje


def test_excel_sin_inyeccion_de_formulas(matriz_valida):
    import base64, io
    from openpyxl import load_workbook
    from asesor_py import matriz
    matriz_valida["alternativas"][0]["nombre"] = '=HYPERLINK("http://x","y")'
    matriz_valida["decision"] = "+cmd"
    r = matriz.calcular(matriz_valida)
    wb = load_workbook(io.BytesIO(base64.b64decode(r["excel"]["base64"])))
    celdas = [c for ws in wb for fila in ws.iter_rows() for c in fila]
    assert all(c.data_type != "f" for c in celdas)
    assert wb["Matriz"]["A1"].value == "'+cmd"


def test_liviana_no_expande_entidades(docx_con_imagen):
    import io, zipfile
    from asesor_py import liviana
    zin = zipfile.ZipFile(io.BytesIO(docx_con_imagen))
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w") as z:
        for n in zin.namelist():
            b = zin.read(n)
            if n == "word/settings.xml":
                b = b.replace(b"?>", b'?><!DOCTYPE w:settings [<!ENTITY a "AAAAAAAAAA"><!ENTITY b "&a;&a;&a;&a;&a;&a;&a;&a;&a;&a;">]>', 1)
                b = b.replace(b"<w:zoom", b"<w:zoom w:val2=\"&b;\"", 1) if b"<w:zoom" in b else b
            z.writestr(n, b)
    r = liviana.aligerar(out.getvalue())
    import base64
    s = zipfile.ZipFile(io.BytesIO(base64.b64decode(r["archivo"]["base64"]))).read("word/settings.xml")
    assert b"AAAAAAAAAA" not in s
