"""Recorta objetos.png (cuadricula de 3x2 sobre magenta) a src/assets/objetos."""
from PIL import Image, ImageChops
from exportar import AQUI, limpiar

SALIDA = AQUI.parent.parent / "src" / "assets" / "objetos"
SALIDA.mkdir(parents=True, exist_ok=True)
hoja = Image.open(AQUI / "objetos.png").convert("RGB")
W, H = hoja.width // 3, hoja.height // 2
for i, nombre in enumerate(["taza", "dibujo", "planta", "lampara", "carta", "cojin"]):
    x, y = i % 3 * W, i // 3 * H
    img = hoja.crop((x + 6, y + 6, x + W - 6, y + H - 6))
    r, g, b = img.split()
    fondo = ImageChops.multiply(ImageChops.subtract(r, g).point(lambda v: 255 if v > 110 else 0),
                                ImageChops.subtract(b, g).point(lambda v: 255 if v > 110 else 0))
    img = img.convert("RGBA")
    img.putalpha(ImageChops.invert(fondo))
    img = limpiar(img)
    img = img.crop(img.getbbox())
    img.save(SALIDA / f"{nombre}.webp", lossless=True, method=6)
    print(nombre, img.size)
