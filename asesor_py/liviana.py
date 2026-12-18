"""Versión liviana de un .docx para el sistema de similitud: sin imágenes, dibujos ni fuentes incrustadas.

Conserva texto, tablas, ecuaciones y cuadros de texto. Trabaja sobre el zip en memoria (sin Word).
"""
import base64
import io
import posixpath
import re
import zipfile

from lxml import etree

# Sin entidades, red ni árboles gigantes: evita XXE y billion laughs.
_PARSER = etree.XMLParser(resolve_entities=False, no_network=True, huge_tree=False, load_dtd=False)

W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
R_NS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
REL = "{http://schemas.openxmlformats.org/package/2006/relationships}"
CT = "{http://schemas.openxmlformats.org/package/2006/content-types}"
PESADOS = re.compile(r"^word/(media|fonts|embeddings)/")
PARTES_CON_DIBUJOS = re.compile(r"^word/(document|header\d*|footer\d*|footnotes|endnotes)\.xml$")
MIME_DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"


def _rels_de(parte):
    d, f = posixpath.split(parte)
    return posixpath.join(d, "_rels", f + ".rels")


def _ids_usados(xml):
    return {v for el in xml.iter() for k, v in el.attrib.items() if k.startswith("{" + R_NS + "}")}


def aligerar(datos):
    zin = zipfile.ZipFile(io.BytesIO(datos))
    archivos = {n: zin.read(n) for n in zin.namelist()}
    quitadas = 0

    for nombre in list(archivos):
        es_dibujo, es_fuentes, es_ajustes = (PARTES_CON_DIBUJOS.match(nombre), nombre == "word/fontTable.xml",
                                             nombre == "word/settings.xml")
        if not (es_dibujo or es_fuentes or es_ajustes):
            continue
        xml = etree.fromstring(archivos[nombre], _PARSER)
        if es_dibujo:
            for el in list(xml.iter(W + "drawing", W + "pict")):
                if el.getparent() is not None and next(el.iter(W + "txbxContent"), None) is None:
                    el.getparent().remove(el)
                    quitadas += 1
        etiquetas = ({W + t for t in ("embedRegular", "embedBold", "embedItalic", "embedBoldItalic")} if es_fuentes
                     else {W + "embedTrueTypeFonts", W + "embedSystemFonts", W + "saveSubsetFonts"} if es_ajustes
                     else set())
        for el in [e for e in xml.iter() if e.tag in etiquetas]:
            el.getparent().remove(el)
        archivos[nombre] = etree.tostring(xml, xml_declaration=True, encoding="UTF-8", standalone=True)

        rels = _rels_de(nombre)
        if rels in archivos:
            usados = _ids_usados(xml)
            rx = etree.fromstring(archivos[rels], _PARSER)
            base = posixpath.dirname(nombre)
            for rel in list(rx):
                destino = posixpath.normpath(posixpath.join(base, rel.get("Target", "")))
                if rel.get("TargetMode") != "External" and PESADOS.match(destino) and rel.get("Id") not in usados:
                    rx.remove(rel)
            archivos[rels] = etree.tostring(rx, xml_declaration=True, encoding="UTF-8", standalone=True)

    # Solo se borran los medios a los que ya no apunta ninguna relación.
    referenciados = set()
    for n, b in archivos.items():
        if n.endswith(".rels"):
            base = posixpath.dirname(posixpath.dirname(n))
            for rel in etree.fromstring(b, _PARSER):
                if rel.get("TargetMode") != "External":
                    referenciados.add(posixpath.normpath(posixpath.join(base, rel.get("Target", ""))).lstrip("/"))
    for n in [n for n in archivos if PESADOS.match(n) and n not in referenciados]:
        del archivos[n]
    ct = etree.fromstring(archivos["[Content_Types].xml"], _PARSER)
    for o in list(ct.iter(CT + "Override")):
        if o.get("PartName", "").lstrip("/") not in archivos:
            ct.remove(o)
    archivos["[Content_Types].xml"] = etree.tostring(ct, xml_declaration=True, encoding="UTF-8", standalone=True)

    salida = io.BytesIO()
    with zipfile.ZipFile(salida, "w", zipfile.ZIP_DEFLATED) as zout:
        zout.writestr("[Content_Types].xml", archivos.pop("[Content_Types].xml"))
        for n, b in archivos.items():
            zout.writestr(n, b)
    b = salida.getvalue()
    return {"bytes_antes": len(datos), "bytes_despues": len(b),
            "reduccion_pct": round(100 * (1 - len(b) / len(datos)), 1) if datos else 0.0,
            "imagenes_quitadas": quitadas,
            "archivo": {"nombre": "documento_liviano.docx", "mime": MIME_DOCX, "base64": base64.b64encode(b).decode()}}
