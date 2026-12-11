from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "renderer" / "apple-icon.png"
OUTPUT = ROOT / "assets" / "urban-by-mila.ico"
SIZES = [(256, 256), (128, 128), (64, 64), (48, 48), (32, 32), (16, 16)]


def main() -> None:
    if not SOURCE.is_file():
        raise SystemExit(f"App icon source not found: {SOURCE}")

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(SOURCE) as source:
        if source.width != source.height:
            raise SystemExit("App icon source must be square.")
        icon = source.convert("RGBA").resize((256, 256), Image.Resampling.LANCZOS)
        icon.save(OUTPUT, format="ICO", sizes=SIZES)

    with Image.open(OUTPUT) as generated:
        available = generated.ico.sizes()
    missing = set(SIZES) - available
    if missing:
        raise SystemExit(f"Generated icon is missing sizes: {sorted(missing)}")

    sizes = ", ".join(f"{width}x{height}" for width, height in sorted(available))
    print(f"Created {OUTPUT} with sizes: {sizes}")


if __name__ == "__main__":
    main()
