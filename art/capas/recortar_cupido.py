"""Quita el magenta a las poses de Cupido y las deja en un lienzo cuadrado comun."""
from PIL import Image
from armar import AQUI, abrir, capa, figura

POSES = ["saludo", "explicar", "corazon", "celebrar", "serena", "despedida"]
capas = {p: capa(abrir(f"cupido-{p}"), figura(abrir(f"cupido-{p}"))) for p in POSES}
cajas = [c.getbbox() for c in capas.values()]
x0, y0 = min(c[0] for c in cajas), min(c[1] for c in cajas)
x1, y1 = max(c[2] for c in cajas), max(c[3] for c in cajas)
lado = max(x1 - x0, y1 - y0)
salida = AQUI / "cupido"
salida.mkdir(exist_ok=True)
hoja = Image.new("RGBA", (400 * 6, 400), (253, 240, 245, 255))
for i, (pose, c) in enumerate(capas.items()):
    lienzo = Image.new("RGBA", (lado, lado))
    lienzo.paste(c.crop((x0, y0, x1, y1)), ((lado - (x1 - x0)) // 2, lado - (y1 - y0)))
    lienzo = lienzo.resize((512, 512), Image.NEAREST)
    lienzo.save(salida / f"cupido-{pose}.png")
    hoja.alpha_composite(lienzo.resize((400, 400), Image.LANCZOS), (i * 400, 0))
hoja.save(salida / "_hoja.png")
