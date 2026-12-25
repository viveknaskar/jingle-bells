"""Join src/ and data/ into one index.html. Usage: python3 build.py"""
import base64
from pathlib import Path

ROOT = Path(__file__).parent
SRC, DATA = ROOT / "src", ROOT / "data"

# Order matters: later files use names that earlier files define.
ORDER = ["10_chars", "00_core", "05_map", "11_outfits", "20_materials", "30_world",
         "40_vehicles", "45_fx", "47_audio", "48_real", "50_game", "60_ui", "90_main"]


def data_uri(name):
    return "data:image/jpeg;base64," + base64.b64encode((DATA / name).read_bytes()).decode()


baked = (
    "// baked data: motion clips and two photo textures\n"
    f"const ANIM={(DATA / 'anim.json').read_text()};\n"
    f'const ASSET={{brick:"{data_uri("brick.jpg")}",water:"{data_uri("water.jpg")}"}};\n'
)
code = "\n".join((SRC / f"{name}.js").read_text() for name in ORDER)
page = (SRC / "shell.html").read_text()
page = page.replace("const POST={", baked + "const POST={", 1).replace("/*JS*/", code, 1)
(ROOT / "index.html").write_text(page)
print(f"index.html: {len(page) // 1024} KB")
