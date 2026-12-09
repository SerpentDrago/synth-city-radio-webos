# Synth City Radio — webOS App & Screensaver

LG webOS TV application and ambient screensaver based on the fullscreen **Radio & City Views** experience from [synthcityradio.com/radio-city-views](https://www.synthcityradio.com/radio-city-views).

## Compiled Packages

Pre-built `.ipk` packages are available in [`dist/`](dist/):

- **webOS App:** `dist/com.synthcityradio.app_1.0.0_all.ipk` (`com.synthcityradio.app`)
- **webOS Screensaver:** `dist/com.synthcityradio.screensaver_1.0.0_all.ipk` (`com.synthcityradio.screensaver`)

## Features

### App (`com.synthcityradio.app`)
- Fullscreen community cityscape slideshow (`/api/studio/city-map` & `/api/studio/media/{id}?view=cinema` / `?view=clip&auto=1`) with alternating 22s Ken Burns zoom/pan and smooth crossfades.
- Live 24/7 Synth City Radio MP3 stream (`https://a5.asurahosting.com/listen/synth_city_radio/radio.mp3`) with AzuraCast SSE + REST polling Now Playing metadata and album art.
- Scrolling SCR broadcast ticker and collapsible glassmorphic control dock.
- Full LG webOS D-Pad, Magic Remote, and media-key navigation (`Play/Pause`, `ChannelUp/Down`, `Mute`, `Back`).

### Screensaver (`com.synthcityradio.screensaver`)
- Configured with `defaultWindowType: "screenSaver"` and `screenSaverProperties.preferredType: 3`.
- Silent ambient fullscreen slideshow in random order with city/country/photographer metadata and a minimal Now Playing pill.
- Exits cleanly on any remote key press, click, or mouse movement.

## Building from Source

Requires Python 3.8+:

```bash
python build_ipks.py
```

This generates icons/splash assets and packages both `.ipk` files into `dist/`.
