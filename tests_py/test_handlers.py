import importlib
import json
import threading
import urllib.error
import urllib.request
from http.server import HTTPServer

import pytest

from asesor_py import seguridad


def _validar_falso(token):
    if token != "bueno":
        raise seguridad.ErrorAPI(401, "Sesión no válida.")
    return {"id": "u1"}


@pytest.fixture(params=["asesor_apa", "asesor_liviana", "asesor_coherencia", "asesor_matriz"])
def servidor(request, monkeypatch):
    monkeypatch.setattr(seguridad, "validar_token", _validar_falso)
    mod = importlib.import_module(f"api.{request.param}")
    srv = HTTPServer(("127.0.0.1", 0), mod.handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    yield request.param, f"http://127.0.0.1:{srv.server_address[1]}/api/{request.param}"
    srv.shutdown()


def pedir(url, metodo="POST", datos=b"", token="bueno", tipo="application/octet-stream"):
    h = {"Content-Type": tipo}
    if token:
        h["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(url, data=datos if metodo == "POST" else None, method=metodo, headers=h)
    try:
        with urllib.request.urlopen(req) as r:
            return r.status, json.loads(r.read())
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read())


def cuerpo_valido(nombre, request):
    if nombre == "asesor_matriz":
        return json.dumps(request.getfixturevalue("matriz_valida")).encode(), "application/json"
    fx = {"asesor_apa": "docx_apa_con_errores", "asesor_liviana": "docx_con_imagen",
          "asesor_coherencia": "docx_tesis_completa"}[nombre]
    return request.getfixturevalue(fx), "application/vnd.openxmlformats-officedocument.wordprocessingml.document"


def test_401_sin_token(servidor):
    _, url = servidor
    s, j = pedir(url, token=None, datos=b"x")
    assert s == 401 and "error" in j


def test_401_token_malo(servidor):
    _, url = servidor
    assert pedir(url, token="malo", datos=b"x")[0] == 401


def test_405_get(servidor):
    _, url = servidor
    s, j = pedir(url, metodo="GET")
    assert s == 405 and "error" in j


def test_413(servidor):
    # Se declara un tamaño mayor al límite: el servidor debe rechazar antes de leer el cuerpo.
    import http.client
    from urllib.parse import urlparse
    u = urlparse(servidor[1])
    c = http.client.HTTPConnection(u.hostname, u.port)
    c.putrequest("POST", u.path)
    c.putheader("Authorization", "Bearer bueno")
    c.putheader("Content-Length", str(seguridad.MAX_BYTES + 1))
    c.endheaders()
    r = c.getresponse()
    assert r.status == 413 and "error" in json.loads(r.read())


def test_400_cuerpo_invalido(servidor):
    _, url = servidor
    s, j = pedir(url, datos=b"esto no es docx ni json")
    assert s == 400
    assert "Traceback" not in json.dumps(j)


def test_200(servidor, request):
    nombre, url = servidor
    datos, tipo = cuerpo_valido(nombre, request)
    s, j = pedir(url, datos=datos, tipo=tipo)
    assert s == 200, j
    clave = {"asesor_apa": "hallazgos", "asesor_liviana": "archivo",
             "asesor_coherencia": "secciones", "asesor_matriz": "ganadora"}[nombre]
    assert clave in j


def test_401_con_cuerpo_grande_sin_rst(servidor):
    # Regresión del ConnectionError intermitente: el 401 debe llegar aunque el cuerpo sea grande.
    _, url = servidor
    for _ in range(5):
        assert pedir(url, token=None, datos=b"x" * 1_000_000)[0] == 401
