# Bio·Lab 1r ESO

Laboratoris 3D interactius de **Biologia i Geologia · 1r d'ESO**, en català.
Fets amb three.js, sense servidor: cada laboratori és un únic fitxer HTML. Motor reaprofitat de [Medi·Lab 3D](https://github.com/PedroMurias/medi-lab-3d).

## Laboratoris previstos (`labs/`)

| Fitxer | Unitat |
|---|---|
| `univers.html` | 1 · La Terra a l'Univers |
| `geosfera.html` | 2 · La geosfera |
| `atmosfera.html` | 3 · L'atmosfera i la hidrosfera |
| `biosfera.html` | 4 · La biosfera |
| `microbis.html` | 5 · Moneres, protoctists i fongs |
| `plantes.html` | 6 · Les plantes |
| `invertebrats.html` | 7 · Els animals invertebrats |
| `vertebrats.html` | 8 · Els animals vertebrats |

`index.html`: laboratori central 3D (ala «El planeta» i ala «La vida», arbre de la vida al centre) amb una porta per tema.

## Estat
- Laboratori central 3D: fet (entrada amb compte d'Explora simulada, carnet de segells, botó per amagar els panells).
- **T4 · La biosfera: complet** (`labs/t4/`)
  - `index.html`: menú de la unitat amb els 3 segells.
  - `esquemes.html`: 4 esquemes que es descobreixen tocant cada caixa.
  - `jocs.html`: 12 estacions amb les 144 preguntes del banc d'Explora (`data/t4.json`).
  - `sala1.html` microscopi · `sala2.html` cèl·lula (3D) · `sala3.html` energia · `sala4.html` arbre de la vida. Cada sala té un repte; amb 3 de 4 es guanya el segell Lab 3D.
- Banc de preguntes: `python3 tools/parse_bank.py <fitxer.md> <unitat> data/tN.json`.
- three.js inclòs a `lib/three` (no depèn de cap CDN).

## Compilar
Els labs es generen a partir de `src/labs/*.src.html` + mòduls compartits de `src/shared/`:

```bash
python3 tools/build_labs.py <lab>
```
