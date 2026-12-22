# PROGRESO

_Actualizado: 2026-12-22. Este archivo dice dónde estamos hoy. La bitácora anterior está en `docs/historial/`._

## Estado

**Publicada y en prueba.** Hector la está usando en su celular desde el 2026-12-22. Su primer cierre de show sale el domingo 2026-12-27.

Lo que ya funciona:

- Casa de tres pisos como pantalla principal, con cuarto y chat por personaje.
- Vestidor al crear personaje y escenas que lo muestran con su ropa.
- Tutorial con cámara: explica el porqué, conoces a tu personaje y le das su primera cita.
- Temperamento, memoria y "¿Repetimos?" después de cumplir. Publicado el 2026-12-22.
- Cierre de show semanal con ranking, y pestaña Show con álbum de bodas.
- Mover una cita, una sola vez.
- App instalable: ícono, pantalla completa y uso sin internet.
- El regreso: tras 5 días sin abrir la app, un personaje te recibe. Publicado el 2026-12-22.
- 203 pruebas, lint y build limpios al 2026-12-22.

## Lo que sigue

1. **Escuchar la prueba.** Pregúntale a Hector cómo le fue y anótalo en `docs/PRUEBA-HECTOR.md` antes de proponer trabajo.
2. **Corregir lo que salga de ahí.** Tiene prioridad sobre todo el backlog.

## Espera a Hector

- **Frases de los tres temperamentos:** son propuesta de Claude (`src/game/voices.ts`).
- **Guion de Cupido:** las líneas del tutorial y del show son propuesta de Claude. Falta su visto bueno (`src/ui/onboarding/script.ts` y `src/ui/screens/WeeklyShow.tsx`).
- **Respaldo del arte fuente:** los PNG de `art/capas/` viven solo en su compu. Falta que los copie a su nube.

## Backlog

El orden propuesto está en `docs/MAPA-MEJORAS.md`. Falta el sí de Hector.

- **Notificaciones:** hoy los mensajes solo se ven al abrir la app. Requiere un servicio externo, porque la app no tiene servidor.
- **Vida en la casa:** que el personaje reaccione al tocarlo y se mueva según su temperamento.
- **Volver a vestir** a un personaje ya creado.
- **Más opciones de look.** Hoy hay 2 por categoría.
- **Reacciones de Cupido durante el juego** (`src/game/reactionCopy.ts`): son de junio y no tienen la voz de conductor excéntrico.
- **Sincronizar entre dispositivos.** Requiere servidor.

## Problemas conocidos

- **Dependencias:** `npm install` reporta vulnerabilidades. No se han revisado.
- **Código sin uso:** `rescheduleMission` y `levelForHearts` solo los llaman las pruebas. Mover una cita usa `postponeMission`.
- **Celular real:** antes de publicar se revisó en tamaño celular en la compu, no en un teléfono.
