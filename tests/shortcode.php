<?php
// A narrow contract test for the WordPress hooks used by the shortcode.
define('ABSPATH', __DIR__);
function add_shortcode($name, $callback) {
    if ($name !== 'sd_phase_shift') throw new Exception('Invalid shortcode');
    $html = $callback();
    if (strpos($html, 'data-base="https://example.org/plugins/phase-shift/"') === false ||
        strpos($html, '__SD_ASSET_URL__') !== false ||
        strpos($html, '"editor":false') === false) throw new Exception('Incorrect embed');
}
function wp_enqueue_script($name, $src, $deps, $version, $footer) {
    if (!$footer || $src !== 'https://example.org/plugins/phase-shift/story.js') throw new Exception('Missing script');
}
function plugins_url($path, $file) {
    return 'https://example.org/plugins/phase-shift/' . ltrim($path, '/');
}
function esc_url($url) { return htmlspecialchars($url); }
require $argv[1];
echo "Shortcode contract passed.\n";
