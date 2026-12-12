/**
 * theme.js
 * Runs the light/dark toggle button in the top-left corner, and the shows that
 * go with it:
 *   - dark -> light: a one-second badge of a guy in a suit adjusting his tie;
 *   - light -> dark: a one-second badge of a guy putting on his pajamas;
 *   - in dark mode, scrolling down to the Projects section drops a disco ball
 *     from the top-right corner that spins and throws coloured light around the
 *     page, while the "Projects" heading and each project's name glow in disco
 *     colours. Scrolling back up above Projects hoists it all away again.
 *     Clicking the ball sends it bouncing up out of sight and lowers a pull cord
 *     in its place; pulling the cord brings the ball back. The browser remembers
 *     which of the two the visitor left out, for their next visit. The ball and
 *     the cord can both be grabbed and dragged about; let go, and they swing back.
 * Dark mode is the default. The choice is saved in localStorage, and the small
 * script in index.html's head applies it before the first paint; this file only
 * handles changes. Visitors
 * whose device asks for reduced motion get the switch without any of the shows.
 * Styles for all of this are in theme.css; the colours of each mode are in site.css.
 */
(function () {
    'use strict';

    const STORAGE_KEY = 'theme';
    // Remembers whether the visitor last left the disco ball ('ball') or the pull cord ('cord') out.
    const DISCO_STORAGE_KEY = 'disco';
    // How long each badge stays in the page. Both are seen for one second; the
    // pajama one stays a little longer so its z's can finish flying away.
    const BADGE_MS = { tie: 1000, pajama: 1700 };

    // The disco drops once the top of the Projects section rises above the middle
    // of the screen, and leaves once it sinks below three quarters of the way down.
    // The gap stops it flickering on and off when someone stops right at the line.
    const PARTY_STARTS_AT = 0.5;
    const PARTY_ENDS_AT = 0.75;

    const root = document.documentElement;
    const toggle = document.getElementById('theme-toggle');
    const projects = document.getElementById('projects');

    // Text that glows in disco colours while the party is on.
    const GLOW_SELECTOR = '#projects .minihd, #projects .projhd';
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    /* ---------- Theme state ---------- */

    /**
     * Whether the page is in dark mode right now.
     *
     * @returns {boolean} True in dark mode, false in light mode.
     */
    function isDark() {
        return root.classList.contains('dark');
    }

    /**
     * Remember the visitor's pick for their next visit. If the browser blocks
     * storage (some private windows do), the pick just lasts for this visit.
     *
     * @param {boolean} dark - True to remember dark mode, false for light mode.
     * @returns {void}
     */
    function saveTheme(dark) {
        try {
            localStorage.setItem(STORAGE_KEY, dark ? 'dark' : 'light');
        } catch (e) {
            // Nothing to do: the page still switches, it just won't be remembered.
        }
    }

    /**
     * Put the page in light or dark mode and relabel the toggle to match.
     *
     * @param {boolean} dark - True for dark mode, false for light mode.
     * @returns {void}
     */
    function applyTheme(dark) {
        root.classList.toggle('dark', dark);
        const label = dark ? 'Switch to light mode' : 'Switch to dark mode';
        toggle.setAttribute('aria-label', label);
        toggle.title = label;
    }

    /* ---------- The badges: tie (dark -> light) and pajamas (light -> dark) ---------- */

    // Dark -> light. Drawn cropped at the chin, like a stock photo: jaw with a smirk,
    // suit, striped tie and two hands. The class names hook into theme.css.
    const TIE_GUY_SVG = `
<svg class="badge-art" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <clipPath id="tg-frame"><circle cx="100" cy="100" r="96"/></clipPath>
    <pattern id="tg-stripes" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
      <rect width="9" height="9" fill="#c0392b"/>
      <rect width="3.5" height="9" fill="#e8705f"/>
    </pattern>
    <linearGradient id="tg-shine-fill" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stop-color="#fff" stop-opacity="0"/>
      <stop offset="0.5" stop-color="#fff" stop-opacity="0.75"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <circle cx="100" cy="100" r="96" fill="#fdf1d6"/>
  <g clip-path="url(#tg-frame)">
    <!-- neck, chin and a smirk -->
    <rect x="84" y="20" width="32" height="60" fill="#f2c8a2"/>
    <ellipse cx="100" cy="48" rx="16" ry="4" fill="#e3b28b"/>
    <path d="M60 -4 V14 Q64 42 100 47 Q136 42 140 14 V-4 Z" fill="#f2c8a2"/>
    <path d="M88 22 Q100 28 113 16 M113 16 L116 15" fill="none" stroke="#8a4b3a" stroke-width="2.6" stroke-linecap="round"/>
    <!-- shirt -->
    <path d="M80 64 Q100 72 120 64 L128 205 H72 Z" fill="#fbfbf7"/>
    <!-- tie: blade, then knot on top -->
    <g class="tg-lift">
      <g class="tg-tie">
        <path d="M95 93 H105 L113 166 L100 182 L87 166 Z" fill="url(#tg-stripes)"/>
        <path d="M91 77 H109 L105 94 H95 Z" fill="#a93226"/>
      </g>
    </g>
    <!-- collar points over the knot -->
    <path d="M82 62 L99 80 L87 99 L74 74 Z" fill="#fff" stroke="#d9d6cc" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M118 62 L101 80 L113 99 L126 74 Z" fill="#fff" stroke="#d9d6cc" stroke-width="1.5" stroke-linejoin="round"/>
    <!-- jacket, lapels, button and pocket square -->
    <path d="M-6 206 V116 Q2 92 46 84 L78 70 L98 174 V206 Z" fill="#2b3a55"/>
    <path d="M206 206 V116 Q198 92 154 84 L122 70 L102 174 V206 Z" fill="#2b3a55"/>
    <path d="M78 70 L60 104 L69 108 L64 117 L98 174 Z" fill="#22304a"/>
    <path d="M122 70 L140 104 L131 108 L136 117 L102 174 Z" fill="#22304a"/>
    <circle cx="100" cy="186" r="3" fill="#1a2438"/>
    <path d="M136 131 L141 121 L145 129 L150 122 L153 131 Z" fill="#e8705f"/>
    <path d="M133 131 H156" stroke="#1a2438" stroke-width="2.5"/>
    <!-- lower hand (viewer's right) tugging the tie straight -->
    <g class="tg-hand-low">
      <path d="M200 236 L146 150" stroke="#1a2438" stroke-width="37" stroke-linecap="round"/>
      <path d="M200 236 L146 150" stroke="#34466a" stroke-width="33" stroke-linecap="round"/>
      <path d="M147 152 L140 141" stroke="#fbfbf7" stroke-width="27"/>
      <ellipse cx="129" cy="139" rx="12" ry="14" fill="#f2c8a2" stroke="#c98f6a" stroke-width="1.5"/>
      <path d="M126 129 H104 M127 136 H103 M127 143 H104 M125 150 H107" stroke="#c98f6a" stroke-width="8.5" stroke-linecap="round"/>
      <path d="M126 129 H104 M127 136 H103 M127 143 H104 M125 150 H107" stroke="#f2c8a2" stroke-width="6" stroke-linecap="round"/>
    </g>
    <!-- upper hand (viewer's left) pushing the knot up -->
    <g class="tg-hand-up">
      <path d="M2 236 L60 126" stroke="#1a2438" stroke-width="37" stroke-linecap="round"/>
      <path d="M2 236 L60 126" stroke="#34466a" stroke-width="33" stroke-linecap="round"/>
      <path d="M59 128 L65 116" stroke="#fbfbf7" stroke-width="27"/>
      <ellipse cx="75" cy="106" rx="12" ry="13" fill="#f2c8a2" stroke="#c98f6a" stroke-width="1.5" transform="rotate(-40 75 106)"/>
      <path d="M77 96 L94 83 M80 101 L97 89 M83 107 L98 96 M70 100 Q76 86 89 80" stroke="#c98f6a" stroke-width="8.5" stroke-linecap="round" fill="none"/>
      <path d="M77 96 L94 83 M80 101 L97 89 M83 107 L98 96 M70 100 Q76 86 89 80" stroke="#f2c8a2" stroke-width="6" stroke-linecap="round" fill="none"/>
    </g>
    <!-- a sparkle once the knot is perfect, and a glint sweeping across -->
    <path class="tg-sparkle" d="M127 64 Q128 75 139 76 Q128 77 127 88 Q126 77 115 76 Q126 75 127 64 Z" fill="#ffd34d"/>
    <g transform="rotate(20 100 100)">
      <rect class="tg-shine" x="-80" y="-40" width="46" height="280" fill="url(#tg-shine-fill)"/>
    </g>
  </g>
  <circle cx="100" cy="100" r="96" fill="none" stroke="#c9b69a" stroke-width="5"/>
</svg>`;

    // Light -> dark. The same chin-cropped guy against a night sky. His striped
    // pajama top lands on his shoulders hanging open; his hands pull it closed, it
    // gives a little shake, and the buttons pop on. He yawns and his nightcap's
    // pom-pom swings. (The z's are in PAJAMA_ZZZ below, outside the drawing, so
    // they can fly out past the badge's edge.)
    const PAJAMA_GUY_SVG = `
<svg class="badge-art" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <clipPath id="pj-frame"><circle cx="100" cy="100" r="96"/></clipPath>
    <pattern id="pj-stripes" width="10" height="10" patternUnits="userSpaceOnUse">
      <rect width="10" height="10" fill="#a9c9ec"/>
      <rect width="3" height="10" fill="#dbe8f7"/>
    </pattern>
    <pattern id="pj-cap-stripes" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)">
      <rect width="8" height="8" fill="#3f5fa0"/>
      <rect width="3" height="8" fill="#e8eef8"/>
    </pattern>
  </defs>
  <circle cx="100" cy="100" r="96" fill="#1c2645"/>
  <g clip-path="url(#pj-frame)">
    <!-- night sky -->
    <circle cx="34" cy="66" r="11" fill="#ffe9a8"/>
    <circle cx="40" cy="61" r="10" fill="#1c2645"/>
    <g class="pj-stars" fill="#fdf1d6">
      <circle cx="180" cy="32" r="1.6"/>
      <circle cx="186" cy="70" r="1.3"/>
      <circle cx="20" cy="42" r="1.3"/>
      <circle cx="48" cy="16" r="1.1"/>
      <circle cx="16" cy="86" r="1.4"/>
    </g>
    <!-- neck, chin, sleepy blush and a yawn -->
    <rect x="84" y="20" width="32" height="60" fill="#f2c8a2"/>
    <ellipse cx="100" cy="48" rx="16" ry="4" fill="#e3b28b"/>
    <path d="M60 -4 V14 Q64 42 100 47 Q136 42 140 14 V-4 Z" fill="#f2c8a2"/>
    <ellipse cx="74" cy="25" rx="6" ry="3.5" fill="#f19a8e" opacity="0.55"/>
    <ellipse cx="126" cy="25" rx="6" ry="3.5" fill="#f19a8e" opacity="0.55"/>
    <ellipse class="pj-yawn" cx="100" cy="24" rx="7" ry="8" fill="#6b2e2e"/>
    <!-- the floppy tail of a nightcap, with its pom-pom -->
    <g class="pj-cap">
      <path d="M118 -8 Q152 4 160 58 Q166 18 150 -8 Z" fill="url(#pj-cap-stripes)"/>
      <circle cx="160" cy="60" r="7.5" fill="#fdfbf5" stroke="#d9d3c6" stroke-width="1.5"/>
    </g>
    <!-- white undershirt, showing until the pajama top is closed -->
    <path d="M-6 206 V118 Q2 94 46 86 L82 66 Q100 82 118 66 L154 86 Q198 94 206 118 V206 Z" fill="#f4f1ea"/>
    <path d="M82 66 Q100 82 118 66" fill="none" stroke="#dcd6c8" stroke-width="3"/>
    <!-- left half of the pajama top, with its sleeve and hand -->
    <g class="pj-half-left">
      <path d="M-6 206 V118 Q2 94 46 86 L82 66 L101 112 V206 Z" fill="url(#pj-stripes)"/>
      <path d="M82 66 L64 98 Q70 106 82 101 L101 112 Z" fill="#8fb3dc" stroke="#2f4a7a" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M0 236 L58 136" stroke="#2f4a7a" stroke-width="37" stroke-linecap="round"/>
      <path d="M0 236 L58 136" stroke="url(#pj-stripes)" stroke-width="33" stroke-linecap="round"/>
      <path d="M57 138 L63 127" stroke="#2f4a7a" stroke-width="30"/>
      <ellipse cx="76" cy="118" rx="12" ry="14" fill="#f2c8a2" stroke="#c98f6a" stroke-width="1.5"/>
      <path d="M78 107 H97 M79 114 H98 M79 121 H98 M78 128 H95" stroke="#c98f6a" stroke-width="8.5" stroke-linecap="round"/>
      <path d="M78 107 H97 M79 114 H98 M79 121 H98 M78 128 H95" stroke="#f2c8a2" stroke-width="6" stroke-linecap="round"/>
    </g>
    <!-- right half, which closes over the left, with its sleeve and hand -->
    <g class="pj-half-right">
      <path d="M206 206 V118 Q198 94 154 86 L118 66 L99 112 V206 Z" fill="url(#pj-stripes)"/>
      <path d="M99 112 V206" stroke="#2f4a7a" stroke-width="2.5"/>
      <path d="M118 66 L136 98 Q130 106 118 101 L99 112 Z" fill="#8fb3dc" stroke="#2f4a7a" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M200 236 L142 136" stroke="#2f4a7a" stroke-width="37" stroke-linecap="round"/>
      <path d="M200 236 L142 136" stroke="url(#pj-stripes)" stroke-width="33" stroke-linecap="round"/>
      <path d="M143 138 L137 127" stroke="#2f4a7a" stroke-width="30"/>
      <ellipse cx="124" cy="118" rx="12" ry="14" fill="#f2c8a2" stroke="#c98f6a" stroke-width="1.5"/>
      <path d="M122 107 H103 M121 114 H102 M121 121 H102 M122 128 H105" stroke="#c98f6a" stroke-width="8.5" stroke-linecap="round"/>
      <path d="M122 107 H103 M121 114 H102 M121 121 H102 M122 128 H105" stroke="#f2c8a2" stroke-width="6" stroke-linecap="round"/>
      <!-- buttons popping on once the top is closed -->
      <g fill="#fdfbf5" stroke="#2f4a7a" stroke-width="1.5">
        <circle class="pj-button pj-b1" cx="105" cy="143" r="3.4"/>
        <circle class="pj-button pj-b2" cx="105" cy="159" r="3.4"/>
        <circle class="pj-button pj-b3" cx="105" cy="175" r="3.4"/>
      </g>
    </g>
  </g>
  <circle cx="100" cy="100" r="96" fill="none" stroke="#c9b69a" stroke-width="5"/>
</svg>`;

    // The pajama guy's z's: one after another they leave his yawning mouth and
    // follow the same path up and to the right, growing as they go, until they are
    // well past the edge of the badge. Leaving at different times spreads them out
    // along the path like a staircase. --x and --y are where the path ends,
    // --wave how far each one sways on the way.
    const PAJAMA_ZZZ = `
<div class="pj-zzz">
  <span style="--size: 24px; --delay: 0.32s; --x: 210px; --y: -240px; --wave: -12px">Z</span>
  <span style="--size: 22px; --delay: 0.44s; --x: 210px; --y: -240px; --wave: 12px">Z</span>
  <span style="--size: 20px; --delay: 0.56s; --x: 210px; --y: -240px; --wave: -12px">z</span>
  <span style="--size: 18px; --delay: 0.68s; --x: 210px; --y: -240px; --wave: 12px">z</span>
  <span style="--size: 16px; --delay: 0.8s; --x: 210px; --y: -240px; --wave: -12px">z</span>
</div>`;

    let badge = null;
    let badgeTimer = 0;

    /**
     * Show a badge in the middle of the screen for one second (plus, for the
     * pajama guy, his z's flying off). Once it is gone, check whether the disco
     * should come out: the pajama guy gets the stage to himself first.
     *
     * @param {string} kind - 'tie' or 'pajama'; picks the drawing, the glow colour
     *     in theme.css and how long it stays.
     * @returns {void}
     */
    function showBadge(kind) {
        hideBadge();
        badge = document.createElement('div');
        badge.className = 'theme-badge theme-badge--' + kind;
        badge.setAttribute('aria-hidden', 'true');
        badge.innerHTML =
            '<div class="badge-body">' +
            (kind === 'pajama' ? PAJAMA_GUY_SVG : TIE_GUY_SVG) +
            '</div>' +
            (kind === 'pajama' ? PAJAMA_ZZZ : '');
        document.body.appendChild(badge);
        badgeTimer = setTimeout(finishBadge, BADGE_MS[kind]);
    }

    /**
     * Remove the badge if one is on screen.
     *
     * @returns {void}
     */
    function hideBadge() {
        clearTimeout(badgeTimer);
        if (badge) {
            badge.remove();
            badge = null;
        }
    }

    /**
     * Called when a badge's second is up: remove it, then let the disco come out
     * if the visitor is already down at the Projects section in dark mode.
     *
     * @returns {void}
     */
    function finishBadge() {
        hideBadge();
        updateDisco();
    }

    /* ---------- Dark mode, down at Projects: the disco ---------- */

    // Colours of the lights, as [red, green, blue]: pink, cyan, yellow, violet, lime, orange.
    const DISCO_COLORS = [
        [255, 60, 172],
        [45, 226, 230],
        [255, 225, 77],
        [162, 89, 255],
        [124, 255, 107],
        [255, 138, 61],
    ];
    const WHITE = [255, 255, 255];

    const BALL_SPIN = 0.45; // how fast the ball turns, in radians per second
    const SPOT_SPIN = 0.16; // how fast the reflected spots sweep across the screen
    const BEAM_SPIN = 0.22; // how fast the beams turn around the ball
    const BEAT_HZ = 118 / 60; // the lights pulse at 118 beats per minute
    const FALL_S = 0.38; // seconds of free fall before the cable catches the ball
    const CAP = 10; // height of the metal cap on top of the ball, in CSS pixels
    const HOIST_S = 0.8; // seconds to hoist the ball out of sight when the party ends
    const BOUNCE_S = 0.32; // after a click, how long the ball bobs before it is hoisted
    const MAX_LEAN = 1.2; // how far the ball or cord can be dragged from straight down, in radians
    const DRAG_START_PX = 6; // how far a press must move to become a drag instead of a click
    const CORD_BEAD = 16; // the pull cord's bead, in pixels (as in theme.css)
    const CORD_WIDTH = 32; // the pull cord's clickable width, in pixels (as in theme.css)
    const CORD_OVERHANG = 30; // how far the cord reaches above the top of the screen, in pixels
    const CORD_PULL_PX = 34; // drag the cord's bead this far below where it hangs and let go to pull it
    const SPOT_COUNT = 150; // reflected spots all the way round; about half face the screen
    const BEAMS = 9;

    // Light shining on the ball from the upper left, and the matching half vector
    // for the glints (the viewer looks straight down the z axis).
    const LIGHT = normalize([-0.45, -0.6, 0.66]);
    const HALF = normalize([LIGHT[0], LIGHT[1], LIGHT[2] + 1]);

    /**
     * Scale a 3D vector to length 1.
     *
     * @param {number[]} v - The vector as [x, y, z].
     * @returns {number[]} A vector of length 1 pointing the same way.
     */
    function normalize(v) {
        const len = Math.hypot(v[0], v[1], v[2]);
        return [v[0] / len, v[1] / len, v[2] / len];
    }

    /**
     * Keep a number between two limits.
     *
     * @param {number} value - The number to limit.
     * @param {number} low - The smallest allowed value.
     * @param {number} high - The largest allowed value.
     * @returns {number} value, moved inside [low, high] if it was outside.
     */
    function clamp(value, low, high) {
        return Math.min(high, Math.max(low, value));
    }

    /**
     * A repeatable pseudo-random number for a set of whole numbers, so each mirror
     * tile can have its own steady shade without storing one.
     *
     * @param {number} a - First input, e.g. a tile's row.
     * @param {number} b - Second input, e.g. a tile's column.
     * @param {number} [c=0] - Optional third input, e.g. a time step.
     * @returns {number} A number in [0, 1) that is always the same for the same inputs.
     */
    function hash(a, b, c) {
        const s = Math.sin(a * 127.1 + b * 311.7 + (c || 0) * 74.7) * 43758.5453;
        return s - Math.floor(s);
    }

    /**
     * Format a colour for the canvas.
     *
     * @param {number[]} rgb - The colour as [red, green, blue], each 0-255.
     * @param {number} alpha - Opacity from 0 to 1.
     * @returns {string} A CSS rgba() colour.
     */
    function rgba(rgb, alpha) {
        return 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + alpha + ')';
    }

    /**
     * Blend two colours.
     *
     * @param {number[]} from - The starting colour as [red, green, blue].
     * @param {number[]} to - The colour to blend towards, as [red, green, blue].
     * @param {number} amount - How far to blend, from 0 (all from) to 1 (all to).
     * @returns {number[]} The blended colour as whole-number [red, green, blue].
     */
    function mixColor(from, to, amount) {
        return [
            Math.round(from[0] + (to[0] - from[0]) * amount),
            Math.round(from[1] + (to[1] - from[1]) * amount),
            Math.round(from[2] + (to[2] - from[2]) * amount),
        ];
    }

    /**
     * Read the colour an element's text is drawn in.
     *
     * @param {Element} el - The element to look at.
     * @returns {number[]} Its text colour as [red, green, blue] (white if it can't be read).
     */
    function readTextColor(el) {
        const parts = getComputedStyle(el).color.match(/[\d.]+/g);
        return parts ? parts.slice(0, 3).map(Number) : WHITE;
    }

    /**
     * Paint a round, soft-edged glow on a small canvas, to be stamped many times
     * per frame (much cheaper than building a gradient for every light).
     *
     * @param {number[]} rgb - The glow's colour as [red, green, blue].
     * @param {number} size - Width and height of the canvas, in pixels.
     * @param {boolean} hotCore - True for a white-hot centre (a light spot), false
     *     for an even colour (a broad wash).
     * @returns {HTMLCanvasElement} The canvas holding the glow.
     */
    function makeGlow(rgb, size, hotCore) {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = size;
        const ctx = canvas.getContext('2d');
        const half = size / 2;
        const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
        if (hotCore) {
            grad.addColorStop(0, 'rgba(255,255,255,1)');
            grad.addColorStop(0.22, rgba(rgb, 1));
            grad.addColorStop(0.45, rgba(rgb, 0.35));
        } else {
            grad.addColorStop(0, rgba(rgb, 1));
        }
        grad.addColorStop(1, rgba(rgb, 0));
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, size, size);
        return canvas;
    }

    /**
     * Paint a white four-pointed twinkle star on a small canvas.
     *
     * @param {number} size - Width and height of the canvas, in pixels.
     * @returns {HTMLCanvasElement} The canvas holding the star.
     */
    function makeSparkle(size) {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = size;
        const ctx = canvas.getContext('2d');
        const half = size / 2;
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.moveTo(half, 0);
        ctx.quadraticCurveTo(half, half, size, half);
        ctx.quadraticCurveTo(half, half, half, size);
        ctx.quadraticCurveTo(half, half, 0, half);
        ctx.quadraticCurveTo(half, half, half, 0);
        ctx.fill();
        return canvas;
    }

    /**
     * Paint every glow and star the lights need, once, so each frame only has to
     * stamp copies of them.
     *
     * @returns {{spots: HTMLCanvasElement[], washes: HTMLCanvasElement[], sparkle: HTMLCanvasElement}}
     *     spots has one spot glow per disco colour plus a white one at the end,
     *     washes has the pink, violet and cyan room washes, and sparkle is the twinkle star.
     */
    function makeSprites() {
        const spots = [];
        for (const color of DISCO_COLORS.concat([WHITE])) {
            spots.push(makeGlow(color, 64, true));
        }
        const washes = [];
        for (const color of [DISCO_COLORS[0], DISCO_COLORS[3], DISCO_COLORS[1]]) {
            washes.push(makeGlow(color, 256, false));
        }
        return { spots: spots, washes: washes, sparkle: makeSparkle(64) };
    }

    /**
     * Pick random places, sizes, colours and twinkle rates for the reflected spots.
     *
     * @param {number} count - How many spots to make.
     * @returns {Array<{lon: number, y: number, bend: number, size: number, rate: number, phase: number, color: number}>}
     *     One entry per spot. lon is its angle around the ball, y its height as a
     *     fraction of the screen, bend how much its path curves (pixels), size its
     *     radius (pixels), rate and phase its twinkle, and color an index into the
     *     spot sprites (the last one is white).
     */
    function makeSpots(count) {
        const spots = [];
        for (let i = 0; i < count; i++) {
            spots.push({
                lon: Math.random() * Math.PI * 2,
                y: Math.random() * 1.04 - 0.02,
                bend: (Math.random() - 0.5) * 60,
                size: 7 + Math.random() * 11,
                rate: 2 + Math.random() * 4,
                phase: Math.random() * Math.PI * 2,
                color: Math.random() < 0.45 ? DISCO_COLORS.length : Math.floor(Math.random() * DISCO_COLORS.length),
            });
        }
        return spots;
    }

    /**
     * How far the ball has dropped: a free fall from above the screen, then a
     * springy bounce when the cable goes taut.
     *
     * @param {number} t - Seconds since the drop started.
     * @returns {number} 0 when the ball is still above the screen, 1 at its
     *     resting height (a bit over 1 during the bounce).
     */
    function dropProgress(t) {
        if (t < FALL_S) {
            const k = t / FALL_S;
            return k * k;
        }
        const tau = t - FALL_S;
        const speed = 2 / FALL_S; // speed at the end of the fall
        return 1 + 0.45 * (speed / 10) * Math.exp(-5 * tau) * Math.sin(10 * tau);
    }

    /**
     * How far the cable leans: a swing that dies down after the catch, plus a
     * gentle sway that never stops.
     *
     * @param {number} t - Seconds since the drop started.
     * @returns {number} The cable's angle from straight down, in radians
     *     (positive leans the ball to the left).
     */
    function swingAngle(t) {
        const tau = Math.max(0, t - FALL_S);
        return 0.14 * Math.exp(-0.7 * tau) * Math.sin(2.8 * tau) + 0.03 * Math.sin(1.2 * t);
    }

    /**
     * The pulse of the music: a quick flash on every beat, dimmer in between.
     *
     * @param {number} t - Seconds since the party started.
     * @returns {number} From 0.78 between beats up to 1 on the beat.
     */
    function beatPulse(t) {
        return 0.78 + 0.22 * Math.pow(Math.max(0, Math.cos(t * BEAT_HZ * Math.PI * 2)), 8);
    }

    /**
     * How bright the lights are: off while the ball falls, then quickly up to
     * full once it lands.
     *
     * @param {number} t - Seconds since the drop started.
     * @returns {number} Brightness from 0 (off) to 1 (full).
     */
    function lightsPower(t) {
        const k = clamp((t - FALL_S) / 0.4, 0, 1);
        return k * k * (3 - 2 * k);
    }

    /**
     * Where the disco ball's cable and the pull cord hang from: a point on the
     * top edge of the screen, a little way in from the right.
     *
     * @param {number} width - The visible width of the page, in pixels.
     * @returns {number} The hanging point's distance from the left edge, in pixels.
     */
    function hangingPointX(width) {
        return width - (width < 600 ? 56 : 120);
    }

    /**
     * Move a value one time step along a damped spring pulling it towards a
     * target. Used for everything that swings or bounces when let go.
     *
     * @param {number[]} state - [position, velocity]; updated in place.
     * @param {number} target - Where the spring pulls the value.
     * @param {number} omega - How stiff the spring is, as how fast it would ring (radians per second).
     * @param {number} zeta - How much it is damped: small values bounce a lot, 1 does not overshoot.
     * @param {number} dt - The time step, in seconds.
     * @returns {void}
     */
    function springStep(state, target, omega, zeta, dt) {
        // Small sub-steps keep the stiff springs steady even on a slow frame.
        const steps = Math.ceil(dt * 240);
        const h = dt / Math.max(1, steps);
        for (let i = 0; i < steps; i++) {
            const accel = omega * omega * (target - state[0]) - 2 * zeta * omega * state[1];
            state[1] += accel * h;
            state[0] += state[1] * h;
        }
    }

    /**
     * The angle and length a hanging cord needs so that the thing on its end
     * has its centre at a given point, kept within sensible limits.
     *
     * @param {{x: number, y: number}} point - Where the thing's centre should be, in window pixels.
     * @param {number} anchorX - Where the cord hangs from on the top edge, in pixels from the left.
     * @param {number} hang - From the cord's end to the thing's centre, in pixels.
     * @param {number} maxReach - The longest the cord plus hang may get, in pixels.
     * @returns {{angle: number, length: number}} The cord's angle from straight down
     *     (radians, positive leans left) and its length in pixels.
     */
    function poseToward(point, anchorX, hang, maxReach) {
        const dx = point.x - anchorX;
        const dy = Math.max(point.y, 12);
        const angle = clamp(Math.atan2(-dx, dy), -MAX_LEAN, MAX_LEAN);
        const reach = clamp(Math.hypot(dx, dy), hang + 4, maxReach);
        return { angle: angle, length: reach - hang };
    }

    /**
     * Lets the visitor grab something with the mouse or a finger and drag it
     * about. A short press still counts as a click; only a press that moves a
     * few pixels becomes a drag.
     */
    class Grabber {
        /**
         * Start listening for presses on an element.
         *
         * @param {HTMLElement} el - The element to grab. It gets the is-dragging class while dragged.
         * @param {function(): ?{x: number, y: number}} getHandle - Where the dragged thing's centre
         *     is now, in window pixels, or null if it cannot be grabbed right now.
         * @param {function(): void} [onRelease] - Called when the visitor lets go after a drag.
         */
        constructor(el, getHandle, onRelease) {
            this.el = el;
            this.getHandle = getHandle;
            this.onRelease = onRelease || null;
            this.active = false; // a press is under way
            this.moved = false; // ...and it has moved far enough to be a drag
            this.justDragged = false; // the last press was a drag, so ignore the click that ends it
            this.pointerId = null;
            this.handleDown = this.handleDown.bind(this);
            this.handleMove = this.handleMove.bind(this);
            this.handleUp = this.handleUp.bind(this);
            el.addEventListener('pointerdown', this.handleDown);
            el.addEventListener('pointermove', this.handleMove);
            el.addEventListener('pointerup', this.handleUp);
            el.addEventListener('pointercancel', this.handleUp);
            el.addEventListener('lostpointercapture', this.handleUp);
        }

        /**
         * Whether the visitor is dragging right now (not just pressing).
         *
         * @returns {boolean} True while a press has moved far enough to be a drag.
         */
        get dragging() {
            return this.active && this.moved;
        }

        /**
         * Where the visitor wants the dragged thing's centre to be: under the
         * pointer, offset by wherever on the thing they grabbed it.
         *
         * @returns {{x: number, y: number}} A point in window pixels.
         */
        target() {
            return { x: this.x - this.offsetX, y: this.y - this.offsetY };
        }

        /**
         * A press began: remember where, and keep following this pointer even
         * when it leaves the element.
         *
         * @param {PointerEvent} event - The pointerdown event.
         * @returns {void}
         */
        handleDown(event) {
            if (this.active || event.button !== 0) {
                return;
            }
            this.justDragged = false;
            const handle = this.getHandle();
            if (!handle) {
                return;
            }
            this.active = true;
            this.moved = false;
            this.pointerId = event.pointerId;
            this.startX = this.x = event.clientX;
            this.startY = this.y = event.clientY;
            this.offsetX = event.clientX - handle.x;
            this.offsetY = event.clientY - handle.y;
            // Keep the press from starting a text selection on the page.
            event.preventDefault();
            this.el.setPointerCapture(event.pointerId);
        }

        /**
         * The pointer moved: track it, and turn the press into a drag once it
         * has gone far enough.
         *
         * @param {PointerEvent} event - The pointermove event.
         * @returns {void}
         */
        handleMove(event) {
            if (!this.active || event.pointerId !== this.pointerId) {
                return;
            }
            this.x = event.clientX;
            this.y = event.clientY;
            if (!this.moved && Math.hypot(this.x - this.startX, this.y - this.startY) > DRAG_START_PX) {
                this.moved = true;
                this.el.classList.add('is-dragging');
            }
        }

        /**
         * The press ended (or the browser took the pointer away).
         *
         * @param {PointerEvent} event - The pointerup, pointercancel or lostpointercapture event.
         * @returns {void}
         */
        handleUp(event) {
            if (!this.active || event.pointerId !== this.pointerId) {
                return;
            }
            const wasDrag = this.moved;
            this.release();
            this.justDragged = wasDrag;
            if (wasDrag && this.onRelease) {
                this.onRelease();
            }
        }

        /**
         * Drop whatever is held, at once, without calling onRelease. Used when
         * the thing is leaving the page.
         *
         * @returns {void}
         */
        release() {
            const id = this.pointerId;
            const wasActive = this.active;
            this.active = false;
            this.moved = false;
            this.pointerId = null;
            this.el.classList.remove('is-dragging');
            if (wasActive && this.el.hasPointerCapture(id)) {
                this.el.releasePointerCapture(id);
            }
        }

        /**
         * Check a click on the element: a mouse click that ends a drag is not a
         * real click. Clicks from the keyboard always count.
         *
         * @param {MouseEvent} event - The click event.
         * @returns {boolean} True if the click should be ignored.
         */
        wasDrag(event) {
            const ignore = this.justDragged && event.detail !== 0;
            this.justDragged = false;
            return ignore;
        }
    }

    /**
     * The disco: a mirror ball on a cable at the top-right corner, plus a
     * full-screen canvas of beams, reflected spots and colour washes. enter()
     * drops the ball, leave() hoists it away, and stop() clears it at once.
     * Clicking the ball calls onDismiss and sends it away with a bounce; once the
     * ball has been hoisted out of sight (by a click or by leave()), onGone is called.
     * The ball can also be dragged about on its cable, and swings back when let go.
     */
    class Disco {
        /**
         * Set up an idle disco. Nothing appears until enter() is called.
         */
        constructor() {
            this.running = false;
            this.leaving = false;
            this.sprites = null;
            this.onDismiss = null; // called when the visitor clicks the ball
            this.onGone = null; // called once the ball has been hoisted out of sight
            this.frame = this.frame.bind(this);
            this.onResize = this.resize.bind(this);
            this.handleBallClick = this.handleBallClick.bind(this);
            this.ballCenter = this.ballCenter.bind(this);
        }

        /**
         * Start the party: drop the ball if it is not out yet, or lower it back
         * down if it was on its way up.
         *
         * @returns {void}
         */
        enter() {
            if (this.running) {
                this.leaving = false;
                this.bounceStart = null;
                this.ballButton.disabled = false;
            } else {
                this.start();
            }
        }

        /**
         * The visitor clicked the ball: tell whoever is listening, then send it
         * away. It bobs down and up on its cable, wobbles, and is hoisted out of
         * sight. A click that only ends a drag does nothing.
         *
         * @param {MouseEvent} event - The click event.
         * @returns {void}
         */
        handleBallClick(event) {
            if (!this.running || this.grab.wasDrag(event) || this.leaving || this.bounceStart !== null) {
                return;
            }
            if (this.onDismiss) {
                this.onDismiss();
            }
            this.bounceStart = this.lastTime;
            this.ballButton.disabled = true;
        }

        /**
         * End the party gently: dim the lights and hoist the ball out of sight,
         * then clear everything away. Does nothing if no party is on.
         *
         * @returns {void}
         */
        leave() {
            if (this.running) {
                this.leaving = true;
            }
        }

        /**
         * Where the ball's centre is on screen, if it can be grabbed right now
         * (it cannot while it is on its way out).
         *
         * @returns {?{x: number, y: number}} The centre in window pixels, or null.
         */
        ballCenter() {
            if (!this.running || this.leaving || this.bounceStart !== null || this.ballX === null) {
                return null;
            }
            return { x: this.ballX, y: this.ballY };
        }

        /**
         * Drop the ball and turn on the lights.
         *
         * @returns {void}
         */
        start() {
            this.stop();
            if (!this.sprites) {
                this.sprites = makeSprites();
            }

            this.rig = document.createElement('div');
            this.rig.className = 'disco-rig';
            this.cable = document.createElement('div');
            this.cable.className = 'disco-cable';
            this.cable.setAttribute('aria-hidden', 'true');
            // The ball is drawn on a canvas inside a button, so it can be clicked
            // (or reached with the keyboard) to send it away.
            this.ballButton = document.createElement('button');
            this.ballButton.type = 'button';
            this.ballButton.className = 'disco-ball-button';
            this.ballButton.setAttribute('aria-label', 'Send the disco ball away');
            this.ballButton.title = 'Send the disco ball away';
            this.ballButton.addEventListener('click', this.handleBallClick);
            this.grab = new Grabber(this.ballButton, this.ballCenter);
            this.ball = document.createElement('canvas');
            this.ball.className = 'disco-ball';
            this.ballButton.append(this.ball);
            this.rig.append(this.cable, this.ballButton);
            this.lights = document.createElement('canvas');
            this.lights.className = 'disco-lights';
            this.lights.setAttribute('aria-hidden', 'true');
            document.body.append(this.rig, this.lights);
            this.ballCtx = this.ball.getContext('2d');
            this.lightsCtx = this.lights.getContext('2d');
            this.glowTargets = Array.from(document.querySelectorAll(GLOW_SELECTOR));
            // Each text's own colour, so the neon tint can fade back to it.
            this.glowBase = this.glowTargets.map(readTextColor);

            this.spots = makeSpots(SPOT_COUNT);
            this.startTime = performance.now();
            this.lastTime = this.startTime;
            this.hoist = 0; // 0 = hanging in place, 1 = hoisted out of sight
            this.bounceStart = null; // when the ball was clicked, in milliseconds
            // How far a drag (and the swing after it) has moved the ball away from
            // where it would hang: [amount, speed] for the cable's angle and length.
            this.swingOffset = [0, 0];
            this.lengthOffset = [0, 0];
            this.ballX = this.ballY = null; // the ball's centre on screen, once drawn
            this.leaving = false;
            this.running = true;

            this.resize();
            window.addEventListener('resize', this.onResize);
            this.raf = requestAnimationFrame(this.frame);
        }

        /**
         * End the party at once and remove everything it added to the page.
         *
         * @returns {void}
         */
        stop() {
            if (!this.running) {
                return;
            }
            this.running = false;
            this.leaving = false;
            cancelAnimationFrame(this.raf);
            window.removeEventListener('resize', this.onResize);
            this.grab.release();
            this.rig.remove();
            this.lights.remove();
            for (const el of this.glowTargets) {
                el.style.textShadow = '';
                el.style.color = '';
            }
            this.rig = this.cable = this.ballButton = this.ball = this.lights = this.ballCtx = this.lightsCtx = null;
            this.grab = null;
            this.glowTargets = [];
        }

        /**
         * Fit the ball, cable and lights to the current window size. Phones get a
         * smaller ball closer to the corner.
         *
         * @returns {void}
         */
        resize() {
            this.width = root.clientWidth;
            this.height = root.clientHeight;
            const small = this.width < 600;
            this.radius = small ? 30 : 48;
            this.cableLength = small ? 54 : 90;
            this.anchorX = hangingPointX(this.width);
            this.rig.style.left = this.anchorX + 'px';

            // The lights are soft glows, so one canvas pixel per CSS pixel is plenty.
            this.lights.width = this.width;
            this.lights.height = this.height;

            // The ball has crisp tile edges, so it gets the screen's full sharpness.
            this.dpr = Math.min(2, window.devicePixelRatio || 1);
            this.ballWidth = this.radius * 2 + 4;
            this.ballHeight = this.radius * 2 + CAP + 2;
            this.ball.width = Math.round(this.ballWidth * this.dpr);
            this.ball.height = Math.round(this.ballHeight * this.dpr);
            this.ball.style.width = this.ballWidth + 'px';
            this.ball.style.height = this.ballHeight + 'px';
            this.ballButton.style.left = -this.ballWidth / 2 + 'px';
        }

        /**
         * Draw one animation frame and ask for the next, or clear everything away
         * once the ball has been hoisted out of sight.
         *
         * @param {number} now - The frame's timestamp from requestAnimationFrame, in milliseconds.
         * @returns {void}
         */
        frame(now) {
            // The first frame's timestamp can be a hair earlier than the start time.
            const t = Math.max(0, (now - this.startTime) / 1000);
            const dt = Math.min(0.1, (now - this.lastTime) / 1000);
            this.lastTime = now;

            // After a click the ball bobs on its cable: a quick dip, a smaller
            // rebound, a little wobble, all dying away while it is hoisted.
            let bob = 0;
            let wobble = 0;
            if (this.bounceStart !== null) {
                const b = (now - this.bounceStart) / 1000;
                bob = 9 * Math.exp(-6 * b) * Math.sin(18 * b);
                wobble = 0.07 * Math.exp(-3 * b) * Math.sin(11 * b);
                if (b > BOUNCE_S) {
                    this.leaving = true;
                }
            }
            if (this.leaving && this.grab.active) {
                this.grab.release(); // the ball is being hoisted: let go of it
            }

            // Wind the hoist up while leaving, or back down if the visitor returned.
            const step = dt / HOIST_S;
            this.hoist = this.leaving ? Math.min(1, this.hoist + step) : Math.max(0, this.hoist - step);
            if (this.leaving && this.hoist >= 1) {
                this.stop();
                if (this.onGone) {
                    this.onGone();
                }
                return;
            }
            const lift = this.hoist * this.hoist * (3 - 2 * this.hoist); // ease in and out

            // Where the ball would hang on its own: lowered on its cable, minus
            // however far it has been hoisted, swaying and bobbing.
            const travel = this.cableLength + this.ballHeight;
            const baseLength = -this.ballHeight + travel * (dropProgress(t) - lift) + bob;
            const baseSwing = swingAngle(t) + wobble;

            // On top of that, the visitor's drag. While they hold the ball it
            // follows the pointer closely; once they let go it swings back like a
            // pendulum and bounces on its cable, keeping the speed it was flung with.
            const hang = CAP + 1 + this.radius; // from the cable's end to the ball's centre
            if (this.grab.dragging) {
                const pose = poseToward(this.grab.target(), this.anchorX, hang, this.height * 0.85);
                springStep(this.swingOffset, pose.angle - baseSwing, 30, 0.85, dt);
                springStep(this.lengthOffset, pose.length - baseLength, 30, 0.85, dt);
            } else {
                springStep(this.swingOffset, 0, 4.6, 0.12, dt);
                springStep(this.lengthOffset, 0, 15, 0.35, dt);
                // A cable can pull but not push: if the ball springs back up past
                // the top of its swing, it stops there and drops back.
                const highest = this.cableLength * 0.3 - baseLength;
                if (this.lengthOffset[0] < Math.min(0, highest)) {
                    this.lengthOffset[0] = Math.min(0, highest);
                    this.lengthOffset[1] = Math.abs(this.lengthOffset[1]) * 0.3;
                }
            }
            const length = baseLength + this.lengthOffset[0];
            const swing = clamp(baseSwing + this.swingOffset[0], -MAX_LEAN, MAX_LEAN);
            this.rig.style.transform = 'rotate(' + swing + 'rad)';
            this.cable.style.height = Math.max(0, length) + 'px';
            this.ballButton.style.top = length + 'px';

            // Where the ball's centre is on screen, for the beams, the sparkles
            // and the next grab.
            const reach = length + hang;
            const ballX = this.anchorX - reach * Math.sin(swing);
            const ballY = reach * Math.cos(swing);
            this.ballX = ballX;
            this.ballY = ballY;

            this.drawBall(t);
            this.lights.style.opacity = 1 - lift;
            this.drawLights(t, ballX, ballY, lightsPower(t));
            this.glowText(t, lightsPower(t) * (1 - lift));
            this.raf = requestAnimationFrame(this.frame);
        }

        /**
         * Draw the spinning mirror ball: rows of tiles wrapped round a sphere,
         * lit from the upper left, some catching coloured light, a few flashing.
         *
         * @param {number} t - Seconds since the party started.
         * @returns {void}
         */
        drawBall(t) {
            const ctx = this.ballCtx;
            const r = this.radius;
            const cx = this.ballWidth / 2;
            const cy = CAP + 1 + r;
            ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
            ctx.clearRect(0, 0, this.ballWidth, this.ballHeight);

            // The metal cap the cable hangs from.
            ctx.fillStyle = '#8d8d96';
            ctx.fillRect(cx - 5, 0, 10, CAP + 3);
            ctx.fillStyle = '#c4c4cc';
            ctx.fillRect(cx - 5, 0, 3, CAP + 3);

            // Dark grout between the tiles.
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.fillStyle = '#16161c';
            ctx.fill();

            const rows = r > 35 ? 12 : 10;
            const cols = rows * 2;
            const rowStep = Math.PI / rows;
            const colStep = (Math.PI * 2) / cols;
            const rowGap = rowStep * 0.09;
            const colGap = colStep * 0.09;
            const spin = t * BALL_SPIN;
            const tintStep = Math.floor(t * BEAT_HZ); // tiles change colour on the beat
            const flashStep = Math.floor(t * 5);

            for (let i = 0; i < rows; i++) {
                const lat0 = -Math.PI / 2 + i * rowStep + rowGap;
                const lat1 = lat0 + rowStep - 2 * rowGap;
                const latMid = (lat0 + lat1) / 2;
                for (let j = 0; j < cols; j++) {
                    // Every other row is shifted half a tile, like bricks.
                    const lon0 = (j + (i % 2) * 0.5) * colStep + spin + colGap;
                    const lon1 = lon0 + colStep - 2 * colGap;
                    const lonMid = (lon0 + lon1) / 2;

                    // The tile's facing direction; skip tiles on the far side.
                    const nx = Math.cos(latMid) * Math.sin(lonMid);
                    const ny = Math.sin(latMid);
                    const nz = Math.cos(latMid) * Math.cos(lonMid);
                    if (nz <= 0.02) {
                        continue;
                    }

                    const diffuse = Math.max(0, nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]);
                    const glint = Math.pow(Math.max(0, nx * HALF[0] + ny * HALF[1] + nz * HALF[2]), 24);
                    const grey = (55 + 150 * diffuse + 45 * hash(i, j)) * (0.45 + 0.55 * nz);
                    let red = grey;
                    let green = grey;
                    let blue = grey + 10;
                    if (hash(i, j, tintStep) > 0.72) {
                        const c = DISCO_COLORS[Math.floor(hash(j, i, tintStep) * DISCO_COLORS.length)];
                        const k = 0.6 * (0.4 + 0.6 * nz);
                        red = red * (1 - k) + c[0] * k;
                        green = green * (1 - k) + c[1] * k;
                        blue = blue * (1 - k) + c[2] * k;
                    }
                    const flash = glint * 255 + (hash(i, j, flashStep) > 0.975 ? 255 : 0);
                    ctx.fillStyle =
                        'rgb(' +
                        Math.min(255, red + flash) +
                        ',' +
                        Math.min(255, green + flash) +
                        ',' +
                        Math.min(255, blue + flash) +
                        ')';

                    ctx.beginPath();
                    ctx.moveTo(cx + r * Math.cos(lat0) * Math.sin(lon0), cy + r * Math.sin(lat0));
                    ctx.lineTo(cx + r * Math.cos(lat0) * Math.sin(lon1), cy + r * Math.sin(lat0));
                    ctx.lineTo(cx + r * Math.cos(lat1) * Math.sin(lon1), cy + r * Math.sin(lat1));
                    ctx.lineTo(cx + r * Math.cos(lat1) * Math.sin(lon0), cy + r * Math.sin(lat1));
                    ctx.closePath();
                    ctx.fill();
                }
            }

            // Round it off: a soft highlight at the upper left, shadow at the rim.
            const shade = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r);
            shade.addColorStop(0, 'rgba(255,255,255,0.22)');
            shade.addColorStop(0.55, 'rgba(255,255,255,0)');
            shade.addColorStop(1, 'rgba(0,0,0,0.5)');
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.fillStyle = shade;
            ctx.fill();
        }

        /**
         * Make the "Projects" heading and each project's name glow like neon
         * signs: the letters take on a pale tint of a disco colour and throw a
         * halo of it. Each one drifts through the colours at its own pace and
         * flares on the beat.
         *
         * @param {number} t - Seconds since the party started.
         * @param {number} strength - How strong the glow is, from 0 (none) to 1 (full).
         * @returns {void}
         */
        glowText(t, strength) {
            const alpha = strength * (0.55 + 0.45 * beatPulse(t));
            const count = DISCO_COLORS.length;
            for (let i = 0; i < this.glowTargets.length; i++) {
                // Blend smoothly from one disco colour to the next.
                const phase = t * 0.45 + i * 0.85;
                const step = Math.floor(phase);
                const f = phase - step;
                const blend = f * f * (3 - 2 * f);
                const from = DISCO_COLORS[step % count];
                const to = DISCO_COLORS[(step + 1) % count];
                const color = mixColor(from, to, blend);
                const tint = mixColor(WHITE, color, 0.35);
                const el = this.glowTargets[i];
                el.style.color = rgba(mixColor(this.glowBase[i], tint, strength), 1);
                el.style.textShadow =
                    '0 0 2px ' + rgba(WHITE, (alpha * 0.9).toFixed(3)) +
                    ', 0 0 6px ' + rgba(color, alpha.toFixed(3)) +
                    ', 0 0 14px ' + rgba(color, alpha.toFixed(3)) +
                    ', 0 0 28px ' + rgba(color, (alpha * 0.8).toFixed(3)) +
                    ', 0 0 48px ' + rgba(color, (alpha * 0.5).toFixed(3));
            }
        }

        /**
         * Draw the lights for one frame: drifting colour washes, beams turning
         * around the ball, spots sweeping across the screen and twinkles on the
         * ball, all pulsing to the beat.
         *
         * @param {number} t - Seconds since the party started.
         * @param {number} ballX - The ball centre's distance from the left edge of the screen, in pixels.
         * @param {number} ballY - The ball centre's distance from the top of the screen, in pixels.
         * @param {number} power - Overall brightness from 0 (off) to 1 (full).
         * @returns {void}
         */
        drawLights(t, ballX, ballY, power) {
            const ctx = this.lightsCtx;
            const w = this.width;
            const h = this.height;
            const sprites = this.sprites;
            ctx.globalCompositeOperation = 'source-over';
            ctx.globalAlpha = 1;
            ctx.clearRect(0, 0, w, h);
            if (power <= 0) {
                return;
            }
            // Overlapping lights add up, like real ones.
            ctx.globalCompositeOperation = 'lighter';
            const beat = beatPulse(t);

            // Big soft colour washes drifting around the room.
            const big = Math.max(w, h) * 0.6;
            for (let k = 0; k < sprites.washes.length; k++) {
                const x = w * (0.5 + 0.42 * Math.sin(t * (0.21 + 0.07 * k) + k * 2.1));
                const y = h * (0.5 + 0.42 * Math.cos(t * (0.17 + 0.05 * k) + k * 1.3));
                ctx.globalAlpha = 0.2 * power * beat;
                ctx.drawImage(sprites.washes[k], x - big, y - big, big * 2, big * 2);
            }

            // Beams fanning out of the ball and slowly turning.
            const far = Math.hypot(w, h);
            const spread = 0.028;
            for (let k = 0; k < BEAMS; k++) {
                const angle = t * BEAM_SPIN + (k / BEAMS) * Math.PI * 2;
                if (Math.sin(angle) < -0.5) {
                    continue; // pointing up off the screen
                }
                const c = DISCO_COLORS[k % DISCO_COLORS.length];
                const grad = ctx.createLinearGradient(
                    ballX,
                    ballY,
                    ballX + Math.cos(angle) * far,
                    ballY + Math.sin(angle) * far
                );
                grad.addColorStop(0, rgba(c, 0.5));
                grad.addColorStop(0.5, rgba(c, 0.1));
                grad.addColorStop(1, rgba(c, 0));
                ctx.globalAlpha = power * (0.55 + 0.45 * beat);
                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.moveTo(ballX, ballY);
                ctx.lineTo(ballX + Math.cos(angle - spread) * far, ballY + Math.sin(angle - spread) * far);
                ctx.lineTo(ballX + Math.cos(angle + spread) * far, ballY + Math.sin(angle + spread) * far);
                ctx.closePath();
                ctx.fill();
            }

            // Spots thrown off the mirrors, sweeping sideways as the ball turns.
            // Each one rides round an imaginary circle: small and dim at the screen
            // edges, biggest and brightest in the middle.
            for (const spot of this.spots) {
                const lon = spot.lon + t * SPOT_SPIN;
                const facing = Math.cos(lon);
                if (facing <= 0) {
                    continue;
                }
                const x = w * 0.5 + w * 0.6 * Math.sin(lon);
                const y = spot.y * h + Math.sin(lon) * spot.bend;
                const size = spot.size * (0.5 + 0.5 * facing);
                const twinkle = 0.7 + 0.3 * Math.sin(t * spot.rate + spot.phase);
                ctx.globalAlpha = Math.min(1, power * Math.pow(facing, 0.6) * twinkle * beat);
                ctx.drawImage(sprites.spots[spot.color], x - size, y - size, size * 2, size * 2);
            }

            // Twinkles popping up on the ball, one after another.
            ctx.globalAlpha = power;
            for (let k = 0; k < 3; k++) {
                const cycle = t * 1.4 + k / 3;
                const n = Math.floor(cycle);
                const angle = hash(k, n) * Math.PI * 2;
                const dist = this.radius * (0.5 + 0.45 * hash(n, k));
                const size = this.radius * 0.9 * Math.sin((cycle - n) * Math.PI);
                ctx.drawImage(
                    sprites.sparkle,
                    ballX + Math.cos(angle) * dist - size / 2,
                    ballY + Math.sin(angle) * dist - size / 2,
                    size,
                    size
                );
            }
        }
    }

    /**
     * A pull cord with a little mirror-ball bead, hanging from the top of the
     * screen where the disco ball was. It drops in with a bounce and sways. A
     * click tugs it down and lets it zip back up, and then onPull is called. It
     * can also be grabbed and dragged about: let go after pulling it well down
     * and that counts as a pull; otherwise it swings back. The cord always
     * starts above the top of the screen, so stretching it never shows its end.
     */
    class PullCord {
        /**
         * Set up a hidden cord.
         *
         * @param {function(): void} onPull - Called once the cord has been pulled and has zipped away.
         */
        constructor(onPull) {
            this.el = null;
            this.state = 'hidden'; // 'hidden', 'shown', 'pulling' or 'leaving'
            this.onPull = onPull;
            this.handleClick = this.handleClick.bind(this);
            this.handleRelease = this.handleRelease.bind(this);
            this.beadCenter = this.beadCenter.bind(this);
            this.frame = this.frame.bind(this);
        }

        /**
         * Drop the cord in, unless it is already hanging or being pulled. If it
         * was on its way up, it comes back down from where it is.
         *
         * @returns {void}
         */
        show() {
            if (this.state === 'shown' || this.state === 'pulling') {
                return;
            }
            if (this.state === 'leaving') {
                this.state = 'shown';
                this.el.disabled = false;
                return;
            }
            this.el = document.createElement('button');
            this.el.type = 'button';
            this.el.className = 'disco-cord';
            this.el.setAttribute('aria-label', 'Bring the disco ball back');
            this.el.title = 'Pull to bring the disco back';
            this.el.innerHTML = '<span class="disco-cord-line"></span><span class="disco-cord-bead"></span>';
            this.line = this.el.firstChild;
            this.bead = this.el.lastChild;
            this.el.addEventListener('click', this.handleClick);
            this.grab = new Grabber(this.el, this.beadCenter, this.handleRelease);
            document.body.appendChild(this.el);

            // [amount, speed] for the cord's angle and length. It starts with the
            // bead just above the top of the screen.
            this.angle = [0, 0];
            this.length = [-CORD_BEAD - 8, 0];
            this.shownAngle = 0;
            this.startTime = this.lastTime = performance.now();
            this.state = 'shown';
            this.raf = requestAnimationFrame(this.frame);
        }

        /**
         * Send the cord back up out of sight, if it is hanging.
         *
         * @returns {void}
         */
        hide() {
            if (this.state !== 'shown') {
                return;
            }
            this.grab.release();
            this.el.disabled = true;
            this.state = 'leaving';
        }

        /**
         * The cord was clicked: pull it. A click that only ends a drag does nothing.
         *
         * @param {MouseEvent} event - The click event.
         * @returns {void}
         */
        handleClick(event) {
            if (this.grab.wasDrag(event) || this.state !== 'shown') {
                return;
            }
            this.pull(true);
        }

        /**
         * The visitor let go after dragging the cord: if they pulled it well
         * down, that is a pull. Otherwise it just swings back.
         *
         * @returns {void}
         */
        handleRelease() {
            if (this.state === 'shown' && this.pulledDown() > CORD_PULL_PX) {
                this.pull(false);
            }
        }

        /**
         * How far below its resting place the bead is. Pulling sideways barely
         * counts; pulling down does.
         *
         * @returns {number} The distance in pixels (negative if it is higher than usual).
         */
        pulledDown() {
            const reach = this.length[0] + CORD_BEAD / 2;
            return reach * Math.cos(this.shownAngle) - (this.restLength + CORD_BEAD / 2);
        }

        /**
         * Pull the cord: it zips up out of sight and then calls onPull.
         *
         * @param {boolean} tug - Give it a short tug down first (for a click; a drag has already pulled it down).
         * @returns {void}
         */
        pull(tug) {
            this.state = 'pulling';
            this.tugUntil = tug ? this.lastTime + 140 : 0;
            this.el.disabled = true;
            this.el.classList.remove('is-ready');
        }

        /**
         * Where the bead's centre is on screen, if the cord can be grabbed now.
         *
         * @returns {?{x: number, y: number}} The centre in window pixels, or null.
         */
        beadCenter() {
            if (this.state !== 'shown') {
                return null;
            }
            const reach = this.length[0] + CORD_BEAD / 2;
            return {
                x: this.anchorX - reach * Math.sin(this.shownAngle),
                y: reach * Math.cos(this.shownAngle),
            };
        }

        /**
         * Move the cord one animation frame and ask for the next, or clear it
         * away once it has zipped up out of sight.
         *
         * @param {number} now - The frame's timestamp from requestAnimationFrame, in milliseconds.
         * @returns {void}
         */
        frame(now) {
            const t = Math.max(0, (now - this.startTime) / 1000);
            const dt = Math.min(0.1, Math.max(0, (now - this.lastTime) / 1000));
            this.lastTime = now;
            const width = root.clientWidth;
            this.anchorX = hangingPointX(width);
            this.restLength = width < 600 ? 56 : 74;
            const sway = 0.04 * Math.sin(t * 2 * Math.PI / 3.2);

            // Pick what the cord is being pulled towards, and how springy that is.
            let angleTarget = 0;
            let angleSpring = [5.5, 0.15]; // swings freely, like a light cord
            let lengthTarget = this.restLength;
            let lengthSpring = [13, 0.45]; // drops in with a small bounce
            if (this.state === 'shown' && this.grab.dragging) {
                const pose = poseToward(this.grab.target(), this.anchorX, CORD_BEAD / 2, root.clientHeight * 0.6);
                angleTarget = pose.angle - sway;
                lengthTarget = pose.length;
                angleSpring = lengthSpring = [30, 0.85]; // follows the pointer closely
            } else if (this.state === 'pulling' && now < this.tugUntil) {
                lengthTarget = this.restLength + 24; // the tug
                lengthSpring = [26, 0.7];
            } else if (this.state !== 'shown') {
                lengthTarget = -70; // zip up out of sight
                lengthSpring = [11, 1];
            }
            springStep(this.angle, angleTarget, angleSpring[0], angleSpring[1], dt);
            springStep(this.length, lengthTarget, lengthSpring[0], lengthSpring[1], dt);

            if (this.state !== 'shown' && now >= this.tugUntil && this.length[0] < -CORD_BEAD - 6) {
                const pulled = this.state === 'pulling';
                this.remove();
                if (pulled) {
                    this.onPull();
                }
                return;
            }

            const angle = clamp(this.angle[0] + sway, -MAX_LEAN, MAX_LEAN);
            const length = this.length[0];
            this.shownAngle = angle;
            this.el.style.left = this.anchorX - CORD_WIDTH / 2 + 'px';
            this.el.style.height = Math.max(0, length) + CORD_BEAD + 'px';
            this.el.style.transform = 'rotate(' + angle + 'rad)';
            this.line.style.height = Math.max(0, length + CORD_OVERHANG) + 'px';
            this.bead.style.top = length + 'px';
            // Glow the bead once it has been dragged down far enough to pull.
            this.el.classList.toggle('is-ready', this.grab.dragging && this.pulledDown() > CORD_PULL_PX);
            this.raf = requestAnimationFrame(this.frame);
        }

        /**
         * Take the cord off the page straight away.
         *
         * @returns {void}
         */
        remove() {
            cancelAnimationFrame(this.raf);
            if (this.el) {
                this.grab.release();
                this.el.remove();
                this.el = this.line = this.bead = this.grab = null;
            }
            this.state = 'hidden';
        }
    }

    const disco = new Disco();
    const cord = new PullCord(onCordPulled);

    /**
     * Read whether the visitor sent the disco ball away on an earlier visit (and
     * so should get the pull cord instead).
     *
     * @returns {boolean} True if they left the pull cord out last time; false if they
     *     left the ball out, never chose, or the browser blocks storage.
     */
    function savedDiscoDismissed() {
        try {
            return localStorage.getItem(DISCO_STORAGE_KEY) === 'cord';
        } catch (e) {
            return false;
        }
    }

    /**
     * Remember for the next visit whether the ball or the pull cord is out. If the
     * browser blocks storage, the choice just lasts for this visit.
     *
     * @param {boolean} dismissed - True if the ball was sent away (cord out), false if it was brought back.
     * @returns {void}
     */
    function saveDiscoDismissed(dismissed) {
        try {
            localStorage.setItem(DISCO_STORAGE_KEY, dismissed ? 'cord' : 'ball');
        } catch (e) {
            // Nothing to do: the choice still holds until the page is closed.
        }
    }

    // Whether the Projects section is far enough up the screen for the party, and
    // whether the visitor has sent the ball away by clicking it. That choice holds
    // until they pull the cord, and is remembered for their next visit too.
    let inPartyZone = false;
    let discoDismissed = savedDiscoDismissed();

    /* ---------- Wiring ---------- */

    /**
     * Bring the disco (or, if the visitor sent the ball away, the pull cord) out
     * or send it away, to match where the visitor is. Either one only appears in
     * dark mode, with the Projects section scrolled up past the middle of the
     * screen, and never while a badge is showing. The cord only drops once the
     * ball is fully out of sight.
     *
     * @returns {void}
     */
    function updateDisco() {
        if (projects) {
            const top = projects.getBoundingClientRect().top;
            const height = root.clientHeight;
            if (top < height * PARTY_STARTS_AT) {
                inPartyZone = true;
            } else if (top > height * PARTY_ENDS_AT) {
                inPartyZone = false;
            }
        }
        const wanted = inPartyZone && isDark() && !reducedMotion.matches && !badge;
        if (wanted && !discoDismissed) {
            cord.hide();
            disco.enter();
            return;
        }
        disco.leave();
        if (wanted && !disco.running) {
            cord.show();
        } else if (!wanted) {
            cord.hide();
        }
    }

    /**
     * The visitor clicked the disco ball: keep it away until they pull the cord,
     * on this visit and the next ones.
     *
     * @returns {void}
     */
    function onDiscoDismissed() {
        discoDismissed = true;
        saveDiscoDismissed(true);
    }

    /**
     * The visitor pulled the cord: let the disco ball come back down, and keep
     * it that way for their next visits.
     *
     * @returns {void}
     */
    function onCordPulled() {
        discoDismissed = false;
        saveDiscoDismissed(false);
        updateDisco();
    }

    disco.onDismiss = onDiscoDismissed;
    disco.onGone = updateDisco;

    /**
     * Flip between light and dark mode when the toggle is clicked, save the
     * choice, and play the matching badge. Going light hoists away any disco;
     * going dark clears it at once so the pajama guy has the stage.
     *
     * @returns {void}
     */
    function onToggleClick() {
        const dark = !isDark();
        applyTheme(dark);
        saveTheme(dark);
        hideBadge();
        if (dark) {
            disco.stop();
        }
        if (!reducedMotion.matches) {
            showBadge(dark ? 'pajama' : 'tie');
        }
        updateDisco();
    }

    // The head script may have turned dark mode on; label the button to match.
    // If the page opens already scrolled down to Projects in dark mode, start the party.
    applyTheme(isDark());
    toggle.addEventListener('click', onToggleClick);
    window.addEventListener('scroll', updateDisco, { passive: true });
    window.addEventListener('resize', updateDisco);
    updateDisco();
})();
