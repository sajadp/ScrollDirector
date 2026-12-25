<?php
/**
 * Plugin Name: ScrollDirector — SD_SLUG
 * Description: Local scroll story. Use the shortcode shown by ScrollDirector.
 * Version: 0.1.0
 * License: MIT
 */
defined('ABSPATH') || exit;
add_shortcode('sd_' . str_replace('-', '_', 'SD_SLUG'), static function () {
    wp_enqueue_script('scrolldirector-SD_SLUG', plugins_url('story.js', __FILE__), array(), '0.1.0', true);
    $markup = file_get_contents(__DIR__ . '/story.html');
    return str_replace('__SD_ASSET_URL__', esc_url(plugins_url('/', __FILE__)), $markup);
});
