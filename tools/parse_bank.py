"""Converteix el banc de preguntes d'Explora (markdown) a JSON per unitat.
Ús: python3 parse_bank.py fitxer.md num_unitat sortida.json
"""
import re, json, sys

src, unit, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]
lines = open(src, encoding='utf-8').read().split('\n')

# localitzar la unitat
start = end = None
for i, l in enumerate(lines):
    if l.startswith(f'## Unidad {unit}:'):
        start = i
    elif start is not None and l.startswith('## Unidad '):
        end = i; break
block = lines[start:end]

data = {'unitat': unit, 'titol': block[0].split(':', 1)[1].strip(), 'estacions': []}
comp = None; est = None; cur = []

def flush():
    global cur
    if cur and est is not None:
        q = parse_q(cur)
        if q: est['preguntes'].append(q)
    cur = []

def table(ls):
    t = None
    for l in ls:
        s = l.strip()
        if s.startswith('Tabla:'):
            t = {'cap': [c.strip() for c in s[6:].split('|')], 'files': []}
        elif t is not None and s.startswith('·') and '|' in s:
            t['files'].append([c.strip() for c in s[1:].split('|')])
    return t

def opts(s):
    parts = [p.strip() for p in s.split('; ')]
    ok = [p.replace(' ✔', '').strip() for p in parts if p.endswith('✔')]
    return [p.replace(' ✔', '').strip() for p in parts], (ok[0] if ok else None)

def alts(s):
    # respostes alternatives separades per coma (vigilant els decimals: 1,3)
    s = s.strip()
    if re.fullmatch(r'\d+,\d+', s): return [s, s.replace(',', '.')]
    out = []
    for p in re.split(r',\s+', s):
        p = p.strip()
        if p: out.append(p)
    ext = []
    for p in out:
        ext.append(p)
        if re.fullmatch(r'\d+,\d+', p): ext.append(p.replace(',', '.'))
        if re.fullmatch(r'\d+\.\d+', p): ext.append(p.replace('.', ','))
    return ext

def sub_items(ls, num):
    items = []; curi = None
    for l in ls:
        s = l.strip()
        m = re.match(rf'{num}\.([a-z])\)\s*(.*)', s)
        if m:
            curi = {'enunciat': m.group(2)}; items.append(curi); continue
        if curi is None: continue
        if s.startswith('Opciones:'):
            curi['opcions'], curi['correcta'] = opts(s[9:])
        elif s.startswith('Respuesta correcta:') and 'opcions' not in curi:
            curi['respostes'] = alts(s.split(':', 1)[1])
        elif s.startswith('Respuesta correcta:'):
            curi['correcta'] = s.split(':', 1)[1].strip()
        elif s.startswith('Explicación:'):
            curi['explicacio'] = s.split(':', 1)[1].strip()
    for it in items:
        it['tipus'] = 'test' if 'opcions' in it else 'oberta'
    return items

def parse_q(ls):
    head = ls[0].strip()
    m = re.match(r'(\d+)\.\s+(.*)', head)
    num, h = m.group(1), m.group(2).strip()
    body = [l.strip() for l in ls[1:]]
    get = lambda k: next((b.split(':', 1)[1].strip() for b in body if b.startswith(k)), None)
    expl = get('Explicación:')
    tab = table(ls[1:])
    q = {'n': int(num)}
    if tab: q['taula'] = tab
    if h.startswith('Texto:') or h.startswith('Problema por pasos:'):
        intro = []
        for b in body:
            if re.match(rf'{num}\.[a-z]\)', b) or b.startswith('Tabla:') or b.startswith('·'): break
            intro.append(b)
        q.update(tipus='passos', text=' '.join(intro).strip(), items=sub_items(ls[1:], num),
                 lectura=h.startswith('Texto:'))
        return q
    if h.startswith('Relaciona las parejas'):
        q.update(tipus='parelles', enunciat='Relaciona les parelles',
                 parelles=[[x.strip() for x in b[1:].split('↔')] for b in body if b.startswith('·') and '↔' in b])
        return q
    if '(clasificar)' in h:
        grups = []
        for b in body:
            if b.startswith('·') and ':' in b and '|' not in b:
                g, items = b[1:].split(':', 1)
                grups.append({'nom': g.strip(), 'items': [x.strip() for x in items.split(', ')]})
        q.update(tipus='classificar', enunciat=h.replace('(clasificar)', '').strip(), grups=grups, explicacio=expl)
        return q
    if '(ordenar)' in h:
        q.update(tipus='ordenar', enunciat=h.replace('(ordenar)', '').strip(),
                 ordre=[x.strip() for x in get('Orden correcto:').split('→')], explicacio=expl)
        return q
    if h.startswith('Frase con error') or 'Frase con error:' in h:
        frase = re.search(r'«(.*)»', h).group(1)
        pi = get('Palabra incorrecta:')
        mal, bona = [x.strip() for x in pi.split('→ Correcta:')]
        pre = h.split('Frase con error:')[0].strip() or 'Toca la paraula incorrecta.'
        q.update(tipus='error', enunciat=pre, frase=frase, mal=mal, bona=bona, explicacio=expl)
        return q
    if h.startswith('Verdadero o falso:'):
        q.update(tipus='vf', enunciat=h.split(':', 1)[1].strip(), correcta=get('Respuesta:') == 'Verdadero', explicacio=expl)
        return q
    if h.startswith('Completa:') or get('Respuesta(s) en orden:'):
        en = h.split(':', 1)[1].strip() if h.startswith('Completa:') else h
        dist = get('Distractores:')
        q.update(tipus='completa', enunciat=en, respostes=[x.strip() for x in get('Respuesta(s) en orden:').split(', ')],
                 distractors=[x.strip() for x in dist.split(', ')] if dist else [], explicacio=expl)
        return q
    if any(b == '(Test)' for b in body):
        o, c = opts(get('Opciones:'))
        q.update(tipus='test', enunciat=h, opcions=o, correcta=c, explicacio=expl)
        return q
    r = get('Respuesta:')
    if r is not None:
        q.update(tipus='oberta', enunciat=h, respostes=alts(r), explicacio=expl)
        return q
    print('NO PARSEJAT:', head, file=sys.stderr)
    return None

for l in block:
    if l.startswith('### Competencia/apartado:'):
        flush(); comp = l.split(':', 1)[1].strip()
    elif l.startswith('#### Estación'):
        flush()
        m = re.match(r'#### Estación «(.*)» \(nivel (\d)\)', l)
        est = {'nom': m.group(1), 'nivell': int(m.group(2)), 'competencia': comp, 'preguntes': []}
        data['estacions'].append(est)
    elif re.match(r'^\d+\.\s', l):
        flush(); cur = [l]
    elif cur:
        if l.strip() == '' and not l.startswith('   '):
            continue
        cur.append(l)
flush()
json.dump(data, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
tot = sum(len(e['preguntes']) for e in data['estacions'])
from collections import Counter
print(data['titol'], len(data['estacions']), 'estacions', tot, 'preguntes', Counter(q['tipus'] for e in data['estacions'] for q in e['preguntes']))
