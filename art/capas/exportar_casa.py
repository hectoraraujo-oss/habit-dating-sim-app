"""Exporta la casa y los tres cuartos a src/assets/casa como webp."""
from pathlib import Path
from PIL import Image

salida = Path(__file__).resolve().parents[2] / "src/assets/casa"
salida.mkdir(parents=True, exist_ok=True)
for origen, destino in [("casa", "casa"), ("cuarto", "cuarto-1"), ("cuarto-2", "cuarto-2"), ("cuarto-3", "cuarto-3")]:
    Image.open(Path(__file__).parent / f"{origen}.png").convert("RGB").save(salida / f"{destino}.webp", quality=86)
