import sys
from PIL import Image
out, *files = sys.argv[1:]
w, h = 640, 360
hoja = Image.new("RGB", (w*3, h*((len(files)+2)//3)), "white")
for i, f in enumerate(files):
    hoja.paste(Image.open(f).convert("RGB").resize((w-6, h-6), Image.LANCZOS), ((i%3)*w, (i//3)*h))
hoja.save(out)
