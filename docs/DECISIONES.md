# Decisiones

Lo más reciente va arriba. Nada se borra: si algo cambia, se marca qué lo reemplazó. Solo entra lo que decidió Hector; lo que propuso Claude y sigue sin su visto bueno está en `PROGRESO.md`.

## 2026-12-22

- **Tutorial con cámara.** Hector aprobó el animatic y pidió explicar el porqué: apego a tus hobbies, claro y sin tecnicismos. Reemplaza a la intro de 7 pantallas de texto.
- **El regreso, sí. "¿Después de qué?", no.** Hector vio el boceto de las dos: "después de que no lo veo, el regreso si". Los 5 días y las anécdotas son propuesta de Claude.
- **Temperamento, memoria y "¿Repetimos?".** Se construyeron junto con el tutorial porque el animatic ya los usa. Las frases de `voices.ts` son propuesta de Claude.
- **Quedan fuera:** monedas, tienda, rachas, minijuegos, más niveles y chat con IA. Ver `PROPUESTA-CARINO.md`.

- **La casa con el celular adentro** es la estructura de la app. Reemplaza al Home de tarjetas. Se descartaron el celular solo (los personajes se vuelven un círculo chiquito) y el programa diario (cansa).
- **El tutorial es tipo reality.**
- **Cierre de show cada semana:** cómo vas, a quién olvidaste, a quién le diste más atención y ranking.
- **Mover una cita una sola vez,** sin costo. Reemplaza a cambiar la fecha pagando la penalización.
- **Cupido sale en grande solo en momentos importantes.**
- **Cupido es el corazón con sombrero** (opción B). Reemplaza al chibi del 2026-12-14, que era demasiado tierno.
- **Vestuario por escena.** El pelo y los accesorios son los del jugador en todas.
- **Dos opciones de todo** como mínimo para arrancar.
- **El jugador viste a su personaje en la app** y define su identidad.
- **El nombre del hobby va en la cara.** Es diseño, no un texto provisional.
- **Personajes blancos, siempre sin rostro.**
- **Publicar como app instalable** y probarla en su celular.

Dependencias que entraron: `@fontsource/jersey-10` (letra pixel) y `vite-plugin-pwa` (instalable y sin internet).

## 2026-06-14

- **Motor de reactividad (P8-a):** los personajes reaccionan con texto. No toca corazones ni niveles.
- **Sensación tipo Duolingo:** botones con relieve, Baloo 2 y confeti solo en nivel y boda.
- **La pérdida es sobria.** Sin fiesta ni rebotes.

## 2026-06-12

- **Derecho de réplica (P4):** una cita vencida espera a que el jugador decida. Reemplaza al fallo automático (D3, 2026-05-31).
- **La fecha mínima es hoy (P5).** Antes era mañana.
- **Las vencidas cuentan para el tope de 3.**

## 2026-06-11

- **Un solo contador de corazones,** con mínimo 0. Reemplaza a la idea de permitir negativos (QA-1 y QA-2, 2026-05-31).
- **El nivel solo baja por ausencia.**
- **El reloj de ausencia nunca para:** cada 21 días baja un nivel.
- **Se puede eliminar a un personaje** cuando sea.
- **El pulido visual es parte del MVP (P3).**

## 2026-05-31

- **Máximo 3 citas pendientes por personaje (D1).**
- **La boda archiva al personaje y libera el lugar (D2).**
- **Sin notificaciones en el MVP (D4).**
- **Crear un personaje es nombrar un hobby.** Los tres lugares son iguales.
- **Si se va en nivel 0, el lugar se libera.**

## Hueco conocido

El código cita specs en `projects/habit-dating-sim/equipo/` (onboarding, reactividad, dirección visual). No están en este repo ni en el vault de esta compu. No los busques: lo que quedó vigente ya está en estos documentos.
