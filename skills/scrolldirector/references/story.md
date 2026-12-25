# Art direction and configuration

Choose a readable opening silhouette and one visual change per chapter. Sample the source at the proposed boundaries before placing text. Keep titles short, use one sentence per beat and keep the final copy visible for the last part of the scroll. For action footage, prefer a split layout if a cover crop would obscure the subject. Watch for bright frames behind white text. Validate every long translation in portrait and landscape.

Use UTF-8 JSON. See [example.json](../assets/example.json).

| Field | Meaning |
| --- | --- |
| chapters | 1–24 objects with numeric at, nonempty title and text. Start at 0, strictly increasing below 0.99. Each entry runs until the next. Use intervals of at least 0.001 for the editor. |
| brand, label, alt | Header, optional caption, accessible description of the silent action |
| layout | split (default, media on the far side) or cover (cropped with a dark overlay) |
| bg, ink, accent | Six-digit hex colours. Keep a strong contrast. |
| distance | 1–40 viewport lengths of travel, default 4 |
| lang, dir | e.g. fa and rtl. Translate nextLabel, backLabel and editLabel as needed. |
| url, cta | Optional final link and text. Use HTTP(S), a root path or a fragment. |

The editor adjusts chapter boundaries, copy and scroll length. A 390 × 844 phone preview is available on wide screens. Scroll a chapter marker to inspect transitions or close the editor and use normal scrolling. Changes stay in memory until you export. Gallery links in the repository demos are specific to their sibling directories. Remove gallery and active for a standalone site.

## Film styles

Use `"layout": "cover"` and an optional `style` to choose a full-screen treatment. Pick `track` for italic titles above a low subject, `edition` for dark serif typography over light studio footage, or `passage` for a centred opening over atmospheric landscapes. Set a dark ink colour with edition. Test actual source frames behind the navigation and copy.

Each chapter may set a short `cue` for the navigation rail, its own `label` above the headline and a `place` of `lead`, `high` or `low`. The high position is designed for track. Use compact headlines and leave room for the bottom rail. In portrait view, most text moves below the focal point. With video mode, Play film advances the same page. Wheel, touch and keyboard input stop playback. Reduced motion keeps a linear reading view.

For detailed portrait masters try `--mobile-limit 1280`. The default is 800 and neither cut is enlarged beyond its source. Use `--crf 20` to trade some fidelity for lower bandwidth. The MP4 quality parameter accepts 12–35 and defaults to 18.

## Media strategy

The player loads a compact still and a 48-frame WebP contact sheet for clips at least 0.15 seconds long. Scroll gestures can display these soft previews while an MP4 seek or a full frame is pending. The MP4 waits until a scroll or a Play request. On small screens and slower or unknown connections, video seeking uses a lower-bitrate encode when present. Save Data and 2G keep scrubbing on the contact sheet until the visitor explicitly requests playback. Clips under 0.15 seconds retain the original behavior.

Persian standalone pages (`"lang":"fa","dir":"rtl"`) include a local subset of Vazirmatn under the SIL Open Font License. For an embed, declare Vazirmatn on the host if desired. Keep the font license with the font.

Builds are silent H.264 MP4 at 24 fps with keyframes at most six frames apart and a still image. The default long edge limit is 1600 px, configurable with --limit (128–4096). By default a second encode is limited to 800 px. Pass a separate --mobile file for portrait art direction. Both cuts use normalized progress.

Auto also emits WebP frames for 0.15–8 second clips. Use --mode video for lower transfer or very long clips. Use --mode frames to opt into sequences for longer clips after budgeting disk and bandwidth. A frame build includes MP4 fallback. On constrained devices, the runtime can choose the smaller encode or video. Data saver and reported 2G networks get a poster with scrollable copy. Reduced motion presents a static reading layout.

The sequence renderer requests at most three frames concurrently per active generation and retains 6–16 image references around the current frame. The browser controls its own decoded cache. For sequences over 12 frames, a 36-tile JPEG supplies an interim view if tracking falls behind. On slow loads it defers high-resolution fetches until motion settles. Check quality at rest. The tile is intentionally softer than the master.

Output contains story.json, media.json, story.js, media, index.html and embed.html. Keep the files together. Do not put credentials in any configuration file.
