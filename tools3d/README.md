# The website's 3D stage

- `build.py` models the stage gear in Blender (`pip install bpy pillow`), exports `out/stage.glb` (copy to `docs/3d/`) and renders the stills behind the page (`docs/img/cine-*.webp`).
  `python build.py glb` or `python build.py render wide|guitar|amps 110 1920`
- `tex/` holds 512 px `<name>_d|_n|_r.jpg` maps made from Poly Haven (CC0): leather_white (tolex), worn_planks (wood), denim_fabric (cloth).
- `stage3d.src.js` is the live scene. Build it with
  `esbuild stage3d.src.js --bundle --minify --format=iife --legal-comments=eof --outfile=../docs/stage3d.js` (needs the `three` package).
