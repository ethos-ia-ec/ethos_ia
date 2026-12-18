import json
from http.server import BaseHTTPRequestHandler
from urllib.parse import parse_qs, urlparse

from . import seguridad


def crear_handler(logica, cuerpo="docx"):
    """Clase handler de Vercel: POST con Bearer, ≤4 MB, cuerpo .docx crudo o JSON; logica(datos, query) -> dict."""

    class Handler(BaseHTTPRequestHandler):
        def _responder(self, status, datos):
            b = json.dumps(datos, ensure_ascii=False).encode("utf-8")
            self.send_response(status)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Content-Length", str(len(b)))
            if status == 405:
                self.send_header("Allow", "POST")
            self.end_headers()
            self.wfile.write(b)

        def _no_permitido(self):
            self._responder(405, {"error": "Método no permitido. Usa POST."})

        do_GET = do_PUT = do_DELETE = do_PATCH = do_HEAD = _no_permitido

        def do_POST(self):
            try:
                try:
                    largo = int(self.headers.get("Content-Length", "0"))
                except ValueError:
                    raise seguridad.ErrorAPI(400, "Cabecera Content-Length inválida.")
                if largo > seguridad.MAX_BYTES:
                    self.close_connection = True  # no se lee el cuerpo excesivo
                    raise seguridad.ErrorAPI(413, "El archivo supera el máximo de 4 MB.")
                if largo <= 0:
                    raise seguridad.ErrorAPI(400, "No se recibió ningún contenido.")
                # Se lee el cuerpo antes de responder 401: cerrar con datos sin leer provoca RST (ConnectionError) en el cliente.
                datos = self.rfile.read(largo)
                auth = self.headers.get("Authorization", "")
                if not auth.startswith("Bearer ") or not auth[7:].strip():
                    raise seguridad.ErrorAPI(401, "Falta la sesión. Inicia sesión para usar esta herramienta.")
                seguridad.validar_token(auth[7:].strip())
                if cuerpo == "json":
                    try:
                        datos = json.loads(datos.decode("utf-8"))
                    except (UnicodeDecodeError, ValueError):
                        raise seguridad.ErrorAPI(400, "El cuerpo debe ser JSON válido.")
                    if not isinstance(datos, dict):
                        raise seguridad.ErrorAPI(400, "El cuerpo debe ser un objeto JSON.")
                else:
                    seguridad.validar_docx(datos)
                query = {k: v[0] for k, v in parse_qs(urlparse(self.path).query).items()}
                self._responder(200, logica(datos, query))
            except seguridad.ErrorAPI as e:
                self._responder(e.status, {"error": e.mensaje})
            except Exception:
                self._responder(500, {"error": "Ocurrió un error al procesar el documento."})

        def log_message(self, *args):
            pass

    return Handler
