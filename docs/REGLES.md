# Bio·Lab — Reglas visuales y de interacción (resumen para construir)

Documento completo y editable: https://claude.ai/artifact/5z1khPkZBSB4BeougXwRPd

1. Realista, nunca plano: 3D con volumen, luz HDR, sombras (también de contacto) y textura de grano.
2. Una cosa clara cada vez: un objeto protagonista, una frase, una acción.
3. Con las manos: al menos una actividad de arrastrar o girar por sala; tornillos y mandos en círculo.
4. Situación reconocible: nada de órganos flotando sin contexto; cortes o cuerpos transparentes para ver por dentro.
5. Poco texto, nunca tapando: una tarjeta abajo (fase y paso, instrucción con verbo, explicación tras actuar en 2 frases como máximo, botón); panel solo en Observa.
6. Móvil vertical primero (390×844); las escenas anchas se alejan hasta caber enteras.

Estructura fija: portada con 4 tarjetas; fases Mira, Fes, Comprova (3 preguntas de Explora, 2 aciertos = sello) y Observa; navegación libre entre fases.
Colores: turquesa = acción, amarillo = «Toca» o «Arrossega», verde = acierto, rojo = error.
Moléculas de bolas y barras (C negro, O rojo, H blanco); flujos con flechas 3D animadas, nunca nubes de puntos; como máximo 4 etiquetas en pantalla.
Errores siempre con el motivo concreto. Zona de toque de al menos 44 px. Enlaces con `?v=` nuevo.

## Motor comú de sales (lib/room.js)

Totes les sales noves (T1-T3, T5-T8) fan servir `room()`:
- cada sala és `salaN.html` (generat amb `tools/mkhtml.py`) + `salaN.js`;
- la sala defineix l'escena 3D, `INFO` de cada part i les llistes `R.mira`, `R.fes`, `R.quiz` i `R.obs`;
- tipus de pas: `tap` (tocar parts), `sort` (arrossegar a safates), `drag` (portar un objecte a un lloc), `choice` (botons), `order` (tocar en ordre), `slider` (lliscador amb objectiu) i `custom`;
- models compartits: `lib/microbes.js`, `lib/space.js`, `lib/geo.js`, `lib/plants.js`, `lib/animals.js`.
- Esquemes: `tools/esq_data.py` + `tools/mkesq.py` (plantilla del T4).
