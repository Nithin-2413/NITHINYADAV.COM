# Nithin · Sky to sea

Run `npm ci` and `npm run dev` on Node 22.13 or newer. Build with `npm run build` and serve dist at the origin root. For the offline version, run `python3 package_site.py` after building. It creates Nithin.html one directory above the project.

## Direction

Native scroll anchors in index.html drive the interpolated camera in main.js. The scene travels from an aerial cloud sea over snowy mountains to a pine forest, meadow, beach, reef, turtle encounter and deep ocean. The shoreline includes a case study of this project. The service examples send no requests.

- character.js builds the profiled body and articulated arms. attention.js handles pointer and touch input. The gaze leads, the torso follows and the shoulder and elbow move on bounded arcs. Pause near one hand at the forest overlook or on the beach. Let the pointer rest to release the pose. Tap the character at the start or finish for a wave.
- backdrop.js progressively loads photographic plates and maps them into the journey using depth-dependent sampling, haze, cloud occlusion and contact shading. The animal and reef photography move with the underwater current and camera. The fish and turtle are part of the photography. They have no separate skeletal animation.
- water.js renders the displaced surface and underwater lens effects. marine.js animates bubbles, particles and translucent jellyfish. Sound is optional synthesized interface noise.

## Compatibility

The live renderer uses WebGL 2. Motion preferences and lighter animation are available from Menu. Without WebGL the viewer loads nearby WebP frames. Each layout contains 121 samples and four chapter views for reduced motion. These stills have no idle or cursor motion. Use Python Playwright and Chromium to regenerate them. Build with `npm run build -- --mode capture --outDir stage`, serve stage on localhost:5122 and run render_frames.py. Rebuild production afterward.

## Assets

The photo manifest under licenses includes Unsplash source links and the license URL. The existing cloud cutouts are generated accents. The model adapts user-supplied Baymax material. Character rights need confirmation before public or commercial use. Three.js and Manrope notices are included in licenses.
