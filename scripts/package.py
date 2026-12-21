"""Build a Tableau Package with a workspace extension and all web assets."""
import json
import re
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

ROOT = Path(__file__).resolve().parent.parent


def main():
    tableau = ROOT / "tableau"
    manifest = tableau / "manifest.json"
    metadata = json.loads(manifest.read_text(encoding="utf-8"))
    output = ROOT / "dist" / f"Tableau-Pets-{metadata['version']}.tpkg"
    output.parent.mkdir(exist_ok=True)

    public = ROOT / "public"
    content = [
        "index.html",
        "app.css",
        "app.js",
        "core/pet.js",
        "pets/index.js",
        "title-bar.js",
        "vendor/LICENSE.txt",
        "vendor/tableau.extensions.1.18.1.min.js",
    ]
    for pet in sorted((public / "pets").iterdir()):
        if pet.is_dir() and re.fullmatch(r"[a-z0-9-]+", pet.name):
            content.append(f"pets/{pet.name}/definition.js")
            if (pet / "frames.png").is_file():
                content.append(f"pets/{pet.name}/frames.png")

    for name in content:
        if not (public / name).is_file():
            raise FileNotFoundError(f"Missing package asset: {name}")

    with ZipFile(output, "w", ZIP_DEFLATED) as package:
        package.write(manifest, "manifest.json")
        package.write(tableau / "tableau-pets.trex", "extensions/tableau-pets.trex")
        for name in content:
            package.write(public / name, f"content/{name}")
    print(output)


if __name__ == "__main__":
    main()
