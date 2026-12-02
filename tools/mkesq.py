#!/usr/bin/env python3
import re, sys
sys.path.insert(0, 'tools')
from esq_data import ESQ
tpl = open('labs/t4/esquemes.html').read()
for u, (title, maps) in ESQ.items():
    U = u.upper()
    s = tpl.replace('<title>T4 · Esquemes', f'<title>{U} · Esquemes').replace('← T4 · La biosfera', f'← {U} · {title}').replace('<div class="k">T4 · La biosfera</div>', f'<div class="k">{U} · {title}</div>')
    s = re.sub(r'const MAPS = \[.*?\n\];\n', lambda m: 'const MAPS = ' + maps.strip() + ';\n', s, flags=re.S)
    s = s.replace("'t4_esq'", f"'{u}_esq'").replace("posaSegell('t4'", f"posaSegell('{u}'").replace('del T4!', f'del {U}!')
    open(f'labs/{u}/esquemes.html', 'w').write(s)
    # menú del tema
    p = f'labs/{u}/index.html'; ix = open(p).read()
    ix = ix.replace('<div class="step soon"><span class="n">1</span>', '<a class="step" href="esquemes.html"><span class="n">1</span>')
    ix = ix.replace('<span class="seg" id="s-esq"><i></i>En preparació</span></div>', '<span class="seg" id="s-esq"><i></i>Segell Esquemes</span></a>')
    open(p, 'w').write(ix)
    print(u, 'ok', 'MAPS' in s and maps[:20] in s)
