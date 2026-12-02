#!/usr/bin/env python3
# Ús: addrooms.py tN "Títol1|sub1" "Títol2|sub2" ...  → posa la graella de sales a labs/tN/index.html
import sys, re
u = sys.argv[1]; rooms = [a.split('|') for a in sys.argv[2:]]
p = f'labs/{u}/index.html'; s = open(p).read()
s = s.replace('.lab{opacity:.75}\n', '')
if '.salas{' not in s:
    s = s.replace('.lab{grid-column:1/-1}', '''.lab{grid-column:1/-1}
.salas{display:grid;grid-template-columns:repeat(5,1fr);gap:12px;margin-top:6px}
.sala{display:block;text-decoration:none;color:inherit;border-radius:14px;overflow:hidden;border:1px solid var(--bd);background:#06171a;transition:transform .15s,border-color .15s}
.sala:hover{transform:translateY(-3px);border-color:var(--te)}
.sala img{width:100%;aspect-ratio:16/10;object-fit:cover;display:block;background:#0b2226}
.sala div{padding:10px 12px}
.sala b{display:block;font-size:16px}.sala small{color:var(--mu);font-size:13px}
.sala.done{border-color:var(--gr)}
@media (max-width:820px){.salas{grid-template-columns:1fr 1fr}}''')
grid = '<div class="salas" style="margin-top:14px">\n' + '\n'.join(f'        <a class="sala" id="rs{i+1}" href="sala{i+1}.html"><img src="../../assets/img/{u}_sala{i+1}.jpg" alt=""><div><b>{i+1} · {t}</b><small>{sb}</small></div></a>' for i, (t, sb) in enumerate(rooms)) + '\n      </div>'
s = re.sub(r'<p style="color:var\(--am\);margin:10px 0 0">Les sales 3D d\'aquest tema s\'estan construint\.</p>', grid, s)
s = re.sub(r'<div class="salas" style="margin-top:14px">.*?</div>\n      </div>', grid, s, flags=re.S) if 'class="sala"' in s and grid not in s else s
if 'rs1' in s and "_reptes'" not in s:
    s = s.replace("</script>", f"const rr = get('{u}_reptes', {{}}); for (let i = 1; i <= {len(rooms)}; i++) if (rr['sala' + i]) {{ $('rs' + i).classList.add('done'); $('rs' + i).querySelector('small').textContent = 'Repte superat'; }}\n</script>", 1)
open(p, 'w').write(s)
print('ok', s.count('class="sala"'))
