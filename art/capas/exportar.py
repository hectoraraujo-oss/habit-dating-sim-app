"""Exporta las capas a src/assets/look (mitad de tamano) y el acomodo a layout.json."""
import json
from PIL import Image, ImageChops, ImageDraw
from armar import (AQUI, BASE, CABEZA_BASE, ESCENAS, MANOS, PIEZAS, TINTES, abrir, cabeza, capa,
                   figura, mover, tintar)

SALIDA = AQUI.parent.parent / "src" / "assets" / "look"
SALIDA.mkdir(parents=True, exist_ok=True)
MITAD = (BASE.width // 2, BASE.height // 2)


def guardar(img, nombre):
    img.resize(MITAD, Image.NEAREST).save(SALIDA / f"{nombre}.webp", lossless=True, method=6)


def vestido(n):
    img = abrir(n)
    return capa(img, figura(img))


ROPAS = {"reposo": ["pintor", "deporte"], "cena": ["cena"], "picnic": ["picnic"],
         "boda": ["boda-traje", "boda-vestido"], "abandono": ["abandono"],
         "cancelacion": ["cancelacion"]}
tintes = {pose: TINTES[escena] for escena, pose in ESCENAS.items()} | {"reposo": (1, 1, 1)}
layout, union = {"ancho": MITAD[0], "alto": MITAD[1], "poses": {}}, None

for pose, ropas in ROPAS.items():
    testa = cabeza(f"cuerpo-{pose}")
    for ropa in ropas:
        archivo = f"atuendo-{ropa}" if pose == "reposo" else f"ropa-{ropa}"
        entera = vestido(archivo)
        guardar(tintar(entera, tintes[pose]), f"{pose}-ropa-{ropa}")
        if pose == "reposo":
            union = entera.getbbox() if union is None else (
                min(union[0], entera.getbbox()[0]), min(union[1], entera.getbbox()[1]),
                max(union[2], entera.getbbox()[2]), max(union[3], entera.getbbox()[3]))
        if pose in MANOS:
            m = Image.new("L", entera.size)
            for poligono in MANOS[pose]:
                ImageDraw.Draw(m).polygon(poligono, fill=255)
            manos = entera.copy()
            manos.putalpha(ImageChops.multiply(m, entera.getchannel("A")))
            guardar(tintar(manos, tintes[pose]), f"{pose}-manos")
    for nombre, pieza in PIEZAS.items():
        movida = mover(pieza, CABEZA_BASE, testa)
        guardar(tintar(movida, tintes[pose]), f"{pose}-{nombre.split('-', 1)[1]}")
        if pose == "reposo":
            c = movida.getbbox()
            union = (min(union[0], c[0]), min(union[1], c[1]), max(union[2], c[2]), max(union[3], c[3]))
    cx, y0, r = testa
    layout["poses"][pose] = {"x": round(cx / 2), "y": round((y0 + r * 1.05) / 2), "r": round(r / 2)}

for escena in ESCENAS:
    abrir(f"fondo-{escena}").resize(MITAD, Image.LANCZOS).save(SALIDA / f"fondo-{escena}.webp", quality=88)

lado = max(union[2] - union[0], union[3] - union[1]) // 2 + 4
layout["retrato"] = [(union[0] + union[2]) // 4 - lado // 2, (union[1] + union[3]) // 4 - lado // 2, lado, lado]
(SALIDA / "layout.json").write_text(json.dumps(layout, indent=1))

assets = SALIDA.parent
for pose in ["saludo", "explicar", "corazon", "celebrar", "serena", "despedida"]:
    Image.open(AQUI / "cupido" / f"cupido-{pose}.png").resize((384, 384), Image.NEAREST).save(
        assets / f"cupido-{pose}.png", optimize=True)
abrir("cupido-fondo").resize(MITAD, Image.LANCZOS).save(assets / "fondo-intro.png", optimize=True)
