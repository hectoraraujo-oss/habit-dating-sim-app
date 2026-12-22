# Propuesta: que quieras al personaje

_2026-12-22. Puntos 1 a 4 construidos y publicados. El 5 (vida en la casa) sigue pendiente._

**Pedido de Hector:** mejoras que hagan sentido, sin frankenstein. Un tutorial más visual y emocionante, que explique directo y con más personalidad. "Quiero querer al personaje."

## Diagnóstico (leído en el código)

- El tutorial son 7 pantallas y 171 palabras antes de poder tocar algo que no sea "Seguir".
- El personaje no dice nada en todo el tutorial. Todo lo dice Cupido.
- Todos los personajes comparten las mismas frases (`reactionCopy.ts`). "Pintar" y "Ejercicio" son la misma persona con otra ropa.
- Nadie recuerda nada del jugador: ni por qué empezó ni cómo le fue.

## Filtro

Una mejora entra solo si hace que el personaje se sienta alguien, o quita fricción para cumplirle. Si no hace ninguna de las dos, queda fuera.

## Entra, en este orden

1. **Tutorial jugado.** Siete cuadros donde el personaje aparece en el primero y habla en el segundo. Maqueta: `art/maquetas-ux/tutorial.py`.
2. **Temperamento.** El jugador elige tímido, intenso o bromista. Cambia todas sus frases.
3. **Memoria.** Guarda por qué empezaste (una pregunta en el tutorial) y cómo te fue en cada cita (un toque al cumplir). Lo menciona después.
4. **"¿Repetimos?"** Al cumplir, el personaje propone la siguiente cita y se acepta con un toque. Hoy hay que llenar el formulario cada vez.
5. **Vida en la casa.** Reacciona cuando lo tocas y se mueve distinto según su temperamento. Con el arte actual.

## Dirección de cámara (en rebote, 2026-12-22)

Hector pidió que el tutorial combine primer y segundo plano, con cambios de cámara. **"No agregamos nada hasta que lo rebotemos."**

Boceto en movimiento: `art/maquetas-ux/animatic.py` genera `animatic.html`. 25 planos, unos 70 segundos en automático.

- Sin rostro, la cámara es la expresión: distancia, inclinación, luz y silencio.
- Cortes rápidos para lo divertido, un acercamiento lento para lo íntimo.
- Cada plano dice una sola cosa.
- **Explicación (pedida por Hector el 2026-12-22, le encantó el resto):** después de "¡Shhh!", Cupido grita "¡Corte!" y cuenta el porqué y el cómo: la lista donde los hobbies se olvidan, "Aquí es alguien", y tres pasos (quedan, lo haces, le cuentas). "¡Acción!" regresa a la puerta. Se puede saltar. La versión sin explicación quedó en `animatic-v1.html`.
- El borde de la boina trae píxeles magenta que se notan de cerca. Hay que limpiarlo antes de construir.

## Queda fuera

Monedas y tienda, rachas, minijuegos, niveles 4 y 5, más de tres personajes y chat con IA.

## Espera a la prueba

Notificaciones, volver a vestir y más ropa.

## Cuidados

- La respuesta personal del jugador vive en su celular y entra al respaldo. No se manda a ningún lado.
- Campos nuevos opcionales: hay una partida real en uso. Quien ya tiene personajes elige temperamento la próxima vez que entre a su cuarto.
- La memoria nunca se usa para reclamar.

## Sustento

- Lo que armas tú lo valoras más, si lo terminas: Norton, Mochon y Ariely, 2012, https://dash.harvard.edu/handle/1/12136084
- Contarse cosas personales por turnos genera cercanía entre desconocidos: Aron et al., 1997, https://stafforini.com/docs/Aron%20et%20al%20-%20The%20experimental%20generation%20of%20interpersonal%20closeness.pdf
- Encuesta a 74 jugadores: el apego a personajes de videojuego se reporta como real. Es correlacional: Coulson et al., 2012, https://repository.mdx.ac.uk/item/83q53
- Más de 45,000 jugadores: el tutorial solo aumentó el tiempo de juego en el juego más complejo, y no en los dos simples: Andersen et al., 2012, https://grail.cs.washington.edu/projects/game-abtesting/chi2012/
- Finch pide nombre y rasgos de personalidad de la mascota al inicio. Una crítica dice que su arranque es pesado: Pratt IXD, 2026, https://ixd.prattsi.org/2026/02/design-critique-finch-self-care-pet-ios-app/

Se leyeron resúmenes y resultados de búsqueda, no los estudios completos. No se encontró un estudio que pruebe que la memoria de un personaje genere cariño: esa parte es criterio de diseño.
