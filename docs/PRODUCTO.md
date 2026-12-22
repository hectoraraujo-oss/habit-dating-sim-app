# Producto

## La idea

Un hobby abandonado no duele porque es un pendiente. Aquí es alguien que se arregló y te está esperando. La app convierte cumplir en dar atención, y olvidar en una silla vacía.

Es un proyecto personal de Hector, para sus propios hobbies. No es comercial.

## El ciclo

1. **Creas** a un personaje: lo nombras como tu hobby y lo vistes. Se muda a un piso. Caben tres.
2. **Le propones una cita:** qué vas a hacer, qué tan difícil es y para cuándo.
3. **Cumples** y ganas corazones: cena, picnic y boda.
4. **Fallas** y pierdes corazones. Lo ves esperando en el restaurante cerrado.
5. **Desapareces** y se enfría, baja de nivel y al final se va.
6. **Cada domingo** Cupido cierra la semana en el show.

Los números están en [REGLAS.md](REGLAS.md).

## Vocabulario

En pantalla se dice **cita**, **hobby**, **piso** y **cierre de show**. En el código son `Mission`, `Character`, `slotNumber` y `show`. No uses "misión" ni "hábito" en la UI. Las opciones que ve el jugador no llevan términos técnicos.

## Cupido

Un corazón con sombrero de copa, alas y micrófono. Conductor excéntrico de programa japonés de variedades, con la intensidad del Dr. Hakim, el libro de It Takes Two: metiche, teatral y convencido de que va a salvar tu relación.

- **Sí:** gritos cortos, el foro, el público, la producción, el confeti en el ojo. De pronto se pone serio y pega.
- **No:** regaños, culpa, frases de coach, chistes sobre japoneses.
- **Cuándo sale en grande:** tutorial, cierre de show, subir de nivel, boda y pérdida. El resto del tiempo comenta en una línea. Si sale diario, cansa.

Los personajes hablan distinto: poco, en primera persona, con ternura y sin reclamo.

## Dirección visual

- **Personajes:** muñecos blancos de pixel art, siempre sin rostro, con el nombre del hobby en la cara. Su identidad son el pelo, los accesorios y la ropa que eligió el jugador.
- **Vestuario por escena:** cada escena trae su ropa. El pelo y los accesorios son siempre los del jugador.
- **Escenas:** pixel art detallado, con luz y ambiente. La vara es la del abandono: cuarto a oscuras y luz de tele.
- **Color:** noche morada, crema, rosa para la acción principal y amarillo de reflector para lo de hoy y Cupido. Están como tokens en `src/index.css`.
- **Letra:** Jersey 10 (pixel) para títulos y Baloo 2 para leer.
- **Cámara:** los personajes no tienen cara, así que la distancia, la inclinación y la luz dicen lo que sienten. Cortes rápidos para lo divertido y un solo acercamiento lento para lo íntimo. Se usa en el tutorial, al conocer a alguien y después de una cita. En lo diario no, porque cansa.
- **Tele japonesa:** rótulos grandes con contorno en tutorial y show.

## Pantallas

| Pantalla | Para qué | Archivo en `src/ui/screens/` |
|---|---|---|
| Inicio | Empezar o cargar partida | `StartScreen` |
| Tutorial | Episodio 1: por qué existe, conocerlo y primera cita | `../onboarding/OnboardingFlow` |
| Casa | Los tres pisos con su letrero de hoy | `HouseScreen` |
| Cuarto | Ver al personaje y resolver su cita | `RoomScreen` |
| Chats | Mensajes y citas por personaje | `ChatScreens` |
| Show | Semana en curso, repetición y álbum de bodas | `ShowScreen` |
| Cierre de show | El episodio de cada domingo | `WeeklyShow` |
| Su ficha | Estadísticas, historial y eliminar | `ProfileScreen` |
| Crear personaje / cita | Vestidor y formulario | `CreateCharacterScreen`, `CreateMissionScreen` |
| Resultado | ¡Cumpliste! | `MissionResultScreen` |
| Conocerlo | Temperamento y "¿Por qué yo?", la primera vez que entras a su cuarto | `MeetScreen` |
| El regreso | Te reciben tras 5 días sin abrir la app | `ComebackScreen` |
| Después de la cita | "¿Cómo te fue?" y "¿Repetimos?" | `AfterDateScreen` |
| Escenas | Nivel y boda, pérdida, cancelación | `LevelScene`, `AbandonmentScene`, `CancellationScene` |
| Respaldo | Exportar, importar y empezar de nuevo | `DataScreen` |

Barra de abajo: **Casa, Chat y Show**. En pantallas chicas el personaje se encoge para que el botón de cumplir siempre se vea.
