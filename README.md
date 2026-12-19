[![Heliova, a 3D space atlas. The sunlit Earth fades into city lights above the Indian Ocean.](preview.jpg)](https://namanwaliya5-gif.github.io/heliova/)

# Heliova

**[Launch the 3D atlas ↗](https://namanwaliya5-gif.github.io/heliova/)** · [Download the source](https://github.com/namanwaliya5-gif/heliova/archive/refs/heads/main.zip)

Start over Earth at dusk. Turn the globe until you can see the lights of the Indian subcontinent, then pull back to see the eight planetary orbits. Move out through the Orion Spur and explore a model of the Milky Way from above.

## A one-minute tour

1. Select **Ask**, enter `Earth and Mars`, then choose **Explore Mars**. Compare the radii and orbital periods. The guide matches names against the local catalogue and works without an API key.
2. Switch to **Solar System** and tilt the orbits. Follow the asteroid belt between Mars and Jupiter.
3. Search for `M31` to jump to Andromeda. Rotate its disk and use the camera to save a clean PNG.
4. Select **?** for a five-question quiz with instant feedback and a final score.

## Try these views

| View | What to look for |
| --- | --- |
| Worlds | Toggle Earth's clouds. Tap the Moon. Turn Saturn until the rings almost disappear. |
| Solar System | Drag to tilt the orbital plane. Select a label or a planet to visit it. Change the speed to compare Mercury and Neptune. |
| Milky Way | Find the Solar System marker on a spiral arm. Turn the disk edge-on to see the central bulge. |
| Deep Space | Compare Andromeda, Triangulum and the Whirlpool Galaxy. Select the core label for a closer view. |

Drag or swipe to turn. Scroll, pinch or use the zoom controls. Zooming out past the limit with the mouse wheel or minus button advances to the next scale. The camera icon exports a PNG without the interface. Sound is optional and generated on the device.

| Key | Action |
| --- | --- |
| 1 – 4 | Switch scales |
| ← / → | Previous or next world or galaxy |
| + / − | Zoom |
| Space | Pause or resume motion |
| R | Reset the camera |

## Run locally

Use a modern desktop or mobile browser. WebGL 2 enables the full renderer. A simpler Canvas renderer runs on systems without WebGL. The browser loads all assets from the same origin.

From the repository root, run `python -m http.server 8000` and open [localhost:8000](http://localhost:8000/). On Windows, `py -m http.server 8000` works with the Python launcher.

For a single offline file, run `node offline.cjs` with Node.js 20 or newer. Open the resulting **Heliova.html** directly. The raw source uses separate local maps, so use the offline build for double-click access. No packages or API keys are required.

Run the checks with `node --test tests/atlas.test.cjs`.

## Rendering notes

- [worlds.js](worlds.js) shades an analytic sphere in GLSL. Earth combines a 4096 × 2048 day map, a night map, moving clouds, relief and a water mask. Saturn's rings intersect the view ray on a tilted plane.
- [atlas.js](atlas.js) solves Kepler's equation for each elliptical orbit with Newton iterations, then rotates the position into the orbital plane. The checks cover solver residuals, periods, camera rotation and asset availability.
- [cosmos.js](cosmos.js) generates a deterministic 3D field of stars for each galaxy. A denser central bulge, spiral arms and a diffuse disk are projected into an additive image.
- [app.js](app.js) handles the scene, navigation, touch input, synthesized sound and image capture. [fallback.js](fallback.js) samples the same surface maps on the CPU when WebGL is unavailable.

## Accuracy and credits

This is a visual atlas. The planets start from fixed J2000 elements, with the Earth–Moon barycenter used for Earth's orbit. At 1×, one second advances the orbit model by two Earth days. Orbit spacing is compressed and body sizes are enlarged. Axial motion, light direction, clouds and the position of the Moon in the close-up are illustrative. The views are unsuitable for predicting an actual sky position.

The star panorama is supplemented with generated stars. Galaxy views are artist's models with illustrative arm shapes, satellite positions and orientations. They cover selected destinations. They do not attempt to map the entire observable universe. AU means astronomical unit and ly means light-year.

**Texture attribution.** The planetary, solar, lunar, ring, cloud, night, relief, water and Milky Way maps in [maps](maps/) are by [Solar System Scope](https://www.solarsystemscope.com/textures/), used under [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/). The maps incorporate NASA imagery and elevation data. Maps were renamed and JPEGs optimized for delivery. Earth's day map was reduced from 8K to 4K. The preview is a render using these assets. The original texture files were obtained through [this 2K mirror](https://github.com/elymas/solar-simulator/tree/d34a9f973a7c4ad683eeb7d080b0accaba81e840/public/textures), [Earth maps](https://github.com/Siqister/files/tree/2ed70f6955b88070080e21067568c233a50856ec) and [this 8K mirror](https://github.com/Shriisoot/Planets-texture/tree/9c2aedaeb89f35814401873f22ce78bb02421dea).

**References.** [JPL orbital elements](https://ssd.jpl.nasa.gov/planets/approx_pos.html) · [JPL physical parameters](https://ssd.jpl.nasa.gov/planets/phys_par.html) · [NASA Solar System](https://science.nasa.gov/solar-system/) · [M31](https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-31/) · [M33](https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-33/) · [M51](https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-51/)

Created by [Naman Waliya](https://github.com/namanwaliya5-gif).

