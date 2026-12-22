# CLAUDE.md: Habit Dating Sim

App personal de Hector. Cada hobby es un personaje que vive en tu casa: le cumples citas o se va.
Cupido conduce todo como si fuera un reality japonés.

**En línea:** https://hectoraraujo-oss.github.io/habit-dating-sim-app/
**Este repo es la única fuente de verdad** del código y de la documentación.

## Arranca así, en este orden

1. `git pull`.
2. Lee `PROGRESO.md`: qué está vivo, qué sigue y qué espera respuesta de Hector.
3. Lee `docs/PRUEBA-HECTOR.md`: lo que reporta al usarla en su celular. Manda sobre el backlog.
4. Según la tarea, lee el documento que toca:

| Vas a tocar | Lee antes |
|---|---|
| Qué es el juego, tono de Cupido, look, pantallas | `docs/PRODUCTO.md` |
| Corazones, niveles, fechas, abandono, show semanal | `docs/REGLAS.md` |
| Código, guardado, publicación, PWA | `docs/ARQUITECTURA.md` |
| Personajes, escenas, Cupido, casa, ícono | `docs/ARTE.md` |
| Algo que parece raro o quieres cambiar | `docs/DECISIONES.md` |

`docs/README.md` es el índice completo y dice qué documentos son solo historia.

## Cómo trabajar con Hector

- **No programa.** Explícale qué se ve y qué hace la app, no cómo está escrita.
- **Español directo, frases cortas, sin em dashes.** En la UI, en los docs y en el chat.
- **Enséñale, no le pidas que revise.** Prueba en el navegador a 390x844 y a 360x620 antes de decir que quedó.
- **Las reglas del juego y el guion de Cupido son decisiones suyas.** Propón, espera su sí y anótalo en `docs/DECISIONES.md`.
- **Publicar requiere su sí.** Un push a `master` publica solo.

## Reglas que no se rompen

1. **Personajes blancos y siempre sin rostro.** En la cara va el nombre del hobby. Nunca ojos ni boca.
2. **Toda regla del juego lleva prueba** en Vitest, en `src/game/`.
3. **El motor es puro.** `src/game/` no toca `localStorage`, ni el reloj, ni React. La fecha entra como parámetro.
4. **No rompas partidas guardadas.** Un campo nuevo es opcional y se rellena en `src/storage.ts`. Ver `docs/ARQUITECTURA.md`.
5. **La pérdida es sobria.** Sin confeti ni rebotes en abandono o cancelación.
6. **El show semanal solo lee.** No da ni quita corazones.
7. **El repo es público.** Nada de datos personales, moodboards ni imágenes fuente. `.gitignore` ya las excluye.
8. **Código en inglés, textos en español.** Dependencias nuevas, solo con justificación en `docs/DECISIONES.md`.

## Comandos

```bash
npm ci            # primera vez
npm run dev       # http://localhost:5173/habit-dating-sim-app/
npm test          # Vitest
npm run lint
npm run build     # tsc + vite + PWA
```

Los tres últimos tienen que pasar antes de publicar.

## Al cerrar la sesión

1. Actualiza `PROGRESO.md`: reemplaza el estado, no apiles. Lo viejo va a `docs/historial/`.
2. Si cambió una regla, el look o la estructura, actualiza su documento en el mismo commit.
3. Si Hector decidió algo, agrégalo a `docs/DECISIONES.md`.
4. Commit y push cuando Hector lo apruebe. Dile claro qué quedó sin subir.
