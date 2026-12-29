[![Heliova, a 3D space atlas. The sunlit Earth fades into city lights above the Indian Ocean.](preview.jpg)](https://namanwaliya5-gif.github.io/heliova/)

# Heliova

[**Open the atlas ↗**](https://namanwaliya5-gif.github.io/heliova/) · [Fly to Sirius](https://namanwaliya5-gif.github.io/heliova/#stars-9) · [Download the source](https://github.com/namanwaliya5-gif/heliova/archive/refs/heads/main.zip)

Start over Earth at dusk, follow the planets around the Sun and fly through a neighbourhood of 3,934 HYG entries or 12,000 measured Gaia DR3 sources. Tilt the Milky Way on its side to trace its dust lane. The atlas runs in a browser without an account, an API key or an installation.

## Explore the universe

| Destination | What to explore |
| --- | --- |
| 🌍 [Worlds](https://namanwaliya5-gif.github.io/heliova/#earth) | Textured planetary surfaces, atmospheric lighting, Earth night lights and Saturn’s rings |
| ☀️ [Solar System](https://namanwaliya5-gif.github.io/heliova/#solar-system) | Eight elliptical orbits, asteroid belt, compact or proportional AU spacing |
| ✦ [Gaia DR3](https://namanwaliya5-gif.github.io/heliova/#gaia) | 12,000 real astrometric sources, selectable in 3D, with stable source-ID links |
| 🌌 [Milky Way](https://namanwaliya5-gif.github.io/heliova/#milky-way) | Rotatable stellar disk, bulge, dust and perspective depth |
| 🔭 [Deep Space](https://namanwaliya5-gif.github.io/heliova/#andromeda) | Andromeda, Triangulum and Whirlpool models |

**No dependencies** · WebGL 2 + Canvas fallback · Touch and keyboard navigation · Offline edition

## Gallery

| [Solar System](https://namanwaliya5-gif.github.io/heliova/#solar-system) | [Nearby stars](https://namanwaliya5-gif.github.io/heliova/#stars) |
| --- | --- |
| [![Eight orbits, the asteroid belt and Saturn's rings](docs/system.webp)](https://namanwaliya5-gif.github.io/heliova/#solar-system) | [![The Sun centred in a map of the local stellar neighbourhood](docs/field0.webp)](https://namanwaliya5-gif.github.io/heliova/#stars) |
| Switch to **Overhead** to look down on the orbits, or **AU spacing** for proportional distances. Tap a planet for a close-up. | Tap a point, then drag to orbit it. Select **HYG / Gaia DR3** to switch catalogues. |
| **[Milky Way](https://namanwaliya5-gif.github.io/heliova/#milky-way)** | **[Andromeda](https://namanwaliya5-gif.github.io/heliova/#andromeda)** |
| [![Milky Way model with a central bar and four arms](docs/g0.webp)](https://namanwaliya5-gif.github.io/heliova/#milky-way) | [![Inclined model of M31 showing its concentric dust lanes](docs/g1.webp)](https://namanwaliya5-gif.github.io/heliova/#andromeda) |
| Try **Edge-on**, then drag vertically to bring the spiral arms back into view. | Zoom into the core or choose Triangulum and Whirlpool from the strip. |

These are renders from the atlas with controls hidden. The galaxy shapes are illustrative.

## Explore in a minute

1. Open [Earth](https://namanwaliya5-gif.github.io/heliova/#earth). Toggle the clouds, then select the Moon. On [Saturn](https://namanwaliya5-gif.github.io/heliova/#saturn), turn the rings edge-on.
2. Open **Ask**, type `Sirius` and choose **Explore Sirius**. Try `Vega`, `M31` or `Earth and Mars`. The guide matches names locally.
3. Tap the eye to hide the controls. The camera saves a clean PNG. Copy the page URL to share the selected destination.
4. Open **?** for a five-question quiz with instant feedback.

Drag or swipe to turn with damped camera inertia. Scroll, pinch or use the zoom controls. Reduced-motion preferences disable inertia and automatic motion. Keep zooming out with the wheel or minus button to move from Worlds through Solar System, Stars and Milky Way to Deep Space. Sound is optional and generated on the device.

| Key | Action |
| --- | --- |
| 1 / 2 / 3 / 4 / 5 | Worlds / Solar System / Milky Way / Deep Space / Stars |
| ← / → | Browse destinations |
| + / − | Zoom |
| Space | Pause or resume motion |
| H / Esc | Toggle controls / restore controls |
| R | Reset the camera |

## Run locally

Use a modern desktop or mobile browser. WebGL 2 enables the full renderer. A simpler Canvas renderer runs on systems without WebGL. The browser loads all assets from the same origin, including the compact Gaia layer. On touch devices it caps render resolution and uses fewer decorative points to reduce GPU/CPU load.

From the repository root, run `python -m http.server 8000` and open [localhost:8000](http://localhost:8000/). On Windows, `py -m http.server 8000` works with the Python launcher.

For a single offline file, run `node offline.cjs` with Node.js 20 or newer. Open the resulting **Heliova.html** directly. The raw source uses separate local maps, so use the offline build for double-click access. No packages or API keys are required.

Run the checks with `node --test tests/*.cjs`.

## Rendering notes

- [worlds.js](worlds.js) shades an analytic sphere in GLSL. Earth combines a 4096 × 2048 day map, a night map, moving clouds, relief and a water mask. Saturn's rings intersect the view ray on a tilted plane.
- [atlas.js](atlas.js) solves Kepler's equation for each elliptical orbit with Newton iterations, then rotates the position into the orbital plane. The checks cover solver residuals, periods, camera rotation and asset availability.
- [solar.js](solar.js) projects orbits, planet positions and the belt through one perspective camera. Planet lighting points toward the Sun.
- [stars.js](stars.js) projects a moving 3D camera through the [HYG catalogue](neighbors.js) or the independent [Gaia DR3 layer](gaiadata.js). [gaia.js](gaia.js) decodes its compact 18-byte records. Relative brightness depends on absolute magnitude and camera distance.
- [cosmos.js](cosmos.js) combines a 3D stellar population, a central bulge, diffuse light and foreground dust. The four original disc textures are reproducible with `node scripts/galaxies.cjs` and ImageMagick's `convert`. The app loads prebuilt maps after startup.
- [app.js](app.js) handles the scene, navigation, touch input, synthesized sound and image capture. [fallback.js](fallback.js) samples the same surface maps on the CPU when WebGL is unavailable.

## Accuracy and credits

This is a visual atlas. The orbit model starts 6,408 days after J2000 using fixed elements, with the Earth–Moon barycenter used for Earth's orbit. At 1×, one second advances the orbit model by two Earth days. Compact orbit spacing is compressed; AU spacing preserves relative orbital distances. Body sizes remain enlarged in both modes. Axial motion, close-up lighting, clouds and the position of the Moon in the close-up are illustrative. The views are unsuitable for predicting an actual sky position.

**Nearby stars.** The [HYG v4.1 database](https://github.com/astronexus/HYG-Database) by David Nash / Astronexus provides positions, absolute magnitudes, colour indices and spectra. Heliova adapts [thyytran’s 30-parsec selection](https://github.com/thyytran/Star-Field-Explorer/blob/adad1cbd774d09ad321948bbc3a86ce1193daf0e/data/hyg_v41_local.csv) into a smaller set of columns with name or ID labels. The source and [adapted catalogue](neighbors.js) are licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The 3,934 entries include the Sun. Positions are fixed. Point sizes and brightness are compressed for visibility.

**Gaia DR3 layer.** A reproducible, non-complete sample of 12,000 sources from the ESA Gaia Archive (DR3). The ADQL query selects sources with parallax > 10 mas and parallax/error > 10, using a random-index restriction and a 30,000-row cap. A deterministic hash selects the final 12,000 records. Coordinates use inverse parallax and equatorial Cartesian axes (J2016.0); distances are estimates, not corrected for parallax zero point. XYZ is quantized to 0.005 pc, G absolute magnitude and BP−RP to 0.01; colours are illustrative. IDs are stored losslessly as unsigned 64-bit integers. The compact file is about 288 KB. HYG is a separate catalogue, so source counts are not additive unique-star counts.

Gaia data are distributed under [CC BY-NC 3.0 IGO](https://creativecommons.org/licenses/by-nc/3.0/igo/). See [ESA's Gaia Data License](https://www.cosmos.esa.int/web/gaia-users/license) and [DR3 credits and citations](https://gea.esac.esa.int/archive/documentation/GDR3/Miscellaneous/sec_credit_and_citation_instructions/). The noncommercial restriction applies to the Gaia data, separately from the atlas code, HYG, and texture assets. Commercial reuse requires checking ESA terms. Regenerate with `python scripts/gaia.py` (network required).

Acknowledgement: Data were obtained from the European Space Agency (ESA) Gaia mission and processed by its Gaia Data Processing and Analysis Consortium (DPAC), supported by national institutes participating in the Gaia Multilateral Agreement. Cite Gaia Collaboration et al. (2016), [A&A 595, A1](https://doi.org/10.1051/0004-6361/201629272); Gaia Collaboration et al. (2023), [A&A 674, A1](https://doi.org/10.1051/0004-6361/202243940).

The distant sky panorama is supplemented with generated stars. Galaxy views are artist's models with illustrative arm shapes, satellite positions and orientations. They cover selected destinations. They do not attempt to map the entire observable universe. AU means astronomical unit and ly means light-year.

**Solar System texture attribution.** The planetary, solar, lunar, ring, cloud, night, relief, water and Milky Way maps in [maps](maps/) are by [Solar System Scope](https://www.solarsystemscope.com/textures/), used under [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/). The maps incorporate NASA imagery and elevation data. Maps were renamed and JPEGs optimized for delivery. Earth's day map was reduced from 8K to 4K. The preview is a render using these assets. The original texture files were obtained through [this 2K mirror](https://github.com/elymas/solar-simulator/tree/d34a9f973a7c4ad683eeb7d080b0accaba81e840/public/textures), [Earth maps](https://github.com/Siqister/files/tree/2ed70f6955b88070080e21067568c233a50856ec) and [this 8K mirror](https://github.com/Shriisoot/Planets-texture/tree/9c2aedaeb89f35814401873f22ce78bb02421dea).

**References.** [JPL orbital elements](https://ssd.jpl.nasa.gov/planets/approx_pos.html) · [JPL physical parameters](https://ssd.jpl.nasa.gov/planets/phys_par.html) · [NASA Solar System](https://science.nasa.gov/solar-system/) · [M31](https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-31/) · [M33](https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-33/) · [M51](https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-51/)

Created by [Naman Waliya](https://github.com/namanwaliya5-gif).

