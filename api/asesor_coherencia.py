import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from asesor_py import coherencia  # noqa: E402
from asesor_py.http_base import crear_handler  # noqa: E402

class handler(crear_handler(lambda datos, q: coherencia.analizar(datos), cuerpo="docx")):
    pass
