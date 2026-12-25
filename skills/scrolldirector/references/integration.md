# Site integration

Keep generated assets in a dedicated static folder. Set the data-base attribute and the deferred script src in embed.html to that folder with a trailing slash and its story.js respectively. Place the resulting fragment at the intended section. Include the runtime only once on a page. For multiple stories use the same runtime version. Reserve space to avoid layout shift. Give the containing section full width, normal document flow and viewport scrolling. Sticky positioning breaks in ancestors with scroll containers, fixed heights or clipping. If a page has a fixed header, set --sd-top on sd-story, for example 72px. Match the actual header height on mobile.

## React, Next.js and Astro

Copy the build to public/film. Use the sd-story portion of embed.html, including its non-executable JSON, as trusted static markup. For React load /film/story.js once after mounting the markup. In Next.js use next/script with afterInteractive. In Astro use a deferred is:inline external script. Do not insert user-supplied HTML or rely on script execution from innerHTML. A route change must remove the old element to release listeners. Test hydration, scroll restoration and back navigation. Do not use a fixed-height iframe inside a scrolling host.

## WordPress, Elementor and WooCommerce

Build or edit with --wp phase-shift. From the project directory run:

```sh
python SD/scripts/wordpress.py final phase-shift.zip
```

Python 3.9+ packages the generated PHP template, HTML and local assets. Use a unique slug for each story. The command prints the shortcode, here [sd_phase_shift]. Install the ZIP on a staging site, activate it, and place the shortcode in a Shortcode block or the Elementor Shortcode widget. Use a full-width container with overflow visible. On WooCommerce, keep the purchase form, variations and gallery controls outside the sticky section. Confirm that the theme calls wp_footer, caching preserves the JSON payload and the host supports MP4 range requests. Check upload size limits before installation. Use --mode video for a smaller archive. The shortcode omits the editor.

Check that users can reach the preceding and following content with touch, wheel and keyboard. Leave the existing site intact until authorized to deploy. To undo, remove the shortcode and deactivate the generated plugin.
