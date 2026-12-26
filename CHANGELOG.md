# Changelog

## 0.2.3

- Align the live gallery layers on ultrawide displays and make the visual regression tests cover two nearby viewport heights.
- Correct the frame callback handling in the presentation checks.
- Package the checked source as a new release, without rewriting the previous tag.
- Link the independent SkillPass validation of the previously submitted ZIP snapshot.

## 0.2.2

- Keep the poster visible until the first video frame reaches the compositor. Use a two-paint-cycle fallback when requestVideoFrameCallback is unavailable.
- Match preview crops to the video. Size sequence canvases for device pixel ratio, capped at source resolution.
- Keep a preview during paused quality changes and restore the poster on media errors.
- Add Playwright checks at 1× and 2×, including a zero-pixel-difference check at maximum headphone displacement.

Thanks to **OBSIDIAN Studio** for the DEV feedback on frame presentation, pixel density, paused quality changes and visual regression testing.

## 0.2.1

- Scrub a 48-frame preview while video seeks are pending. Video pages defer the MP4 request until the first movement or play request.
- Export compact posters, lower-bitrate videos and a local Persian font for Persian pages. Retain the new media when editing or exporting a shortcode.
- Show an interactive Sonora opening and a browser-recorded README tour.

## 0.2.0

- Three full-screen styles for scroll films, per-chapter captions and a play control that returns to manual scrolling on input.
- Adjustable MP4 quality and mobile size. Landscape phones use the landscape cut when a portrait master is available.
- Vanta, Sonora and Talus films with source geometry, camera paths, render scripts, chapter files and browser checks.

## 0.1.0

- Bidirectional media scrubbing with optional portrait footage, short sequences, video fallback and low-resolution preview tiles.
- Chapter editor with JSON export and a phone preview.
- Static pages, embeddable web component and WordPress plugin packaging.
- Desktop, emulated touch and throttled playback traces.
- Three procedural sculpture studies and a Persian layout example.
