# Arte

La dirección visual está en [PRODUCTO.md](PRODUCTO.md). Aquí está cómo se produce.

## Cómo se arma un personaje

La app encima capas transparentes, de abajo hacia arriba:

**fondo, cuerpo con ropa, pelo, bigote, boina y manos.** El nombre lo escribe el código sobre la cara.

Con boina se usa una versión recortada del pelo (`-gorra`), para que no se asome por encima. `exportar.py` la hace y también limpia el borde magenta.

Los objetos de las anécdotas salen de `objetos.png` con `exportar_objetos.py`. Correrlo también vuelve a exportar las capas: regresa `src/assets/look` con git.

Hay seis poses: reposo, cena, picnic, boda, abandono y cancelación. El pelo y los accesorios se dibujaron una sola vez; el script los acomoda en la cabeza de cada pose. `src/ui/look.ts` decide qué capas van y `CharacterArt.tsx` las pinta.

Opciones actuales: pelo corto o largo, boina, bigote, ropa de pintor o deporte, y traje o vestido en la boda.

## Dónde está cada cosa

- **Fuentes:** `art/capas/*.png`. **No están en git** porque el repo es público y pesan unos 100 MB. Viven solo en la compu de Hector. Sin ellas se puede programar, pero no volver a exportar.
- **Lo que usa la app:** `src/assets/look/`, `src/assets/casa/` y `src/assets/cupido-*.png`. Sí están en git.
- **Referencia de estilo:** `src/assets/personaje-*.png` y `escena-*.png`. La app ya no los usa. **No los borres:** definen el estilo y son el origen de las capas.
- **Ícono:** `public/icono-*.png`, hecho con la pose de saludo de Cupido.

## Generar imágenes

Se generan con Codex y la cuenta ChatGPT Plus de Hector. No tiene costo extra, pero gasta su límite de uso: avísale.

```bash
cd art/capas
source gen.sh
gen nombre-salida "prompt en inglés" referencia1.png [referencia2.png]
```

- Si `nombre-salida.png` ya existe, no lo vuelve a generar.
- Pasa siempre una referencia existente. Para ropa o pose, el cuerpo base `cuerpo-reposo.png` o el de esa pose.
- Pide **fondo magenta plano** (`#FF00FF`). El script lo quita.
- Pide que no cambie nada más: mismo tamaño, posición y encuadre.

## Exportar

Requiere Python con Pillow.

```bash
cd art/capas
python armar.py            # hojas de revisión en armadas/ y comparacion.png
python recortar_cupido.py  # solo si cambió Cupido; va antes de exportar.py
# Ojo: exportar.py oscurece fondo-cancelacion.webp, que se aclaró después. Regrésalo con git.
python exportar.py         # capas, layout.json, Cupido y fondo del foro a src/assets/
python exportar_casa.py    # casa y cuartos
```

## Agregar una opción de look

Ejemplo, un tercer peinado:

1. Genera `pelo-<nombre>.png` sobre el cuerpo en reposo, con fondo magenta.
2. Agrégalo en `armar.py` y `exportar.py`. Exporta y mira las seis poses.
3. Amplía el tipo en `src/types.ts`, la validación `isLook` en `src/storage.ts` y las capas en `src/ui/look.ts`.
4. Agrega el botón en `CreateCharacterScreen.tsx`.
5. No quites opciones existentes: hay partidas que ya las usan.
