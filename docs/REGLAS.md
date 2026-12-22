# Reglas del juego

Verificadas contra el código el 2026-12-22. Los números viven en `src/game/constants.ts`.

## Corazones

| Dificultad | Cumplir | Cancelar o dejar ir |
|---|---|---|
| Fácil | +5 | -3 |
| Media | +10 | -5 |
| Difícil | +18 | -8 |

- **Cumplir tarde** paga menos: 75% de 1 a 3 días, 50% de 4 a 7 y 25% desde 8. Redondea hacia arriba.
- **Un solo contador** (`heartsTotal`). Baja con penalizaciones y nunca pasa de 0.

## Niveles

| Nivel | Corazones acumulados | Escena |
|---|---|---|
| 1 | 20 | Cena |
| 2 | 60 | Picnic |
| 3 | 140 | Boda |

- Sube un nivel por cita como máximo.
- **Perder corazones no baja de nivel.** Solo la ausencia lo baja.
- **Boda:** queda en el álbum, su piso se libera y sus citas pendientes se cierran sin castigo.

## Citas

- Máximo 3 pendientes por personaje. Las vencidas cuentan.
- Fecha: de hoy a 14 días. El formulario propone 3 días.
- **Vencen por día.** Una cita para hoy vence mañana.
- **Una vencida no se falla sola.** Se queda hasta que el jugador decide: "Sí la hice, tarde" o "Dejarla ir".
- **Mover:** gratis y una sola vez por cita, a mañana, 3 o 7 días. Mover no cuenta como atención.

## Ausencia

El reloj cuenta días desde la última cita cumplida (`inactivitySince`).

- **14 días:** te extraña. A los 18 se ve peor.
- **21 días:** baja un nivel. En nivel 0 se va y libera su piso.
- El reloj no se detiene: 42 días son dos bajadas. Se calcula al abrir la app.
- Bajar de nivel no quita corazones.

## Cierre de show

Código: `src/game/show.ts`.

- Sale cada **domingo** y cubre de domingo a sábado.
- Si no abres ese día, sale la siguiente vez. Tras varias semanas fuera, solo el más reciente.
- **Tabla:** ordena por citas cumplidas y desempata con corazones. Quien no tuvo citas no tiene lugar.
- **Estrella:** el primer lugar. En empate salen todos.
- **En el olvido:** quien no tuvo citas esa semana y lleva más días sin ninguna, con mínimo 4.
- **Solo lee.** No da ni quita corazones.
- El tutorial es el episodio 1, así que el primer cierre es el 2.

## Al abrir la app

En este orden: se aplica la ausencia, salen las escenas pendientes, luego el cierre de show si toca y al final la casa. Las escenas que quedaron a medias vuelven a salir.

## Textos que reaccionan

`src/game/reaction.ts` elige qué dice cada personaje según su situación. Las frases están en `reactionCopy.ts`. No cambia corazones ni niveles; solo recuerda qué hitos ya mostró.
