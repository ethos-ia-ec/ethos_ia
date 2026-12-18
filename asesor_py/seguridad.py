import io
import json
import os
import urllib.error
import urllib.request
import zipfile

MAX_BYTES = 4 * 1024 * 1024
MAX_DESCOMPRIMIDO = 50 * 1024 * 1024
MAX_ENTRADAS_ZIP = 2000


class ErrorAPI(Exception):
    def __init__(self, status, mensaje):
        super().__init__(mensaje)
        self.status = status
        self.mensaje = mensaje


def validar_token(token):
    """Valida el JWT contra Supabase Auth; devuelve el usuario o lanza 401."""
    url = os.environ.get("NEXT_PUBLIC_SUPABASE_URL", "").rstrip("/")
    clave = os.environ.get("NEXT_PUBLIC_SUPABASE_ANON_KEY", "")
    if not url or not clave:
        raise ErrorAPI(500, "El servicio de autenticación no está configurado.")
    req = urllib.request.Request(f"{url}/auth/v1/user",
                                 headers={"apikey": clave, "Authorization": f"Bearer {token}"})
    try:
        with urllib.request.urlopen(req, timeout=8) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError:
        raise ErrorAPI(401, "Sesión no válida o vencida. Vuelve a iniciar sesión.")
    except (urllib.error.URLError, TimeoutError, ValueError):
        raise ErrorAPI(503, "No se pudo verificar la sesión. Intenta de nuevo.")


def validar_docx(datos):
    """Comprueba que sea un .docx real y que no sea una bomba zip (no se confía en el tamaño declarado)."""
    try:
        z = zipfile.ZipFile(io.BytesIO(datos))
        nombres = z.namelist()
    except (zipfile.BadZipFile, ValueError, OSError):
        raise ErrorAPI(400, "El archivo no es un documento de Word (.docx) válido.")
    if "word/document.xml" not in nombres:
        raise ErrorAPI(400, "El archivo no es un documento de Word (.docx) válido.")
    if len(nombres) > MAX_ENTRADAS_ZIP:
        raise ErrorAPI(413, "El documento tiene demasiadas partes internas.")
    total = 0
    try:
        for info in z.infolist():
            with z.open(info) as f:
                while bloque := f.read(1024 * 1024):
                    total += len(bloque)
                    if total > MAX_DESCOMPRIMIDO:
                        raise ErrorAPI(413, "El documento descomprimido supera el tamaño permitido.")
    except (zipfile.BadZipFile, OSError, EOFError, RuntimeError):
        raise ErrorAPI(400, "El archivo no es un documento de Word (.docx) válido.")
