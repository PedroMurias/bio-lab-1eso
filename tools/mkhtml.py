#!/usr/bin/env python3
# Ús: mkhtml.py tN salaK "Títol"  → labs/tN/salaK.html que carrega salaK.js
import sys
u, s, t = sys.argv[1:4]
open(f'labs/{u}/{s}.html', 'w').write(f'''<!DOCTYPE html>
<html lang="ca"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{u.upper()} · {t} · Bio·Lab 1r ESO</title>
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../../lib/ui.css"><link rel="stylesheet" href="../../lib/guided.css">
<script type="importmap">{{"imports":{{"three":"../../lib/three/three.module.js","three/addons/":"../../lib/three/addons/"}}}}</script>
</head><body class="full"><script type="module" src="{s}.js?v=1"></script></body></html>
''')
