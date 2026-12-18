import io
import os
import sys

import docx
import pytest
from docx.shared import Inches

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))


def a_bytes(d):
    b = io.BytesIO()
    d.save(b)
    return b.getvalue()


@pytest.fixture
def docx_apa_con_errores():
    d = docx.Document()
    d.add_heading("Introducción", 1)
    d.add_paragraph("El abandono es un problema (Pérez, 2020). Según Gómez (2019) la deserción crece. "
                    "Además (Ruiz et al., 2021) lo confirma.")
    d.add_heading("Referencias", 1)
    d.add_paragraph("Pérez, J. (2021). Abandono universitario. Revista X, 1(2), 3-4. doi:10.1234/abc")
    d.add_paragraph("Gómez, A. (2019). Deserción. Revista Y, 2(1), 1-9. https://doi.org/10.1/x")
    d.add_paragraph("Alba, B. (2018). Nunca citada. Revista Z, 3(1), 5-6. https://doi.org/10.2/y")
    return a_bytes(d)


@pytest.fixture
def docx_con_imagen():
    from PIL import Image
    img = io.BytesIO()
    Image.frombytes("RGB", (900, 900), os.urandom(900 * 900 * 3)).save(img, "PNG")
    img.seek(0)
    d = docx.Document()
    d.add_paragraph("Texto que debe conservarse.")
    t = d.add_table(rows=1, cols=2)
    t.cell(0, 0).text = "celda A"
    d.add_picture(img, width=Inches(3))
    return a_bytes(d)


@pytest.fixture
def docx_tesis_completa():
    d = docx.Document()
    for titulo, texto in [
        ("Resumen", "Este trabajo predice el abandono con aprendizaje automático (Pérez, 2021)."),
        ("Introducción", "Contexto del problema."),
        ("Objetivos", "Objetivo general: predecir."),
        ("Metodología", "CRISP-DM."),
        ("Resultados", "AUC 0,85."),
        ("Conclusiones", "Se cumplió el objetivo."),
        ("Referencias", "Pérez, J. (2021). Abandono. Revista X, 1(2), 3-4. https://doi.org/10.1/a"),
    ]:
        d.add_heading(titulo, 1)
        d.add_paragraph(texto)
    d.paragraphs[2].insert_paragraph_before("Palabras clave: abandono, predicción, datos")
    return a_bytes(d)


@pytest.fixture
def docx_tesis_incompleta():
    d = docx.Document()
    d.add_heading("Introducción", 1)
    d.add_paragraph("Sin metodología ni conclusiones (Lopez, 2020).")
    d.add_heading("1. Referencias", 1)
    d.add_paragraph("Otra, A. (2019). X. Revista, 1(1), 1. https://doi.org/10.1/b")
    return a_bytes(d)


@pytest.fixture
def matriz_valida():
    def celda(v):
        return {"valor": v, "fuente": "https://doi.org/10.1145/123"}
    return {
        "decision": "Base de datos",
        "criterios": [{"id": "c1", "nombre": "Rendimiento", "peso": 60},
                      {"id": "c2", "nombre": "Costo", "peso": 40}],
        "alternativas": [
            {"id": "pg", "nombre": "PostgreSQL", "puntajes": {"c1": celda(5), "c2": celda(5)}},
            {"id": "my", "nombre": "MySQL", "puntajes": {"c1": celda(4), "c2": celda(4)}},
            {"id": "mg", "nombre": "MongoDB", "puntajes": {"c1": celda(3), "c2": celda(2)}},
            {"id": "sq", "nombre": "SQLite", "puntajes": {"c1": celda(1), "c2": celda(5)}},
        ],
    }
