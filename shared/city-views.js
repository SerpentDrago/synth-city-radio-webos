(function (global) {
  'use strict';

  var BASE_URL = 'https://www.synthcityradio.com';
  var STREAM_URL = 'https://a5.asurahosting.com/listen/synth_city_radio/radio.mp3';
  var NOWPLAYING_REST = 'https://a5.asurahosting.com/api/nowplaying/synth_city_radio';
  var NOWPLAYING_SSE = 'https://a5.asurahosting.com/api/live/nowplaying/sse?cf_connect=%7B%22subs%22%3A%7B%22station%3Asynth_city_radio%22%3A%7B%7D%7D%7D';

  var SLIDE_HOLD_MS = 12000;
  var METADATA_HOLD_MS = 2200;
  var POLL_INTERVAL_MS = 15000;
  var DEFAULT_TICKER = 'THANK YOU FOR LISTENING TO SYNTH CITY RADIO // SUBMIT YOUR MUSIC & CITY VIEWS AT SYNTHCITYRADIO.COM // LIVE 24/7 SYNTHWAVE & RETROWAVE';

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

    this.state = {
      photos: [],
      index: 0,
      playingSlides: true,
      scope: 'all',
      order: this.isScreensaver ? 'random' : 'newest',
      dockCollapsed: false,
      radioPlaying: false,
      muted: false,
      volume: 0.85,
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

    if (!this.isScreensaver) {
      this.fetchBannerFeed();
      this.startTicker();
      this.focusFirstControl();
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

    screen.appendChild(stage);
    screen.appendChild(scrimTop);
    screen.appendChild(scrimBottom);
    screen.appendChild(topBar);
    screen.appendChild(caption);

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
        '      <button type="button" class="glass-btn" id="btn-scope" data-focusable="true">Scope: All frames</button>' +
        '      <button type="button" class="glass-btn" id="btn-order" data-focusable="true">Sort: Newest</button>' +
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
      btnToggleDock: document.getElementById('btn-toggle-dock'),
      btnDockHandle: document.getElementById('btn-dock-handle'),
      btnExit: document.getElementById('btn-exit-app'),
      btnSlideToggle: document.getElementById('btn-slide-toggle'),
      btnPrev: document.getElementById('btn-prev'),
      btnNext: document.getElementById('btn-next'),
      frameCounter: document.getElementById('frame-counter'),
      btnScope: document.getElementById('btn-scope'),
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
    if (this.isScreensaver) return;

    var self = this;

    this.els.btnToggleDock.addEventListener('click', function () { self.toggleDock(); });
    this.els.btnDockHandle.addEventListener('click', function () { self.toggleDock(); });
    this.els.btnExit.addEventListener('click', function () { exitWebOS(); });
    this.els.btnSlideToggle.addEventListener('click', function () { self.toggleSlideshow(); });
    this.els.btnPrev.addEventListener('click', function () { self.stepSlide(-1, true); });
    this.els.btnNext.addEventListener('click', function () { self.stepSlide(1, true); });
    this.els.btnScope.addEventListener('click', function () { self.cycleScope(); });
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

    setTimeout(function () {
      ready = true;
    }, 1000);

    function onDismiss() {
      if (!ready) return;
      if (self.audio) {
        try {
          self.audio.pause();
          self.audio.removeAttribute('src');
          self.audio.load();
        } catch (e) {}
      }
      exitWebOS();
    }

    global.addEventListener('keydown', onDismiss, true);
    global.addEventListener('mousedown', onDismiss, true);
    global.addEventListener('touchstart', onDismiss, true);
    global.addEventListener('wheel', onDismiss, true);
    global.addEventListener('mousemove', function (e) {
      if (!ready) return;
      if (startX === null) {
        startX = e.clientX;
        startY = e.clientY;
        return;
      }
      if (Math.abs(e.clientX - startX) > 20 || Math.abs(e.clientY - startY) > 20) {
        exitWebOS();
      }
    }, true);
  };

  SynthCityViews.prototype.focusFirstControl = function () {
    if (this.els.btnRadioToggle) {
      this.els.btnRadioToggle.focus();
    }
  };

  SynthCityViews.prototype.moveFocus = function (dir) {
    var focusables = Array.prototype.slice.call(
      document.querySelectorAll('[data-focusable="true"]')
    );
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

  SynthCityViews.prototype.handleKeyDown = function (e) {
    var code = e.keyCode || e.which;

    // webOS Back (461) or Escape (27)
    if (code === 461 || code === 27) {
      e.preventDefault();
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

  SynthCityViews.prototype.cycleScope = function () {
    this.state.scope = this.state.scope === 'all' ? 'selection' : 'all';
    this.els.btnScope.textContent = 'Scope: ' + (this.state.scope === 'all' ? 'All frames' : 'SCR Selection');
    this.fetchFrames(true);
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
    var url =
      BASE_URL +
      '/api/studio/city-map?cinema=1&scope=' +
      encodeURIComponent(this.state.scope) +
      '&order=' +
      encodeURIComponent(this.state.order) +
      '&page=0&seed=' +
      encodeURIComponent(this.state.seed);

    fetch(url)
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        var list = (data && Array.isArray(data.photos)) ? data.photos : [];
        if (!list.length) {
          self.showToast('No city frames available for this filter.');
          return;
        }
        self.state.photos = list;
        if (resetIndex) self.state.index = 0;
        self.renderSlide(false);
        self.scheduleNextSlide();
      })
      .catch(function () {
        self.showToast('Retrying connection to Synth City Radio...');
        setTimeout(function () {
          self.fetchFrames(resetIndex);
        }, 6000);
      });
  };

  SynthCityViews.prototype.getMediaUrl = function (photo, kind) {
    if (!photo || !photo.media_id) return '';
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
    if (this.preloadCache.size > 6) {
      var oldestKey = this.preloadCache.keys().next().value;
      var oldest = this.preloadCache.get(oldestKey);
      this.preloadCache.delete(oldestKey);
      if (oldest && oldest.objectUrl) {
        setTimeout(function () {
          try { URL.revokeObjectURL(oldest.objectUrl); } catch (e) {}
        }, 15000);
      }
    }
    return entry.promise;
  };

  SynthCityViews.prototype.preloadIndex = function (idx) {
    if (!this.state.photos.length) return;
    var target = this.state.photos[(idx + this.state.photos.length) % this.state.photos.length];
    if (!target) return;
    this.fetchMediaObjectUrl(this.getMediaUrl(target, 'cinema'));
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
      if (fallbackStep === 1) {
        self.fetchMediaObjectUrl(self.getMediaUrl(photo, 'poster')).then(function (u) {
          img.src = u;
        });
      } else if (fallbackStep === 2) {
        self.fetchMediaObjectUrl(BASE_URL + '/api/studio/media/' + photo.media_id).then(function (u) {
          img.src = u;
        });
      }
    };
    this.fetchMediaObjectUrl(this.getMediaUrl(photo, 'cinema')).then(function (u) {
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
      this.fetchMediaObjectUrl(this.getMediaUrl(photo, 'clip')).then(function (u) {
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
        if (previous && previous.parentNode) {
          previous.parentNode.removeChild(previous);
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
    this.timers.slide = setTimeout(function () {
      self.stepSlide(1, false);
    }, SLIDE_HOLD_MS);
  };

  /* Live Radio Audio */
  SynthCityViews.prototype.ensureAudio = function () {
    if (this.audio) return this.audio;
    var audio = new Audio();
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
    return audio;
  };

  SynthCityViews.prototype.startRadioOnLaunch = function () {
    var audio = this.ensureAudio();
    this.state.radioPlaying = true;
    audio.src = STREAM_URL + '?t=' + Date.now();
    audio.volume = this.state.muted ? 0 : this.state.volume;
    this.updateRadioButton();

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

  SynthCityViews.prototype.toggleMute = function () {
    this.state.muted = !this.state.muted;
    if (this.audio) {
      this.audio.volume = this.state.muted ? 0 : this.state.volume;
    }
    this.els.btnMute.innerHTML = createSvgIcon(this.state.muted ? 'volMute' : 'volOn');
    this.els.volLabel.textContent = this.state.muted ? 'MUTE' : Math.round(this.state.volume * 100) + '%';
  };

  SynthCityViews.prototype.adjustVolume = function (delta) {
    this.state.muted = false;
    this.state.volume = Math.max(0, Math.min(1, Math.round((this.state.volume + delta) * 10) / 10));
    if (this.audio) {
      this.audio.volume = this.state.volume;
    }
    this.els.btnMute.innerHTML = createSvgIcon(this.state.volume === 0 ? 'volMute' : 'volOn');
    this.els.volLabel.textContent = Math.round(this.state.volume * 100) + '%';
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
