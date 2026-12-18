"""Exporta del plugin asesor-proyecto-titulacion-ti las reglas literales de la normativa y las fases 0-6
a data/asesor/ (las usa /academia/asesor). Uso: python scripts/asesor-exportar.py RUTA_DEL_PLUGIN"""
import json, re, sys
from pathlib import Path

plugin, destino = Path(sys.argv[1]), Path(__file__).resolve().parents[1] / 'data' / 'asesor'
ASIG = {'desa': 'DTT', 'REDA': 'RTA', 'pres': 'RTA', 'MATE': 'RTA'}

def fuente(nombre):
    pre, _, resto = nombre.partition('__')
    resto = re.sub(r'(\.(pdf|docx|pptx|xlsx|png))?\.txt$', '', resto)
    return f"{ASIG.get(pre, '')} · {resto.replace('_', ' ').replace('-', ' ')}".strip(' ·')

reglas = []
for linea in (plugin / 'normativa/reglas/reglas.jsonl').read_text(encoding='utf-8').splitlines():
    r = json.loads(linea)
    reglas.append({'id': r['id'], 'fuente': fuente(r['fuente']), 'pagina': r['pagina'], 'cita': r['cita'],
                   'tipo': r['tipo'], 'fase': r['fase'], 'bloqueante': r['prioridad'] == 'bloqueante'})
TILDES = {'Investigacion': 'Investigación', 'Busqueda': 'Búsqueda', 'articulos': 'artículos', 'Presentacion': 'Presentación',
          'Revision': 'Revisión', 'Metodologia': 'Metodología', 'planificacion': 'planificación', 'Diseno': 'Diseño',
          'Diseno': 'Diseño', 'implementacion': 'implementación', 'Linea': 'Línea', 'Codigo': 'Código', 'Auditoria': 'Auditoría',
          'Sustentacion': 'Sustentación', 'Articulo': 'Artículo', 'cientifico': 'científico', 'Guion': 'Guion',
          'Gestion': 'Gestión', 'Instalacion': 'Instalación', 'automatica': 'automática', 'Version': 'Versión',
          'similitud': 'similitud', 'autoria': 'autoría', 'bibliografico': 'bibliográfico', 'tecnico': 'técnico',
          'Prueba': 'Prueba', 'maquina': 'máquina', 'Simulacros': 'Simulacros', 'decisiones': 'decisiones', 'investigacion': 'investigación', 'estres': 'estrés', 'justificacion': 'justificación', 'CI': 'CI/CD', 'CD': ''}
tildes = lambda s: ' '.join(x for x in (TILDES.get(w, w) for w in s.replace('_', ' ').split()) if x)

perfil = json.loads((plugin / 'perfiles/unemi.json').read_text(encoding='utf-8'))
fases = [{'n': f['n'], 'nombre': tildes(f['nombre']),
          'entregables': [tildes(e['id'].split('_', 1)[1]) for e in f['entregables']],
          'humanos': [h['texto'] for h in f.get('humanos', [])]} for f in perfil['fases']]
destino.mkdir(parents=True, exist_ok=True)
(destino / 'reglas.json').write_text(json.dumps(reglas, ensure_ascii=False), encoding='utf-8')
(destino / 'fases.json').write_text(json.dumps(fases, ensure_ascii=False, indent=1), encoding='utf-8')
print(f'{len(reglas)} reglas, {len(fases)} fases')
