# ScrollDirector Lab

Install Playwright in the working project for auditing. Use npm i -D playwright and npx playwright install chromium, or specify --channel msedge or chrome for an existing browser. Avoid changing the project's dependencies when a separate test directory will do.

```sh
node SD/scripts/sd.mjs audit final --before preview --stress --out lab
```

Inputs can be standalone build folders or authorized HTTP(S) pages. The default selector is sd-story. Use --selector for another full scrolling section with a sticky stage and an accessible canvas or video. Use separate audits if the pages have different selectors. External pages may not expose normalized progress. Cross-origin media can block pixel reads. The lab tests the first matching section. Local server URLs bind only to loopback. Serve a build directory, not your workspace.

Open lab/index.html and inspect report.json, screenshots and per-run JSON traces. The desktop and emulated mobile viewports run a slow sweep, a fast finish, a stop and a reverse sweep. Wheel pulses or synthetic touch then test input. The mobile run switches to landscape. Stress adds a 4× CPU slowdown, 90 ms latency and a 600 KB/s download limit through Chromium.

- A high rAF rate with few changed samples suggests stalled media or a static shot. Check the original clip. Long intervals exceed 25 ms.
- The lab samples the media layer at 24 × 24. Dark or transparent samples and outlying RGB differences are review candidates. Inspect adjacent frames to separate cuts from jumps. The overlay, poster and final composited screen may differ.
- The 95th percentile absolute error compares requested progress with the runtime's displayed frame or completed video seek. Estimated lag matches the shown position to a nearby prior target within the same sweep. Neither is hardware input latency. Preview tiles count as changes.
- Resource transfer is the sum of available resource timing entries through the sweep. It excludes unfinished transfers and may include other site assets.
- Check browser errors, the gesture result, both endpoints and the rotated screenshot. Repeat on the same machine and compare several runs. Physical device and Safari tests are independent checks.

To fix large tracking errors, try a smaller encode, a dedicated portrait cut or the short sequence path. If motion stalls at a chapter boundary, inspect source cuts, remove conflicting smooth scroll or mandatory snap, and keep native gestures intact. Re-run the same trace after each change.
