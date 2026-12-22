"""Arma cada escena por capas: fondo, cuerpo vestido, pelo, accesorios, manos y nombre."""
from pathlib import Path
from statistics import median
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

AQUI = Path(__file__).parent


def abrir(n):
    return Image.open(AQUI / f"{n}.png").convert("RGB")


def figura(img):
    """Todo lo que no es el fondo magenta. Los morados de la ropa se conservan."""
    r, g, b = img.split()
    alto = ImageChops.darker(r, b).point(lambda v: 255 if v > 220 else 0)
    sin_verde = g.point(lambda v: 255 if v < 110 else 0)
    return ImageChops.invert(ImageChops.multiply(alto, sin_verde))


def capa(img, mascara):
    salida = img.convert("RGBA")
    salida.putalpha(mascara)
    return salida


def diferencia(base, con):
    """Lo que `con` agrega sobre `base`."""
    r, g, b = ImageChops.difference(base, con).split()
    d = ImageChops.lighter(ImageChops.lighter(r, g), b).point(lambda v: 255 if v > 45 else 0)
    d = d.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(7))
    return capa(con, ImageChops.multiply(d, figura(con)))


def encoger(pieza, factor):
    """Reduce una pieza sin moverla de su centro."""
    caja = pieza.getbbox()
    recorte = pieza.crop(caja)
    chico = recorte.resize((round(recorte.width * factor), round(recorte.height * factor)), Image.NEAREST)
    lienzo = Image.new("RGBA", pieza.size)
    lienzo.paste(chico, ((caja[0] + caja[2] - chico.width) // 2, (caja[1] + caja[3] - chico.height) // 2))
    return lienzo


def cabeza(nombre):
    """(centro x, orilla superior, radio) de la cabeza, ajustando un circulo a su parte alta."""
    m = figura(abrir(nombre))
    _, y0, _, _ = m.getbbox()
    radios, centros = [], []
    for k in range(30, 85, 5):
        x0, _, x1, _ = m.crop((0, y0 + k, m.width, y0 + k + 1)).getbbox()
        w = x1 - x0
        radios.append((w * w / 4 + k * k) / (2 * k))
        centros.append((x0 + x1) / 2)
    return median(centros), y0, median(radios)


def mover(pieza, de, a):
    """Lleva una pieza dibujada sobre la cabeza `de` a la cabeza `a`."""
    s = a[2] / de[2]
    grande = pieza.resize((round(pieza.width * s), round(pieza.height * s)), Image.NEAREST)
    lienzo = Image.new("RGBA", pieza.size)
    lienzo.paste(grande, (round(a[0] - de[0] * s), round(a[1] - de[1] * s)))
    return lienzo


def tintar(c, tinte):
    canales = c.split()
    rgb = [canales[i].point(lambda v, f=tinte[i]: int(v * f)) for i in range(3)]
    return Image.merge("RGBA", (*rgb, canales[3]))


# Poligonos de las manos que tapan el pelo, en pixeles de 1672x941.
MANOS = {
    "cena": [[(648, 462), (711, 472), (781, 545), (761, 620), (726, 720), (686, 735), (621, 725), (626, 640), (694, 550), (651, 520)],
             [(721, 655), (1036, 655), (1036, 735), (721, 735)]],
    "abandono": [[(631, 400), (686, 415), (711, 500), (711, 605), (626, 605), (626, 500)],
                 [(921, 400), (976, 400), (986, 500), (971, 610), (886, 610), (884, 490)]],
    "cancelacion": [[(661, 482), (696, 485), (781, 580), (771, 650), (731, 750), (661, 740), (671, 600), (661, 530)],
                    [(976, 482), (1011, 490), (1001, 590), (1011, 740), (941, 750), (901, 650), (891, 580)]],
}
TINTES = {
    "nivel-1": (1.0, 0.90, 0.78), "nivel-2": (1.0, 1.0, 1.0), "nivel-3": (1.0, 0.95, 0.96),
    "abandono": (0.66, 0.72, 0.88), "cancelacion": (0.80, 0.77, 0.78),
}
ESCENAS = {"nivel-1": "cena", "nivel-2": "picnic", "nivel-3": "boda",
           "abandono": "abandono", "cancelacion": "cancelacion"}

PERSONAJES = [
    {"nombre": "creatividad", "piezas": ["pelo-corto", "acc-bigote", "acc-boina"],
     "atuendo": "atuendo-pintor", "boda": "ropa-boda-traje"},
    {"nombre": "ejercicio", "piezas": ["pelo-largo"],
     "atuendo": "atuendo-deporte", "boda": "ropa-boda-vestido"},
]

BASE = abrir("cuerpo-reposo")
CABEZA_BASE = cabeza("cuerpo-reposo")
PIEZAS = {n: diferencia(BASE, abrir(n)) for n in ("pelo-corto", "pelo-largo", "acc-boina", "acc-bigote")}
PIEZAS["acc-bigote"] = encoger(PIEZAS["acc-bigote"], 0.72)


def personaje(quien, pose, ropa, tinte):
    """Capa transparente con el personaje completo en una pose."""
    cuerpo = abrir(ropa)
    vestido = capa(cuerpo, figura(cuerpo))
    testa = cabeza(f"cuerpo-{pose}")
    lienzo = vestido.copy()
    for pieza in quien["piezas"]:
        lienzo.alpha_composite(mover(PIEZAS[pieza], CABEZA_BASE, testa))
    if pose in MANOS:
        m = Image.new("L", cuerpo.size)
        for poligono in MANOS[pose]:
            ImageDraw.Draw(m).polygon(poligono, fill=255)
        lienzo.alpha_composite(capa(cuerpo, ImageChops.multiply(m, figura(cuerpo))))
    lienzo = tintar(lienzo, tinte)
    cx, y0, r = testa
    tam = int(r * 0.25)
    while True:
        fuente = ImageFont.truetype("C:/Windows/Fonts/consolab.ttf", tam)
        if fuente.getlength(quien["nombre"]) <= r * 1.35 or tam <= 14:
            break
        tam -= 1
    ImageDraw.Draw(lienzo).text((cx, y0 + r * 1.05), quien["nombre"], font=fuente, fill=(40, 80, 30), anchor="mm")
    return lienzo


if __name__ == "__main__":
    salida = AQUI / "armadas"
    salida.mkdir(exist_ok=True)
    filas = []
    for i, quien in enumerate(PERSONAJES, 1):
        reposo = Image.new("RGBA", BASE.size, (253, 240, 245, 255))
        reposo.alpha_composite(personaje(quien, "reposo", quien["atuendo"], (1, 1, 1)))
        fila = [reposo]
        for escena, pose in ESCENAS.items():
            ropa = {"cena": "ropa-cena", "picnic": "ropa-picnic", "boda": quien["boda"],
                    "abandono": "ropa-abandono", "cancelacion": "ropa-cancelacion"}[pose]
            img = abrir(f"fondo-{escena}").resize(BASE.size).convert("RGBA")
            img.alpha_composite(personaje(quien, pose, ropa, TINTES[escena]))
            fila.append(img)
        for nombre, img in zip(["reposo", *ESCENAS], fila):
            img.convert("RGB").save(salida / f"p{i}-{nombre}.png")
        filas.append(fila)

    w, h = 640, 360
    hoja = Image.new("RGB", (w * 2, h * 6), "white")
    for col, fila in enumerate(filas):
        for i, img in enumerate(fila):
            hoja.paste(img.convert("RGB").resize((w - 6, h - 6), Image.LANCZOS), (col * w, i * h))
    hoja.save(AQUI / "comparacion.png")
