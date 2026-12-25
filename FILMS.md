# Reproducing the three films

[The recipes](examples) pair two silent input videos with five chapter positions and a visual style. All three are fictional concept studies. The headphone assembly illustrates the motion of layers and is not an engineering specification. The flight follows a fixed camera path.

## What was made where

1. **Footage.** The Python and GLSL sources in [tools/films](tools/films) generate original 3D meshes, lights, camera motion and MP4s using ModernGL and FFmpeg. These are example assets. The renderer is separate from the installable skill.
2. **Web pages.** [The build script](tools/showcase.mjs) calls the same `inspect` and `build` commands available in the installed skill. The CLI writes all player code, captions, media variants, stills, HTML and the timeline editor. It writes each build into an empty destination. The pages need no build-specific patches.
3. **Preview.** [The recorder](tools/record-films.mjs) steps through the pages, waits for the video seek and saves 720 browser screenshots at 1600 × 900. FFmpeg assembles a silent 30-second preview at 24 fps. The README GIF uses shorter excerpts. This method shows the rendered experience at a controlled speed. It cannot demonstrate smoothness on a visitor's device.
4. **Measurements.** Run the live browser audit separately. Reported tracking error uses normalized scroll progress and completed media seeks. See [the definitions](skills/scrolldirector/references/lab.md).

| Example | Source | Desktop and portrait frame counts per cut | Web style |
| --- | --- | ---: | --- |
| Vanta | [Roadster](tools/films/vanta.py) | 240 | track |
| Sonora | [Headphone assembly](tools/films/sonora.py) | 216 | edition |
| Talus | [City flight](tools/films/talus.py) | 264 | passage |

## README and gallery previews

Run `node tools/readme-tour.mjs` with the same Playwright browser as the other recording tools. It steps through the landing page in both directions. The orange mouse is a recording overlay driven by the actual scroll offset. The two animated WebP exports share one capture at different resolutions. The original film montage is still available in the middle of the README. Run `node tools/compare-skills.mjs` to rebuild both comparison tables from their shared feature list.

Run `node tools/refresh-gallery.mjs` to update the seven builds from the distributed MP4s using the skill's publishing functions. Add `--encode` to regenerate the lightweight variants. The film manifest covers the additional posters, preview sheets and compact MP4s. The gallery and the generated story pages have separate code. The Sonora preview selects a compact or full-size video. Its HD button switches to the original desktop or portrait cut at the current position.

## Test a slow connection

Run `node tools/network-check.mjs` after installing the test dependencies. Set `SD_CHANNEL=msedge` or `SD_CHANNEL=chrome` for a system browser. The script runs seven local pages at 390 × 844 with a cold cache, 180 ms latency and a download cap of 125,000 bytes per second. It samples scroll targets at 28%, 57%, 81%, 39% and 10% after a 1.4 second initial wait. Each sample records the requested position, the player's reported position, the mode and the page offset after 190 ms. Read `.work/network.json` for the results.

A low-resolution preview counts as visible progress. This checks how a player follows rapid input. It cannot certify playback quality, physical phone performance, a particular ISP or search rankings. The earlier reports under `docs/lab*` describe version 0.2.0.

## Inspect the distributed pages

The [manifest](docs/films.json) records SHA-256 values for each configuration, each input MP4 in desktop then portrait order, and all 15 generated files per page. The browser test checks output files and exercises the controls and chapter positions. It uses 1440 × 810, 390 × 844, 844 × 390 and 320 × 568 viewports. The phone trials are browser emulation.

```sh
npm ci
npx playwright install chromium
npm run films:test
```

For an installed browser, set SD_CHANNEL to msedge or chrome. A browser with H.264 playback is required. The sample pages were built using Node 22, FFmpeg 9.1 and Python 3.14 on Windows with a GeForce GTX 1660 Super. OpenGL drivers and encoder versions affect byte-level reproducibility. The manifest describes the included release.

## Build from the original scene code

Use a virtual environment with Python 3.14, the listed packages, desktop OpenGL 3.3 and FFmpeg with libx264 on PATH. The bundled camera paths generate 1920 × 1080 and 810 × 1440 source cuts. The CLI exports 1920 × 1080 and 720 × 1280 for the web.

```sh
python -m pip install -r tools/films/requirements.txt
SD_OUTPUT=.work/rebuilt SD_MEDIA=.work/new-masters npm run films:build
SD_OUTPUT=.work/rebuilt SD_MEDIA=.work/new-masters SD_CHECK_MASTERS=1 npm run films:test
```

In PowerShell the equivalent build uses these environment variables.

```powershell
$env:SD_OUTPUT = '.work/rebuilt'
$env:SD_MEDIA = '.work/new-masters'
npm run films:build
$env:SD_CHECK_MASTERS = '1'
npm run films:test
```

If SD_MEDIA already contains the six input videos, the build reuses them. SD_SKILL can point to an installed scrolldirector directory. It defaults to the skill inside this repository. For a single page with existing masters, run the CLI directly.

```sh
node skills/scrolldirector/scripts/sd.mjs build --input .work/new-masters/vanta.mp4 --mobile .work/new-masters/vanta-portrait.mp4 --story examples/vanta.json --out .work/single/vanta --mode video --limit 1920 --mobile-limit 1280 --crf 20 --editor
node skills/scrolldirector/scripts/sd.mjs audit .work/single/vanta --out .work/measurements
```

The example navigation expects all three sibling folders. For a standalone page, omit gallery and active from the JSON. To capture all three stories, run `npm run films:record`. This refreshes films.gif and both responsive WebP previews from the same browser captures. It writes the MP4 and per-frame capture log in artifacts.
