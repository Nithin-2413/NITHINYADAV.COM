# Nithin · Sky to sea

Run `npm ci` and `npm run dev` on Node 22.13 or newer. Build with `npm run build` and serve dist at the origin root. For the offline version, run `python3 package_site.py` after building. It creates Nithin.html one directory above the project.

## Scene

Each section in index.html provides a native scroll anchor. main.js maps that progress to an interpolated shot list with camera position, pitch, bank, subject framing, distance and bearing. character.js builds the profiled surfaces, poses, joint motion and arm deformation. backdrop.js contains the terrain, foliage, flower field, cutout atlas, atmospheric layers and wind. marine.js generates the animal geometry, markings, stroke cycles, schools and reef life. water.js renders displaced waves and an underwater lens pass. Interface sound uses synthesized noise. Service actions are demonstrations with no external transactions.

## Rendering

The live scene uses WebGL 2. Motion preferences and the lighter animation option are available from Menu. Without WebGL the viewer loads nearby WebP frames only. The two layouts each contain 121 scroll samples plus four precise chapter views for reduced motion. These are discrete renders and have no idle movement. Use Python Playwright with Chromium to regenerate the fallback. Build using `npm run build -- --mode capture --outDir stage`, serve stage at localhost:5122 and run render_frames.py from this directory. Then rebuild production. Only deploy dist.

## Rights and content

The character adapts the provided Baymax reference material. Confirm character rights before commercial publication. The sky and meadow are existing project artwork. The reef backdrop and plant and cloud atlas are generated illustrations. The character, wildlife, water and terrain geometry are procedural. Three.js and Manrope notices are under licenses. The only featured project is this experience. No other client details or results are included.
