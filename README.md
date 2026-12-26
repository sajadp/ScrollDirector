<a href="https://sajadp.github.io/ScrollDirector/">
  <picture>
    <source media="(max-width: 640px)" srcset="scroll-tour-small.webp">
    <img src="scroll-tour.webp" width="100%" alt="ScrollDirector in action. Scroll down to open the headphone, reach the gallery and reverse to reassemble it.">
  </picture>
</a>

# ScrollDirector — Scroll-driven video for Codex

[![SkillPass](https://api.skillpass.dev/skills/scrolldirector/badge.svg)](https://skillpass.dev/skills/scrolldirector) — Validation of the submitted ZIP snapshot; current source and release tests are tracked separately in [GitHub Actions](https://github.com/sajadp/ScrollDirector/actions).

**[Try the full-screen demo](https://sajadp.github.io/ScrollDirector/)** · [Install in Codex](#install-the-codex-skill) · [Example prompt](#use-scrolldirector-in-codex) · [Download skill ZIP](https://github.com/sajadp/ScrollDirector/releases/download/v0.2.4/scrolldirector-skill-0.2.4.zip) · [راهنمای فارسی](README.fa.md)

Turn an MP4 into a website that follows your scroll in either direction. This open-source Codex skill includes a visual timeline editor, a separate mobile cut and Playwright tests for tracking errors.

<p dir="rtl" lang="fa">با اسکرول، فیلم را جلو و عقب ببرید. <a href="https://sajadp.github.io/ScrollDirector/sonora/">دموی هدفون</a> را باز کنید و تا جایی پایین بروید که قطعه‌ها از هم جدا شوند. حالا کمی برگردید تا ببینید چطور سر جای خودشان می‌نشینند. برای امتحان کردن متن راست‌به‌چپ هم <a href="https://sajadp.github.io/ScrollDirector/fa/">دموی فارسی</a> را ببینید.</p>

[Skill instructions](skills/scrolldirector/SKILL.md) · [Example measurements](docs/lab/report.json) · [MIT](LICENSE)

Bring a video and a short brief. ScrollDirector prepares the media locally and exports plain HTML, CSS and JavaScript. You can host the result as a standalone page or add a single section to an existing site.

## How the scroll animation skills compare

<picture>
  <source media="(max-width: 700px)" srcset="media/compare-mobile.svg">
  <img src="media/compare.svg" width="100%" alt="ScrollDirector combines MP4 scrubbing, WebP playback, a timeline editor and scroll error reports. Expand the text comparison for all four skills.">
</picture>

<details>
<summary>Read the comparison as text</summary>

| Workflow | ScrollDirector | scroll-craft | Scroll Video Website | lets-scroll |
| --- | --- | --- | --- | --- |
| Starting point | Footage and chapter copy | Brand brief | One video | Connected scenes |
| Phone layout | Separate portrait cut | Custom composition | Responsive crop | Portrait clips |
| Direct MP4 scrubbing | Yes | Yes | — | Yes |
| WebP frame sequence | Yes | — | Yes | — |
| Browser timeline editor | Yes | — | — | — |
| Scroll tracking error report | Yes | — | — | — |
| AI video generation | — | Yes | — | Yes |
| Checks | Measure scroll tracking | Review layout and fallbacks | Inspect frame size and cropping | Check joins between clips |

A dash means the feature was not listed in the reviewed README or skill instructions. The comparison covers documented workflows. We have no shared speed benchmark.

</details>

Bring your own footage. ScrollDirector lets you retime chapters in the browser and measure how closely playback follows the scroll.

## Try the films

Open any live demo below. You can also try the [interactive preview](https://sajadp.github.io/ScrollDirector/) without downloading the repository.

Scroll forward and back, jump to a chapter or press **Play film**. Scroll again to take control. The three top links switch scenes.

| Film | Shot to try | Recipe |
| --- | --- | --- |
| [Vanta](https://sajadp.github.io/ScrollDirector/vanta/) · 10 s | Move from the wheel arch over the open cockpit and into the driver's seat. | [Track](examples/vanta.json) |
| [Sonora](https://sajadp.github.io/ScrollDirector/sonora/) · 9 s | Separate the ear cup layers, then reverse to put them back together. | [Edition](examples/sonora.json) |
| [Talus](https://sajadp.github.io/ScrollDirector/talus/) · 11 s | Drop through the cloud layer and steer the camera forward through the lit gates. | [Passage](examples/talus.json) |

The skill CLI encoded two cuts per story and generated the interactive pages, chapter navigation, timeline editor and playback controls. A separate [3D renderer](tools/films) made the source footage. The products and city are fictional. The opening animation is a browser recording of the gallery with a mouse indicator added to show scroll direction. See [the build and verification guide](FILMS.md) for reproduction instructions.

### Live scroll checks

The three archived Edge runs from version 0.2.0 below used the same slow, fast and reverse sweeps. The desktop trials showed more long callback intervals than the emulated phone trials. The city flight had the largest desktop tracking error. Results vary with decode speed, bandwidth and the overhead of sampling pixels.

| Report | Desktop tracking error (p95) | Emulated phone (p95) |
| --- | ---: | ---: |
| [Vanta](docs/lab-vanta/report.json) | 1.70 pp | 0.65 pp |
| [Sonora](docs/lab-sonora/report.json) | 1.71 pp | 1.26 pp |
| [Talus](docs/lab-talus/report.json) | 1.90 pp | 0.64 pp |

Error is the gap in percentage points between scroll progress and completed media seeks. The reports include the raw trace files alongside the summaries.

### Other examples

- [Phase](https://sajadp.github.io/ScrollDirector/phase/) uses a bounded WebP sequence and falls back to MP4. [Bloom](https://sajadp.github.io/ScrollDirector/bloom/) and [Orbit](https://sajadp.github.io/ScrollDirector/orbit/) use native video seeking.
- [The Persian example](https://sajadp.github.io/ScrollDirector/fa/) uses a separate portrait cut and right-to-left layout. [The lab](https://sajadp.github.io/ScrollDirector/lab/) includes screenshots and per-sample traces.

## Try a real edit

Open [Phase](https://sajadp.github.io/ScrollDirector/phase/) and select **Edit timeline** on a desktop. Select **Chapter 2** and open **Phone view**. Move the chapter start from 34% to 45% and watch where the knot crosses itself. Change the headline, then export the updated story. You can reuse the same media files for every revision.

![Chapter two in the desktop editor and the phone preview](docs/editor.jpg)

## Install the Codex skill

**Small download.** [Get the skill ZIP](https://github.com/sajadp/ScrollDirector/releases/download/v0.2.4/scrolldirector-skill-0.2.4.zip) and extract the `scrolldirector` folder into your project's `.agents/skills/` directory. The resulting path should be `.agents/skills/scrolldirector/SKILL.md`. This download skips all demo videos.

**Install for your account.** With Git and Node.js 20+ installed, run these commands to fetch the installer and the skill without downloading the gallery.

```sh
git clone --depth 1 --filter=blob:none --sparse https://github.com/sajadp/ScrollDirector.git
cd ScrollDirector
git sparse-checkout set tools skills/scrolldirector
node tools/install.mjs
```

This copies only `skills/scrolldirector` into `$CODEX_HOME/skills` or `~/.codex/skills`. It refuses to overwrite an existing installation. If you already have the full repository, run only the last command from its root. Start a new Codex session after installation.

## Use ScrollDirector in Codex

Put two cuts of the same scene in your project folder. Use `desktop.mp4` for the landscape cut and `mobile.mp4` for the portrait cut. Keep the action aligned so each chapter lands on the same beat. Open the folder in Codex and paste this into a new chat.

```text
$scrolldirector

Use the videos in this folder
to build a cinematic landing
page in English that follows
the scroll in both directions.

Use separate video cuts for
desktop and mobile. Enable the
timeline editor and test how
well playback tracks scrolling.

Return the editable page,
story.json and the test report.
```

1. **Check the layout.** Open the generated `index.html`. Resize from desktop to phone width and confirm that the page switches cuts. One responsive page uses two separate video files.
2. **Adjust a chapter.** Choose **Edit timeline**, select chapter two and drag the start marker. Use **Phone view** to check the framing, then **Export story.json** to save the timing and copy.
3. **Read the report.** Open the lab's `index.html`. Look for `true` in both `reachedEnd` and `returned`. Lower `p95TrackingErrorPct` means the displayed frame tracked your scroll more closely.

[Try the editor](https://sajadp.github.io/ScrollDirector/phase/) · [Open a sample Phase report](https://sajadp.github.io/ScrollDirector/lab/) · [Test setup](#test-video-scrubbing-with-playwright)

## From the cockpit to the clouds

<a href="films.gif">
  <picture>
    <source media="(max-width: 640px)" srcset="films-preview.webp">
    <img src="films-wide.webp" width="100%" alt="Vanta, Sonora and Talus in motion. A roadster cockpit, an exploded ear cup and a flight between towers.">
  </picture>
</a>

[Open the original GIF](films.gif) · [Explore the live demos](https://sajadp.github.io/ScrollDirector/#examples)

## Build your own page

New to scrollytelling? [Build a scroll-driven page with Codex and compare MP4 with WebP](https://sajadp.github.io/ScrollDirector/scroll-driven-video/) using a six-second clip included in this repository.

Install Node.js 20+, FFmpeg and ffprobe on PATH. Use a build with libx264 and libwebp. Start from [the example JSON](skills/scrolldirector/assets/example.json) and change the copy and chapter positions.

```sh
node skills/scrolldirector/scripts/sd.mjs doctor
node skills/scrolldirector/scripts/sd.mjs build --input my-video.mp4 --story skills/scrolldirector/assets/example.json --out preview --editor
node skills/scrolldirector/scripts/sd.mjs serve preview
```

Open the printed address. Add or remove chapters, edit their start positions and copy, change the scroll length, and check the phone preview. Export the JSON as `revised.json` into the project directory. Reuse the prepared media without transcoding.

```sh
node skills/scrolldirector/scripts/sd.mjs edit preview --story revised.json --out final
```

Use a new output directory each time. Deploy the contents of `final` on a static host, or use its `embed.html` inside an existing page after adjusting both asset paths.

| Option | Use it for |
| --- | --- |
| `--mobile portrait.mp4` | A dedicated portrait composition with matching story beats |
| `--mode auto` | Short clips up to eight seconds get a sequence plus MP4. Longer clips use MP4. |
| `--mode video` | Smaller file sets and lower transfer in the included normal desktop trial |
| `--mode frames` | Explicit frame extraction with a bounded look-ahead cache and a small preview sheet |
| `--limit 1280` | Cap the long edge of the wide encode in pixels |
| `--mobile-limit 1280` | Use a higher resolution portrait cut when the master permits it |
| `--crf 20` | Control the size and visual quality of the MP4 encodes |
| `--wp my-story` | Generate a WordPress plugin with shortcode `[sd_my_story]` |

See [media choices and JSON fields](skills/scrolldirector/references/story.md) and [integration notes](skills/scrolldirector/references/integration.md) for HTML, React, Next.js, Astro, WordPress, Elementor and WooCommerce. The CMS and framework instructions use the same web component. There are no separate framework packages.

<details>
<summary>Optional WordPress export</summary>

This builds a plugin for one finished story. Its shortcode displays that story on a WordPress page. The plugin contains the local media and player. The timeline editor stays in the authoring preview.

```sh
node skills/scrolldirector/scripts/sd.mjs edit docs/phase --story examples/wordpress.json --wp phase-shift --out phase-wp
python skills/scrolldirector/scripts/wordpress.py phase-wp phase-shift.zip
```

Use Python 3.9+ for the ZIP step. Upload the ZIP to a staging installation, activate the plugin and insert `[sd_phase_shift]` in a Shortcode block. Check upload limits and the theme's sticky positioning.

</details>

<div dir="rtl" lang="fa">

## ساخت صفحهٔ فارسی با اسکرول‌دایرکتور

بعد از [نصب اسکیل](README.fa.md)، ویدیوی افقی و عمودی یک صحنه را با نام‌های `desktop.mp4` و `mobile.mp4` در پوشهٔ پروژه بگذارید. همان پوشه را در Codex باز کنید و در یک گفت‌وگوی تازه، متن زیر را بفرستید.

</div>

```text
$scrolldirector

با ویدیوهای این پوشه یک لندینگ
سینمایی اسکرولی فارسی بساز

برای موبایل و دسکتاپ
خروجی مجزا بده

ویرایشگر تایم‌لاین رو فعال کن
و عملکرد اسکرول رو هم تست کن

صفحهٔ قابل ویرایش، فایل تنظیمات
و گزارش تست رو بهم بده
```

<div dir="rtl" lang="fa">

[![دموی بازی نور با فونت وزیرمتن و چینش راست‌به‌چپ](docs/persian.jpg)](https://sajadp.github.io/ScrollDirector/fa/)

**ویرایش را امتحان کنید.** در [دموی فارسی](https://sajadp.github.io/ScrollDirector/fa/) روی «ویرایش» بزنید و فصل دوم را انتخاب کنید. نشانگر را جابه‌جا کنید تا متن هم‌زمان با تصویر عوض شود. با دکمهٔ `Export story.json` زمان‌بندی را ذخیره کنید.

**گزارش را بخوانید.** در [نمونهٔ گزارش تست اسکرول](https://sajadp.github.io/ScrollDirector/lab/) ردیف‌های `reachedEnd` و `returned` نشان می‌دهند که پخش به انتها رسیده و به ابتدا برگشته یا نه. عدد کمتر در ردیف `p95TrackingErrorPct` یعنی تصویر بیشتر با اسکرول هماهنگ بوده. این گزارش مربوط به دموی Phase است.

</div>

## Test video scrubbing with Playwright

Playwright is only needed for browser tests, capture and auditing. Use `--channel msedge` or `--channel chrome` to select an installed browser instead of installing Chromium.

```sh
npm ci
npx playwright install chromium
npm test
node skills/scrolldirector/scripts/sd.mjs audit docs/phase --stress --out lab
```

For a comparison, add `--before path-to-baseline`. The lab writes HTML, JSON traces, screenshots and rotated views. It exercises slow and fast scroll, abrupt stops, reversal, wheel pulses and synthetic touch.

### What the lab caught

In one local run of **Phase** on version 0.2.0, the two mobile stress trials recorded 56.65 and 58.76 animation callbacks per second. The visible media behaved differently.

| Emulated phone, same clip | Changed samples | 95th percentile tracking error | Resource transfer |
| --- | ---: | ---: | ---: |
| MP4 | 15 | 71.80 percentage points | 351 KiB |
| WebP + preview | 39 | 3.92 percentage points | 802 KiB |

The sequence spent more bandwidth. During stalls, it used a softer tile while waiting for the full frame. These are measurements from [one recorded comparison](docs/lab/report.json) in headless Edge on Windows with 4× CPU slowdown, 90 ms simulated latency and a 600 KB/s download limit. The sweep counts changed media samples, including previews. It does not measure screen refresh or hardware input latency. See [method and limitations](skills/scrolldirector/references/lab.md).

## What loads first on a slow connection?

Open a film with a cold cache. The player requests a lightweight poster and a single WebP sheet with 48 positions. The first scroll or play request starts video loading in video mode. During a slow seek, a softer preview follows the scroll. The player swaps in the decoded frame once it catches up. Save Data and 2G keep the sheet active until you ask to play. The Sonora preview respects reduced motion and data saving. Use **HD** to switch between the compact video and the original 1080p landscape or 720p portrait cut.

[Reproduce the slow-network check](FILMS.md#test-a-slow-connection) · [Player code](skills/scrolldirector/assets/story.js)

## Reproduce the poster edge check

Run `npm ci` in a full checkout, then `npm run test:presentation` with Playwright Chromium installed or `SD_CHANNEL` set to `chrome`. The same tests run in `npm test`. [The regression](tests/presentation.test.mjs) opens ten fresh contexts per viewport height (850 and 855 at width 1920) and DPR (1 and 2). It staggers the first HD request and logs each sample, including presentation times and decoder processing durations in milliseconds.

Sonora is paused. The test seeks from frame 136 to 138 at 24 fps and verifies consecutive compositor presentations. It compares a 770 × 590 CSS pixel crop of the right edge with the poster hidden and visible behind each layer. It also checks the normal state and deliberately overlays a duplicate to verify sensitivity. Every run must pass. A zero median alone is insufficient. Set `SD_PIXEL_ARTIFACTS` to an output directory only when debugging to save the PNGs.

## Development

For the tests and gallery, use a full checkout. If you used the sparse install above, run `git sparse-checkout disable` first.

- `npm run demo` refreshes the three gallery pages. In a clean checkout without their build folders, it renders the original sculptures in [tools/sculpture.mjs](tools/sculpture.mjs) and encodes the clips. Rendering is CPU intensive.
- `node tools/capture.mjs` records the gallery to preview.gif and artifacts/ScrollDirector.mp4. Set SD_CHANNEL to msedge or chrome when using a system browser.
- Tests cover playback, orientation, fallback, timeline round trips, validation, ranges and trace calculations. The PHP contract test stubs the CMS functions. Check real devices, Safari and the target theme before shipping.
- For an offline gallery, use a full checkout, run `npm start` and open [the local site](http://127.0.0.1:4173/). GitHub Pages serves the same files from `docs/`. The landing page starts with Sonora. Scroll below the gallery to find the original Vanta preview. Each full story is a separate skill build.

Contributions are welcome. Include the browser, viewport, media dimensions and a short reproducible example with rendering issues. Remove private media and customer information from shared traces.

Built by [Sajad Parvaneh](https://sajadparvaneh.ir/). Code and original demo artwork are released under the [MIT license](LICENSE). The bundled Vazirmatn font subsets are covered by the [SIL Open Font License](skills/scrolldirector/assets/OFL.txt).
