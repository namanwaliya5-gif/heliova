<h1 align="center">
  <a href="https://namanwaliya5-gif.github.io/heliova/"><img src="preview.jpg" width="100%" alt="Heliova — a 3D space atlas, from Earth to Andromeda"></a>
</h1>

<p align="center">
  <strong><a href="https://namanwaliya5-gif.github.io/heliova/space-explorer/">3D space explorer and destination guide ↗</a></strong> &nbsp; · &nbsp;
  <strong><a href="https://namanwaliya5-gif.github.io/heliova/">Open the live atlas ↗</a></strong> &nbsp; · &nbsp;
  <strong><a href="https://namanwaliya5-gif.github.io/heliova/#cinema">Watch in Cinema</a></strong> &nbsp; · &nbsp;
  <a href="#field-guide">Field guide</a> &nbsp; · &nbsp;
  <a href="#controls">Controls</a> &nbsp; · &nbsp;
  <a href="#run-locally">Run locally</a> &nbsp; · &nbsp;
  <a href="#how-it-works">How it works</a>
</p>

**[Start free flight ↗](https://namanwaliya5-gif.github.io/heliova/#fly-earth)** · [Saturn](https://namanwaliya5-gif.github.io/heliova/#explore-saturn) · [Milky Way](https://namanwaliya5-gif.github.io/heliova/#explore-milky-way) · [Deep space](https://namanwaliya5-gif.github.io/heliova/#explore-deep-space) · [Classic atlas](https://namanwaliya5-gif.github.io/heliova/#earth)

**Heliova** is an interactive 3D space atlas built with JavaScript, WebGL 2 and Canvas. Turn [Earth](https://namanwaliya5-gif.github.io/heliova/#earth) until city lights trace the coast, tilt [Saturn](https://namanwaliya5-gif.github.io/heliova/#saturn) until its rings almost disappear, or fly to [Sirius](https://namanwaliya5-gif.github.io/heliova/#stars-9) and look back at the Sun.

The atlas runs in a desktop or mobile browser. All maps and star data ship with the project. You can also [build a single HTML file](#run-locally) for offline use.

## Distances and planet sizes

[How far is a light-year?](https://namanwaliya5-gif.github.io/heliova/light-year/) Search for a nearby star, enter a distance like `10 light years` or `25 लाख प्रकाश वर्ष`, or move the logarithmic slider from one light-second to three million light-years. Type `दस प्रकाश वर्ष` or `पच्चीस लाख प्रकाश वर्ष` for up to three destinations within 5% of the requested distance. Each result shows its own distance and links to a 3D view. In Orbit, select the distance below the destination name to see its source and conversions.

[Compare two planets](https://namanwaliya5-gif.github.io/heliova/solar-system/) at the same diameter scale, then switch to close-up to examine the surfaces. The estimated separation uses the visitor’s clock and [JPL orbital elements](https://ssd.jpl.nasa.gov/planets/approx_pos.html) for 1800–2050, using the Earth–Moon barycentre for Earth. Search `Mars from Earth` or `पृथ्वी से मंगल कितनी दूर है?` to see the same estimate in the calculator. The table lists orbital periods and the time for sunlight to cross each planet’s orbital semimajor axis. Flight distances remain compressed for navigation.

## Fly anywhere

The landing view opens in **Free flight**. Select **Fly past** to cruise past Earth and drag to steer. Press **Stop** to hold your position. Choose **Orbit** to circle a destination. Drag straight over the north pole and keep going to see the far side. Pull back to see the Moon separate from Earth. Click the destination name at the top for 54 places to start, including Orion’s Belt and 21 selected moons. The menu also leads back to the classic atlas.

In [Deep space](https://namanwaliya5-gif.github.io/heliova/#explore-deep-space), select a galaxy, then scroll or pinch to move inside it. A simulated field address keeps its coordinates when shared. For a first flight, [start above the Milky Way](https://namanwaliya5-gif.github.io/heliova/#fly-milky-way), fly forward and turn across a spiral arm. Nearby stars move faster across the view. Distances, sizes and speed are compressed for exploration. Copy the address to share the starting destination and camera mode. The link opens at the initial viewpoint for that destination.

| Action | Keyboard and mouse | Touch |
| --- | --- | --- |
| Turn in any direction | Drag or arrow keys | Drag |
| Approach or retreat | Wheel or + / − | Pinch |
| Move forward, back or sideways | W S A D | Left stick |
| Rise or descend | E / Q | Right arrows |
| Cruise or brake | T | Fly past / Stop |
| Roll | Z / X | Pinch keeps the horizon level |
| Accelerate | Hold Shift | Fast |
| Change mode or reset | V / R | Orbit, Free flight or reset |
| Pause time, show paths or hide the interface | Space / L / H | Clock, orbit icon or eye |

Time moves the planets and satellites independently of the pilot. Use the multiplier to accelerate or reverse it. The camera follows a moving world in Orbit. Free flight uses its local motion near the surface. Distances between systems, rotation rates, extra moon textures, the comet flyby, star clouds, black hole and jets are illustrative. Nearby catalogue stars use the HYG positions with a common scale factor. The surrounding galaxy regions are generated as you move. This is an explorable model, not a survey of every object.

### Scenes to try

| Open in 3D | What to try |
| --- | --- |
| [Earth](https://namanwaliya5-gif.github.io/heliova/#explore-earth) | Move backwards while holding your heading. The Milky Way remains fixed on the celestial sphere. Turn to see the band cross the sky. Choose [Meteor shower](https://namanwaliya5-gif.github.io/heliova/#explore-meteor-shower) to view streaks above the limb. |
| [Jupiter and its moons](https://namanwaliya5-gif.github.io/heliova/#explore-jupiter-moons) | Select Io, Europa, Ganymede or Callisto, then use **Jupiter system** to return. The photo button shows a separate observation with the instrument and source. |
| [Saturn’s rings](https://namanwaliya5-gif.github.io/heliova/#explore-saturns-rings) | Orbit above the ring plane. The visible fragments follow different circular paths. Their sizes and the thickness of the layer are exaggerated. |
| [Orion’s Belt](https://namanwaliya5-gif.github.io/heliova/#explore-orions-belt) | Select Alnitak, Alnilam or Mintaka. Orbit the group to see the estimated relative depths. The close-ups model the primary stars. |
| [Heart Nebula](https://namanwaliya5-gif.github.io/heliova/#explore-heart-nebula) and [North America Nebula](https://namanwaliya5-gif.github.io/heliova/#explore-north-america-nebula) | Fly among layers of gas and young stars. The clumps and colours are artistic interpretations. |
| [Whirlpool Galaxy](https://namanwaliya5-gif.github.io/heliova/#explore-whirlpool-galaxy) | Follow the outer arm toward the smaller golden companion NGC 5195. Rotate the pair to see the offset between the two cores. |

### Webb discoveries in 3D

These are artistic interpretations. The links to NASA describe the observations.

| Visit | What Webb found |
| --- | --- |
| [Hebe](https://namanwaliya5-gif.github.io/heliova/#explore-hebe) | [Evidence of very early stars in two clusters](https://science.nasa.gov/missions/webb/evidence-stacks-up-nasas-webb-details-some-of-first-stars-to-form/) |
| [MoM-z14](https://namanwaliya5-gif.github.io/heliova/#explore-mom-z14) | [A galaxy observed about 280 million years after the Big Bang](https://science.nasa.gov/missions/webb/nasa-webb-pushes-boundaries-of-observable-universe-closer-to-big-bang/) |
| [3I/ATLAS](https://namanwaliya5-gif.github.io/heliova/#explore-3i-atlas) | [Methane gas in an interstellar comet](https://science.nasa.gov/blogs/3iatlas/2026/06/01/nasas-webb-detects-methane-on-interstellar-comet-3i-atlas/) |

[Camera maths](navigator.js) · [Perspective ray casting](cosmosview.js) · [Stellar populations](starlight.js) · [Flight controls](explore.js) · [Navigation tests](tests/navigator.test.cjs)

## The flight

[![A simulated web of golden galaxy clusters surrounds a dark void. Open the moving view.](docs/galaxy-flight.webp)](https://namanwaliya5-gif.github.io/heliova/#flythrough)

**[Fly through the cosmic web ↗](https://namanwaliya5-gif.github.io/heliova/#flythrough)** opens directly inside the simulated galaxy field. Nearby spirals drift past faster than distant clusters. Press **Space** to pause, scroll or pinch to retrace the route, and press **Space** again to resume. Sound starts off. Press **M** to enable it. With reduced motion enabled, press **Play** to begin.

The renderer places bright galaxies along the same curved filaments as the faint background points. Each region has a fixed seed, so reversing direction brings the same galaxies back into view. These positions are generated for the flight. The [nearby star maps](#which-stars-are-closest-to-home) use catalogue measurements.

[**Watch in Cinema**](https://namanwaliya5-gif.github.io/heliova/#cinema) for a centred view with short captions. Use **F** for fullscreen and **Space** to pause. Move the pointer or tap to bring back the controls. To start in fullscreen from the atlas, select **Cinema** or press **C**.

| [Saturn’s rings ↗](https://namanwaliya5-gif.github.io/heliova/#saturn) | [Nebula ↗](https://namanwaliya5-gif.github.io/heliova/#nebula) |
| :--- | :--- |
| [![Ice and rock particles drifting through Saturn’s rings](docs/ice.webp)](https://namanwaliya5-gif.github.io/heliova/#saturn) | [![A ridge of amber dust cuts across a blue stellar nursery](docs/nebula.webp)](https://namanwaliya5-gif.github.io/heliova/#nebula) |
| Zoom to about **15×** to follow individual fragments. The inner bands move faster. | Drag through four layers of gas and dust. Watch nearby stars move against the glowing ridge. |

[**Infinite Deep Space**](https://namanwaliya5-gif.github.io/heliova/#infinite-deep-space) is the final destination of the tour. The camera keeps moving through generated star fields, dust and galaxies until you pause it. Open it directly and select **Fly forever** for a continuous flight, or scroll either way to explore at your own pace. Only nearby regions are kept in memory.

## Explore the atlas

[Start the 25-stop tour](https://namanwaliya5-gif.github.io/heliova/#tour) for a flight from Earth through all eight planet close-ups and out into Infinite Deep Space. Select **Stop** to explore a scene yourself. Each preview below opens that destination directly.

| [Solar System ↗](https://namanwaliya5-gif.github.io/heliova/#solar-system) | [Stars ↗](https://namanwaliya5-gif.github.io/heliova/#stars) |
| :--- | :--- |
| [![Eight planetary orbits and the asteroid belt around the Sun](docs/system.webp)](https://namanwaliya5-gif.github.io/heliova/#solar-system) | [![The Sun at the centre of a field of nearby stars](docs/field0.webp)](https://namanwaliya5-gif.github.io/heliova/#stars) |
| Choose **Overhead** and follow Mercury around the Sun. | Pick a star and drag. Nearby stars shift against the more distant ones. |
| **[Milky Way ↗](https://namanwaliya5-gif.github.io/heliova/#milky-way)** | **[Andromeda ↗](https://namanwaliya5-gif.github.io/heliova/#andromeda)** |
| [![Spiral arms around the central bar of the Milky Way model](docs/g0.webp)](https://namanwaliya5-gif.github.io/heliova/#milky-way) | [![Dust lanes wind around Andromeda’s bright core](docs/m31.webp)](https://namanwaliya5-gif.github.io/heliova/#andromeda) |
| Select **Edge-on** to see the thin disc cut across the central bulge. | Compare Andromeda’s dust lanes with the arms of [Triangulum](https://namanwaliya5-gif.github.io/heliova/#triangulum) and [Whirlpool](https://namanwaliya5-gif.github.io/heliova/#whirlpool). |

| [Black hole ↗](https://namanwaliya5-gif.github.io/heliova/#black-hole) | [Neutron star ↗](https://namanwaliya5-gif.github.io/heliova/#neutron-star) |
| :--- | :--- |
| [![A hot accretion disc curves above and below a dark central shadow](docs/lensing.webp)](https://namanwaliya5-gif.github.io/heliova/#black-hole) | [![A rotating neutron star with hot spots and two jets](docs/neutron-star.webp)](https://namanwaliya5-gif.github.io/heliova/#neutron-star) |
| Tilt the disc to see how its far side appears to wrap around the shadow. | Watch a hot spot rotate behind the star and the surrounding wind move into view. |
| **[Galaxy cluster ↗](https://namanwaliya5-gif.github.io/heliova/#galaxy-cluster)** | **[Cosmic web ↗](https://namanwaliya5-gif.github.io/heliova/#cosmic-web)** |
| [![A concentration of warm and blue galaxy shapes around a cluster core](docs/galaxy-cluster.webp)](https://namanwaliya5-gif.github.io/heliova/#galaxy-cluster) | [![Luminous knots and filaments around dark voids in a 3D illustration](docs/cosmic-web.webp)](https://namanwaliya5-gif.github.io/heliova/#cosmic-web) |
| Compare the compact [Local Group](https://namanwaliya5-gif.github.io/heliova/#local-group) with a much richer cluster. | Turn a [supercluster](https://namanwaliya5-gif.github.io/heliova/#supercluster) in 3D, then look for the spaces between filaments. |

*These previews use Heliova’s renderers. The galaxies, stellar remnants and large-scale structures are illustrations.*

The black hole uses a table of Schwarzschild light paths, a thin simulated gas disc and an illustrative colour scale. The pulsar combines hot spots, a wind and jets at compressed distances. Compare [NASA’s black hole simulation](https://science.nasa.gov/svs/black-hole-accretion-disk-visualization/), [NICER hot spots](https://science.nasa.gov/image-article/apod-2019-december-18-a-hotspot-map-of-neutron-star-j0030s-surface/) and [Chandra’s Vela observations](https://www.chandra.harvard.edu/photo/2003/vela_pulsar/index.html).

[Webb’s Cosmic Cliffs](https://esawebb.org/images/weic2205a/), [Hubble and Webb’s NGC 1566](https://science.nasa.gov/asset/webb/webb-and-hubbles-views-of-spiral-galaxy-ngc-1566/) and [Hubble’s Andromeda](https://science.nasa.gov/asset/hubble/andromeda-galaxy/) informed the palette, dust and star fields. The large-scale models use generated structures. Coordinates in the HYG and Gaia catalogues are separate from the simulated deep field.

The [observable universe](https://namanwaliya5-gif.github.io/heliova/#observable-universe) marks the end of the science portion of the tour. Two imagined stops, [Wormhole](https://namanwaliya5-gif.github.io/heliova/#wormhole) and [Multiverse](https://namanwaliya5-gif.github.io/heliova/#multiverse), are labelled **Speculative**. The flight continues into an endless simulation. The bubbles and simulated galaxies have no measured scale or positions.

## Field guide

### Why do the inner planets crowd together?

In the [Solar System](https://namanwaliya5-gif.github.io/heliova/#solar-system), select **Overhead**, then switch **Compact** to **AU spacing**. Watch Earth’s blue orbit shrink while Neptune’s gold orbit stays put.

[![Overhead comparison of the eight orbits. Earth’s orbit spans about one third of Neptune’s in Compact mode and one thirtieth in AU spacing.](docs/orbit-spacing.svg)](https://namanwaliya5-gif.github.io/heliova/#solar-system)

**Compact** gives the inner planets room. **AU spacing** preserves the ratios between orbital sizes. Earth’s orbit is about **1/30** as wide as Neptune’s, compared with **1/3** in Compact mode. Both diagrams use the [orbit solver](atlas.js) at the same simulated instant. Planet markers are enlarged in both.

### Which stars are closest to home?

Fly from [Proxima Centauri](https://namanwaliya5-gif.github.io/heliova/#stars-1) to [Sirius](https://namanwaliya5-gif.github.io/heliova/#stars-9), then [Altair](https://namanwaliya5-gif.github.io/heliova/#stars-68). Each stop moves the camera, while **From the Sun** always measures the distance from our own star.

[![Sun-centred HYG map. Proxima Centauri is 4.23 light-years away, Sirius 8.60 and Altair 16.73.](docs/nearby-stars.svg)](https://namanwaliya5-gif.github.io/heliova/#stars)

This chart projects **110 HYG entries within 20 light-years** onto the equatorial XY plane. Some points overlap. The labels use all three coordinates, so a star that looks close on the page can be farther away in space.

In **Stars**, select the catalogue name to switch datasets.

| Catalogue | Included in Heliova | Try it |
| :--- | :--- | :--- |
| [HYG v4.1](https://namanwaliya5-gif.github.io/heliova/#stars) | 3,934 entries within 30 parsecs, including the Sun | Look up [Barnard’s Star](https://namanwaliya5-gif.github.io/heliova/#stars-4) by name. |
| [Gaia DR3](https://namanwaliya5-gif.github.io/heliova/#gaia) | 12,000 measured sources sampled within roughly 100 parsecs | Open [a source 8.72 light-years away](https://namanwaliya5-gif.github.io/heliova/#gaia-2947050466531873024) and check its ID in the URL. |

The catalogues can overlap. Their counts do not give a unique star total. [See how the sample was selected](#data-and-credits).

## Controls

The following controls apply to the [classic atlas](https://namanwaliya5-gif.github.io/heliova/#earth). For the landing view, see [Fly anywhere](#fly-anywhere).

The atlas opens with the sky filling the screen. Use the **eye** in the lower right or press **H** to reveal the controls, music, and facts about the current scene. Press **H** again to hide them.

Drag or swipe to rotate. Scroll, pinch or use **+** and **−** to zoom. Zoom out gradually to fly between stops. Stop midway to hold the view, or reverse the scroll to return along your path. Zoom out from [Earth](https://namanwaliya5-gif.github.io/heliova/#earth) or another planet to follow it into its orbit. Scroll farther out through the stars and galaxies. The guided Tour and Cinema include all eight close-ups and two fictional scenes.

Zoom in as far as you like. At high magnification the camera enlarges the centre of the rendered image. Once a single pixel fills the view, further zoom changes the readout without revealing new detail. Press **R** or **Reset view** to return.

Tap a planet in the Solar System to fly in along its orbit, or select a star in the nearby map. On the web, copy the address to share the destination.

| Action | Keyboard |
| :--- | :--- |
| Worlds · Solar System · Stars · Milky Way · Deep Space | `1` · `2` · `5` · `3` · `4` |
| Enter or leave Cinema · Toggle fullscreen | `C` · `F` |
| Play or mute music · Change track | `M` · `L` |
| Browse destinations | `←` / `→` |
| Zoom in or out | `+` / `−` |
| Pause or resume motion | `Space` |
| Toggle controls · Close controls or Cinema | `H` · `Esc` |
| Reset the camera | `R` |

- **Ask** searches local facts. Try `Earth and Mars` to compare radii and orbital periods, or `M31` to find Andromeda.
- **Save image** exports a PNG without the interface. Use the same eye button to return to the full view.
- **?** starts a five-question quiz. Select **Cinema**, **Tour**, **Fly forever** or the music control to hear **Beyond the Stars**. Shared links open quietly. Press **L** to try your own audio or MP4 soundtrack. It stays on your device until you reload or restore the original in the field guide.

Heliova starts paused and skips camera inertia when your device requests reduced motion. On touch devices it limits render resolution and draws fewer points in dense scenes.

## Run locally

Use a modern browser and Python 3. There are no packages to install or API keys to configure.

```sh
git clone https://github.com/namanwaliya5-gif/heliova.git
cd heliova
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [127.0.0.1:8000](http://127.0.0.1:8000/). On Windows with the Python launcher, use `py -m http.server 8000 --bind 127.0.0.1`. You can also [download the ZIP](https://github.com/namanwaliya5-gif/heliova/archive/refs/heads/main.zip) and run the server in the extracted folder.

**Offline build and tests** require Node.js 20 or newer. Run either command from the repository root.

```sh
node offline.cjs
node --test tests/*.cjs
```

Open the generated `Heliova.html` directly, even without a connection. The source `index.html` loads separate textures and should be served over HTTP. The [tests](tests/) cover orbital motion, catalogue integrity, projection, the Canvas fallback and offline packaging.

## How it works

[app.js](app.js) keeps the sky, scene and planetary surfaces on separate canvases. The camera combines those layers into a PNG. Labels and controls live in the page above them, so they stay out of the export.

```mermaid
flowchart TD
    sky["Sky panorama"] --> back["Sky canvas"]
    data["Orbits, stars and galaxies"] --> scene["Scene canvas"]
    maps["Surface maps"] --> globe["Planet canvas"]
    back --> frame["Combined scene"]
    scene --> frame
    globe --> frame
    rings["Ring particles"] --> frame
    frame --> png["PNG export"]
    frame --> view["Interactive view"]
    ui["Labels and controls"] --> view
```

<details>
<summary><strong>Rendering, orbital mathematics and source files</strong></summary>

- [cinema.js](cinema.js) sets the camera path and dwell time for each destination. [rings.js](rings.js) blends Saturn’s bands into a field of orbiting fragments. Their sizes are exaggerated for visibility.
- [flight.js](flight.js) defines the tour stops and smooth camera transitions. It tracks magnification on a logarithmic scale, keeping the size of the drawing buffers independent of zoom.
- [beyond.js](beyond.js) draws seeded 3D galaxy distributions, stellar remnants and fictional scenes. Only nearby layers are drawn in the multiverse and Infinite Deep Space. [The nebula generator](scripts/nebula.cjs) bakes four overlapping layers of turbulent gas with Node.js and ImageMagick.
- [worlds.js](worlds.js) shades a sphere in GLSL. Earth combines a 4096 × 2048 day map with city lights, clouds, relief and a water mask. Saturn’s rings use a tilted plane. If WebGL 2 fails to initialise, [fallback.js](fallback.js) samples surface maps on the CPU.
- [atlas.js](atlas.js) solves Kepler’s equation with Newton iterations. [solar.js](solar.js) projects the planets, orbit lines and asteroid belt through a shared perspective camera and lights each planet from the direction of the Sun.
- [gaia.js](gaia.js) decodes 18-byte records from [gaiadata.js](gaiadata.js). [stars.js](stars.js) projects the active catalogue around the selected star. Brightness depends on absolute magnitude and camera distance.
- [cosmos.js](cosmos.js) combines a seeded population of stars with precomputed light and dust maps. The disc maps load after startup. Regenerate them with `node scripts/galaxies.cjs` and ImageMagick’s `convert`.

</details>

## Data and credits

The flight uses the supplied recording of **Beyond the Stars**. Its quiet lead-in and tail were shortened for looping. The recording is separate from the map and catalogue licences.

The simulated star colours and galaxy shapes draw on NASA’s [star types](https://science.nasa.gov/universe/stars/types/) and [Webb’s First Deep Field](https://science.nasa.gov/asset/webb/webbs-first-deep-field-nircam-image/). The [DESI fly-throughs](https://www.desi.lbl.gov/education-outreach/interactive-visualizations/) inspired the long filaments and open spaces. This flight uses generated positions, independent of any survey catalogue.

Heliova is a visual atlas. Its simulated clock and fixed star positions make it unsuitable for predicting the sky on a particular date. The licences below apply to their respective assets. The Gaia sample has a noncommercial restriction.

<details>
<summary><strong>Time, scale and modelling choices</strong></summary>

The orbit model starts 6,408 days after J2000 and uses fixed elements, with the Earth–Moon barycentre representing Earth. At 1×, each second advances the wide Solar System view by two Earth days. Moon views, the giant planets, Mars, the ring flight and the meteor shower run at 48 simulated minutes per second. One AU is an astronomical unit and one ly is a light-year.

Rotation, lighting, cloud motion and the Moon’s position in close-up are illustrative. The distant sky includes generated stars. The guided flight changes scale between stops. It is not a continuous distance measurement. The galaxy models illustrate arm shapes, orientations and satellite positions. The nebula colours and stellar close-ups are artistic choices. Only the star maps use catalogue positions. The black hole illustrates light bending, and the pulsar spins at a reduced speed. Stellar brightness and point sizes are compressed for visibility.

</details>

<details>
<summary><strong>HYG v4.1 and the nearby-star chart · CC BY-SA 4.0</strong></summary>

The [HYG v4.1 database](https://github.com/astronexus/HYG-Database) by David Nash / Astronexus supplies positions, absolute magnitudes, colour indices and spectra. Heliova adapts [thyytran’s 30-parsec selection](https://github.com/thyytran/Star-Field-Explorer/blob/adad1cbd774d09ad321948bbc3a86ce1193daf0e/data/hyg_v41_local.csv) by retaining a smaller set of columns and labelling each entry by name or ID.

The source, [adapted catalogue](neighbors.js) and [nearby-star chart](docs/nearby-stars.svg) are licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The chart filters the catalogue by three-dimensional distance, projects the selected positions onto two axes and highlights seven neighbours and the Sun.

</details>

<details>
<summary><strong>Gaia DR3 selection, attribution and citations · CC BY-NC 3.0 IGO</strong></summary>

[The Gaia import script](scripts/gaia.py) queries the ESA Gaia Archive for sources with parallax above 10 milliarcseconds, parallax divided by its error above 10, a measured G magnitude and `random_index < 200000000`. The query returns up to 30,000 rows. The script sorts valid, deduplicated IDs by hash and keeps up to 12,000. A fresh query may return a different set of rows.

The script estimates distance from inverse parallax without a zero-point correction. It stores equatorial Cartesian coordinates at epoch J2016.0 in steps of 0.005 parsec and rounds absolute G magnitude and BP−RP colour to 0.01. Display colours are approximate. Unsigned 64-bit IDs are preserved exactly. The bundled file is about 288 KB.

Run `python3 scripts/gaia.py` with network access to regenerate the sample. Pass an archived query CSV as the first argument to repeat a selection from the same rows.

Gaia data are distributed under [CC BY-NC 3.0 IGO](https://creativecommons.org/licenses/by-nc/3.0/igo/). See [ESA's Gaia Data License](https://www.cosmos.esa.int/web/gaia-users/license) and [DR3 credits and citations](https://gea.esac.esa.int/archive/documentation/GDR3/Miscellaneous/sec_credit_and_citation_instructions/). The noncommercial restriction applies to the Gaia data, separately from the atlas code, HYG, and texture assets. Commercial reuse requires checking ESA terms.

Heliova uses data from the European Space Agency (ESA) mission Gaia, processed by the Gaia Data Processing and Analysis Consortium (DPAC). National institutions participating in the Gaia Multilateral Agreement support DPAC.

Gaia Collaboration et al. (2016), [A&A 595, A1](https://doi.org/10.1051/0004-6361/201629272) · Gaia Collaboration et al. (2023), [A&A 674, A1](https://doi.org/10.1051/0004-6361/202243940)

</details>

<details>
<summary><strong>Observations, moons, Orion and nebulae</strong></summary>

The [observation files](observations/) are reduced for display. Select a photo button to see the image and its attribution independently of the interactive model. Infrared wavelengths in Webb images are mapped to visible colours.

| Source | Mission | Image credit |
| --- | --- | --- |
| [Mercury](https://science.nasa.gov/photojournal/mercury-globe-0n-180e/) | MESSENGER | NASA / Johns Hopkins University Applied Physics Laboratory / Carnegie Institution of Washington |
| [Venus](https://science.nasa.gov/image-detail/venus-mariner-10-pia23791-fig2-2/) | Mariner 10 | NASA / JPL-Caltech |
| [Earth](https://science.nasa.gov/earth/earth-observatory/the-blue-marble-from-apollo-17-1133/) | Apollo 17 | NASA / Apollo 17 crew |
| [Mars](https://science.nasa.gov/resource/hubble-takes-mars-portrait-near-close-approach/) | Hubble | NASA, ESA, Hubble Heritage Team (STScI/AURA), J. Bell (ASU) and M. Wolff (Space Science Institute) |
| [Jupiter](https://esawebb.org/images/jupiter-auroras3/) | Webb · NIRCam | NASA, ESA, Jupiter ERS Team. Processing by Ricardo Hueso (UPV/EHU) and Judy Schmidt |
| [Saturn](https://science.nasa.gov/asset/hubble/saturn-2020/) | Hubble · WFC3 | NASA, ESA, A. Simon (Goddard Space Flight Center), M.H. Wong (University of California, Berkeley) and the OPAL Team |
| [Uranus](https://esawebb.org/images/weic2332a/) | Webb · NIRCam | NASA, ESA, CSA, STScI |
| [Neptune](https://esawebb.org/images/weic2214b/) | Webb · NIRCam | NASA, ESA, CSA, STScI |

The 21 selected moons use rounded [JPL orbital periods and semimajor axes](https://ssd.jpl.nasa.gov/sats/elem/) and [physical radii](https://ssd.jpl.nasa.gov/sats/phys_par/). Rendering uses compressed circular paths, illustrative phases and enlarged sizes. Shadows use approximate radius ratios. Small moons use shared surface textures with simulated colour and relief. The positions do not predict eclipses.

Orion uses J2000 directions and estimated distances, including a working value of 1,250 light-years for Alnilam based on the [Orion OB1b distance](https://arxiv.org/abs/2507.02276). Other estimates differ. The [distance calculator](https://namanwaliya5-gif.github.io/heliova/light-year/) reports distances independently of the compressed scene.

The nebulae and interacting galaxies use generated structures. Distance references include [IC 1805](https://science.nasa.gov/image-article/apod-2009-february-14-ic-1805-the-heart-nebula/), [Caldwell 20](https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-caldwell-catalog/caldwell-20/) and [Messier 51](https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-51/). The sky map has a fixed illustrative orientation in the flight scene.

</details>

<details>
<summary><strong>Solar System Scope maps · CC BY 4.0 · NASA and JPL references</strong></summary>

The planetary, solar, lunar, ring, cloud, night, relief, water and Milky Way maps in [maps](maps/) are by [Solar System Scope](https://www.solarsystemscope.com/textures/), used under [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/). The maps incorporate NASA imagery and elevation data. Maps were renamed and JPEGs optimised for delivery. Earth's day map was reduced from 8K to 4K. The cover and gallery include renders using these assets. The original texture files were obtained through [this 2K mirror](https://github.com/elymas/solar-simulator/tree/d34a9f973a7c4ad683eeb7d080b0accaba81e840/public/textures), [Earth maps](https://github.com/Siqister/files/tree/2ed70f6955b88070080e21067568c233a50856ec) and [this 8K mirror](https://github.com/Shriisoot/Planets-texture/tree/9c2aedaeb89f35814401873f22ce78bb02421dea).

[JPL orbital elements](https://ssd.jpl.nasa.gov/planets/approx_pos.html) · [JPL physical parameters](https://ssd.jpl.nasa.gov/planets/phys_par.html) · [NASA Solar System](https://science.nasa.gov/solar-system/) · [M31](https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-31/) · [M33](https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-33/) · [M51](https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-51/)

</details>

<details>
<summary><strong>Further reading on the deep-space scenes</strong></summary>

NASA’s guides to [black hole anatomy](https://science.nasa.gov/universe/black-holes/anatomy/), [pulsars](https://science.nasa.gov/mission/hubble/science/science-behind-the-discoveries/hubble-pulsars/), [groups and clusters](https://science.nasa.gov/universe/galaxies/large-scale-structures/) and [the observable horizon](https://www.nasa.gov/science-research/astrophysics/how-big-is-space-we-asked-a-nasa-expert-episode-61/) explain the ideas behind these scenes. The [wormhole](https://science.gsfc.nasa.gov/attic/cosmicopia.gsfc.nasa.gov/qa_sp_sl.html) and [multiverse](https://imagine.gsfc.nasa.gov/ask_astro/cosmology.html) scenes are fictional visualisations.

</details>

---

Created by [Naman Waliya](https://github.com/namanwaliya5-gif) · [Return to Earth ↗](https://namanwaliya5-gif.github.io/heliova/#earth)
