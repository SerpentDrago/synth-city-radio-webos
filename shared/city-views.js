(function (global) {
  'use strict';

  var BASE_URL = 'https://www.synthcityradio.com';
  var STREAM_URL = 'https://a5.asurahosting.com/listen/synth_city_radio/radio.mp3';
  var NOWPLAYING_REST = 'https://a5.asurahosting.com/api/nowplaying/synth_city_radio';
  var NOWPLAYING_SSE = 'https://a5.asurahosting.com/api/live/nowplaying/sse?cf_connect=%7B%22subs%22%3A%7B%22station%3Asynth_city_radio%22%3A%7B%7D%7D%7D';

  var SLIDE_HOLD_MS = 12000;
  var METADATA_HOLD_MS = 2200;
  var POLL_INTERVAL_MS = 15000;
  var SETTINGS_KEY = 'scr_city_views_settings_v1';
  var DEFAULT_TICKER = 'THANK YOU FOR LISTENING TO SYNTH CITY RADIO // SUBMIT YOUR MUSIC & CITY VIEWS AT SYNTHCITYRADIO.COM // LIVE 24/7 SYNTHWAVE & RETROWAVE';

  var PEXELS_CURATED = [
    { id: 'px-1', url: 'https://images.pexels.com/photos/39531609/pexels-photo-39531609/free-photo-of-vivid-abstract-3d-terrain-in-rainbow-colors.jpeg?auto=compress&w=1280', author: 'Mahmoud Ramadan', title: 'Vivid 3D Terrain' },
    { id: 'px-2', url: 'https://images.pexels.com/photos/29764256/pexels-photo-29764256/free-photo-of-surreal-geometric-landscape-with-reflections.jpeg?auto=compress&w=1280', author: 'Steve A Johnson', title: 'Geometric Horizon Reflections' },
    { id: 'px-3', url: 'https://images.pexels.com/photos/29506609/pexels-photo-29506609/free-photo-of-abstract-neon-light-on-dark-background.jpeg?auto=compress&w=1280', author: 'Steve A Johnson', title: 'Neon Light Composition' },
    { id: 'px-4', url: 'https://images.pexels.com/photos/10722230/pexels-photo-10722230.jpeg?auto=compress&w=1280', author: 'Nothing Ahead', title: 'Neon Light Trails' },
    { id: 'px-5', url: 'https://images.pexels.com/photos/26559580/pexels-photo-26559580/free-photo-of-a-purple-and-blue-abstract-background-with-shattered-glass.jpeg?auto=compress&w=1280', author: 'Pachon in Motion', title: 'Purple & Blue Refraction' },
    { id: 'px-6', url: 'https://images.pexels.com/photos/34188137/pexels-photo-34188137/free-photo-of-vibrant-abstract-3d-wave-pattern-in-purple-and-blue.png?auto=compress&w=1280', author: 'Dzmitry Tsikhamirau', title: '3D Wave Grid' },
    { id: 'px-7', url: 'https://images.pexels.com/photos/10194139/pexels-photo-10194139.jpeg?auto=compress&w=1280', author: 'Steve A Johnson', title: 'Digital Synth Landscape' },
    { id: 'px-8', url: 'https://images.pexels.com/photos/8107940/pexels-photo-8107940.jpeg?auto=compress&w=1280', author: 'Mikhail Nilov', title: 'Neon Cyberpunk Cityscape' },
    { id: 'px-9', url: 'https://images.pexels.com/photos/11794335/pexels-photo-11794335.jpeg?auto=compress&w=1280', author: 'Dmitry', title: 'Cyberpunk Neon Glow' },
    { id: 'px-10', url: 'https://images.pexels.com/photos/8107906/pexels-photo-8107906.jpeg?auto=compress&w=1280', author: 'Mikhail Nilov', title: 'Cyberpunk Night Lights' },
    { id: 'px-11', url: 'https://images.pexels.com/photos/8107946/pexels-photo-8107946.jpeg?auto=compress&w=1280', author: 'Mikhail Nilov', title: 'Neon Shades' },
    { id: 'px-12', url: 'https://images.pexels.com/photos/8108089/pexels-photo-8108089.jpeg?auto=compress&w=1280', author: 'Mikhail Nilov', title: 'Neon Scene' },
    { id: 'px-13', url: 'https://images.pexels.com/photos/13567874/pexels-photo-13567874.jpeg?auto=compress&w=1280', author: 'Vika Glitter', title: 'Futuristic Neon Visor' },
    { id: 'px-14', url: 'https://images.pexels.com/photos/8107912/pexels-photo-8107912.jpeg?auto=compress&w=1280', author: 'Mikhail Nilov', title: 'Neon Street Style' },
    { id: 'px-15', url: 'https://images.pexels.com/photos/3231775/pexels-photo-3231775.jpeg?auto=compress&w=1280', author: 'Pexels Contributor', title: 'Crimson Neon Silhouette' }
  ];

  var UNSPLASH_CURATED = [
    { id: 'un-1', url: 'https://images.unsplash.com/photo-1706466615917-e44750d177d7?fm=jpg&q=75&w=1280&auto=format&fit=crop', author: 'Neeqolah Creative Works', title: 'Retrowave Setting Sun' },
    { id: 'un-2', url: 'https://images.unsplash.com/photo-1511447333015-45b65e60f6d5?fm=jpg&q=75&w=1280&auto=format&fit=crop', author: 'Sandro Katalina', title: 'Purple & Black Pyramid' },
    { id: 'un-3', url: 'https://images.unsplash.com/photo-1783191250657-e5f7a17ea465?fm=jpg&q=75&w=1280&auto=format&fit=crop', author: 'Sam Roy', title: 'Geometric Blue & Pink Light' },
    { id: 'un-4', url: 'https://images.unsplash.com/photo-1642516303080-431f6681f864?fm=jpg&q=75&w=1280&auto=format&fit=crop', author: 'Maxim Berg', title: 'Pink & Purple 3D Render' },
    { id: 'un-5', url: 'https://images.unsplash.com/photo-1773236376131-7a37d0837bd0?fm=jpg&q=75&w=1280&auto=format&fit=crop', author: 'Milad Fakurian', title: 'Glowing Glass Tubes' },
    { id: 'un-6', url: 'https://images.unsplash.com/flagged/photo-1595524288414-a7fda0a12d0c?fm=jpg&q=75&w=1280&auto=format&fit=crop', author: 'Alek Kalinowski', title: 'Blue Light Tunnel at Night' },
    { id: 'un-7', url: 'https://images.unsplash.com/photo-1649195549878-dbf656afa6d1?fm=jpg&q=75&w=1280&auto=format&fit=crop', author: 'David Arrowsmith', title: 'Purple Neon Sign' },
    { id: 'un-8', url: 'https://images.unsplash.com/photo-1604315523775-74cee3df116c?fm=jpg&q=75&w=1280&auto=format&fit=crop', author: 'aggy', title: 'Night Street Light' },
    { id: 'un-9', url: 'https://images.unsplash.com/photo-1673264699019-c777a036a666?fm=jpg&q=75&w=1280&auto=format&fit=crop', author: 'Nameless Photos', title: 'Ocean Sunset Horizon' },
    { id: 'un-10', url: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?fm=jpg&q=75&w=1280&auto=format&fit=crop', author: 'Lorenzo Herrera', title: 'Retro Console & Joystick' },
    { id: 'un-11', url: 'https://images.unsplash.com/photo-1628329336337-8c33a8f08ec1?fm=jpg&q=75&w=1280&auto=format&fit=crop', author: 'Lorenzo Herrera', title: 'Blue Synth Workstation' },
    { id: 'un-12', url: 'https://images.unsplash.com/photo-1561964334-296856c0dce0?fm=jpg&q=75&w=1280&auto=format&fit=crop', author: 'Artemis Faul', title: 'Night Parking Deck' },
    { id: 'un-13', url: 'https://images.unsplash.com/photo-1592441975227-490c8062625c?fm=jpg&q=75&w=1280&auto=format&fit=crop', author: 'Krzysztof Hepner', title: 'Red & Black Aesthetic' },
    { id: 'un-14', url: 'https://images.unsplash.com/photo-1724245047328-431c55de6cb7?fm=jpg&q=75&w=1280&auto=format&fit=crop', author: 'Maxim Berg', title: 'Chromatic Forest' },
    { id: 'un-15', url: 'https://images.unsplash.com/photo-1561964334-c10a1db1b6c4?fm=jpg&q=75&w=1280&auto=format&fit=crop', author: 'Artemis Faul', title: 'Night Building Clock' }
  ];

  var INTERVAL_OPTIONS = [8, 12, 20, 30, 60, 120];
  var VIZ_STYLES = ['orb', 'sun', 'bars', 'off'];
  var VIZ_LABELS = { orb: 'Neon Orb', sun: 'Synth Sun', bars: 'Retro Bars', off: 'Off' };

  function loadSettings() {
    var defaults = {
      sources: { scr: true, pexels: true, unsplash: true, pixabay: false },
      keys: { pexels: '', unsplash: '', pixabay: '' },
      intervalSec: 12,
      visualizerStyle: 'orb',
      volume: 0.85,
      muted: false
    };
    try {
      var raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) return defaults;
      var parsed = JSON.parse(raw);
      var vizStyle = parsed.visualizerStyle;
      if (!vizStyle) {
        vizStyle = parsed.visualizer === false ? 'off' : 'orb';
      }
      return {
        sources: Object.assign({}, defaults.sources, parsed.sources || {}),
        keys: Object.assign({}, defaults.keys, parsed.keys || {}),
        intervalSec: typeof parsed.intervalSec === 'number' ? parsed.intervalSec : defaults.intervalSec,
        visualizerStyle: VIZ_STYLES.indexOf(vizStyle) >= 0 ? vizStyle : 'orb',
        volume: typeof parsed.volume === 'number' ? Math.max(0, Math.min(1, parsed.volume)) : defaults.volume,
        muted: typeof parsed.muted === 'boolean' ? parsed.muted : defaults.muted
      };
    } catch (e) {
      return defaults;
    }
  }

  function saveSettings(settings) {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (e) {}
  }

  function shuffleArray(arr) {
    var out = arr.slice();
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  function exitWebOS() {
    try {
      if (global.webOSSystem && typeof global.webOSSystem.close === 'function') {
        global.webOSSystem.close();
        return;
      }
    } catch (e) {}
    try {
      global.close();
    } catch (e) {}
  }

  function createSvgIcon(type) {
    var icons = {
      play: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
      pause: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>',
      prev: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>',
      next: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>',
      chevronDown: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>',
      volOn: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
      volMute: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>'
    };
    return icons[type] || '';
  }

  function SynthCityViews(options) {
    this.mode = (options && options.mode) || 'app';
    this.isScreensaver = this.mode === 'screensaver';

    var initialSettings = loadSettings();
    this.state = {
      photos: [],
      index: 0,
      playingSlides: true,
      scope: 'all',
      order: 'random',
      dockCollapsed: false,
      settingsOpen: false,
      settings: initialSettings,
      radioPlaying: false,
      muted: initialSettings.muted,
      volume: initialSettings.volume,
      kenDirection: true,
      seed: String(Date.now()),
      lastBackPress: 0,
      tickerText: DEFAULT_TICKER
    };

    this.timers = {
      slide: null,
      metaHold: null,
      poll: null,
      toast: null,
      tickerRaf: null
    };

    this.sse = null;
    this.audio = null;
    this.audioCtx = null;
    this.analyser = null;
    this.freqData = null;
    this.preloadCache = new Map();
    this.activeLayer = null;
    this.els = {};
  }

  SynthCityViews.prototype.init = function () {
    this.buildDOM();
    this.bindEvents();
    this.fetchFrames(true);
    this.startNowPlaying();
    this.startRadioOnLaunch();
    this.syncVisualizerState();

    if (!this.isScreensaver) {
      this.fetchBannerFeed();
      this.startTicker();
      this.focusFirstControl();
      this.preventScreensaver();
      this.startIdleDimWatcher();
      this.syncVolumeUI();
    } else {
      this.bindScreensaverExit();
    }
  };

  SynthCityViews.prototype.buildDOM = function () {
    var root = document.getElementById('app');
    root.innerHTML = '';

    var screen = document.createElement('div');
    screen.className = 'cinema-screen' + (this.isScreensaver ? ' screensaver-mode' : '');

    var stage = document.createElement('div');
    stage.className = 'cinema-stage';

    var scrimTop = document.createElement('div');
    scrimTop.className = 'scrim-top';
    var scrimBottom = document.createElement('div');
    scrimBottom.className = 'scrim-bottom';

    var topBar = document.createElement('header');
    topBar.className = 'cinema-top';
    topBar.innerHTML =
      '<div class="brand-badge">' +
      '  <div class="brand-eyebrow"><span class="cyan-dot"></span>SCR / CITY FRAMES</div>' +
      '  <div class="brand-subtitle">Radio &amp; city views</div>' +
      '</div>';

    if (!this.isScreensaver) {
      var topActions = document.createElement('div');
      topActions.className = 'top-actions';
      topActions.innerHTML =
        '<button type="button" class="glass-btn" id="btn-sources" data-focusable="true">Settings</button>' +
        '<button type="button" class="glass-btn" id="btn-toggle-dock" data-focusable="true">Hide Dock</button>' +
        '<button type="button" class="glass-btn" id="btn-exit-app" data-focusable="true">Exit</button>';
      topBar.appendChild(topActions);
    }

    var caption = document.createElement('section');
    caption.className = 'cinema-caption';
    caption.id = 'city-cinema-caption';
    caption.innerHTML =
      '<div class="caption-country" id="cap-country">LOADING</div>' +
      '<h1 class="caption-city" id="cap-city">Synth City</h1>' +
      '<div class="caption-credit" id="cap-credit">Connecting to City Frames...</div>' +
      '<div class="caption-text" id="cap-text"></div>';

    var vizCanvas = document.createElement('canvas');
    vizCanvas.className = 'beat-visualizer';
    vizCanvas.id = 'beat-visualizer';
    vizCanvas.width = 400;
    vizCanvas.height = 400;

    screen.appendChild(stage);
    screen.appendChild(scrimTop);
    screen.appendChild(scrimBottom);
    screen.appendChild(topBar);
    screen.appendChild(caption);
    screen.appendChild(vizCanvas);

    if (this.isScreensaver) {
      var ssPill = document.createElement('div');
      ssPill.className = 'screensaver-nowplaying hidden';
      ssPill.id = 'ss-nowplaying';
      ssPill.innerHTML =
        '<img class="radio-art" id="ss-art" alt="" />' +
        '<div class="radio-info">' +
        '  <div class="radio-station-row"><span>SYNTH CITY RADIO</span><span class="live-badge"><span class="live-dot"></span>LIVE</span></div>' +
        '  <div class="radio-title" id="ss-title">Synth City Radio</div>' +
        '  <div class="radio-artist" id="ss-artist">24/7 Synthwave &amp; Retrowave</div>' +
        '</div>';
      screen.appendChild(ssPill);
    } else {
      var dockShell = document.createElement('div');
      dockShell.className = 'dock-shell';
      dockShell.innerHTML =
        '<button type="button" class="dock-handle" id="btn-dock-handle" data-focusable="true" aria-label="Toggle dock">' +
        createSvgIcon('chevronDown') +
        '</button>' +
        '<div class="dock-panel">' +
        '  <div class="dock-toolbar">' +
        '    <div class="toolbar-group">' +
        '      <button type="button" class="glass-btn" id="btn-slide-toggle" data-focusable="true">' + createSvgIcon('pause') + '<span>Pause views</span></button>' +
        '      <button type="button" class="glass-btn icon-only" id="btn-prev" data-focusable="true" aria-label="Previous">' + createSvgIcon('prev') + '</button>' +
        '      <span class="frame-counter" id="frame-counter">0 / 0</span>' +
        '      <button type="button" class="glass-btn icon-only" id="btn-next" data-focusable="true" aria-label="Next">' + createSvgIcon('next') + '</button>' +
        '    </div>' +
        '    <div class="toolbar-group">' +
        '      <button type="button" class="glass-btn" id="btn-order" data-focusable="true">Sort: Random</button>' +
        '    </div>' +
        '  </div>' +
        '  <div class="radio-card">' +
        '    <div class="radio-meta">' +
        '      <img class="radio-art" id="radio-art" alt="" />' +
        '      <div class="radio-info">' +
        '        <div class="radio-station-row"><span>SYNTH CITY RADIO</span><span class="live-badge"><span class="live-dot"></span>LIVE</span></div>' +
        '        <div class="radio-title" id="radio-title">Synth City Radio</div>' +
        '        <div class="radio-artist" id="radio-artist">Connecting to stream...</div>' +
        '      </div>' +
        '    </div>' +
        '    <div class="radio-controls">' +
        '      <button type="button" class="glass-btn icon-only" id="btn-mute" data-focusable="true" aria-label="Mute">' + createSvgIcon('volOn') + '</button>' +
        '      <button type="button" class="glass-btn icon-only" id="btn-vol-down" data-focusable="true" aria-label="Volume down">-</button>' +
        '      <span class="volume-label" id="vol-label">85%</span>' +
        '      <button type="button" class="glass-btn icon-only" id="btn-vol-up" data-focusable="true" aria-label="Volume up">+</button>' +
        '      <button type="button" class="glass-btn primary" id="btn-radio-toggle" data-focusable="true">' + createSvgIcon('play') + '<span>Play radio</span></button>' +
        '    </div>' +
        '  </div>' +
        '  <div class="ticker-bar">' +
        '    <div class="ticker-badge"><span class="live-dot"></span>SCR</div>' +
        '    <div class="ticker-viewport"><div class="ticker-track" id="ticker-track"></div></div>' +
        '  </div>' +
        '</div>';
      screen.appendChild(dockShell);
    }

    var settingsBackdrop = document.createElement('div');
    settingsBackdrop.className = 'settings-backdrop hidden';
      settingsBackdrop.id = 'settings-modal';
      settingsBackdrop.innerHTML =
        '<div class="settings-modal" role="dialog" aria-label="Settings">' +
        '  <div class="settings-header">' +
        '    <div>' +
        '      <h2 class="settings-title">Settings</h2>' +
        '      <p class="settings-subtitle">Background sources, slideshow interval, and visualizer</p>' +
        '    </div>' +
        '    <button type="button" class="glass-btn" id="btn-settings-close" data-modal-focusable="true">Close</button>' +
        '  </div>' +
        '  <div class="settings-list">' +
        '    <div class="source-row">' +
        '      <div class="source-row-top">' +
        '        <div class="source-info"><span class="source-name">Synth City Radio</span><span class="source-desc">Official SCR City Frames community views</span></div>' +
        '        <button type="button" class="glass-btn" id="toggle-src-scr" data-modal-focusable="true">ON</button>' +
        '      </div>' +
        '    </div>' +
        '    <div class="source-row">' +
        '      <div class="source-row-top">' +
        '        <div class="source-info"><span class="source-name">Pexels (Synthwave)</span><span class="source-desc">Built-in synthwave pack + optional API key for live search</span></div>' +
        '        <button type="button" class="glass-btn" id="toggle-src-pexels" data-modal-focusable="true">ON</button>' +
        '      </div>' +
        '      <input type="text" class="source-key-input" id="key-pexels" placeholder="Optional Pexels API Key (leave blank for built-in pack)" data-modal-focusable="true" />' +
        '    </div>' +
        '    <div class="source-row">' +
        '      <div class="source-row-top">' +
        '        <div class="source-info"><span class="source-name">Unsplash (Synthwave)</span><span class="source-desc">Built-in synthwave pack + optional Access Key for live search</span></div>' +
        '        <button type="button" class="glass-btn" id="toggle-src-unsplash" data-modal-focusable="true">ON</button>' +
        '      </div>' +
        '      <input type="text" class="source-key-input" id="key-unsplash" placeholder="Optional Unsplash Access Key (leave blank for built-in pack)" data-modal-focusable="true" />' +
        '    </div>' +
        '    <div class="source-row">' +
        '      <div class="source-row-top">' +
        '        <div class="source-info"><span class="source-name">Pixabay (Synthwave)</span><span class="source-desc">Live Pixabay synthwave search (requires free Pixabay API key)</span></div>' +
        '        <button type="button" class="glass-btn" id="toggle-src-pixabay" data-modal-focusable="true">OFF</button>' +
        '      </div>' +
        '      <input type="text" class="source-key-input" id="key-pixabay" placeholder="Pixabay API Key (pixabay.com/api/docs)" data-modal-focusable="true" />' +
        '    </div>' +
        '    <div class="source-row">' +
        '      <div class="source-row-top">' +
        '        <div class="source-info"><span class="source-name">Background Interval</span><span class="source-desc">Time between background transitions</span></div>' +
        '        <button type="button" class="glass-btn" id="btn-interval" data-modal-focusable="true">12s</button>' +
        '      </div>' +
        '    </div>' +
        '    <div class="source-row">' +
        '      <div class="source-row-top">' +
        '        <div class="source-info"><span class="source-name">Beat Visualizer</span><span class="source-desc">Choose style: Neon Orb, Synth Sun, Retro Bars, or Off</span></div>' +
        '        <button type="button" class="glass-btn" id="toggle-visualizer" data-modal-focusable="true">Neon Orb</button>' +
        '      </div>' +
        '    </div>' +
        '    <div class="source-row">' +
        '      <div class="source-row-top">' +
        '        <div class="source-info"><span class="source-name">Radio Volume</span><span class="source-desc">Adjust live stream volume and mute</span></div>' +
        '        <div class="toolbar-group">' +
        '          <button type="button" class="glass-btn icon-only" id="settings-btn-mute" data-modal-focusable="true" aria-label="Mute">' + createSvgIcon('volOn') + '</button>' +
        '          <button type="button" class="glass-btn icon-only" id="settings-vol-down" data-modal-focusable="true" aria-label="Volume down">-</button>' +
        '          <span class="volume-label" id="settings-vol-label">85%</span>' +
        '          <button type="button" class="glass-btn icon-only" id="settings-vol-up" data-modal-focusable="true" aria-label="Volume up">+</button>' +
        '        </div>' +
        '      </div>' +
        '    </div>' +
        '  </div>' +
        '  <div class="settings-footer">' +
        '    <button type="button" class="glass-btn primary" id="btn-settings-save" data-modal-focusable="true">Save &amp; Apply</button>' +
        '  </div>' +
        '</div>';
      screen.appendChild(settingsBackdrop);

    var dimOverlay = document.createElement('div');
    dimOverlay.className = 'idle-dim-overlay';
    screen.appendChild(dimOverlay);

    var toast = document.createElement('div');
    toast.className = 'status-toast';
    toast.id = 'status-toast';
    screen.appendChild(toast);

    root.appendChild(screen);

    this.els = {
      screen: screen,
      stage: stage,
      caption: caption,
      capCountry: document.getElementById('cap-country'),
      capCity: document.getElementById('cap-city'),
      capCredit: document.getElementById('cap-credit'),
      capText: document.getElementById('cap-text'),
      toast: toast,
      ssPill: document.getElementById('ss-nowplaying'),
      ssArt: document.getElementById('ss-art'),
      ssTitle: document.getElementById('ss-title'),
      ssArtist: document.getElementById('ss-artist'),
      btnSources: document.getElementById('btn-sources'),
      btnToggleDock: document.getElementById('btn-toggle-dock'),
      btnDockHandle: document.getElementById('btn-dock-handle'),
      btnExit: document.getElementById('btn-exit-app'),
      settingsModal: document.getElementById('settings-modal'),
      btnSettingsClose: document.getElementById('btn-settings-close'),
      btnSettingsSave: document.getElementById('btn-settings-save'),
      toggleScr: document.getElementById('toggle-src-scr'),
      togglePexels: document.getElementById('toggle-src-pexels'),
      toggleUnsplash: document.getElementById('toggle-src-unsplash'),
      togglePixabay: document.getElementById('toggle-src-pixabay'),
      keyPexels: document.getElementById('key-pexels'),
      keyUnsplash: document.getElementById('key-unsplash'),
      keyPixabay: document.getElementById('key-pixabay'),
      btnInterval: document.getElementById('btn-interval'),
      toggleVisualizer: document.getElementById('toggle-visualizer'),
      settingsBtnMute: document.getElementById('settings-btn-mute'),
      settingsVolDown: document.getElementById('settings-vol-down'),
      settingsVolUp: document.getElementById('settings-vol-up'),
      settingsVolLabel: document.getElementById('settings-vol-label'),
      vizCanvas: vizCanvas,
      btnSlideToggle: document.getElementById('btn-slide-toggle'),
      btnPrev: document.getElementById('btn-prev'),
      btnNext: document.getElementById('btn-next'),
      frameCounter: document.getElementById('frame-counter'),
      btnOrder: document.getElementById('btn-order'),
      radioArt: document.getElementById('radio-art'),
      radioTitle: document.getElementById('radio-title'),
      radioArtist: document.getElementById('radio-artist'),
      btnMute: document.getElementById('btn-mute'),
      btnVolDown: document.getElementById('btn-vol-down'),
      btnVolUp: document.getElementById('btn-vol-up'),
      volLabel: document.getElementById('vol-label'),
      btnRadioToggle: document.getElementById('btn-radio-toggle'),
      tickerTrack: document.getElementById('ticker-track')
    };
  };

  SynthCityViews.prototype.showToast = function (msg) {
    if (!this.els.toast) return;
    this.els.toast.textContent = msg;
    this.els.toast.classList.add('visible');
    clearTimeout(this.timers.toast);
    var self = this;
    this.timers.toast = setTimeout(function () {
      self.els.toast.classList.remove('visible');
    }, 2600);
  };

  SynthCityViews.prototype.bindEvents = function () {
    var self = this;

    this.els.btnSettingsClose.addEventListener('click', function () { self.closeSettings(); });
    this.els.btnSettingsSave.addEventListener('click', function () { self.saveAndApplySettings(); });
    this.els.toggleScr.addEventListener('click', function () { self.toggleDraftSource('scr'); });
    this.els.togglePexels.addEventListener('click', function () { self.toggleDraftSource('pexels'); });
    this.els.toggleUnsplash.addEventListener('click', function () { self.toggleDraftSource('unsplash'); });
    this.els.togglePixabay.addEventListener('click', function () { self.toggleDraftSource('pixabay'); });
    this.els.btnInterval.addEventListener('click', function () { self.cycleDraftInterval(); });
    this.els.toggleVisualizer.addEventListener('click', function () { self.toggleDraftVisualizer(); });
    this.els.settingsBtnMute.addEventListener('click', function () { self.toggleMute(); });
    this.els.settingsVolDown.addEventListener('click', function () { self.adjustVolume(-0.1); });
    this.els.settingsVolUp.addEventListener('click', function () { self.adjustVolume(0.1); });

    if (this.isScreensaver) return;

    this.els.btnSources.addEventListener('click', function () { self.openSettings(); });
    this.els.btnToggleDock.addEventListener('click', function () { self.toggleDock(); });
    this.els.btnDockHandle.addEventListener('click', function () { self.toggleDock(); });
    this.els.btnExit.addEventListener('click', function () { exitWebOS(); });
    this.els.btnSlideToggle.addEventListener('click', function () { self.toggleSlideshow(); });
    this.els.btnPrev.addEventListener('click', function () { self.stepSlide(-1, true); });
    this.els.btnNext.addEventListener('click', function () { self.stepSlide(1, true); });
    this.els.btnOrder.addEventListener('click', function () { self.cycleOrder(); });
    this.els.btnRadioToggle.addEventListener('click', function () { self.toggleRadio(); });
    this.els.btnMute.addEventListener('click', function () { self.toggleMute(); });
    this.els.btnVolDown.addEventListener('click', function () { self.adjustVolume(-0.1); });
    this.els.btnVolUp.addEventListener('click', function () { self.adjustVolume(0.1); });

    global.addEventListener('keydown', function (e) {
      self.handleKeyDown(e);
    });
  };

  SynthCityViews.prototype.bindScreensaverExit = function () {
    var ready = false;
    var startX = null;
    var startY = null;
    var self = this;
    var SETTINGS_KEYS = [13, 123, 403, 404, 405, 406, 457, 1001, 18, 82, 93];

    setTimeout(function () {
      ready = true;
    }, 2000);

    function onDismiss() {
      if (!ready || self.state.settingsOpen) return;
      if (self.audio) {
        try {
          self.audio.pause();
          self.audio.removeAttribute('src');
          self.audio.load();
        } catch (e) {}
      }
      exitWebOS();
    }

    global.addEventListener('keydown', function (e) {
      var code = e.keyCode || e.which;
      if (self.state.settingsOpen) {
        self.handleKeyDown(e);
        return;
      }
      if (SETTINGS_KEYS.indexOf(code) >= 0) {
        e.preventDefault();
        e.stopPropagation();
        self.openSettings();
        return;
      }
      onDismiss();
    }, true);
    global.addEventListener('mousedown', onDismiss, true);
    global.addEventListener('touchstart', onDismiss, true);
    global.addEventListener('wheel', onDismiss, true);
    global.addEventListener('mousemove', function (e) {
      if (!ready || self.state.settingsOpen) return;
      if (startX === null) {
        startX = e.clientX;
        startY = e.clientY;
        return;
      }
      if (Math.abs(e.clientX - startX) > 45 || Math.abs(e.clientY - startY) > 45) {
        onDismiss();
      }
    }, true);
  };

  SynthCityViews.prototype.focusFirstControl = function () {
    if (this.els.btnRadioToggle) {
      this.els.btnRadioToggle.focus();
    }
  };

  SynthCityViews.prototype.moveFocus = function (dir) {
    var selector = this.state.settingsOpen ? '[data-modal-focusable="true"]' : '[data-focusable="true"]';
    var focusables = Array.prototype.slice.call(document.querySelectorAll(selector));
    if (!focusables.length) return;
    var active = document.activeElement;
    var idx = focusables.indexOf(active);
    if (idx === -1) {
      focusables[0].focus();
      return;
    }
    var nextIdx = (idx + dir + focusables.length) % focusables.length;
    focusables[nextIdx].focus();
  };

  SynthCityViews.prototype.openSettings = function () {
    if (!this.els.settingsModal) return;
    this.draftSettings = JSON.parse(JSON.stringify(this.state.settings));
    this.renderSettingsUI();
    this.syncVolumeUI();
    this.state.settingsOpen = true;
    this.els.settingsModal.classList.remove('hidden');
    if (this.els.toggleScr) this.els.toggleScr.focus();
  };

  SynthCityViews.prototype.closeSettings = function () {
    if (!this.els.settingsModal) return;
    this.state.settingsOpen = false;
    this.els.settingsModal.classList.add('hidden');
    if (this.isScreensaver) {
      if (document.activeElement && typeof document.activeElement.blur === 'function') {
        document.activeElement.blur();
      }
    } else if (this.els.btnSources) {
      this.els.btnSources.focus();
    }
  };

  SynthCityViews.prototype.toggleDraftSource = function (key) {
    if (!this.draftSettings) return;
    this.draftSettings.sources[key] = !this.draftSettings.sources[key];
    this.renderSettingsUI();
  };

  SynthCityViews.prototype.cycleDraftInterval = function () {
    if (!this.draftSettings) return;
    var cur = this.draftSettings.intervalSec || 12;
    var idx = INTERVAL_OPTIONS.indexOf(cur);
    this.draftSettings.intervalSec = INTERVAL_OPTIONS[(idx + 1) % INTERVAL_OPTIONS.length];
    this.renderSettingsUI();
  };

  SynthCityViews.prototype.toggleDraftVisualizer = function () {
    if (!this.draftSettings) return;
    var cur = this.draftSettings.visualizerStyle || 'orb';
    var idx = VIZ_STYLES.indexOf(cur);
    this.draftSettings.visualizerStyle = VIZ_STYLES[(idx + 1) % VIZ_STYLES.length];
    this.renderSettingsUI();
  };

  SynthCityViews.prototype.renderSettingsUI = function () {
    if (!this.draftSettings) return;
    var s = this.draftSettings.sources;
    var map = [
      [this.els.toggleScr, s.scr],
      [this.els.togglePexels, s.pexels],
      [this.els.toggleUnsplash, s.unsplash],
      [this.els.togglePixabay, s.pixabay]
    ];
    map.forEach(function (pair) {
      var btn = pair[0];
      var on = Boolean(pair[1]);
      if (!btn) return;
      btn.textContent = on ? 'ON' : 'OFF';
      btn.classList.toggle('toggle-on', on);
    });
    if (this.els.keyPexels) this.els.keyPexels.value = this.draftSettings.keys.pexels || '';
    if (this.els.keyUnsplash) this.els.keyUnsplash.value = this.draftSettings.keys.unsplash || '';
    if (this.els.keyPixabay) this.els.keyPixabay.value = this.draftSettings.keys.pixabay || '';
    if (this.els.btnInterval) {
      this.els.btnInterval.textContent = (this.draftSettings.intervalSec || 12) + 's';
    }
    if (this.els.toggleVisualizer) {
      var vizStyle = this.draftSettings.visualizerStyle || 'orb';
      this.els.toggleVisualizer.textContent = VIZ_LABELS[vizStyle] || 'Neon Orb';
      this.els.toggleVisualizer.classList.toggle('toggle-on', vizStyle !== 'off');
    }
  };

  SynthCityViews.prototype.saveAndApplySettings = function () {
    if (!this.draftSettings) return;
    this.draftSettings.keys.pexels = (this.els.keyPexels && this.els.keyPexels.value.trim()) || '';
    this.draftSettings.keys.unsplash = (this.els.keyUnsplash && this.els.keyUnsplash.value.trim()) || '';
    this.draftSettings.keys.pixabay = (this.els.keyPixabay && this.els.keyPixabay.value.trim()) || '';

    var s = this.draftSettings.sources;
    if (!s.scr && !s.pexels && !s.unsplash && !s.pixabay) {
      this.showToast('Enable at least one background source.');
      return;
    }
    this.draftSettings.volume = this.state.volume;
    this.draftSettings.muted = this.state.muted;
    this.state.settings = this.draftSettings;
    saveSettings(this.state.settings);
    this.closeSettings();
    this.syncVisualizerState();
    this.fetchFrames(true);
    this.showToast('Settings updated');
  };

  SynthCityViews.prototype.handleKeyDown = function (e) {
    var code = e.keyCode || e.which;

    // webOS Back (461) or Escape (27)
    if (code === 461 || code === 27) {
      e.preventDefault();
      if (this.state.settingsOpen) {
        this.closeSettings();
        return;
      }
      if (!this.state.dockCollapsed) {
        this.toggleDock(true);
        this.showToast('Dock hidden. Press Back again to exit.');
      } else {
        var now = Date.now();
        if (now - this.state.lastBackPress < 2500) {
          exitWebOS();
        } else {
          this.state.lastBackPress = now;
          this.showToast('Press Back again to exit');
        }
      }
      return;
    }

    if (this.state.settingsOpen) {
      if (document.activeElement && document.activeElement.tagName === 'INPUT') {
        if (code === 38) { e.preventDefault(); this.moveFocus(-1); }
        else if (code === 40) { e.preventDefault(); this.moveFocus(1); }
        return;
      }
      if (code === 37 || code === 38) {
        e.preventDefault();
        this.moveFocus(-1);
      } else if (code === 39 || code === 40) {
        e.preventDefault();
        this.moveFocus(1);
      } else if (code === 13 && document.activeElement && typeof document.activeElement.click === 'function') {
        e.preventDefault();
        document.activeElement.click();
      }
      return;
    }

    // Media keys on LG remote
    if (code === 415 || code === 19 || code === 402 || code === 179) {
      e.preventDefault();
      this.toggleRadio();
      return;
    }
    if (code === 427 || code === 33) { // ChannelUp / PageUp -> Next view
      e.preventDefault();
      this.stepSlide(1, true);
      return;
    }
    if (code === 428 || code === 34) { // ChannelDown / PageDown -> Prev view
      e.preventDefault();
      this.stepSlide(-1, true);
      return;
    }
    if (code === 449) { // Mute
      e.preventDefault();
      this.toggleMute();
      return;
    }

    // D-Pad navigation
    if (code === 37 || code === 38) { // Left / Up
      e.preventDefault();
      this.moveFocus(-1);
    } else if (code === 39 || code === 40) { // Right / Down
      e.preventDefault();
      this.moveFocus(1);
    } else if (code === 13) { // Enter / OK
      if (document.activeElement && typeof document.activeElement.click === 'function') {
        e.preventDefault();
        document.activeElement.click();
      }
    }
  };

  SynthCityViews.prototype.toggleDock = function (forceCollapse) {
    this.state.dockCollapsed = typeof forceCollapse === 'boolean' ? forceCollapse : !this.state.dockCollapsed;
    this.els.screen.classList.toggle('dock-collapsed', this.state.dockCollapsed);
    if (this.els.btnToggleDock) {
      this.els.btnToggleDock.textContent = this.state.dockCollapsed ? 'Show Dock' : 'Hide Dock';
    }
    if (this.state.dockCollapsed && this.els.btnDockHandle) {
      this.els.btnDockHandle.focus();
    } else if (this.els.btnRadioToggle) {
      this.els.btnRadioToggle.focus();
    }
  };

  SynthCityViews.prototype.toggleSlideshow = function () {
    this.state.playingSlides = !this.state.playingSlides;
    if (this.els.btnSlideToggle) {
      this.els.btnSlideToggle.innerHTML =
        createSvgIcon(this.state.playingSlides ? 'pause' : 'play') +
        '<span>' + (this.state.playingSlides ? 'Pause views' : 'Play views') + '</span>';
    }
    this.scheduleNextSlide();
  };

  SynthCityViews.prototype.preventScreensaver = function () {
    try {
      if (global.webOSSystem) {
        if (typeof global.webOSSystem.setWindowProperty === 'function') {
          global.webOSSystem.setWindowProperty('keepScreenOn', true);
        }
        if (typeof global.webOSSystem.keepAlive === 'function') {
          global.webOSSystem.keepAlive(true);
        }
      }
    } catch (e) {}

    var self = this;
    function requestWakeLock() {
      try {
        if (navigator.wakeLock && typeof navigator.wakeLock.request === 'function') {
          navigator.wakeLock.request('screen').then(function (sentinel) {
            self.wakeLock = sentinel;
          }).catch(function () {});
        }
      } catch (e) {}
    }

    requestWakeLock();
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible') {
        requestWakeLock();
      }
    });
  };

  SynthCityViews.prototype.startIdleDimWatcher = function () {
    var IDLE_DIM_MS = 5 * 60 * 1000;
    var self = this;
    var lastX = null;
    var lastY = null;

    function resetDim() {
      if (self.els.screen) {
        self.els.screen.classList.remove('idle-dimmed');
      }
      clearTimeout(self.timers.idleDim);
      self.timers.idleDim = setTimeout(function () {
        if (self.els.screen) {
          self.els.screen.classList.add('idle-dimmed');
        }
      }, IDLE_DIM_MS);
    }

    global.addEventListener('keydown', resetDim, true);
    global.addEventListener('mousedown', resetDim, true);
    global.addEventListener('touchstart', resetDim, true);
    global.addEventListener('mousemove', function (e) {
      if (lastX === null) {
        lastX = e.clientX;
        lastY = e.clientY;
        return;
      }
      if (Math.abs(e.clientX - lastX) > 20 || Math.abs(e.clientY - lastY) > 20) {
        lastX = e.clientX;
        lastY = e.clientY;
        resetDim();
      }
    }, true);

    resetDim();
  };

  SynthCityViews.prototype.cycleOrder = function () {
    var orders = ['newest', 'oldest', 'random'];
    var labels = { newest: 'Newest', oldest: 'Oldest', random: 'Random' };
    var next = orders[(orders.indexOf(this.state.order) + 1) % orders.length];
    this.state.order = next;
    this.els.btnOrder.textContent = 'Sort: ' + labels[next];
    this.fetchFrames(true);
  };

  SynthCityViews.prototype.fetchFrames = function (resetIndex) {
    var self = this;
    var cfg = this.state.settings || loadSettings();
    var sources = cfg.sources || { scr: true, pexels: true, unsplash: true, pixabay: false };
    var keys = cfg.keys || {};
    var tasks = [];

    if (sources.scr) {
      var scrUrl =
        BASE_URL +
        '/api/studio/city-map?cinema=1&scope=' +
        encodeURIComponent(this.state.scope) +
        '&order=' +
        encodeURIComponent(this.state.order) +
        '&page=0&seed=' +
        encodeURIComponent(this.state.seed);
      tasks.push(
        fetch(scrUrl)
          .then(function (r) { return r.ok ? r.json() : { photos: [] }; })
          .then(function (d) { return (d && Array.isArray(d.photos)) ? d.photos : []; })
          .catch(function () { return []; })
      );
    }

    if (sources.pexels) {
      if (keys.pexels) {
        tasks.push(
          fetch('https://api.pexels.com/v1/search?query=synthwave&orientation=landscape&per_page=30', {
            headers: { Authorization: keys.pexels }
          })
            .then(function (r) { return r.ok ? r.json() : { photos: [] }; })
            .then(function (d) {
              return (d.photos || []).map(function (p) {
                return {
                  id: 'px-' + p.id,
                  directUrl: (p.src && (p.src.large2x || p.src.original)) || '',
                  mediaType: 'image',
                  country: 'PEXELS / SYNTHWAVE',
                  city: p.alt || 'Synthwave View',
                  nickname: p.photographer || 'Pexels',
                  caption: 'Curated from Pexels'
                };
              });
            })
            .catch(function () { return []; })
        );
      } else {
        tasks.push(Promise.resolve(PEXELS_CURATED.map(function (p) {
          return {
            id: p.id,
            directUrl: p.url,
            mediaType: 'image',
            country: 'PEXELS / SYNTHWAVE',
            city: p.title,
            nickname: p.author,
            caption: 'Pexels Synthwave Collection'
          };
        })));
      }
    }

    if (sources.unsplash) {
      if (keys.unsplash) {
        tasks.push(
          fetch('https://api.unsplash.com/search/photos?query=synthwave&orientation=landscape&per_page=30', {
            headers: { Authorization: 'Client-ID ' + keys.unsplash }
          })
            .then(function (r) { return r.ok ? r.json() : { results: [] }; })
            .then(function (d) {
              return (d.results || []).map(function (p) {
                return {
                  id: 'un-' + p.id,
                  directUrl: (p.urls && (p.urls.full || p.urls.regular)) || '',
                  mediaType: 'image',
                  country: 'UNSPLASH / SYNTHWAVE',
                  city: p.alt_description || 'Synthwave View',
                  nickname: (p.user && p.user.name) || 'Unsplash',
                  caption: 'Curated from Unsplash'
                };
              });
            })
            .catch(function () { return []; })
        );
      } else {
        tasks.push(Promise.resolve(UNSPLASH_CURATED.map(function (p) {
          return {
            id: p.id,
            directUrl: p.url,
            mediaType: 'image',
            country: 'UNSPLASH / SYNTHWAVE',
            city: p.title,
            nickname: p.author,
            caption: 'Unsplash Synthwave Collection'
          };
        })));
      }
    }

    if (sources.pixabay && keys.pixabay) {
      tasks.push(
        fetch('https://pixabay.com/api/?key=' + encodeURIComponent(keys.pixabay) + '&q=synthwave&image_type=photo&orientation=horizontal&per_page=30')
          .then(function (r) { return r.ok ? r.json() : { hits: [] }; })
          .then(function (d) {
            return (d.hits || []).map(function (p) {
              return {
                id: 'pb-' + p.id,
                directUrl: p.largeImageURL || p.webformatURL || '',
                mediaType: 'image',
                country: 'PIXABAY / SYNTHWAVE',
                city: (p.tags || 'Synthwave').split(',')[0],
                nickname: p.user || 'Pixabay',
                caption: 'Curated from Pixabay'
              };
            });
          })
          .catch(function () { return []; })
      );
    }

    Promise.all(tasks)
      .then(function (groups) {
        var combined = [];
        groups.forEach(function (g) {
          if (Array.isArray(g)) combined = combined.concat(g);
        });
        if (!combined.length) {
          self.showToast('No backgrounds found. Check Sources settings.');
          return;
        }
        if (self.state.order === 'random') {
          combined = shuffleArray(combined);
        } else if (self.state.order === 'oldest') {
          combined = combined.slice().reverse();
        }
        self.state.photos = combined;
        if (resetIndex) self.state.index = 0;
        self.renderSlide(false);
        self.scheduleNextSlide();
      })
      .catch(function () {
        self.showToast('Retrying connection to background sources...');
        setTimeout(function () {
          self.fetchFrames(resetIndex);
        }, 6000);
      });
  };

  SynthCityViews.prototype.getMediaUrl = function (photo, kind) {
    if (!photo) return '';
    if (photo.directUrl) return photo.directUrl;
    if (!photo.media_id) return '';
    if (kind === 'clip') return BASE_URL + '/api/studio/media/' + photo.media_id + '?view=clip&auto=1';
    if (kind === 'poster') return BASE_URL + '/api/studio/media/' + photo.media_id + '?poster=1';
    return BASE_URL + '/api/studio/media/' + photo.media_id + '?view=cinema';
  };

  SynthCityViews.prototype.fetchMediaObjectUrl = function (url) {
    if (!url) return Promise.reject(new Error('empty url'));
    var cached = this.preloadCache.get(url);
    if (cached) return cached.promise;

    var self = this;
    var entry = { objectUrl: null, promise: null };
    entry.promise = fetch(url)
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.blob();
      })
      .then(function (blob) {
        var objUrl = URL.createObjectURL(blob);
        entry.objectUrl = objUrl;
        return objUrl;
      })
      .catch(function () {
        self.preloadCache.delete(url);
        return url;
      });

    this.preloadCache.set(url, entry);
    if (this.preloadCache.size > 2) {
      var oldestKey = this.preloadCache.keys().next().value;
      var oldest = this.preloadCache.get(oldestKey);
      this.preloadCache.delete(oldestKey);
      if (oldest && oldest.objectUrl) {
        try { URL.revokeObjectURL(oldest.objectUrl); } catch (e) {}
      }
    }
    return entry.promise;
  };

  SynthCityViews.prototype.resolveMediaSrc = function (photo, kind) {
    var url = this.getMediaUrl(photo, kind);
    if (!url) return Promise.resolve('');
    if (photo.directUrl) return Promise.resolve(url);
    return this.fetchMediaObjectUrl(url);
  };

  SynthCityViews.prototype.preloadIndex = function (idx) {
    if (!this.state.photos.length) return;
    var target = this.state.photos[(idx + this.state.photos.length) % this.state.photos.length];
    if (!target) return;
    if (target.directUrl) {
      if (!this.preloadImg) this.preloadImg = new Image();
      this.preloadImg.src = target.directUrl;
    } else {
      this.fetchMediaObjectUrl(this.getMediaUrl(target, 'cinema'));
    }
  };

  SynthCityViews.prototype.renderSlide = function (fast) {
    var photos = this.state.photos;
    if (!photos.length) return;

    var photo = photos[this.state.index];
    var self = this;

    var layer = document.createElement('figure');
    layer.className = 'stage-layer entering' + (fast ? ' fast-transition' : '');

    var origin = '50% 50%';
    if (photo.cinemaCrop && typeof photo.cinemaCrop.x === 'number' && typeof photo.cinemaCrop.y === 'number') {
      origin = photo.cinemaCrop.x + '% ' + photo.cinemaCrop.y + '%';
    }

    this.state.kenDirection = !this.state.kenDirection;
    var kenClass = this.state.kenDirection ? 'ken-in' : 'ken-out';

    var img = document.createElement('img');
    img.className = 'stage-media ' + kenClass;
    img.style.transformOrigin = origin;
    img.alt = photo.city || 'City View';

    var fallbackStep = 0;
    img.onerror = function () {
      fallbackStep++;
      if (photo.directUrl) return;
      if (fallbackStep === 1) {
        self.resolveMediaSrc(photo, 'poster').then(function (u) {
          img.src = u;
        });
      } else if (fallbackStep === 2) {
        self.fetchMediaObjectUrl(BASE_URL + '/api/studio/media/' + photo.media_id).then(function (u) {
          img.src = u;
        });
      }
    };
    this.resolveMediaSrc(photo, 'cinema').then(function (u) {
      img.src = u;
    });
    layer.appendChild(img);

    if (photo.mediaType === 'video') {
      var video = document.createElement('video');
      video.className = 'stage-media stage-video ' + kenClass;
      video.style.transformOrigin = origin;
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.autoplay = true;
      this.resolveMediaSrc(photo, 'clip').then(function (u) {
        video.src = u;
      });
      video.addEventListener('canplay', function () {
        video.classList.add('ready');
        video.play().catch(function () {});
      });
      layer.appendChild(video);
    }

    this.els.stage.appendChild(layer);

    var previous = this.activeLayer;
    if (previous) {
      previous.classList.remove('current');
      previous.classList.add('outgoing');
    }

    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        layer.classList.remove('entering');
        layer.classList.add('current');
      });
    });

    this.activeLayer = layer;

    if (previous) {
      var cleanupMs = fast ? 900 : 4200;
      setTimeout(function () {
        if (previous) {
          var imgs = previous.querySelectorAll('img, video');
          for (var i = 0; i < imgs.length; i++) {
            try { imgs[i].removeAttribute('src'); } catch (e) {}
          }
          if (previous.parentNode) {
            previous.parentNode.removeChild(previous);
          }
        }
      }, cleanupMs);
    }

    this.updateCaption(photo);
    if (this.els.frameCounter) {
      this.els.frameCounter.textContent = (this.state.index + 1) + ' / ' + photos.length;
    }
    this.preloadIndex(this.state.index + 1);
  };

  SynthCityViews.prototype.updateCaption = function (photo) {
    this.els.caption.classList.remove('caption-animate');
    void this.els.caption.offsetWidth;

    this.els.capCountry.textContent = (photo.country || 'SYNTH CITY').toUpperCase();
    this.els.capCity.textContent = photo.city || 'Night View';

    var role = photo.mediaType === 'video' ? 'Film by ' : 'Photograph by ';
    var author = photo.instagram ? '@' + photo.instagram.replace(/^@/, '') : (photo.nickname || 'SCR Community');
    this.els.capCredit.innerHTML = role + '<span class="handle">' + this.escapeHtml(author) + '</span>';
    this.els.capText.textContent = photo.caption || '';

    this.els.caption.classList.add('caption-animate');
  };

  SynthCityViews.prototype.escapeHtml = function (str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  };

  SynthCityViews.prototype.stepSlide = function (delta, manual) {
    if (!this.state.photos.length) return;
    this.state.index = (this.state.index + delta + this.state.photos.length) % this.state.photos.length;
    this.renderSlide(Boolean(manual));
    this.scheduleNextSlide();
  };

  SynthCityViews.prototype.scheduleNextSlide = function () {
    clearTimeout(this.timers.slide);
    if (!this.state.playingSlides || this.state.photos.length <= 1) return;
    var self = this;
    var holdMs = ((this.state.settings && this.state.settings.intervalSec) || 12) * 1000;
    this.timers.slide = setTimeout(function () {
      self.stepSlide(1, false);
    }, holdMs);
  };

  /* Live Radio Audio */
  SynthCityViews.prototype.ensureAudio = function () {
    if (this.audio) return this.audio;
    var audio = new Audio();
    audio.crossOrigin = 'anonymous';
    audio.preload = 'none';
    audio.volume = this.state.muted ? 0 : this.state.volume;
    var self = this;
    audio.addEventListener('error', function () {
      if (self.state.radioPlaying) {
        self.showToast('Stream interrupted — reconnecting...');
        setTimeout(function () {
          if (self.state.radioPlaying) {
            audio.src = STREAM_URL + '?t=' + Date.now();
            audio.play().catch(function () {});
          }
        }, 2500);
      }
    });
    this.audio = audio;
    this.setupAudioAnalyser(audio);
    return audio;
  };

  SynthCityViews.prototype.setupAudioAnalyser = function (audio) {
    if (this.analyser) return;
    try {
      var AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return;
      var ctx = new AudioCtx();
      var src = ctx.createMediaElementSource(audio);
      var analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.55;
      src.connect(analyser);
      analyser.connect(ctx.destination);
      this.audioCtx = ctx;
      this.analyser = analyser;
      this.freqData = new Uint8Array(analyser.frequencyBinCount);
      audio.addEventListener('playing', function () {
        if (ctx.state === 'suspended') {
          ctx.resume().catch(function () {});
        }
      });
    } catch (e) {}
  };

  SynthCityViews.prototype.syncVisualizerState = function () {
    var style = (this.state.settings && this.state.settings.visualizerStyle) || 'orb';
    var enabled = style !== 'off';
    if (this.els.vizCanvas) {
      this.els.vizCanvas.classList.toggle('hidden', !enabled);
    }
    if (enabled) {
      this.startVisualizer();
    } else if (this.timers.vizRaf) {
      cancelAnimationFrame(this.timers.vizRaf);
      this.timers.vizRaf = null;
    }
  };

  SynthCityViews.prototype.startVisualizer = function () {
    if (this.timers.vizRaf || !this.els.vizCanvas) return;
    var canvas = this.els.vizCanvas;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var self = this;
    var bars = 64;
    var smoothBins = new Float32Array(bars);
    var peaks = new Float32Array(32);
    var bassSmooth = 0;

    function barColor(t) {
      if (t < 0.5) {
        var k = t * 2;
        var r = Math.round(36 + (92 - 36) * k);
        var g = Math.round(242 + (108 - 242) * k);
        return 'rgb(' + r + ',' + g + ',255)';
      }
      var k2 = (t - 0.5) * 2;
      var r2 = Math.round(92 + (255 - 92) * k2);
      var g2 = Math.round(108 + (62 - 108) * k2);
      var b2 = Math.round(255 + (165 - 255) * k2);
      return 'rgb(' + r2 + ',' + g2 + ',' + b2 + ')';
    }

    function drawOrb(w, h, cx, cy, ts, hasLiveAudio) {
      var orbRadius = 40 + bassSmooth * 32;
      var orbGrad = ctx.createRadialGradient(cx, cy - orbRadius * 0.25, 4, cx, cy, orbRadius);
      orbGrad.addColorStop(0, 'rgba(255, 75, 165, 0.92)');
      orbGrad.addColorStop(0.65, 'rgba(130, 80, 255, 0.65)');
      orbGrad.addColorStop(1, 'rgba(24, 214, 255, 0.95)');

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, orbRadius, 0, Math.PI * 2);
      ctx.fillStyle = orbGrad;
      ctx.shadowColor = 'rgba(24, 214, 255, 0.85)';
      ctx.shadowBlur = 22 + bassSmooth * 24;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(179, 237, 252, 0.95)';
      ctx.stroke();
      ctx.restore();

      var ringRadius = 80 + bassSmooth * 18;
      var maxBarLen = 96;
      var half = bars / 2;

      for (var j = 0; j < bars; j++) {
        var symIdx = j <= half ? j : bars - j;
        var norm = 0;
        if (hasLiveAudio) {
          var binIdx = Math.min(self.freqData.length - 1, Math.floor((symIdx / half) * (self.freqData.length * 0.72)));
          norm = Math.min(1, Math.pow(self.freqData[binIdx] / 255, 1.15) * 1.35);
        } else {
          var tWave = (ts || 0) * 0.0055;
          norm = self.state.radioPlaying
            ? (0.22 + 0.55 * Math.abs(Math.sin(tWave + symIdx * 0.28)) * (0.65 + bassSmooth))
            : (0.08 + 0.05 * Math.sin(tWave * 0.5 + symIdx * 0.3));
        }

        smoothBins[j] = smoothBins[j] * 0.45 + norm * 0.55;
        var len = 8 + smoothBins[j] * maxBarLen;

        var angle = -Math.PI / 2 + (j / bars) * Math.PI * 2;
        var x1 = cx + Math.cos(angle) * ringRadius;
        var y1 = cy + Math.sin(angle) * ringRadius;
        var x2 = cx + Math.cos(angle) * (ringRadius + len);
        var y2 = cy + Math.sin(angle) * (ringRadius + len);

        var verticalT = (Math.sin(angle) + 1) / 2;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.lineWidth = 4.6;
        ctx.lineCap = 'round';
        ctx.strokeStyle = barColor(verticalT);
        ctx.stroke();
      }
    }

    function drawSun(w, h, cx, cy, ts, hasLiveAudio) {
      var horizonY = cy + 36;
      var sunR = 112 + bassSmooth * 24;

      // Retro Outrun Sun clipped above horizon with horizontal scanline cutouts
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, w, horizonY);
      ctx.clip();

      var sunGrad = ctx.createLinearGradient(cx, horizonY - sunR * 1.4, cx, horizonY);
      sunGrad.addColorStop(0, '#ffe066');
      sunGrad.addColorStop(0.45, '#ff5e9c');
      sunGrad.addColorStop(1, '#9d4edd');

      ctx.beginPath();
      ctx.arc(cx, horizonY - 14, sunR, 0, Math.PI * 2);
      ctx.fillStyle = sunGrad;
      ctx.shadowColor = 'rgba(255, 62, 165, 0.8)';
      ctx.shadowBlur = 24 + bassSmooth * 24;
      ctx.fill();

      // Scanline cutouts
      ctx.shadowBlur = 0;
      ctx.globalCompositeOperation = 'destination-out';
      for (var s = 0; s < 6; s++) {
        var cutY = horizonY - 12 - s * 16;
        var cutH = 3 + (5 - s) * 1.1;
        ctx.fillRect(cx - sunR - 10, cutY, sunR * 2 + 20, cutH);
      }
      ctx.restore();

      // Horizon glow line + perspective neon grid
      ctx.save();
      ctx.strokeStyle = 'rgba(24, 214, 255, 0.85)';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = 'rgba(24, 214, 255, 0.9)';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(24, horizonY);
      ctx.lineTo(w - 24, horizonY);
      ctx.stroke();

      // Perspective radiating grid lines
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = 'rgba(255, 62, 165, 0.65)';
      for (var g = -5; g <= 5; g++) {
        ctx.beginPath();
        ctx.moveTo(cx + g * 18, horizonY);
        ctx.lineTo(cx + g * 58, h - 20);
        ctx.stroke();
      }
      var scroll = ((ts || 0) * 0.04) % 1;
      for (var r = 0; r < 5; r++) {
        var t = (r + scroll) / 5;
        var gy = horizonY + Math.pow(t, 1.7) * (h - 24 - horizonY);
        ctx.beginPath();
        ctx.moveTo(24, gy);
        ctx.lineTo(w - 24, gy);
        ctx.stroke();
      }
      ctx.restore();

      // Beat spectrum mountains along the horizon
      var cols = 32;
      var span = w - 56;
      var step = span / cols;
      for (var b = 0; b < cols; b++) {
        var norm = 0;
        if (hasLiveAudio) {
          var bi = Math.min(self.freqData.length - 1, Math.floor((b / cols) * (self.freqData.length * 0.75)));
          norm = Math.min(1, Math.pow(self.freqData[bi] / 255, 1.1) * 1.35);
        } else {
          var tw = (ts || 0) * 0.0055;
          norm = self.state.radioPlaying ? (0.2 + 0.55 * Math.abs(Math.sin(tw + b * 0.35)) * (0.6 + bassSmooth)) : 0.08;
        }
        smoothBins[b] = smoothBins[b] * 0.45 + norm * 0.55;
        var bh = 6 + smoothBins[b] * 68;
        var bx = 28 + b * step;
        ctx.fillStyle = b % 2 === 0 ? 'rgba(24, 214, 255, 0.92)' : 'rgba(255, 62, 165, 0.92)';
        ctx.fillRect(bx, horizonY - bh, step - 3, bh);
      }
    }

    function drawBars(w, h, ts, hasLiveAudio) {
      var cols = 28;
      var padX = 28;
      var baseY = h - 36;
      var maxH = h - 90;
      var step = (w - padX * 2) / cols;
      var barW = step - 4;

      var grad = ctx.createLinearGradient(0, baseY - maxH, 0, baseY);
      grad.addColorStop(0, '#24f2ff');
      grad.addColorStop(0.5, '#8c4fff');
      grad.addColorStop(1, '#ff3ea5');

      for (var i = 0; i < cols; i++) {
        var norm = 0;
        if (hasLiveAudio) {
          var bi = Math.min(self.freqData.length - 1, Math.floor((i / cols) * (self.freqData.length * 0.78)));
          norm = Math.min(1, Math.pow(self.freqData[bi] / 255, 1.1) * 1.4);
        } else {
          var tw = (ts || 0) * 0.006;
          norm = self.state.radioPlaying ? (0.2 + 0.6 * Math.abs(Math.sin(tw + i * 0.32)) * (0.65 + bassSmooth)) : 0.08;
        }
        smoothBins[i] = smoothBins[i] * 0.42 + norm * 0.58;
        if (smoothBins[i] > peaks[i]) peaks[i] = smoothBins[i];
        else peaks[i] = Math.max(0, peaks[i] - 0.015);

        var bh = 8 + smoothBins[i] * maxH;
        var bx = padX + i * step;

        ctx.save();
        ctx.fillStyle = grad;
        ctx.shadowColor = 'rgba(24, 214, 255, 0.55)';
        ctx.shadowBlur = 10;
        ctx.fillRect(bx, baseY - bh, barW, bh);

        var peakY = baseY - (8 + peaks[i] * maxH) - 5;
        ctx.fillStyle = '#eff7ff';
        ctx.fillRect(bx, peakY, barW, 3);
        ctx.restore();
      }
    }

    function draw(ts) {
      var style = (self.state.settings && self.state.settings.visualizerStyle) || 'orb';
      var w = canvas.width;
      var h = canvas.height;
      var cx = w / 2;
      var cy = h / 2;
      ctx.clearRect(0, 0, w, h);

      var hasLiveAudio = false;
      var bass = 0;
      if (self.analyser && self.freqData && self.state.radioPlaying && !self.state.muted) {
        self.analyser.getByteFrequencyData(self.freqData);
        var sum = 0;
        for (var i = 0; i < self.freqData.length; i++) sum += self.freqData[i];
        if (sum > 0) {
          hasLiveAudio = true;
          bass = (self.freqData[0] + self.freqData[1] + self.freqData[2] + self.freqData[3]) / (4 * 255);
        }
      }

      if (!hasLiveAudio) {
        var phase = (ts || 0) * 0.0046;
        bass = self.state.radioPlaying ? (0.3 + 0.45 * Math.pow(Math.max(0, Math.sin(phase)), 4)) : 0.06;
      } else {
        bass = Math.min(1, Math.pow(bass, 1.2) * 1.55);
      }
      bassSmooth = bassSmooth * 0.55 + bass * 0.45;

      if (style === 'sun') {
        drawSun(w, h, cx, cy, ts, hasLiveAudio);
      } else if (style === 'bars') {
        drawBars(w, h, ts, hasLiveAudio);
      } else {
        drawOrb(w, h, cx, cy, ts, hasLiveAudio);
      }

      self.timers.vizRaf = requestAnimationFrame(draw);
    }

    this.timers.vizRaf = requestAnimationFrame(draw);
  };

  SynthCityViews.prototype.startRadioOnLaunch = function () {
    var audio = this.ensureAudio();
    this.state.radioPlaying = true;
    audio.src = STREAM_URL + '?t=' + Date.now();
    audio.volume = this.state.muted ? 0 : this.state.volume;
    this.updateRadioButton();
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(function () {});
    }

    var self = this;
    audio.play().catch(function () {
      self.state.radioPlaying = false;
      self.updateRadioButton();
      if (!self.isScreensaver) {
        var resumeOnGesture = function () {
          global.removeEventListener('keydown', resumeOnGesture, true);
          global.removeEventListener('click', resumeOnGesture, true);
          if (!self.state.radioPlaying) {
            self.toggleRadio();
          }
        };
        global.addEventListener('keydown', resumeOnGesture, true);
        global.addEventListener('click', resumeOnGesture, true);
      }
    });
  };

  SynthCityViews.prototype.toggleRadio = function () {
    var audio = this.ensureAudio();
    if (this.state.radioPlaying) {
      this.state.radioPlaying = false;
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    } else {
      this.state.radioPlaying = true;
      audio.src = STREAM_URL + '?t=' + Date.now();
      audio.volume = this.state.muted ? 0 : this.state.volume;
      if (this.audioCtx && this.audioCtx.state === 'suspended') {
        this.audioCtx.resume().catch(function () {});
      }
      var self = this;
      audio.play().catch(function () {
        self.state.radioPlaying = false;
        self.updateRadioButton();
        self.showToast('Press OK on Play radio to start audio');
      });
    }
    this.updateRadioButton();
  };

  SynthCityViews.prototype.updateRadioButton = function () {
    if (!this.els.btnRadioToggle) return;
    this.els.btnRadioToggle.innerHTML =
      createSvgIcon(this.state.radioPlaying ? 'pause' : 'play') +
      '<span>' + (this.state.radioPlaying ? 'Pause radio' : 'Play radio') + '</span>';
  };

  SynthCityViews.prototype.syncVolumeUI = function () {
    var icon = createSvgIcon((this.state.muted || this.state.volume === 0) ? 'volMute' : 'volOn');
    var label = this.state.muted ? 'MUTE' : Math.round(this.state.volume * 100) + '%';
    if (this.els.btnMute) this.els.btnMute.innerHTML = icon;
    if (this.els.volLabel) this.els.volLabel.textContent = label;
    if (this.els.settingsBtnMute) this.els.settingsBtnMute.innerHTML = icon;
    if (this.els.settingsVolLabel) this.els.settingsVolLabel.textContent = label;
  };

  SynthCityViews.prototype.toggleMute = function () {
    this.state.muted = !this.state.muted;
    if (this.audio) {
      this.audio.volume = this.state.muted ? 0 : this.state.volume;
    }
    this.state.settings.muted = this.state.muted;
    saveSettings(this.state.settings);
    this.syncVolumeUI();
  };

  SynthCityViews.prototype.adjustVolume = function (delta) {
    this.state.muted = false;
    this.state.volume = Math.max(0, Math.min(1, Math.round((this.state.volume + delta) * 10) / 10));
    if (this.audio) {
      this.audio.volume = this.state.volume;
    }
    this.state.settings.volume = this.state.volume;
    this.state.settings.muted = false;
    saveSettings(this.state.settings);
    this.syncVolumeUI();
  };

  /* AzuraCast Now Playing (SSE + REST Fallback) */
  SynthCityViews.prototype.startNowPlaying = function () {
    this.fetchNowPlayingRest();
    var self = this;

    this.timers.poll = setInterval(function () {
      self.fetchNowPlayingRest();
    }, POLL_INTERVAL_MS);

    if (typeof global.EventSource === 'function') {
      try {
        this.sse = new EventSource(NOWPLAYING_SSE);
        this.sse.onmessage = function (ev) {
          try {
            var payload = JSON.parse(ev.data);
            var np = payload && payload.pub && payload.pub.data && payload.pub.data.np;
            if (np) self.applyNowPlaying(np, true);
          } catch (e) {}
        };
      } catch (e) {}
    }
  };

  SynthCityViews.prototype.fetchNowPlayingRest = function () {
    var self = this;
    fetch(NOWPLAYING_REST)
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (data) self.applyNowPlaying(data, false);
      })
      .catch(function () {});
  };

  SynthCityViews.prototype.applyNowPlaying = function (np, withHold) {
    var song = np && np.now_playing && np.now_playing.song;
    if (!song) return;

    var self = this;
    var delay = withHold ? METADATA_HOLD_MS : 0;
    clearTimeout(this.timers.metaHold);
    this.timers.metaHold = setTimeout(function () {
      var title = song.title || 'Synth City Radio';
      var artist = song.artist || 'Live Stream';
      var art = song.art || '';

      if (self.isScreensaver) {
        self.els.ssTitle.textContent = title;
        self.els.ssArtist.textContent = artist;
        if (art) self.els.ssArt.src = art;
        self.els.ssPill.classList.remove('hidden');
      } else {
        self.els.radioTitle.textContent = title;
        self.els.radioArtist.textContent = artist;
        if (art) self.els.radioArt.src = art;
      }
    }, delay);
  };

  /* Banner Ticker */
  SynthCityViews.prototype.fetchBannerFeed = function () {
    var self = this;
    fetch(BASE_URL + '/api/studio/banner-feed')
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (data && Array.isArray(data.items) && data.items.length) {
          var msgs = data.items
            .map(function (it) { return it.text || it.title || ''; })
            .filter(Boolean);
          if (msgs.length) {
            self.state.tickerText = msgs.join('  //  ') + '  //  ' + DEFAULT_TICKER;
          }
        }
      })
      .catch(function () {});
  };

  SynthCityViews.prototype.startTicker = function () {
    var track = this.els.tickerTrack;
    if (!track) return;
    var self = this;
    var offset = 0;
    var lastTs = null;

    function step(ts) {
      if (!lastTs) lastTs = ts;
      var dt = (ts - lastTs) / 1000;
      lastTs = ts;

      var fullText = self.state.tickerText + '   ///   ' + self.state.tickerText;
      if (track.textContent !== fullText) {
        track.textContent = fullText;
      }

      offset -= 28 * dt;
      var halfWidth = track.scrollWidth / 2;
      if (halfWidth > 0 && Math.abs(offset) >= halfWidth) {
        offset += halfWidth;
      }
      track.style.transform = 'translateX(' + offset.toFixed(1) + 'px)';
      self.timers.tickerRaf = requestAnimationFrame(step);
    }

    this.timers.tickerRaf = requestAnimationFrame(step);
  };

  global.SynthCityViews = SynthCityViews;
})(window);
