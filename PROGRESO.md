# PROGRESO — Habit Dating Sim

## Estado actual: La casa con el celular adentro + show semanal (2026-12-22). La casa de tres pisos reemplaza al Home; cada personaje tiene su cuarto (`RoomScreen`) y su chat (`ChatScreens`), y las citas se resuelven en `CitaCard` (reemplaza a CompleteMissionScreen). Regla nueva: mover la cita gratis, una sola vez (`postponeMission`). Tutorial contado como episodio 1 de un reality. Cierre de show cada domingo (`src/game/show.ts`, `WeeklyShow`): estrella, quien quedó en el olvido y la tabla; cubre de domingo a sábado, ordena por citas cumplidas y desempata con corazones, y no quita corazones. Pestaña Show: semana en curso, repetición y álbum de bodas. Personajes por capas con vestidor y Cupido corazón. **181 tests verdes, lint y build limpios.** App instalable (PWA con `vite-plugin-pwa`): ícono de Cupido, pantalla completa y uso sin internet. Las imágenes fuente de `art/capas` no se suben al repo. Siguiente: semana de prueba en el celular de Hector y ajustes al guion de Cupido.

## Estado anterior: Arte real de Cupido (6 poses + fondo de la intro). Cupido dejó de ser el recuadro con emoji: ahora es un chibi en pixel art de 64x64 (pelo dorado de rizos, alas blancas, túnica con corazón, paleta rosa de la app), dibujado con el MCP `pixel-art`. Hector aprobó la base con la pose de prueba antes de dibujar el resto. Poses: saludo, explicar, corazon, celebrar, serena (sobria y digna, sin chispas, por la regla 80/20) y despedida. Fondo `fondo-intro.png` (128x128, cielo rosa, nubes y corazones suaves). Conectado en `Cupido.tsx` (punto único) y en `PresenterDialog.tsx` (fondo). **172 tests verdes, lint y build limpios.** NO se tocó git. Hector aprobó cómo se ve en el navegador (2026-12-14). Siguiente: commit/PR cuando Hector lo pida.

## Estado anterior: Fase 4 Ola 6 "feel Duolingo" — Cupido mascota al frente + confeti de hito (P4 + §5). Dos piezas, sin tocar lógica de escenas ni la economía del juego: (A) **Cupido como Duo** — nuevo `src/ui/components/CupidoMascot.tsx` que eleva a Cupido de LÍNEA DE TEXTO a SPRITE reactivo al frente. En CELEBRACIÓN entra con spring (`stiffness 400, damping 16`) + un "bob" idle suave (`y:[0,-4,0]`, ~2s loop) mientras está presente, como Duo. Montado en MissionResultScreen (cuadro de hito grande, pose 'corazon'; bocadillo de celebración R3 con línea de Cupido, pose 'celebrar') y LevelScene (pose 'celebrar', nivel y boda). En PÉRDIDA (AbandonmentScene) entra SOBRIO vía `tone="loss"`: ease-in lento sin overshoot, SIN bob idle, pose 'serena' — consuelo digno, nunca festivo (80/20). `useReducedMotion()` de motion/react: sin spring ni bob. (B) **Confeti de hito** — nuevo `src/ui/confetti.ts` que envuelve canvas-confetti con `disableForReducedMotion:true` en cada llamada y dispara DESPUÉS del pop del sprite (T≈200ms): MEDIO al subir de nivel (~80 partículas, love+primary+blanco, spread 70, una descarga), MÁXIMO en boda (dos descargas escalonadas 0/250ms desde x:0.2 y x:0.8, ~120 c/u, milestone+love+blanco), ENCIMA del heart-burst CSS. Completar misión normal y la PÉRDIDA: CERO confeti (80/20 inviolable). Timers limpiados en cleanup. **172 tests verdes, lint y build limpios.** NO se tocó git. Siguiente: Olas 7-8 (spring de hearts bar, stagger del Home, AnimatePresence) y verificación manual del Director.

## Estado anterior: Fase 4 Ola 5 "feel Duolingo" — la FIRMA (botón 3D + Baloo 2). Dos piezas, sin rediseñar pantallas ni tocar lógica: (A) tipografía Baloo 2 cargada local vía `@fontsource` (pesos 500/600/700/800), `--font-body` y `--font-sans` mapeados a Baloo 2 (chrome redondo, peso base medium), `--radius-card` 0.75rem→1rem; la mono pixel `--font-display` y el pixel art NO se tocan (identidad); (B) botón 3D estilo Duolingo (`src/ui/components/Button.tsx`, `motion.button`): cara primary + borde inferior 3D sólido de 4px (`--shadow-btn-3d`) que colapsa al presionar mientras la cara baja 4px (`whileTap`, spring stiffness 600/damping 20), con variantes primary/secondary/destructive y `useReducedMotion()`. Aplicado como drop-in a TODOS los CTA primarios (LO HICE, Continuar, Crear personaje/misión, Iniciar partida, Empezar, Crear nueva misión); los CTA sobrios de pérdida (Aceptar la pérdida, Entendido de cancelación/abandono) usan `variant="secondary"` sin fiesta y Eliminar usa `variant="destructive"`. **172 tests verdes, lint y build (tsc+vite) limpios.** NO se tocó git. Siguiente: Olas 6-8 (Cupido-Duo + confeti, springs, AnimatePresence) y verificación manual del Director. (La Ola 4 dejó de ser la última visual: la dirección "feel Duolingo" abrió Olas 5-8.)

## Estado anterior: Fase 4 Ola 4 — cohesión fina (última ola de `direccion-visual.md`). Tres piezas, sin rediseñar pantallas: (A) respiración idle MUY sutil del sprite en reposo normal (keyframe `idle-breathe` scale 1->1.015, 4s; prop `idle` del Sprite; el suspiro triste del at-risk tiene prioridad, nunca conviven; aplicada en Home y Perfil); (B) bocadillo reactivo unificado (`ReactiveBubble.tsx`: caja rounded-card + surface-soft, personaje italic, Cupido en --color-love prefijado "Cupido:"; reemplaza el markup repetido en Perfil y MissionResultScreen, mismo contenido de reactionFor); (C) barrido de cohesión a tokens (AbandonmentScene migrada manteniendo fondo oscuro sobrio; CTAs primarios sueltos -> rounded-cta + bg-primary + shadow-cta; corazón ya era --color-love). prefers-reduced-motion colapsa el idle. Sin tests nuevos (piezas visuales); se conservan los 172 tests de la Ola 3. NO se tocó git. Siguiente: verificación manual del Director en navegador (respiración idle sutil que NO choque con at-risk/celebración; bocadillo unificado idéntico en Perfil y resultado; AbandonmentScene migrada).

## Estado anterior: Fase 4 Ola 3 — el clímax del 80% (la celebración mayor). LevelScene cinematográfica (fade-in del fondo + imagen con entrada scale 1.04->1 + título display con pop+glow + burst radial de ~14 corazones desde el centro), variante BODA amplificada en la MISMA pantalla (~21 partículas con 💍/💕, título amber, glow que pulsa 2 veces), y nacimiento de personaje (la card aterriza scale 0.85->1 + latido del sprite al aparecer en el Home, una sola vez). prefers-reduced-motion colapsa a fade simple (sin burst). NO se tocó at-risk/penalización (Olas 1-2) ni la AbandonmentScene. 172 tests verdes (167 + 5 de makeBurst), lint y build limpios.

**Motor de reactividad (2026-06-14, decisión P8-a; spec del vault en
`projects/habit-dating-sim/equipo/mecanicas/motor-reactividad-spec.md`):** construidas las tres
mecánicas como UNA pieza (R2 diálogo reactivo, R3 celebración de frecuencia, A1 hitos). Es CAPA
DE LECTURA: NO toca corazones, niveles ni el reloj de 21 días. La única memoria persistente es
el array `milestonesShown` de A1. Motor puro y determinista (`reactionFor`, la variante se
inyecta por `opts`, sin `Math.random`), copy en módulo aparte (`reactionCopy.ts`, texto exacto
de las tablas del spec), surfacing sobre las pantallas existentes (Perfil, Home, resultado de
completar). **147 tests en verde** (114 + 33 nuevos), lint y build limpios. NO se tocó git.

## Estado anterior: Onboarding con Cupido (Bloques 1-3) listo

**Onboarding con presentador "Cupido" (2026-06-13, spec/guion del vault en
`projects/habit-dating-sim/equipo/onboarding/`):** MVP de los Bloques 1-3 construido. La app
ya no abre directo al Home para un jugador nuevo: primero pasa por pantalla de inicio +
intro narrada (voz Dr. Hakim, 6 cuadros) + tutorial guiado (crear personaje → su primera
misión, sobre las pantallas REALES con franja de Cupido y spotlight) + handoff al Home con 1
personaje y 1 misión. Campo nuevo `onboarded` en `GameState` con migración suave (NO se subió
SCHEMA_VERSION: un respaldo viejo sin el campo se carga como `onboarded:true`, no se
re-onboardea). Todo el arte es placeholder (recuadro con emoji por pose + fondo en gradiente
rosa); el swap por los PNG reales es un solo punto (`src/ui/components/Cupido.tsx`). **114 tests
en verde, lint y build limpios.** NO construido (follow-up): Bloque 4 (recap de regreso), que
toca la máquina de escenas de `buildStartup`. Pendiente: revisión/commit/PR del Director y
prueba manual de Hector + generación del arte real (6 poses de Cupido + 1 fondo).

## Estado anterior: Fases 0-3 completas + fixes QA (C1, M1) + decisiones P4/P5 implementadas

**Decisiones P4 y P5 de Hector (2026-06-12, registradas en DECISIONS.md del vault) implementadas:**
P4 (derecho de réplica): una misión vencida ya no se auto-falla al abrir la app; queda
pendiente como "vencida" hasta que el usuario elija en la Pantalla 4 entre "Sí lo hice
(tarde)" (recompensa reducida por el multiplicador de retraso de mecanicas-detalle §4) o
"Aceptar la pérdida" (failed + penalización + escena, el flujo anterior). **Las vencidas
pendientes SIGUEN contando para el tope de 3 misiones por personaje: la deuda ocupa
espacio** (decisión de diseño documentada también en mecanicas-detalle §4). P5: el deadline
mínimo de una misión es HOY (antes mañana); ojo, las fechas se comparan por día, así que
una misión con deadline hoy vence mañana al abrir. 108 tests en verde. Pendiente: commit/PR
del Director.

**Fixes de auditoría QA (2026-06-12, rama `fix/qa-c1-m1-import-validation-pending-scenes`):**
los dos bloqueantes del reporte del QA Auditor quedaron corregidos: C1 (importar un
respaldo corrupto ya no puede brickear la app: validación profunda en `storage.ts`) y
M1 (las escenas de abandono/cancelación que quedaron sin reconocer al cerrar la app
vuelven a aparecer en la siguiente apertura: `buildStartup` en `src/game/startup.ts`).
93 tests en verde. Pendiente: revisión y merge de la PR por el Director.

**Fase 3 cerrada el 2026-06-11:** Hector verificó manualmente con cambio de fecha del
sistema que al reabrir la app aparecen la escena de cancelación (deadline vencido, con su
ilustración tras PR #4) y la de abandono (21+ días). Sin trabajo de código adicional.

**Respaldo de datos (deuda de Fase 2, decisión P1 de Hector):** pantalla nueva "Respaldo"
(`DataScreen.tsx`) accesible desde el botón 💾 del footer del Home: exportar descarga
`habit-dating-sim-respaldo-AAAA-MM-DD.json` y importar valida el archivo y pide
confirmación antes de reemplazar el estado. Pendiente: prueba manual de Hector.

- [x] Pantalla 1 — Home: 3 slots (ocupado/en riesgo/vacío), barra de corazones, nivel,
      lista de misiones pendientes ordenada por fecha, footer con acceso rápido
- [x] Pantalla 2 — Perfil: sprite, nivel con etapa, barra, estadísticas (completadas,
      corazones, canceladas), historial con pendientes al tope, botón crear misión
- [x] Pantalla 3 — Crear misión: 3 campos, selector visual de dificultad, preview de
      recompensa, deadline de HOY a 14 días (default +3, mínimo hoy por decisión P5),
      bloqueo con 3 pendientes
- [x] Pantalla 4 — Marcar completa: botón grande "✓ Lo hice", preview +X 💕, link de
      cancelar con su costo; variante de misión vencida con dos opciones (P4): "Sí lo
      hice (tarde)" con preview de recompensa reducida, y "Aceptar la pérdida"
- [x] Pantalla 5 — Escena de nivel (con placeholder de imagen) + variante de BODA
- [x] Pantalla 6 — Escena de abandono (variantes: se fue / bajó de nivel)
- [x] Pantalla 7 — Escena de cancelación (manual y automática; aviso si corazones = 0)
- [x] Crear personaje (formulario mínimo de nombre)
- [x] Checks de vencimiento y abandono al abrir la app, con escenas encoladas en secuencia
- [x] Persistencia automática en localStorage en cada cambio
- [x] Placeholders de sprites/escenas copiados de docs/assets a src/assets
- [x] Verificado en navegador real (Playwright): flujo completo crear personaje → crear
      misión → completar → subir de nivel, sin errores de consola
- [x] 64 tests en verde, build y lint limpios

**Estado:** PR #2 (Fase 2) y PR #3 (eliminar personaje) ya están mergeadas a `master`.
La app está publicada en GitHub Pages: https://hectoraraujo-oss.github.io/habit-dating-sim-app/.
Hector puede jugar el flujo completo desde ahí sin instalar nada.

Simplificaciones de Fase 2 (deuda consciente):
- El historial del perfil no agrupa por semana (lista simple con pendientes al tope)
- Sin racha en estadísticas (está en backlog post-MVP)
- Sin animaciones de corazones flotando ni conteo animado (la secuencia de
  mecanicas-detalle §5 quedó como transiciones instantáneas)
- ~~Export/import JSON existe en `storage.ts` pero aún no tiene botón en la UI~~
  Resuelto el 2026-06-11: pantalla "Respaldo" con botón 💾 en el footer del Home
- El sprite se asigna por hash del id (no hay selector de sprite)

## Estado anterior: Fase 1 — Motor del juego ✅ completada

- [x] Fase 0 — Setup (cerrada: `npm run test` ya existe y corre en verde)
- [x] Tipos en `src/types.ts` (Character, Mission, HappyEnding, GameState)
- [x] Persistencia en `src/storage.ts` (localStorage con clave única, versión de schema,
      export/import JSON con validación)
- [x] Lógica pura del juego en `src/game/`:
  - `constants.ts` — corazones por dificultad, penalizaciones, umbrales, límites
  - `dates.ts` — fechas ISO comparadas por día
  - `hearts.ts` — cálculo de corazones, multiplicador por retraso, nivel por umbrales, barra de progreso
  - `engine.ts` — crear personaje/misión, completar, cancelar, cambiar fecha, checks de
    vencimiento y abandono, boda/HappyEnding
- [x] Script `"test": "vitest run"` en `package.json` (y `test:watch`)
- [x] Los 42 casos de `docs/testing/qa-report.md` portados como tests (`src/game/qa-report.test.ts`,
      con su número TC-XXX) + tests del abandono escalonado + unitarios de corazones y storage
- [x] **59 tests en verde**, `npm run build` y `npm run lint` limpios

## Decisiones de diseño (confirmadas por Hector el 2026-06-11)

1. **Un solo contador de corazones (`heartsTotal`) que SÍ baja con penalizaciones** (cancelar
   o dejar vencer resta de verdad y el progreso al siguiente nivel retrocede), con mínimo 0
   (sin negativo). El nivel es campo aparte: nunca baja por penalizaciones, solo por abandono.
   Elegido por Hector entre las dos versiones contradictorias de los docs (ganó la de
   `bubble-schema.md`; se dejó nota de obsolescencia en `qa-report.md` y los tests se
   adaptaron).
2. **El reloj de abandono nunca para:** cada 21 días completos sin actividad baja un nivel,
   las bajadas se acumulan si se vuelve después de mucho tiempo, y en nivel 0 el personaje se
   va (slot liberado). Implementado con un ancla `inactivitySince` que se reinicia al
   completar misión y avanza 21 días por bajada aplicada (check idempotente). Nota agregada
   a `mecanicas-detalle.md` §6.

Decisiones menores tomadas al implementar (documentadas, sin objeción de Hector):

3. ~~**Misión vencida no se puede completar** (TC-024/TC-040): pasa a `failed` con penalización.
   El multiplicador por retraso de `mecanicas-detalle.md` §4 quedó implementado como función
   pura (`hearts.ts`) por fidelidad al doc, pero en el flujo actual nunca aplica.~~
   **Superseded el 2026-06-12 por la decisión P4 de Hector (derecho de réplica):** la vencida
   queda pendiente y el usuario elige entre completarla tarde (el multiplicador de `hearts.ts`
   por fin aplica en el flujo real) o aceptar la pérdida (el flujo anterior, ahora manual).
4. **Campos extra vs. el modelo original:** `createdDate` (inactividad si nunca se completó
   misión), `inactivitySince` (ancla del reloj de abandono) y `slotNumber` nullable (slot
   liberado). CLAUDE.md actualizado.
5. **Boda:** las misiones pendientes restantes del personaje se cierran como `cancelled` SIN
   penalización (TC-029 exige que no queden pendientes; el doc no especificaba).
6. **Abandono definitivo:** pendientes pasan a `failed` sin penalización extra
   (bubble-decisions Workflow 5).

## Próximo paso

1. **Prueba manual de Hector del respaldo:** abrir la app publicada, tocar 💾 en el footer
   del Home, descargar el respaldo, y probar importarlo de vuelta (debe pedir
   confirmación antes de reemplazar). Con eso la deuda de Fase 2 queda cerrada de verdad.
2. **Fase 4 — Pulido** (parte del MVP por decisión P3 de Hector): estética dating-sim,
   animaciones de corazones (secuencia de mecanicas-detalle §5), responsive, y el resto
   de la deuda visual de Fase 2 (historial por semana si Hector lo quiere).
3. **Assets:** Hector va a generar las 5 escenas pixel art él mismo (paquete con prompts
   en el vault: `assets/PAQUETE-ARTE.md`, entregables en `assets/finales/`). Cuando
   entregue los PNG, integrarlos reemplazando los placeholders.
4. **Después del MVP pulido:** planeación del "road to v1.0" (decisión P3 de Hector,
   2026-06-11, en DECISIONS del vault).

## Backlog (post-MVP)

- Sincronización multi-dispositivo (Supabase)
- Sonido, más escenas, personalización de sprites
- Galería "Happy Endings"
- Notificaciones push
- Ranking semanal
- Niveles 4 y 5
- Estadísticas de racha y consistencia

## Historial de sesiones

### 2026-12-14: Arte real de Cupido (6 poses + fondo de la intro)
- Dibujado con el MCP `pixel-art` (sin dependencias nuevas). Lienzos de 64x64 para Cupido y
  128x128 para el fondo. Fuentes en `art/sprites/`: `cupido-base.png` (alas, cuerpo, cabeza,
  pelo, mejillas) + una capa por pose (`capa-<pose>.png`: ojos, boca, brazos, accesorios). Cada
  pose final es base + capa; así las seis comparten silueta. Finales copiados a `src/assets/`
  (`cupido-<pose>.png`, `fondo-intro.png`). `art/sprites/cupido-poses.png` es la lámina de las 6.
- Paleta: contorno #3a2230, piel #ffe3d3, pelo #f7c948/#d99a2b/#fff1a8, alas y túnica blancas
  con sombra #f9c6dc/#fbcfe2, rosas de la app #ec4899 y #e11d80, mejillas #f9a8c4.
- Poses: **saludo** (mano arriba), **explicar** (dedo índice arriba, boca abierta, cejas),
  **corazon** (sostiene un corazón grande, ojos felices), **celebrar** (dos brazos arriba, boca
  abierta, corazoncitos y destellos), **serena** (brazos quietos, ojos cerrados en calma, boca
  tranquila, CERO chispas: consuelo digno para la pérdida), **despedida** (adiós con guiño y un
  corazón que se va).
- Proceso: Hector aprobó paleta y silueta con la pose 'saludo' antes de dibujar el resto.
- **Cupido.tsx:** importa los 6 PNG y pinta `<img>`; `image-rendering: pixelated` desde 64 px
  (abajo de eso, como en la franja del tutorial de 56 px, se suaviza para no perder contorno).
  Mantiene `alt="Cupido (<pose>)"`. Tamaños existentes (56-160) no cambiaron.
- **PresenterDialog.tsx:** fondo `fondo-intro.png` a escala fija x3 (384 px, cercana a la de
  Cupido), repetido a lo ancho y pegado abajo; arriba sigue el rosa #fbcfe8 de la primera franja.
  Se probó primero con `cover` y en celular las nubes quedaban gigantes y tapadas por el cuadro.
- Verificado en navegador (escritorio y celular 375x812): pantalla de inicio e intro cambian de
  pose en cada cuadro, sin errores en consola. **172 tests verdes, lint y build limpios.** NO git.
- **Hector aprobó el resultado en el navegador (2026-12-14).** Pendiente: ver 'serena' en la
  escena de abandono real (requiere 21 días sin actividad) y commit/PR cuando Hector lo pida.

### 2026-06-14: Fase 4 Ola 6 feel Duolingo — Cupido mascota al frente + confeti de hito
- Ola 6 del "feel Duolingo" (fuente: `equipo/fase4/direccion-feel-duolingo.md` P4 de §1, fila
  "Entrada de Cupido" de §3, todo §5, "Ola 6" de §6). SOLO Cupido-Duo + confeti de hito. NO se
  hizo el spring de la hearts bar, ni el stagger del Home, ni AnimatePresence (Olas 7-8). Deps ya
  instaladas por el Director (`motion`, `canvas-confetti`): no se instaló nada. NO se tocó la
  lógica de las escenas ni la economía del juego. **172 tests verdes, lint y build limpios.** NO git.
- **A. Cupido como Duo (`src/ui/components/CupidoMascot.tsx` NUEVO):** wrapper de `<Cupido>` con
  `motion.div`. En CELEBRACIÓN (`tone="celebration"`, default): entrada spring `stiffness 400,
  damping 16` (overshoot visible, "salta al frente") + bob idle `y:[0,-4,0]` loop ~2s easeInOut
  (arranca con delay 0.4s para no chocar con la entrada). En PÉRDIDA (`tone="loss"`): entrada lenta
  `easeIn` 0.6s SIN overshoot, SIN bob idle (queda quieto). `useReducedMotion()` de motion/react:
  con reduced-motion el sprite aparece quieto, sin spring ni bob (camino aparte que ni monta el
  `motion.div` animado).
- **Montaje:** (1) **MissionResultScreen** — cuadro de hito grande (PresenterDialog): Cupido pose
  'corazon' arriba de su línea. Bocadillo de celebración R3: si `celebration.cupidoLine` no es null,
  Cupido pose 'celebrar' entra sobre el `ReactiveBubble` (que sigue mostrando la línea). (2)
  **LevelScene** — Cupido pose 'celebrar' al frente celebrando el nivel y la boda, encima del
  HeartBurst CSS, debajo del título/narrativa. (3) **AbandonmentScene** — Cupido pose 'serena',
  `tone="loss"`, `opacity-90`: consuelo digno, sin festejo.
- **B. Confeti de hito (`src/ui/confetti.ts` NUEVO):** envuelve `canvas-confetti` con
  `disableForReducedMotion: true` en CADA llamada (canvas-confetti corta el confeti nativo bajo
  reduced-motion). Hexes literales de los tokens (love `#e11d80`, primary `#ec4899`, milestone
  `#f59e0b`, blanco). `confettiLevelUp()`: subir de nivel (NO boda), confeti MEDIO — 80 partículas,
  spread 70, origin centro-arriba (x:0.5,y:0.35), love+primary+blanco, UNA descarga. Boda: confeti
  MÁXIMO — DOS descargas escalonadas (0ms y +250ms) desde ambos lados (x:0.2 ángulo 60 / x:0.8
  ángulo 120), ~120 partículas c/u, milestone+love+blanco. `scheduleMilestoneConfetti(wedding)`
  programa el disparo tras `CONFETTI_DELAY_MS=200` (DESPUÉS del pop del sprite, no en el mismo frame)
  y devuelve un cleanup que limpia los timers. LevelScene lo llama en un `useEffect([wedding])` con
  el cleanup como return (timers cancelados al desmontar). El confeti va ENCIMA del heart-burst CSS
  (no lo quita); canvas-confetti monta su propio canvas fixed full-screen (z alto) que no bloquea el
  CTA "Continuar" (pointer-events none por defecto del lib).
- **Completar misión normal:** SIN confeti pleno (se reserva a hitos para no devaluarlo); el juice
  existente (float-heart + pop + conteo) basta. La **PÉRDIDA** (CancellationScene, AbandonmentScene):
  CERO confeti, cero partículas festivas — `confetti.ts` solo se importa desde celebraciones (80/20
  inviolable).
- **Decisión clave — Cupido en AbandonmentScene sin romper el 80/20:** se metió pero SOBRIO con el
  `tone="loss"` del propio CupidoMascot, que es el guardarraíl: entrada `easeIn` lenta sin el spring
  de overshoot, SIN bob idle, pose 'serena', tamaño chico (72) y `opacity-90`. Nunca festivo. El bob
  y el spring de celebración son inalcanzables desde ese tone (rama distinta de `transition`/
  `animate`). Cero confeti en esa pantalla (no importa `confetti.ts`). Es el consuelo digno que pide
  la dirección, no celebración.
- **Otras decisiones donde el doc dejaba margen:** (1) en el bocadillo R3 el sprite de Cupido solo
  entra si HAY `cupidoLine` (si la celebración no trae línea de Cupido, solo el bocadillo del
  personaje, sin mascota suelta). (2) El delay del confeti (200ms) y el escalón de boda (250ms) viven
  como constantes exportadas en `confetti.ts`. (3) El z-index/pointer del canvas se deja al default
  de canvas-confetti (canvas fixed, pointer-events:none): cumple "encima de la escena sin bloquear el
  CTA" sin tocar el DOM de las escenas. (4) Tamaños de Cupido afinados por contexto (84 en el cuadro
  de hito, 88-96 en celebración, 72 sobrio en pérdida) para no romper el layout existente.
- **Tests:** sin tests nuevos (las dos piezas son presentación/motion + efecto de canvas; no hay
  lógica pura nueva). Se conservan los 172 de la Ola 5. `npm run lint`, `npm run build` (tsc+vite) y
  `npm run test` corridos localmente: todo limpio.
- **Revisar en navegador (verificación del Director):** (1) **Cupido entrando + bob** en celebración:
  completar misiones hasta disparar una celebración R3 (o cruzar un hito grande) y subir de nivel —
  el sprite de Cupido debe SALTAR al frente con overshoot y luego hacer un bob suave arriba/abajo
  mientras está presente; (2) **confeti medio al subir de nivel** (~80 partículas rosa/love/blanco,
  una descarga, ~200ms después del pop), **doble en boda** (nivel 3: dos ráfagas desde ambos lados
  con amber mezclado); (3) **CERO confeti en pérdida** (dejar vencer/cancelar una misión → escena de
  cancelación; 21+ días → abandono): nada de partículas, y Cupido en abandono entra LENTO y QUIETO
  (sin bob, sin overshoot), pose serena; (4) **prefers-reduced-motion** activado: Cupido aparece
  quieto (sin spring ni bob) y canvas-confetti NO dispara (disableForReducedMotion). Nota: el arte de
  Cupido sigue siendo el placeholder (recuadro con emoji por pose); el spring/bob corre sobre él.

### 2026-06-14: Fase 4 Ola 5 feel Duolingo — botón 3D + tipografía Baloo 2
- Ola 5 del "feel Duolingo" = la FIRMA (fuente: `equipo/fase4/direccion-feel-duolingo.md` §2 botón,
  §4 tipografía, "Ola 5" de §6). SOLO botón 3D + Baloo 2. NO Cupido-Duo, NO confeti, NO springs de
  otras cosas (son Olas 6-8). Deps ya instaladas por el Director (`motion`, `canvas-confetti`,
  `@fontsource/baloo-2`): no se instaló nada. NO se tocó git. El pixel art y la mono pixel
  (--font-display) NO se tocan: son la identidad. **172 tests en verde, lint y build limpios.**
- **A. Tipografía Baloo 2 (§4, `main.tsx` + `index.css`):** pesos 500/600/700/800 importados de
  `@fontsource/baloo-2` (local/offline, NO @import de Google Fonts; se bundlean los .woff2).
  `--font-body` cambió de `system-ui` a `"Baloo 2", ui-sans-serif, system-ui, sans-serif`;
  `--font-display` (mono pixel) sin cambio. Para que TODO el chrome herede la fuente sin tocar
  cada componente, se mapeó también `--font-sans` (la pila sans de Tailwind) a Baloo 2 y se fijó
  `body { font-family: var(--font-body); font-weight: 500 }` (peso base medium, look Duolingo).
  `--radius-card` subió de 0.75rem a 1rem (cards más redondas). NO se tocó la escala tipográfica
  ni la paleta.
- **B. Botón 3D estilo Duolingo (§2, `src/ui/components/Button.tsx` NUEVO):** `motion.button` de
  `motion/react`. Reposo: cara `--color-primary`, borde inferior 3D SÓLIDO de 4px
  (`box-shadow: 0 4px 0 var(--color-primary-press)`, blur 0) + highlight interno
  `inset 0 1px 0 rgb(255 255 255 / 0.25)`, radio `--radius-cta`, texto Baloo 2 bold blanco, alto
  táctil `py-4` mín. Token nuevo `--shadow-btn-3d` agregado al @theme. Press físico:
  `whileTap={{ y: 4, boxShadow: <colapsado a 0 0 0> }}` con spring `{ stiffness: 600, damping: 20 }`
  (regreso con micro-overshoot). Variantes: `primary` (default, rosa), `secondary` (cara surface,
  borde border, texto ink — CTA sobrios), `destructive` (cara blanca, borde+texto danger, sin
  fiesta). Disabled queda hundido (y:4, sombra colapsada) + opacity 0.7. `useReducedMotion()` de
  `motion/react`: sin spring si el usuario lo pide (respeta el guard global). Drop-in: API
  `children/onClick/variant/disabled/type/className`.
- **C. Botón aplicado a TODOS los CTA primarios:** "LO HICE" y "Sí lo hice (tarde)"
  (CompleteMissionScreen, primary), "Crear personaje" (CreateCharacterScreen), "Confirmar misión"
  (CreateMissionScreen), "Continuar" (MissionResultScreen y LevelScene), "Iniciar partida"
  (StartScreen), "+ Crear nueva misión" (ProfileScreen), "Empezar" del handoff (PresenterDialog,
  que también pasa a 3D el "Continuar" del cuadro de Cupido de hitos). CTA sobrios de pérdida con
  `variant="secondary"` y SIN bounce festivo: "Aceptar la pérdida" (CompleteMissionScreen),
  "Entendido"/"Cerrar este capítulo" (CancellationScene, AbandonmentScene), "Cancelar" del modal de
  borrado. "Eliminar" del modal con `variant="destructive"`.
- **Decisiones donde el doc no especificaba (sobre todo los CTA sobrios):** (1) los CTA de pérdida
  SÍ usan el patrón 3D (se hunden al presionar) pero con `variant="secondary"` (cara clara, sin el
  rosa de celebración) y el mismo spring rápido sin overshoot festivo añadido: la firma física se
  mantiene pero el color/peso no celebra (regla 80/20). El spring de la firma es rápido (damping 20,
  sin rebote llamativo), así que el "rebote" de salida es mínimo y no se lee como fiesta en
  secondary. (2) "Cargar partida" (StartScreen) pasa por `ImportFileButton` (file picker compartido
  con DataScreen): se dejó como botón secundario flat (no 3D) para NO derivar el cambio a DataScreen;
  "Iniciar partida" sí es el 3D primario (es el CTA principal). (3) El "Eliminar personaje" del fondo
  del Perfil es un text-link discreto por diseño (abre el modal); el botón 3D `destructive` se aplicó
  al CTA real "Eliminar" DENTRO del modal de confirmación. (4) El "Continuar" del cuadro de Cupido
  (PresenterDialog `cta`) también se elevó al 3D primario por ser el mismo componente. (5) Para que
  el body herede Baloo 2 globalmente se mapeó `--font-sans` además de `--font-body` (Tailwind v4 usa
  `--font-sans` para el default del body); ambos apuntan a Baloo 2.
- **Tests:** sin tests nuevos (el botón es presentación/motion; no hay lógica pura nueva). Se
  conservan los 172 de la Ola 4. `npm run lint`, `npm run build` (tsc + vite) y `npm run test`
  corridos localmente: todo limpio.
- **Revisar en navegador (verificación del Director):** (1) **el botón que se hunde**: tocar
  cualquier CTA primario ("LO HICE", "Continuar", "Crear personaje") debe BAJAR ~4px y el borde
  inferior 3D colapsar simultáneamente (sensación de tecla física), rebotando levemente al soltar;
  (2) **la fuente Baloo en el chrome**: todo el texto de cards/botones/bocadillos/labels se ve
  redondo y un poco más bold, mientras "+X 💕" y "Nivel N" siguen en la mono pixel (sin cambio);
  (3) **los CTA sobrios que NO rebotan festivo**: "Aceptar la pérdida", "Entendido" de
  cancelación/abandono y "Eliminar" deben verse claros/sobrios (no rosa de celebración), aunque
  conservan el hundir físico; (4) **prefers-reduced-motion** activado: el press NO anima (el botón
  cambia de estado sin spring), respetando el guard global. Nota: el botón usa `motion`; si algún
  CTA quedara sin el efecto, revisar que el import de `motion/react` resolvió.

### 2026-06-14: Fase 4 Ola 4 — cohesión fina: idle breathe, bocadillo unificado, barrido de tokens
- Última ola visual (fuente: `equipo/fase4/direccion-visual.md` §6 "Ola 4" + §2 principios 3 y 5).
  Cohesión fina, sin rediseñar pantallas. NO se tocó la economía de corazones, niveles ni el reloj
  de 21 días. CSS puro, sin dependencias nuevas. NO se tocó git.
- **A. Respiración idle del sprite (`src/index.css` + `Sprite.tsx`):** keyframe nuevo `idle-breathe`
  (scale 1->1.015->1, 4s loop, muy sutil) + clase `.animate-idle-breathe`. El `Sprite` ganó una prop
  `idle` opcional: en reposo NORMAL el sprite "respira" para dar vida sin distraer. El suspiro triste
  del at-risk (`sigh`) tiene PRIORIDAD: nunca corren juntos (en el componente, `sigh ? animate-sigh :
  idle ? animate-idle-breathe : ''`). Aplicado en Home (`idle={!atRisk && !born}` — no respira si está
  en riesgo ni si el happy-pop del nacimiento está corriendo) y en Perfil (`idle={!atRisk}`). El guard
  global de prefers-reduced-motion lo colapsa a 1ms.
- **B. Bocadillo reactivo unificado (`src/ui/components/ReactiveBubble.tsx`):** componente nuevo que
  estandariza el bocadillo del §2 principio 5: caja `rounded-card` + `bg-surface-soft` + borde
  `border-border`, texto del personaje italic body en `text-ink`, línea de Cupido en `text-love`
  text-xs prefijada "Cupido:". Reemplaza el markup repetido en `ProfileScreen` (R2 idle) y
  `MissionResultScreen` (celebración R3). El contenido NO cambia (sigue saliendo de `reactionFor`);
  solo se unifica la presentación (antes Perfil usaba `bg-pink-50/70`+`text-stone-700`+Cupido
  `text-pink-500`, y Result `border-2`+`bg-surface`; ahora ambos son el MISMO bocadillo).
- **C. Barrido de cohesión a tokens:** (1) **AbandonmentScene migrada a tokens** manteniendo su fondo
  oscuro (es pérdida: sobria, sin fiesta): `bg-stone-950`->`bg-scene-abandon`, `rounded-xl`->`rounded-
  card`/`rounded-cta`, el aviso de "bajó de nivel" `text-orange-400`->`text-risk` (naranja =
  melancolía, no rojo de error). (2) **CTAs primarios unificados** al patrón del token: Profile "Crear
  nueva misión", Create Character "Crear personaje" y Create Mission "Confirmar misión" pasaron de
  `rounded-xl bg-pink-500 hover:bg-pink-600` (sin sombra) a `rounded-cta bg-primary hover:bg-primary-
  press shadow-cta` (CTA primario SIEMPRE rosa con --shadow-cta, doc §1); el "+ misión" de la card del
  Home a `rounded-card bg-primary` (acción de card, radio de card). El corazón ya era `--color-love`
  en HeartsBar/MissionResultScreen desde Olas 1-2 (sin cambio).
- **Decisiones donde el doc no especificaba:** (1) la respiración idle se hizo como prop `idle` del
  `Sprite` (no un wrapper) y el componente garantiza que `sigh` gana sobre `idle` para que nunca
  convivan tristeza y respiración; en Home además se excluye el caso `born` (el happy-pop del wrapper
  ya anima el sprite). (2) `idle-breathe` usa `scale` (no `translateY`) — más orgánico de "respirar" y
  no compite con el `translateY` del `sigh`. (3) El `riskLine` corto del Home se dejó como `<p>`
  italic sin caja (NO se convirtió a ReactiveBubble): es la variante corta de una línea del §5 (sin
  Cupido en el Home), y meterlo en la caja del bocadillo habría sido un rediseño de la card. (4) El
  barrido de tokens se limitó a lo nombrado (CTAs primarios sueltos, AbandonmentScene, corazón) — NO
  se repintaron inputs, selectores de dificultad, headers/footers ni onboarding, para no derivar a un
  rediseño (el doc pide "solo llevar a tokens lo que quedó disperso"). (5) Los CTAs deshabilitados
  pierden la `shadow-cta` (`disabled:shadow-none`) para que el estado off no "flote".
- **Tests:** sin tests nuevos (las tres piezas son visuales/de presentación; no hay lógica pura nueva).
  Se conserva el conteo de la Ola 3.
- **Revisar en navegador (verificación del Director):** (1) **respiración idle** en Home y Perfil: un
  personaje en reposo normal "respira" muy lento y sutil (NO debe notarse como movimiento brusco); (2)
  que NO choque con at-risk (un personaje en riesgo SUSPIRA, no respira) ni con la celebración/
  nacimiento (un recién nacido hace su happy-pop, no respira); (3) el **bocadillo unificado**: la línea
  del personaje + Cupido se ve IGUAL en el Perfil (idle) y en la pantalla de resultado al completar
  (celebración) — misma caja rosa pálido, mismo estilo; (4) la **AbandonmentScene** migrada: fondo aún
  oscuro/sobrio, el aviso de "bajó de nivel" en naranja (no naranja viejo), botones con radio de token;
  (5) **prefers-reduced-motion** activado: la respiración idle colapsa (sprite quieto).

### 2026-06-14: Fase 4 Ola 3 — nivel/boda cinematográficos + nacimiento de personaje
- Ola 3 del pulido visual = el clímax del 80% (la celebración mayor). Fuente: `equipo/fase4/
  direccion-visual.md` §3 subsecciones "Subir de nivel (celebración mayor)" y "Crear personaje".
  NO se tocó at-risk/penalización (Olas 1-2) ni la AbandonmentScene (es pérdida, se pule aparte).
  **172 tests en verde** (167 + 5 nuevos de `makeBurst`), lint y build limpios. Sin dependencias
  nuevas (CSS puro + rAF). NO se tocó git.
- **CSS (`src/index.css`):** keyframes nuevos `scene-fade-in` (fondo de escena, "entramos a otro
  lugar", 300ms), `scene-image-in` (imagen cinematográfica scale 1.04->1, 600ms `--ease-out-soft`),
  `title-glow` (happy-pop + un pulso de glow `--shadow-celebrate`), `title-glow-wedding` (glow
  amber que pulsa DOS veces), `heart-burst` (burst radial: cada partícula viaja por `--angle` a
  `--distance` y se desvanece) y `card-born` (aterrizaje scale 0.85->1 + opacity, spring, corre
  una vez al montar). Sus clases `.animate-*`. El guard global de prefers-reduced-motion ya
  existente las colapsa a 1ms.
- **LevelScene cinematográfica (A+B, `src/ui/screens/LevelScene.tsx`):** la pantalla entra con
  fade-in del fondo (`bg-scene-dark`), la imagen de escena hace la entrada cinematográfica, el
  título display (font-display mono) entra con happy-pop + glow, y un **burst de ~14 corazones
  desde el centro** (componente `HeartBurst`, stagger 40ms). **Variante BODA amplificada** (misma
  pantalla, NO otra): ~50% más partículas (21 vs 14), mezcla 💍/💕 en el burst, título en
  `--color-milestone` (amber) y el glow pulsa 2 veces. Migrada a tokens (scene-dark, milestone,
  rounded-card/cta, primary, shadow-cta). Copy/narrativa intactos.
- **HeartBurst (`src/ui/components/HeartBurst.tsx` + `heartBurst.helpers.ts`):** burst radial CSS
  puro. El helper puro `makeBurst(count, wedding)` (en archivo aparte por la regla
  react-refresh/only-export-components y para testearlo sin DOM) reparte N partículas en el círculo
  con jitter, distancia 110-170px y stagger; en boda alterna 💍/💕. El jitter se congela una vez
  al montar (initializer perezoso de useState). El componente NO se monta con
  prefers-reduced-motion (hook nuevo `useReducedMotion`): colapsa a fade simple sin parpadeo de
  partículas.
- **Nacimiento de personaje (C, `HomeScreen`/CharacterCard + `App.tsx`):** al confirmar un
  personaje nuevo, App marca `justBornId` y la card que aparece en el Home aterriza con `card-born`
  (scale 0.85->1 + opacity, 350ms spring) + un latido único (`happy-pop`) sobre el sprite. Solo
  corre al APARECER, no en cada render: el id se captura una vez al montar HomeScreen (initializer
  perezoso de useState, que SÍ puede leerse en render) y se avisa al padre (`onBirthSeen`) para
  limpiar el flag (sin setState en efecto, regla del plugin estricto). HomeScreen se remonta al
  volver de "crear personaje", así nace con el id nuevo.
- **Hook nuevo `useReducedMotion` (`src/ui/hooks/useReducedMotion.ts`):** expone
  `prefersReducedMotion()` + el hook reactivo (se suscribe al matchMedia). Guardado contra
  entornos sin window. Lo usa LevelScene para decidir si monta el burst.
- **Decisiones donde el doc no especificaba:** (1) el burst es RADIAL (rotación por `--angle` +
  translación a `--distance`) en vez de subida vertical como FloatingHearts — el doc pide "desde el
  centro", lo natural es radial; (2) cantidad de boda fijada en 21 (14 * 1.5 = "50% más"); (3) bajo
  prefers-reduced-motion el burst NO se monta (no solo se colapsa a 1ms) para evitar el parpadeo de
  21 partículas; el resto de la escena colapsa con el guard CSS; (4) el "latido" del nacimiento se
  envolvió el sprite en un `<span>` con happy-pop para no chocar con el grayscale/sigh del Sprite;
  (5) el helper del burst vive en archivo aparte (`heartBurst.helpers.ts`) por la regla
  react-refresh; (6) el título de nivel normal se movió a `font-display` (mono pixel) como pide la
  escala tipográfica del doc.
- **Tests:** 5 nuevos `it` de `makeBurst` (cantidad + stagger creciente; boda amplifica y mezcla
  💍/💕; nivel normal solo 💕; variedad de ángulos; distancia en rango 110-170px). El resto de Ola 3
  es visual.
- **Revisar en navegador (verificación del Director):** (1) **subir de nivel normal** (completar
  misiones hasta cruzar un umbral): el fondo oscuro hace fade-in, la imagen entra con un leve
  zoom-out cinematográfico, el título "Nivel N alcanzado" hace pop + brilla, y ~14 corazones salen
  disparados del centro en abanico; (2) **la boda amplificada** (llegar a nivel 3): MISMA pantalla
  pero más intensa — ~21 partículas con 💍 mezclados, título amber, el glow pulsa dos veces; (3)
  **crear personaje**: al confirmar el nombre, la card aterriza en su slot creciendo desde 85% con
  un latido del sprite ("nació alguien"); (4) **prefers-reduced-motion** activado: la escena de
  nivel/boda colapsa a un fade simple SIN burst de corazones, y el aterrizaje de la card es
  instantáneo. Nota: el arte de escena sigue siendo el placeholder (el zoom-in cinematográfico
  corre sobre la imagen actual).

### 2026-06-14: Fase 4 Ola 2 — at-risk drama + penalización sobria
- Ola 2 del pulido visual = la asimetría 80/20 en su lado sobrio (fuente: `equipo/fase4/
  direccion-visual.md` §5 y la subsección "Asimetría 80/20" de §3). Dos piezas, ambas con
  los tokens ya existentes. NO se tocó LevelScene/boda ni la celebración de completar (Olas
  1/3). **167 tests en verde** (165 + 2 nuevos de helpers puros), lint y build limpios. Sin
  dependencias nuevas. NO se tocó git.
- **CSS (`src/index.css`):** keyframes `sigh` (suspiro idle lento 4s: translateY 0->2px +
  opacity .8->.7), `risk-breathe` (glow naranja --color-risk que aparece/desaparece en 3s) y
  su variante `risk-breathe-strong` (glow --color-risk-strong para días 18-20), con clases
  `.animate-sigh` / `.animate-risk-breathe[-strong]`. El guard global de prefers-reduced-motion
  ya existente las colapsa a 1ms.
- **Escalada de riesgo (lógica pura en `engine.ts`, testeada):** `riskLevel(daysInactive)` →
  'none' fuera de 14-20, 'soft' en 14-17, 'strong' en 18-20 (umbral RISK_STRONG_DAYS=18; el
  abandono cae a los 21). `daysUntilLeaving(daysInactive)` = días restantes antes de marcharse
  (ABANDONMENT_DAYS - inactividad, mínimo 0). Se reusó el helper `daysInactive` ya existente.
- **Home (`HomeScreen`/CharacterCard):** el personaje en riesgo (ya iba primero y con borde
  naranja) ahora: sprite con `sigh` (idle lento melancólico, prop nueva opcional en `Sprite`,
  NO shake), borde de card que respira (`animate-risk-breathe`), y escalada a
  --color-risk-strong + `risk-breathe-strong` en días 18-20. Borde/colores migrados a tokens
  (border-risk[-strong], border-border, bg-surface, text-ink). Naranja, nunca rojo.
- **Perfil (`ProfileScreen`):** banner de riesgo nuevo (solo si isAtRisk) con días sin verse +
  días restantes antes de irse, en tono tristeza ("X lleva N días sin verte. Le quedan M antes
  de marcharse."), NUNCA culpa. Naranja con escalada a --color-risk-strong + breathe en 18-20.
  El sprite del Perfil también suspira en riesgo.
- **Penalización sobria (`CancellationScene`, §3 asimetría):** el "−X 💕" hace fade-in lento
  (~400ms opacity, --ease-in-quiet) y DESPUÉS un único descenso del número (count-down con
  useCountUp, de la penalización a 0), SIN shimmer/partículas/glow. La hearts bar baja con
  transition-[width] ~500ms y se queda (modo 'loss' nuevo en `HeartsBar`: misma transición que
  la ganancia pero sin shimmer, 500ms en vez de 800ms). La ilustración vira a grayscale con
  transición ~300ms. Rojo apagado (--color-danger) SOLO en el número de la pérdida. Migrada a
  tokens (danger, ink, surface, border, rounded-card/cta) sin rediseñar. Regla dura respetada:
  la pérdida no dura ni brilla más que la ganancia equivalente.
- **Decisiones donde el doc no especificaba:** (1) la escena de cancelación muestra una
  ILUSTRACIÓN (no el componente Sprite), así que el "grayscale del sprite" se aplicó a esa
  imagen — es la representación del personaje en esta pantalla; (2) el valor "antes" del
  count-down se deriva como `heartsTotal + penalty` (el character que llega ya trae el total
  DESPUÉS de la penalización, paralelo a cómo MissionResultScreen deriva el "antes" en la
  ganancia); (3) el descenso del número arranca tras un setTimeout de 400ms (no en el mismo
  frame del fade-in) para que el orden sea "aparece, luego baja"; (4) el banner de riesgo del
  Home se mantuvo como la línea reactiva corta ya existente (no se duplicó); el banner con
  días restantes vive solo en el Perfil (donde hay espacio), como pide §5; (5) RISK_STRONG_DAYS
  fijado en 18 (días 18-20 = "strong", como dice el doc literalmente).
- **Tests:** 2 nuevos `it` puros (`riskLevel` cubre none/soft/strong y los bordes 13/14/17/18/
  20/21; `daysUntilLeaving` cubre 14/18/20/21/30). El resto es visual.
- **Revisar en navegador (verificación del Director):** (1) un personaje con ~14-17 días de
  inactividad: borde naranja que RESPIRA lento + sprite que SUSPIRA (sube/baja 2px muy lento,
  NO shake) + banner de tristeza en el Perfil con días restantes; (2) escalar a 18-20 días:
  naranja más intenso (--color-risk-strong) en borde, badge y banner; (3) la escena de
  cancelación (dejar vencer una misión o cancelar): el "−X 💕" aparece con fade lento y DESPUÉS
  baja una sola vez, la barra DRENA y se queda, la ilustración en grayscale, SIN partículas ni
  brillo — debe sentirse más sobrio y corto que la celebración de ganancia; (4)
  prefers-reduced-motion activado: suspiro/breathe colapsan, el count-down cae directo al valor
  final. Nota: el sprite "triste/feliz" sigue siendo el placeholder en grayscale.

### 2026-06-14: Fase 4 Ola 1.5 — juice en cada complete con auto-advance
- Se cerró el gap de la Ola 1: la secuencia de juice (sprite pop, corazones flotantes, conteo
  del +X, llenado de barra con shimmer) ahora corre en CADA complete que no sea subida de nivel,
  no solo cuando el motor dispara celebración (R3) o hito grande. El blueprint visual quería el
  juice en la micro-interacción más frecuente. Sin fricción: cuando no hay nada que leer, la
  pantalla auto-avanza sola. **165 tests en verde** (160 + 5 nuevos de `resultNeedsContinue`),
  lint y build limpios. NO se tocó git.
- **`App.tsx` `handleCompleteMission`:** se eliminaron las ramas que mandaban a Home+toast (el
  complete normal y el hito-menor-solo). Ahora TODO complete sin subida de nivel navega a
  `mission-result`, pasando `celebration` y `milestone` tal cual los calcula `reactionFor`
  (pueden ser ambos null). La rama de subida de nivel (LevelScene) quedó intacta. El reconocimiento
  del hito (`acknowledgeMilestone`) ya no se hace en App sino dentro de la pantalla, en el momento
  de avanzar (la pantalla recibe el callback). El `Screen` de `mission-result` ganó un campo
  `returnTo: 'home' | 'profile'`: 'home' cuando vino de completar misión, 'profile' cuando es un
  hito grande cruzado al abrir el Perfil (ese path conserva su comportamiento: vuelve al Perfil,
  sin toast de +💕).
- **Decisión del toast (caso por caso):** la pantalla NO muestra el toast; lo decide App al
  cerrarse (`finish`). (a) Hito MENOR (returnTo 'home'): Home + toast `✦ <línea del hito>`
  (se conserva ese reconocimiento ligero que ya existía). (b) Complete NORMAL sin hito, y también
  celebración / hito grande (returnTo 'home'): Home + el toast `¡Misión completada! +X 💕` que
  existía antes (elegido por consistencia con el flujo previo y para dar cierre al evento). (c)
  returnTo 'profile' (hito grande desde el Perfil): vuelve al Perfil sin toast (no hubo misión que
  sumara corazones).
- **`MissionResultScreen` (modificado):** el juice corre SIEMPRE (sin cambio). Nueva decisión pura
  `resultNeedsContinue(celebration, milestone)` en `reaction.ts`: true si hay celebración O hito
  GRANDE (algo que leer → copy + botón "Continuar", como antes); false si complete normal (ambos
  null) o hito MENOR (nada que leer → auto-avance). En el caso de auto-avance NO se renderiza caja
  de copy ni botón ni la pill del hito menor (ese reconocimiento sale como toast en el Home). El
  cuadro grande de Cupido sigue siendo SOLO para hitos `big`.
- **Auto-advance:** `setTimeout` de 2000ms (~la secuencia de juice) con `clearTimeout` en el
  cleanup del efecto. Con `prefers-reduced-motion` baja a 300ms (no hay juice que ver). El efecto
  depende solo de `needsContinue` (estable tras montar): los callbacks y el milestone viven en UN
  `latestRef` actualizado en un efecto aparte (no en render: la regla `react-hooks/refs` del
  plugin estricto prohíbe escribir refs durante el render), así el timer no se re-arma en cada
  render. Guard `advanced` en el mismo ref para una sola salida (evita doble avance si timer y tap
  caen juntos).
- **Escape:** en el caso de auto-advance, un tap en cualquier parte de la pantalla llama `advance`
  ya (sin esperar el timer). Cuando hay botón "Continuar", el tap del fondo no hace nada (el botón
  es la acción explícita). No bloquea.
- **Tests:** 5 nuevos `it` de `resultNeedsContinue` (complete normal → auto-advance; hito menor →
  auto-advance; celebración → Continuar; hito grande → Continuar; celebración+hito menor →
  Continuar). El ruteo de App con DOM no se testeó (sin entorno DOM en Vitest, que corre en node).
- **Revisar en navegador (verificación del Director):** (1) complete NORMAL (sin nada especial):
  debe correr el juice — sprite pop + partículas + conteo + llenado de barra — y auto-avanzar al
  Home en ~2s con el toast "+X 💕"; (2) complete con CELEBRACIÓN (completar varias misiones hasta
  que el motor dispare R3): debe quedarse esperando "Continuar" (el usuario lee la línea del
  personaje y avanza); (3) hito MENOR (ej. week1 a los 7 días): juice + auto-advance + toast
  "✦ …" en el Home; (4) `prefers-reduced-motion` activado: el juice colapsa (sin pop/float, conteo
  directo) y el auto-advance es casi inmediato (~300ms); (5) tap durante el auto-advance: salta el
  timer y va al Home ya.

### 2026-06-14: Fase 4 Ola 1 visual — tokens + secuencia de completar misión
- Ola 1 del pulido visual (fuente de verdad: `equipo/fase4/direccion-visual.md` §1 y la
  subsección "Secuencia completar misión" de §3). SOLO tokens + la celebración al completar.
  NO se construyó at-risk, penalización sobria, level-scene ni boda (Olas 2-3). **160 tests en
  verde** (154 + 6 nuevos de `useCountUp`), lint y build limpios. NO se agregó ninguna
  dependencia (decisión del Director: CSS puro + Web Animations/rAF). NO se tocó git.
- **Tokens (`src/index.css`, antes solo importaba Tailwind):** bloque `@theme` con los valores
  EXACTOS del doc — roles de color (bg, surface, surface-soft, border, primary, primary-press,
  love, love-soft, risk, risk-strong, danger, milestone, ink/soft/faint, scene-dark,
  scene-abandon), fuentes display(mono)/body(sans), radios (card/cta/pill), sombras
  (card/cta/celebrate) y easings (--ease-spring, --ease-out-soft, --ease-in-quiet). Generan
  utilities (`bg-love`, `text-milestone`, `shadow-cta`, `rounded-cta`, etc.; verificado en el
  CSS compilado). `@keyframes` happy-pop, float-heart, bar-shimmer + sus clases
  `.animate-*`. Guard global `@media (prefers-reduced-motion: reduce)` que colapsa animaciones
  y transiciones a 1ms.
- **Hook `useCountUp(from, to, durationMs=800)` (`src/ui/hooks/useCountUp.ts`):** conteo con
  requestAnimationFrame. En prefers-reduced-motion, duración 0, sin cambio o sin rAF setea el
  valor final directo (el estado nace en `to` vía initializer perezoso, sin setState en efecto).
  La matemática vive en `countUpValue` (pura, testeable sin DOM): redondea a entero y el último
  frame cae EXACTO en `to`. Tests del hook en `useCountUp.test.ts` (6 `it`: progress 0 = from,
  progress >=1 = to exacto, rango/monotonía dentro de [from,to], clamp de negativos, count-DOWN,
  enteros).
- **Partículas `FloatingHearts` (`src/ui/components/FloatingHearts.tsx`):** CSS puro, 5-7 💕 que
  nacen del sprite y suben (keyframe float-heart, stagger 60ms, deriva-X aleatoria ±20px vía
  `--drift`). La aleatoriedad se congela en un initializer perezoso de useState (no re-aleatoriza
  en re-render; cumple la regla de pureza del nuevo plugin react-hooks).
- **`HeartsBar` (modificado):** corazón/relleno SIEMPRE `--color-love`, vacío `--color-love-soft`,
  borde `--color-border` (cohesión del doc). Nueva prop opcional `animateFromHearts`: la barra
  se llena con transition-[width] 800ms `--ease-out-soft` desde el progreso "antes", el número
  cuenta con useCountUp y dispara `bar-shimmer` una vez al terminar (~820ms). Sin la prop, el
  comportamiento es idéntico al anterior (pinta el ancho directo).
- **`MissionResultScreen` (modificado):** corre la secuencia de juice — sprite con
  `animate-happy-pop`, FloatingHearts saliendo del sprite, "+X 💕" con conteo animado
  (display mono, `--color-love`) y HeartsBar con `animateFromHearts = heartsTotal - heartsEarned`.
  Migrado a tokens (bg-bg, text-ink-soft, border/surface, primary/shadow-cta).
- **`CompleteMissionScreen` (modificado):** anti double-tap — el CTA "LO HICE"/"SÍ LO HICE (TARDE)"
  y "Aceptar la pérdida" se desactivan al instante en el primer toque (estado `acting`, guardas
  `guardedComplete`/`guardedAcceptLoss`); press-in `active:scale-95` con `--ease-spring` 120ms;
  radio unificado al token `rounded-cta` y shadow `shadow-cta`. La penalización (cancelar) NO se
  tocó en su lógica; solo el radio/disabled de bajo riesgo.
- Decisiones donde el doc no especificaba: (1) el valor "antes" de la barra/conteo se deriva como
  `heartsTotal - heartsEarned` (el character que llega a MissionResultScreen ya trae el total
  DESPUÉS de la misión); (2) el hook expone su matemática como función pura `countUpValue` para
  poder testearla sin DOM/rAF (el entorno de Vitest es `node`, sin window); (3) el "ease-out-soft"
  del conteo se aproxima con un ease-out cúbico en JS (el bezier exacto vive en CSS para width);
  (4) la barra usa un flag `moved` + ratios derivados en vez de un estado de ratio, para no
  llamar setState síncrono dentro del efecto (regla nueva del plugin react-hooks); (5) el shimmer
  se dispara a ~820ms (apenas después de la transición de 800ms del width).
- **Revisar en navegador con cuidado (verificación manual del Director):** la secuencia de
  completar (sprite pop + partículas + conteo + llenado de barra ocurre en
  `MissionResultScreen`, que solo aparece cuando hay celebración R3 o hito grande — para verla en
  un caso simple, completar misiones hasta que el motor de reactividad dispare una celebración);
  que el "+X 💕" cuente y la barra se llene y haga shimmer; que las partículas naden del sprite y
  suban con deriva; y que con prefers-reduced-motion activado todo colapse (sin pop, sin float,
  conteo en valor final directo). Nota: el sprite "feliz" hoy es el placeholder (no hay sprite
  feliz dedicado aún); el "pop" sí corre sobre el sprite actual.

### 2026-06-14 — Pulido Fase 4 ola A — clamp M2, fechas es-MX, hito menor toast, nudge de respaldo
- Cuatro arreglos de pulido de bajo riesgo. NO se tocó la economía de corazones, niveles ni
  el reloj de 21 días. **154 tests en verde** (147 + 7 nuevos `it`), lint y build limpios. NO se tocó git.
- **Clamp de la barra de corazones (bug QA M2):** `heartsToNextLevel` (`src/game/hearts.ts`)
  ahora acota `current` a `[0, total]` SOLO para presentación. heartsTotal puede caer bajo el
  piso del nivel (deuda por penalizaciones, nivel no baja: M-2026-06-11-A) o quedar por encima
  del techo (bajó de nivel con corazones intactos, TC-042); sin clamp la barra mostraba
  "-20/40" o "55/40". No cambia heartsTotal real ni la lógica de niveles. `HeartsBar` ya
  clampaba el ANCHO; ahora el TEXTO también es coherente. Test del clamp agregado (nivel 1 con
  0 → "0/40"; nivel 1 con 75 → "40/40").
- **Fechas en es-MX:** nuevo `formatShortDate` ("4 jun 2026", `Intl` es-MX) en `src/ui/format.ts`
  para fechas absolutas. Reemplazadas las 3 interpolaciones de fecha ISO cruda: "venció el …"
  (`CompleteMissionScreen`), "Juntos desde …" (`ProfileScreen`) y la fecha del historial del
  perfil (`ProfileScreen` HistoryRow). El resto ya usaba `formatDeadline`/`formatLongDate`; el
  `value={deadline}` del date picker se deja ISO (lo exige el input).
- **Hito menor como toast:** el hito con `big === false` (`week1`, `firstHard`) ya NO abre la
  pantalla de resultado. En AMBOS paths (completar misión y abrir el Perfil) se reconoce
  (`acknowledgeMilestone`) y se muestra como Toast ligero de App ("✦ …"); se agregó render del
  Toast al case `profile`. El hito GRANDE sigue como cuadro de Cupido. Excepción: si un hito
  menor coexiste con una celebración (R3) al completar, la pantalla de resultado se queda (por
  el +💕 y la celebración) y el hito menor viaja adentro como la pill ligera que ya existía
  (para no perderlo ni abrir doble surface).
- **Nudge de respaldo (ICE 504, mitiga el riesgo #1):** campo `lastExportDate: string | null`
  en `GameState` (raíz). `createEmptyState` → null. Migración EXACTA como onboarded/milestonesShown:
  `normalizeLoaded` inyecta null si ausente; `isValidState` acepta ausente o (null | fecha ISO
  real) y rechaza otro tipo (number, "ayer", etc.); NO sube SCHEMA_VERSION. Al exportar
  (`DataScreen handleExport` → callback `onExported` → App `handleExported`) se setea a today.
  En `HomeScreen`, banner discreto y descartable (en memoria, no persistente) que invita a
  respaldar si hay ≥1 personaje Y (lastExportDate es null O pasaron >14 días). Enlaza a Respaldo
  (`onOpenData`). Tono gentil. Tests de migración del campo nuevo (ausente → null; tipo inválido
  y fecha no-real → rechaza) y de createEmptyState; los 18 tests de C1 siguen pasando.

### 2026-06-14 — Motor de reactividad (R2+R3+A1)
- Construido el motor de reactividad aprobado en P8-a (spec del vault como fuente de verdad).
  Decisión del Director respetada: R3 (celebración de frecuencia) es SOLO texto + expresión,
  NO toca corazones. El motor no toca corazones, niveles ni el reloj de 21 días: capa de lectura.
  Única excepción de estado: el array `milestonesShown` de A1.
- **Motor puro** (`src/game/reaction.ts`): `reactionFor(character, missions, today, opts?)`
  determinista. Separa derivación de señales (`deriveSignals`, sección 1 del spec) de la
  selección (`selectState`, prioridad exacta: overdueDebt > atRisk > cameBack > nearLevelUp >
  firstDone > brandNew > firstHardDone > goodStreak > default). Variantes inyectadas por
  `opts.variantIndex` (sin Math.random). `cameBackAfterGap` se deriva del HUECO entre las dos
  últimas completedDate (no de inactivitySince, que se reinicia al completar — nota del spec).
- **Copy** (`src/game/reactionCopy.ts`): tablas de R2/R3/A1 con el texto EXACTO del spec,
  separadas de la lógica (agregar frases no toca el motor).
- **Modelo de datos (A1):** campo `milestonesShown: string[]` en `Character` (default []).
  `createCharacter` lo inicializa. `normalizeLoaded` (storage.ts) lo inyecta a respaldos viejos
  per-character, igual que `onboarded`, SIN subir SCHEMA_VERSION. `isValidCharacter` acepta el
  campo ausente (no rechaza respaldos viejos) pero SÍ rechaza si está presente con tipo inválido
  (coherente con C1). `acknowledgeMilestone(state, characterId, milestoneId)` en engine.ts
  (idempotente, estilo acknowledge*Scene).
- **Surfacing (sin rediseñar pantallas):** R2 idle en la cabecera del Perfil (línea del personaje
  + Cupido) y versión corta de una línea en el Home SOLO para el personaje en riesgo (Cupido no
  en el Home). R3 + A1 en una pantalla de resultado al completar (`MissionResultScreen`): +💕 →
  celebración del personaje → cuadro de Cupido (hito grande, reusa PresenterDialog) o toast ligero
  (hito menor). El hito también se evalúa al abrir el Perfil (por si se cruzó por el paso del
  tiempo). Convivencia P7-b respetada: un solo Cupido por evento; la subida de nivel mantiene su
  LevelScene sola (no se mezcla con R3/A1).
- **Tests:** un fixture por estado R2, por disparador R3, por hito A1 (incluyendo "ya mostrado ->
  no repite"), prioridad (overdueDebt gana sobre atRisk), variante determinista,
  acknowledgeMilestone (idempotente), y migración de milestonesShown en storage (respaldo viejo
  sin el campo se carga con [], tipo inválido se rechaza). Los 18 tests de C1 siguen pasando.
- Decisiones de implementación donde el spec no especificaba: (1) `cameBackAfterGap` usa umbral
  14 días (AT_RISK_DAYS) para el hueco; (2) R3 tiene su propio orden de prioridad de disparadores
  (perfectWeek > consecutiveDays > threeInWeek); (3) `perfectWeek` exige además cero penalizaciones
  en la ventana de 7 días (failed/cancelled, referenciadas por su deadline, ya que no tienen fecha
  propia); (4) el surfacing de R3/A1 se hizo en una pantalla de resultado nueva en vez de inyectar
  en CompleteMissionScreen, porque hoy el "+X 💕" es un toast, no una confirmación persistente;
  (5) la subida de nivel NO dispara la pantalla de resultado (la LevelScene ya es la celebración).
- **147 tests en verde** (114 + 33), `npm run lint` y `npm run build` limpios. NO se tocó git.

### 2026-06-13 — Onboarding con Cupido (Bloques 1-3)
- Construido el MVP del onboarding con presentador (spec-y-recurrencia.md + flujo-y-guion.md
  del vault). Tres bloques, tests primero en el más sensible (Bloque 1).
- **Bloque 1 (modelo de datos):** campo `onboarded: boolean` en `GameState`.
  `createEmptyState` lo pone en `false`. NO se subió SCHEMA_VERSION (subirlo borraría
  partidas). `normalizeLoaded(state)` (`onboarded = state.onboarded === false ? false : true`)
  se aplica en `loadState` e `importStateJson` DESPUÉS de validar: un respaldo viejo sin el
  campo se carga como `true` (no re-onboardea), `false` explícito se conserva, basura → `true`.
  `isValidState` NO usa `onboarded` como criterio de rechazo, así que los 18 tests de C1
  (campos corruptos) siguen cayendo a estado vacío sin cambios. 6 tests nuevos de migración.
- **Bloque 2 (gate de inicio):** `App.tsx` se partió en el gate (`App`) y el flujo normal
  (`Game`). Si `onboarded === false` se renderiza `StartScreen` ANTES de construir
  `buildStartup` (Riesgo R1: la máquina de escenas nunca evalúa un estado nuevo). "Iniciar
  partida" marca `onboarded:true` y persiste AL INICIAR (no al terminar, §2: un abandono a
  media intro cae a Home vacío, no a un loop). "Cargar partida" reusa el file picker (extraído
  a `ImportFileButton`, compartido con `DataScreen`) y fuerza `onboarded:true` (cargar archivo
  SIEMPRE omite el onboarding); archivo inválido muestra el error y se queda en la pantalla.
- **Bloque 3 (flujo del presentador):** `OnboardingFlow` orquesta intro (6 cuadros, texto
  exacto §2) → tutorial crear personaje → cuadro puente → tutorial crear primera misión →
  handoff. `PresenterDialog` (pantalla completa, click para avanzar, "saltar intro ›") y
  `CoachStrip` (franja inferior con Cupido en miniatura, no bloquea el resto). El tutorial
  envuelve las pantallas REALES `CreateCharacterScreen` y `CreateMissionScreen` con dos props
  nuevas opcionales (`tutorial` oculta Cancelar + spotlight con ring; callbacks para que
  Cupido reaccione al campo); sin esas props el comportamiento es idéntico al anterior.
  Encadena personaje → misión sin pasar por Home; "Empezar" cae al Home con 1 personaje + 1
  misión. Copy paso a paso exacto de §3.
- **Arte:** todo placeholder. Cupido es un recuadro con emoji por pose + etiqueta
  (`src/ui/components/Cupido.tsx`, punto único de import: swap por los 6 PNG trivial). Fondo:
  gradiente rosa sólido. Sin dependencias nuevas.
- Decisiones donde los docs no especificaban: (1) el spotlight del tutorial se hizo con props
  opcionales en las pantallas reales (ring + ocultar Cancelar) en vez de un overlay que
  adivine posiciones; (2) `App` se partió en `App`/`Game` para que `buildStartup` no corra
  nunca sobre un estado no onboardeado (R1); (3) la pantalla de inicio carga el respaldo SIN
  modal de confirmación (no hay nada que pisar, a diferencia de `DataScreen`); (4) el paso
  "recompensa" del tutorial de misión se dispara cuando el formulario queda válido.
- **114 tests en verde** (108 + 6 de `onboarded`), `npm run lint` y `npm run build` limpios.
  NO se tocó git. Bloque 4 (recap de regreso) queda como follow-up.

### 2026-06-12 — P4 derecho de réplica + P5 deadline hoy
- Implementadas las decisiones P4 y P5 de Hector (DECISIONS.md del vault, 2026-06-12).
- **P5 (deadline hoy):** `createMission` ahora recibe `today` y valida que el deadline no
  sea anterior a hoy (`deadline_in_past`); el date picker de `CreateMissionScreen` tiene
  `min = hoy`. `rescheduleMission` valida la fecha nueva ANTES de cancelar para no penalizar
  un cambio que no va a suceder. Nota: antes el motor no validaba el deadline (solo la UI);
  ahora la regla vive en ambos lados.
- **P4 (derecho de réplica):** `checkExpiredMissions` se eliminó del motor (era el auto-fallo
  al abrir); `buildStartup` ya solo corre el check de abandono + re-hidratación de flags.
  `completeMission` acepta misiones vencidas y aplica el multiplicador por retraso
  (`calcHeartsEarned`, hasta hoy sin uso real). Acción nueva `acceptMissionLoss` = el flujo
  anterior (failed + penalización + escena de cancelación), ahora como decisión del usuario.
  `CompleteMissionScreen` muestra las dos opciones con preview de la recompensa reducida.
  `checkAbandonment` no cambió: el reloj de abandono sigue corriendo igual.
- **Tope de 3 pendientes:** las vencidas SIGUEN contando para el tope (la deuda ocupa
  espacio). Resolver la vencida (completar tarde o aceptar la pérdida) libera el cupo.
- Decisiones de implementación donde el doc no especificaba: sin ventana límite para
  completar tarde (piso 25% para siempre, hasta que el abandono se lleve al personaje);
  `acceptMissionLoss` solo exige que la misión esté pendiente (la UI es la que la ofrece
  únicamente para vencidas); el máximo de 14 días sigue siendo validación solo de UI.
- Docs actualizados con notas de decisión: `mecanicas-detalle.md` §4 (repo y vault),
  `flujo-pantallas.md` (rango del deadline y Pantalla 4, repo y vault), `qa-report.md`
  (nota de obsolescencia de TC-016/TC-024/TC-025/TC-040, mismo precedente que heartsTotal).
- Tests adaptados (TC-016/024/025/040 al contrato nuevo) + 15 nuevos (multiplicador con
  1/3/5/30 días de retraso, aceptar pérdida, tope con vencidas, buildStartup sin auto-fallo,
  deadline hoy/ayer): **108 tests en verde**, lint y build limpios.

### 2026-06-12 — Fixes de auditoría QA (C1, M1)
- Reporte del QA Auditor (auditoria-qa.md en el vault): 1 crítico, 2 mayores. Se
  corrigieron los dos marcados como bloqueantes antes de Fase 4.
- **C1 (crítico):** `isValidState` solo validaba schemaVersion y que los 3 campos fueran
  arrays; un respaldo con campos internos corruptos (fecha "ayer", heartsTotal string,
  status inventado) se importaba, se persistía, y brickeaba la app en la siguiente
  apertura (RangeError en los checks). Fix: validación profunda campo por campo de cada
  character/mission/happyEnding en `storage.ts` (tipos, enums, fechas ISO reales:
  rechaza también "2026-02-31"). `importStateJson` ahora devuelve `invalid_schema` para
  esos archivos y `loadState` cae a estado vacío en vez de explotar.
- **M1 (mayor):** los flags `pendingAbandonmentScene`/`pendingCancellationScene` eran
  write-only: si la app se cerraba durante una escena (o se importaba un respaldo con
  flags en true), la consecuencia narrativa se perdía para siempre. Fix: la construcción
  de escenas de apertura se extrajo de `App.tsx` a una función pura `buildStartup`
  (`src/game/startup.ts`) que además re-hidrata los flags que siguen en true sin
  duplicar las escenas de los checks de hoy. Para cancelaciones re-hidratadas usa la
  misión failed/cancelled más reciente del personaje como referencia; si no existe
  ninguna, limpia el flag sin escena (sin crash).
- 26 tests nuevos (16 de respaldos corruptos en `storage.test.ts`, 10 de `buildStartup`
  en `src/game/startup.test.ts`): **93 tests en verde**, lint y build limpios.

### 2026-06-11 (8) — Fase 3 cerrada + respaldo de datos en la UI
- Hector confirmó que la escena de cancelación ya se ve con su ilustración: **Fase 3
  completada** (abandono y cancelación verificados con paso de tiempo real).
- Respaldo de datos (deuda de Fase 2): nueva `DataScreen.tsx` ("Respaldo") con exportar
  (descarga JSON con fecha en el nombre) e importar (valida con `importStateJson`,
  distingue JSON inválido de schema incorrecto, y pide confirmación con el conteo de lo
  que se va a cargar antes de reemplazar el estado).
- Acceso: botón 💾 discreto en el footer del Home (`onOpenData`), pantalla nueva en el
  router de `App.tsx` (`handleImportState` reemplaza el estado completo y muestra toast).
- Limpieza de ramas mergeadas hecha: el repo queda solo con `master`.
- `.claude/launch.json` agregado para verificación visual con el preview de Claude Code.
- Verificado en navegador real: Home con botón 💾, pantalla Respaldo renderiza, volver
  funciona, sin errores de consola. 67 tests, lint y build limpios.

### 2026-06-11 (7) — Verificación de Fase 3 por Hector + fix de ilustración en cancelación
- Hector verificó manualmente los triggers de tiempo: la escena de abandono funciona bien.
- Hallazgo de Hector: la escena de cancelación no mostraba la ilustración. Causa: la spec
  original de Pantalla 7 (`flujo-pantallas.md`) pedía solo sprite con expresión triste;
  `CANCELLATION_SCENE` estaba importada en `sprites.ts` pero ninguna pantalla la usaba.
- Fix: `CancellationScene.tsx` ahora muestra `escena-cancelacion.png` en la parte superior
  (mismo patrón que `AbandonmentScene`), reemplazando al sprite. Doc actualizado en repo
  y vault con la decisión de Hector (2026-06-11).
- También se registró en este doc la decisión de prioridad de Hector: export/import en UI
  primero, después Fase 4 (que ahora es parte del MVP), y que Hector genera las 5 escenas
  finales con el paquete de arte del vault.
- 67 tests en verde, `npm run lint` y `npm run build` limpios.

### 2026-06-11 (6) — Cierre de sesión: PRs #2 y #3 mergeadas + GitHub Pages
- PR #2 (Fase 2: las 7 pantallas) mergeada a `master`.
- GitHub Pages configurado y funcionando: la app está publicada en
  https://hectoraraujo-oss.github.io/habit-dating-sim-app/, deploy automático en cada
  push a `master`.
- PR #3 (eliminar personaje completo, con confirmación) mergeada a `master`.
- 67 tests en verde, `npm run build` y `npm run lint` limpios en `master`.
- Revisión de Fase 3: el criterio de "checks de vencimiento y abandono al abrir la app"
  ya estaba implementado desde Fase 2 (`initGame` en `App.tsx`). Próximo paso documentado
  arriba.

### 2026-06-11 (5) — PR #3: Eliminar personaje
- Se reemplazó el alcance de la PR #3 (antes "borrar misión pendiente", revertido) por
  "eliminar personaje completo": `deleteCharacter` en `engine.ts` borra al personaje y
  todas sus misiones, y libera su slot (67 tests en verde).
- UI: botón discreto "Eliminar personaje" al fondo de `ProfileScreen`, con diálogo de
  confirmación ("¿Seguro que quieres eliminar a [nombre]? Esto borrará el personaje y
  todos sus hábitos para siempre.") y botones Cancelar/Eliminar.
- `App.tsx` conecta el flujo: al confirmar, el personaje desaparece del Home, el slot
  queda libre y aparece un toast "[nombre] fue eliminado."
- Verificado en navegador: crear personaje, abrir su perfil, eliminar, vuelve a Home con
  el slot libre y el toast correcto.
- `npm run test` (67/67), `npm run build` y `npm run lint` limpios. Push a
  `fix/delete-mission` y PR #3 actualizada.

### 2026-06-11 (4) — Cierre de sesión
- PR #1 (Fase 1) creada y fusionada a master por Hector ✅
- Fase 2 terminada y subida a la rama, SIN PR todavía
- Hector empezó a probar la app localmente: descargó el ZIP y se quedó en el paso de
  navegar con `cd` hasta la carpeta del proyecto en cmd (Windows). Instrucciones ya dadas
- Pendiente de decidir: GitHub Pages para probar desde un link sin instalar nada

### 2026-06-11 (3) — Fase 2: las 7 pantallas
- UI completa en React + Tailwind: Home, Perfil, Crear personaje, Crear misión,
  Marcar completa, y las 3 escenas (nivel/boda, abandono, cancelación)
- `App.tsx` orquesta navegación, corre los checks al abrir y persiste cada cambio
- Helpers de motor para la UI: `acknowledge*Scene`, `completedMissionsCount`,
  `daysTogether` (con tests — 64 en total)
- Placeholders de pixel art conectados (sprites por hash de id, escenas por nivel)
- Verificación visual con Playwright: flujo completo sin errores de consola

### 2026-06-11 (2) — Decisiones de Hector aplicadas al motor
- Hector eligió: contador único de corazones que retrocede con penalizaciones (clamp a 0),
  y reloj de abandono que nunca para (bajadas de nivel acumulables, en nivel 0 se va)
- Motor y tests reescritos a ese modelo; campo `inactivitySince` agregado al Character
- Notas de decisión agregadas a `qa-report.md`, `mecanicas-detalle.md` y `CLAUDE.md`
- 59 tests en verde

### 2026-06-11 — Fase 1: motor del juego
- Tipos, constantes, helpers de fecha, cálculo de corazones/niveles y motor de acciones
  como funciones puras (la fecha "hoy" siempre entra como parámetro — todo testeable)
- Capa de persistencia con localStorage inyectable, versión de schema y export/import JSON
- 42 TCs del QA report portados a Vitest + tests de corazones y storage (56 en total, verdes)
- Scripts `test` y `test:watch` agregados a `package.json`
- Documentadas 7 decisiones de diseño tomadas al resolver contradicciones entre docs (arriba)

### 2026-06-10 — Setup inicial + GitHub
- Se creó el proyecto con `npm create vite@latest -- --template react-ts`
- Se configuró Tailwind v4 vía plugin de Vite
- Se reemplazó el contenido default de `App.tsx` por "Hola Habit Dating Sim"
- Se copiaron los docs de diseño desde el vault a `docs/`
- Se creó repo privado en GitHub y se hizo push inicial
- Se configuró el repo para dispatch remoto de Claude Code (GitHub App / Actions)
