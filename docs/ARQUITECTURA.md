# Arquitectura

Web estática sin servidor. React 19, TypeScript, Vite 8, Tailwind 4, `motion` para animar y Vitest.

## Mapa

```
src/
  App.tsx            Navegación, orden de escenas y conexión con el motor
  types.ts           Modelo de datos, comentado campo por campo
  storage.ts         Guardar, cargar, validar, importar y exportar
  index.css          Tokens de color, letra y clases especiales
  game/              Motor puro, sin React
    constants.ts       Todos los números de balance
    engine.ts          Crear, cumplir, mover, cancelar, ausencia
    hearts.ts          Corazones, retraso y barra
    show.ts            Cierre semanal y ranking
    startup.ts         Escenas al abrir
    reaction.ts        Qué texto toca; reactionCopy.ts son las frases neutras
    voices.ts          Frases de cada temperamento
    memory.ts          Recuerdos y ritmo para repetir una cita
    comeback.ts        El regreso: cuándo sale, quién recibe y qué cuenta
    dates.ts           Fechas AAAA-MM-DD, por día
  ui/
    look.ts            Qué capas arman cada dibujo
    citas.ts           Letreros y mensajes de casa y chat
    components/        Piezas compartidas
    camera/            Planos: Camera.tsx los dibuja, framing.ts hace el encuadre, meetShots.tsx es "conocerlo"
    onboarding/        Tutorial: lista de planos en OnboardingFlow; script.ts es el guion
    screens/           Una pantalla por archivo
  assets/look/       Capas exportadas y layout.json (generado, no editar a mano)
  assets/casa/       Casa y cuartos (generado)
art/                 Scripts de arte. Ver ARTE.md
```

Una pantalla nueva se agrega al tipo `Screen` de `App.tsx`. No hay router ni URLs por pantalla.

## Cómo fluye un cambio

La pantalla llama a `App`, `App` llama a una función del motor con el estado y la fecha, y recibe un estado nuevo. Cada cambio se guarda solo en `localStorage`.

## Partidas guardadas

Todo vive en una sola llave: `habit-dating-sim:state`. **Hay una partida real en el celular de Hector. Romperla es la peor falla posible.** Si la validación falla, `loadState` arranca una partida vacía.

Para agregar un campo:

1. Hazlo opcional en `types.ts`, o dale valor por defecto en `normalizeLoaded`.
2. En `storage.ts`, acepta que falte y rechaza que venga mal.
3. **No subas `SCHEMA_VERSION`.** Subirlo invalida las partidas y los respaldos existentes, salvo que escribas antes la migración.
4. Agrega una prueba en `storage.test.ts` que cargue una partida sin el campo.

## Publicar

Un push a `master` dispara `.github/workflows/`, que compila y publica en GitHub Pages. El workflow **no corre pruebas ni lint**: córrelos antes.

La app es una PWA (`vite-plugin-pwa`, en `vite.config.ts`). Guarda todo para uso sin internet y se actualiza sola, así que un cambio puede verse hasta la segunda apertura.

Para confirmar una publicación: revisa que el workflow terminó bien y que la página en línea responde.

## Probar en el navegador

- Tamaños: 390x844 y 360x620. En el chico, el botón de cumplir tiene que verse sin bajar.
- Para forzar escenas, edita la llave de `localStorage` y recarga. `http://localhost` y `http://[::1]` guardan partidas distintas: usa una para no pisar la otra.
- El service worker no corre con `npm run dev`. Para probar sin internet: `npm run build`, `npm run preview`, abre, apaga el servidor y recarga.

## Git

- En la compu donde se clonó no hay autor configurado. Usa la misma identidad `noreply` de los commits anteriores (`git log -1 --format=%ae`), nunca el correo personal.
- `gh` no está instalado ahí.

## Cámara

Un plano (`Shot`) dice qué se ve, desde dónde y hacia dónde se mueve. Cambiar de `id` es un corte. Los encuadres se escriben para una pantalla de 390x720 y `framing.ts` los adapta. Un plano con `controls` espera al jugador; sin ellos avanza solo tras `lasts` o con un toque. Con movimiento reducido, todo avanza a mano.
