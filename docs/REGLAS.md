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

## El regreso

Código: `src/game/comeback.ts`.

- **Cuándo:** tras 5 días o más sin abrir la app. Cuenta aperturas, no citas.
- **Quién recibe:** uno solo, el que lleva más tiempo sin cita.
- **Qué pasa:** cuenta tres anécdotas y propone 5 minutos para hoy, fácil. Con 3 citas pendientes no propone nada.
- **Si alguien bajó de nivel o se fue,** sale esa escena y ese día no hay regreso.
- **Ese día no hay cierre de show.** Sale la siguiente vez que se abra la app.
- **No da ni quita corazones,** no detiene el reloj de ausencia y nunca reclama.
- Las anécdotas se alternan en dos tandas, y cada temperamento tiene las suyas.

## Al abrir la app

En este orden: se aplica la ausencia, salen las escenas pendientes o el regreso, luego el cierre de show si toca y al final la casa. Las escenas que quedaron a medias vuelven a salir.

## Textos que reaccionan

`src/game/reaction.ts` elige qué dice cada personaje según su situación. Las frases están en `reactionCopy.ts`. No cambia corazones ni niveles; solo recuerda qué hitos ya mostró.

## Temperamento y memoria

- **Temperamento:** tímido, intenso o bromista. Cambia las frases, nunca los corazones ni los niveles. Las frases están en `src/game/voices.ts`.
- **Cuándo se elige:** en el tutorial, o la primera vez que se entra al cuarto de alguien que no lo tiene.
- **Por qué lo elegiste:** es opcional. A partir de 3 citas cumplidas, el personaje lo menciona.
- **¿Cómo te fue?:** se pregunta después de cumplir. Es opcional y no da corazones. No se pregunta en la boda.
- **Los recuerdos salen un día sí y un día no,** solo cuando todo va en calma. Con una cita vencida, en riesgo o el día de la cita, no aparecen. La memoria nunca se usa para reclamar.
- **¿Repetimos?:** propone la misma cita con la misma dificultad. La fecha sale del ritmo entre las dos últimas, de 1 a 7 días. Sin historia, 2 días. Respeta el tope de citas pendientes.
