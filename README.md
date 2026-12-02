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

## Estat del prototip
- Laboratori central 3D: fet (entrada amb compte d'Explora simulada, carnet de segells).
- T4 · Sala 2 «La cèl·lula per dins»: feta (cèl·lula vegetal, animal i bacteri; compara; repte que dona el segell Lab 3D).
- three.js inclòs a `lib/three` (no depèn de cap CDN).

## Estructura de cada lab
1. Esquemes i mapes conceptuals de repàs
2. Jocs (preguntes del banc d'Explora)
3. Laboratori 3D, amb vídeo d'entrada i targetes «Mira-ho de veritat»

## Compilar
Els labs es generen a partir de `src/labs/*.src.html` + mòduls compartits de `src/shared/`:

```bash
python3 tools/build_labs.py <lab>
```
