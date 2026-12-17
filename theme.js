/* Sonora 1.2 — no account tokens, external APIs or remote code. */
(() => {
  "use strict";
  if (window.__sonoraActive) return;
  window.__sonoraActive = true;
  const root = document.documentElement;
  const $ = (s, p = document) => p.querySelector(s);
  const el = (tag, cls, value) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (value != null) n.textContent = value;
    return n;
  };
  const paths = {
    filter: "M3 7h5m5 0h8M3 17h9m5 0h4M8 5h5v4H8zM12 15h5v4h-5z",
    gear: "M10 2h4l.6 2.8 2.6 1.5L20 5.5l2 3.6-2 2v2l2 2-2 3.5-2.8-.9-2.6 1.5L14 22h-4l-.6-2.8-2.6-1.5-2.8.9-2-3.5 2-2v-2l-2-2L4 5.5l2.8.8 2.6-1.5zM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
    home: "M3 11 12 3 21 11V21H15V14H9V21H3Z",
    search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6",
    heart: "M12 21 4 13C-3 5 7 0 12 7c5-7 15-2 8 6Z",
    album: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
    artist: "M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a8 5 0 0 1 16 0v2Z",
    paint: "M12 3C7 3 3 7 3 12s4 9 9 9c4 0-1-6 4-6h2c6 0 4-12-6-12ZM7 11h.5M10 7.5h.5M15 8h.5",
    queue: "M3 5h18M3 11h12M3 17h8m5-3 5 3.5-5 3.5Z",
    play: "M6 3.5 20 12 6 20.5Z",
    pause: "M6 4h4v16H6zM14 4h4v16h-4z",
    shuffle: "M3 6h2c6 0 8 12 14 12h2m-3-3 3 3-3 3M3 18h2c2 0 3-1 5-3.5M14 9c2-2 3-3 5-3h2m-3-3 3 3-3 3",
    wave: "M3 10v4m4-8v12m5-15v18m5-14v10m4-7v4",
    open: "M6 18 18 6M7 6h11v11",
    prev: "m15 6-6 6 6 6",
    next: "m9 6 6 6-6 6",
    down: "m6 9 6 6 6-6",
    close: "m6 6 12 12M6 18 18 6",
    check: "m5 12 4 4 10-10",
  };
  function icon(key) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg"),
      path = document.createElementNS(ns, "path");
    svg.setAttribute("class", "so-icon");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("viewBox", "0 0 24 24");
    path.setAttribute("d", paths[key]);
    if (["play", "pause"].includes(key)) path.setAttribute("fill", "currentColor");
    svg.append(path);
    return svg;
  }
  function btn(label, glyph, action, cls = "", show = false) {
    const b = el("button", cls);
    b.type = "button";
    b.title = label;
    b.setAttribute("aria-label", label);
    if (glyph) b.append(icon(glyph));
    if (show) b.append(el("span", "", label));
    b.onclick = async () => {
      try {
        await action();
      } catch (e) {
        console.warn("Sonora", e);
        info("This action is unavailable. Try Spotify’s own controls.");
      }
    };
    return b;
  }
  // Retain existing 1.0 preferences and fill in new options.
  const key = "sonora.preferences.v1";
  const presets = {
    Iris: "#b1c8ff",
    Lilac: "#d1b3ff",
    Rose: "#ffb3cf",
    Peach: "#ffbb96",
    Honey: "#f3d37e",
    Mint: "#88dfbf",
    Lagoon: "#7cdbea",
  };
  const defaults = {
    color: presets.Iris,
    auto: true,
    compact: false,
    home: true,
    links: true,
    art: true,
    wave: true,
    volumeWave: true,
    sidebarSearch: true,
    cleanHome: true,
    simpleLibrary: true,
    startupQueue: true,
  };
  let pref = { ...defaults };
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    for (const k in defaults) if (typeof saved?.[k] === typeof defaults[k]) pref[k] = saved[k];
    if (!/^#[a-f0-9]{6}$/i.test(pref.color)) pref.color = defaults.color;
  } catch {}
  // Theme colors
  const rgb = (s) =>
    s
      .replace(/^#/, "")
      .match(/../g)
      .map((c) => parseInt(c, 16));
  const hex = (a) => "#" + a.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
  const blend = (a, b, t) => hex(rgb(a).map((v, i) => v + (rgb(b)[i] - v) * t));
  function accent(raw) {
    if (!/^#?[\da-f]{6}$/i.test(raw)) return pref.color;
    const c = rgb(raw),
      lo = Math.min(...c),
      hi = Math.max(...c);
    // Preserve the artwork hue and keep dark controls legible on light fills.
    if (hi - lo < 18) return pref.color;
    const floor = 161 - Math.min(37, (hi - lo) * 0.2);
    return hex(c.map((v) => floor + ((v - lo) * (255 - floor)) / (hi - lo)));
  }
  function paint(primary) {
    const luminance = (c) =>
      rgb(c).reduce((sum, v, i) => {
        const x = v / 255;
        return sum + [0.2126, 0.7152, 0.0722][i] * (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
      }, 0);
    // Keep custom dark colors readable on all surfaces.
    while (luminance(primary) < 0.38) primary = blend(primary, "#ffffff", 0.08);
    const tint = (base, n) => blend(base, primary, n);
    const v = {
      accent: primary,
      ink: tint("#efedf0", 0.1),
      muted: tint("#c2c1c6", 0.18),
      base: tint("#0f0f12", 0.029),
      shell: tint("#19191d", 0.038),
      low: tint("#151518", 0.044),
      raised: tint("#1b1b20", 0.078),
      hover: tint("#1e1e25", 0.13),
      sel: tint("#202027", 0.215),
      top: tint("#252528", 0.235),
      on: tint("#080919", 0.105),
      line: tint("#333338", 0.24),
    };
    const spice = {
      text: v.ink,
      subtext: v.muted,
      main: v.base,
      "main-elevated": v.raised,
      highlight: v.hover,
      "highlight-elevated": v.sel,
      sidebar: v.shell,
      player: v.shell,
      card: v.low,
      "selected-row": v.ink,
      button: primary,
      "button-active": blend(primary, "#ffffff", 0.33),
      "button-disabled": v.line,
      "tab-active": v.sel,
      notification: v.sel,
      misc: v.muted,
    };
    for (const [k, c] of Object.entries(v)) root.style.setProperty("--so-" + k, c);
    for (const [k, c] of Object.entries(spice)) {
      root.style.setProperty("--spice-" + k, c, "important");
      root.style.setProperty("--spice-rgb-" + k, rgb(c).join(", "), "important");
    }
  }
  let S,
    P,
    home,
    nav,
    sequence = 0,
    trackKey = "",
    stateKey = "",
    contentKey = "",
    artKey = "",
    timer;
  const recent = [],
    paletteCache = new Map();
  const info = (s) => S.showNotification?.(s);
  const get = (fn, fallback = null) => {
    try {
      return fn() ?? fallback;
    } catch {
      return fallback;
    }
  };
  // Spotify metadata and navigation
  const current = () => get(() => P.data.item) || get(() => S.Queue.track.contextTrack);
  const route = () => get(() => S.Platform.History.location.pathname, location.pathname);
  function go(path) {
    if (S.Platform?.History?.push) S.Platform.History.push(path);
    else info("Open this page using Spotify’s navigation.");
  }
  const pathFor = (uri) =>
    /^spotify:(track|album|artist|playlist|show|episode):[a-zA-Z0-9]+$/.test(uri)
      ? "/" + uri.split(":").slice(1).join("/")
      : "";
  function imageURL(src) {
    if (typeof src !== "string") return "";
    if (/^spotify:image:[a-zA-Z0-9]+$/.test(src)) return "https://i.scdn.co/image/" + src.slice(14);
    return /^(https:\/\/|data:image\/|blob:|spotify:localfile:)/.test(src) ? src : "";
  }
  function normalize(track) {
    const t = track?.contextTrack || track,
      m = t?.metadata || {};
    if (!t?.uri || !m.title || !/^spotify:(track|episode|local):/.test(t.uri)) return null;
    return {
      uri: t.uri,
      title: m.title,
      artist: m.artist_name || m.album_title || m.show_name || "",
      img: imageURL(m.image_large_url || m.image_url || m.image_small_url || m.image_xlarge_url),
      path: pathFor(m.album_uri) || pathFor(t.uri),
      duration: Number(m.duration || m.duration_ms || t.duration?.milliseconds || 0),
    };
  }
  function cover(item, cls = "") {
    const a = el("img", cls);
    a.alt = "";
    a.draggable = false;
    if (item?.img) a.src = item.img;
    a.onerror = () => {
      a.onerror = null;
      a.removeAttribute("src");
    };
    return a;
  }
  // Sample artwork only if the Spotify palette API cannot provide a usable hue.
  function pickPixel(src) {
    return new Promise((resolve) => {
      if (!src) return resolve(null);
      const img = new Image(),
        limit = setTimeout(() => resolve(null), 3000);
      img.crossOrigin = "anonymous";
      img.onerror = () => {
        clearTimeout(limit);
        resolve(null);
      };
      img.onload = () => {
        clearTimeout(limit);
        try {
          const c = el("canvas");
          c.width = c.height = 32;
          const ctx = c.getContext("2d");
          ctx.drawImage(img, 0, 0, 32, 32);
          const pixels = ctx.getImageData(0, 0, 32, 32).data,
            bins = new Map();
          for (let i = 0; i < pixels.length; i += 4) {
            const a = [pixels[i], pixels[i + 1], pixels[i + 2]],
              sat = Math.max(...a) - Math.min(...a);
            if (sat < 24 || pixels[i + 3] < 150) continue;
            const id = a.map((x) => x >> 5).join(),
              b = bins.get(id) || { score: 0, color: hex(a) };
            b.score += sat;
            bins.set(id, b);
          }
          resolve([...bins.values()].sort((a, b) => b.score - a.score)[0]?.color);
        } catch {
          resolve(null);
        }
      };
      img.src = src;
    });
  }
  async function recolor(item) {
    const token = ++sequence;
    if (!pref.auto || !item) return paint(pref.color);
    const id = item.img || item.uri;
    let seed = paletteCache.get(id);
    if (!seed) {
      try {
        const colors = await Promise.race([
          S.colorExtractor(item.uri),
          new Promise((resolve) => setTimeout(resolve, 2500)),
        ]);
        seed = [colors?.VIBRANT, colors?.PROMINENT, colors?.LIGHT_VIBRANT, colors?.DARK_VIBRANT].find((c) => {
          if (!/^#?[0-9a-f]{6}$/i.test(c)) return false;
          const a = rgb(c);
          return Math.max(...a) - Math.min(...a) >= 18;
        });
      } catch {}
      if (token !== sequence) return;
      if (!seed) seed = await pickPixel(item.img);
      if (seed) {
        if (paletteCache.size >= 64) paletteCache.delete(paletteCache.keys().next().value);
        paletteCache.set(id, seed);
      }
    }
    if (token === sequence) paint(seed ? accent(seed) : pref.color);
  }
  // One settings view shared by the Preferences page and the fallback dialog.
  const switches = [
    ["auto", "Follow album colors", "Use the playing cover. A fixed accent fills in for missing artwork."],
    ["volumeWave", "Wavy volume bar", "Use a wave for volume and keep the narrow handle."],
    ["wave", "Wavy progress bar", "Animate the played part of the track. Motion stops while paused."],
    [
      "sidebarSearch",
      "Search from the sidebar",
      "Show Spotify’s search field when you open Search or focus it.",
    ],
    ["cleanHome", "Hide Home filters", "Remove the category strip above Sonora Home."],
    [
      "simpleLibrary",
      "Simplify Your Library",
      "Hide the filter and sorting rows. Use the sliders beside Library to show them.",
    ],
    [
      "startupQueue",
      "Open Queue on startup",
      "Open Spotify’s queue once on wide screens. You can close it at any time.",
    ],
    ["art", "Artwork in banner", "Blend a second copy of the cover into the background."],
    ["compact", "Compact covers", "Fit more music into each Home row."],
    ["links", "Sidebar shortcuts", "Show navigation, Search and Settings beside your library."],
    ["home", "Sonora Home", "Show the banner and music rows above Spotify’s own feed."],
  ];
  let settingsDeadline = 0;
  let queuePending = pref.startupQueue;
  const startupLimit = Date.now() + 15000;
  function reflectPrefs() {
    for (const k of ["compact", "wave", "volumeWave", "cleanHome", "simpleLibrary"]) {
      root.toggleAttribute("data-so-" + k.toLowerCase(), pref[k]);
    }
  }
  function save(changes) {
    Object.assign(pref, changes);
    try {
      localStorage.setItem(key, JSON.stringify(pref));
    } catch {}
    reflectPrefs();
    if ("auto" in changes || "color" in changes) artKey = "";
    if ("art" in changes) stateKey = "";
    refresh(false);
    updateControls();
  }
  function updateControls() {
    const view = $("#so-settings");
    if (!view) return;
    for (const input of view.querySelectorAll("input[data-pref]")) {
      const k = input.dataset.pref;
      if (k === "color") input.value = pref.color;
      else input.checked = pref[k];
      input.disabled =
        (k === "sidebarSearch" && !pref.links) || (["cleanHome", "art", "compact"].includes(k) && !pref.home);
    }
    for (const b of view.querySelectorAll("[data-swatch]")) {
      const active = !pref.auto && pref.color === b.dataset.swatch;
      b.setAttribute("aria-pressed", String(active));
      if (active && !b.firstChild) b.append(icon("check"));
      if (!active) b.replaceChildren();
    }
  }
  function preferences() {
    const panel = el("section", "x-settings-section");
    panel.id = "so-settings";
    panel.tabIndex = -1;
    panel.setAttribute("aria-labelledby", "so-heading");
    const header = el("div", "x-settings-headerContainer");
    const title = el("h2", "encore-text-title-medium", "Sonora");
    title.id = "so-heading";
    header.append(
      title,
      btn("Reset theme settings", null, () => save({ ...defaults }), "so-reset", true),
    );
    panel.append(header);
    function row(name, details, control, isToggle = true) {
      const line = el(isToggle ? "label" : "div", "x-settings-row"),
        left = el("div", "x-settings-firstColumn"),
        right = el("div", "x-settings-secondColumn");
      line.dataset.settingsRow = "true";
      left.append(el("span", "so-label", name), el("small", "so-help", details));
      right.append(control);
      line.append(left, right);
      panel.append(line);
    }
    for (const [prop, label, description] of switches) {
      const input = el("input");
      input.type = "checkbox";
      input.dataset.pref = prop;
      input.setAttribute("role", "switch");
      input.setAttribute("aria-label", label);
      input.onchange = () => save({ [prop]: input.checked });
      row(label, description, input);
      if (prop !== "auto") continue;
      const palette = el("div", "so-swatches");
      const choose = (color) => save({ color, auto: false });
      for (const [name, c] of Object.entries(presets)) {
        const swatch = btn(name, null, () => choose(c));
        swatch.dataset.swatch = c;
        swatch.style.setProperty("--sw", c);
        palette.append(swatch);
      }
      const custom = el("input");
      custom.type = "color";
      custom.setAttribute("aria-label", "Custom accent");
      custom.title = "Custom accent";
      custom.dataset.pref = "color";
      custom.onchange = () => choose(custom.value);
      palette.append(custom);
      row(
        "Accent color",
        "Pick a color to switch to a fixed theme. Dark colors are lightened for contrast.",
        palette,
        false,
      );
    }
    return panel;
  }
  function mountSettings() {
    const page = $('[data-testid="settings-page"],[data-testid="preferences-page"]') ||
      (/^\/(preferences|settings)(\/|$)/.test(route())
        ? $('.Root__main-view main:has(h2,[data-settings-row]),main:has([data-settings-row])')
        : null);
    const first = page?.querySelector('.x-settings-section:not(#so-settings),section:not(#so-settings):has(> [data-settings-row])') ||
      (!page && $('.Root__main-view .x-settings-section:not(#so-settings)'));
    const host = first?.parentElement || page;
    let panel = $("#so-settings");
    if (host && !host.closest("#so-settings")) {
      if (!panel || !host.contains(panel)) {
        $("#so-fallback")?.remove();
        panel?.remove();
        panel = preferences();
        if (first) first.before(panel);
        else {
          const heading = $("h2", page);
          const ref = heading?.closest("section:not([data-testid=settings-page])");
          if (ref && page.contains(ref) && ref !== page) ref.before(panel);
          else if ($("h1", page) && $("h1", page).parentElement === page) $("h1", page).after(panel);
          else page.prepend(panel);
        }
        updateControls();
      }
      if (settingsDeadline) {
        settingsDeadline = 0;
        panel.scrollIntoView({ block: "start" });
        panel.focus({ preventScroll: true });
      }
    } else if (settingsDeadline && Date.now() > settingsDeadline) {
      // Preserve access if a future Spotify build changes its settings route.
      settingsDeadline = 0;
      if ($("#so-fallback")) return;
      panel?.remove();
      const dlg = el("dialog");
      dlg.id = "so-fallback";
      dlg.setAttribute("aria-label", "Sonora");
      dlg.append(
        btn("Close", "close", () => dlg.close(), "so-close"),
        preferences(),
      );
      document.body.append(dlg);
      updateControls();
      dlg.onclose = () => dlg.remove();
      dlg.showModal();
    }
  }
  // Navigate through Spotify rather than changing the URL or replacing the main view.
  function openSettings() {
    if ($("#so-fallback")) return;
    settingsDeadline = Date.now() + 2300;
    if (S.Platform?.History?.push && !$("#so-settings") && route() !== "/preferences") go("/preferences");
    mountSettings();
    setTimeout(mountSettings, 2500);
  }
  function focusSearch() {
    root.setAttribute("data-so-searching", "");
    if (!route().startsWith("/search")) go("/search");
    const focus = () =>
      $(".Root__globalNav input[type=search],.main-globalNav-searchInputWrapper input")?.focus();
    requestAnimationFrame(focus);
    setTimeout(() => {
      if (route().startsWith("/search") && document.activeElement === document.body) focus();
    }, 250);
  }
  const queueControl = () =>
    $(
      '.Root__now-playing-bar [data-testid="control-button-queue"],[data-testid="queue-button"],.Root__now-playing-bar button[aria-controls*="queue" i],.Root__now-playing-bar button[aria-label*="queue" i]',
    );
  // Prefer Spotify’s own Queue panel. Never reopen it after the first attempt.
  function queueIsOpen() {
    const b = queueControl();
    return (
      b?.getAttribute("aria-pressed") === "true" ||
      b?.dataset.active === "true" ||
      !!$(
        ".Root__right-sidebar :is(.main-trackList-queuePanelTracklist,.queue-tabBar-nav,.queue-queuePage-queuePage,[data-testid=queue-panel])",
      )
    );
  }
  function openQueue() {
    queuePending = false;
    const control = queueControl();
    if (control) control.click();
    else info("Use the Queue icon in Spotify’s bottom bar.");
  }
  function startupQueue() {
    if (!queuePending) return;
    const b = queueControl();
    if (Date.now() > startupLimit || !pref.startupQueue || innerWidth < 1100 || queueIsOpen()) {
      queuePending = false;
      return;
    }
    if (!b || b.disabled || b.getAttribute("aria-disabled") === "true" || document.hidden) return;
    if (!$(".Root__main-view main")) return;
    queuePending = false;
    if (b.getAttribute("aria-pressed") === "false" || b.dataset.active === "false") b.click();
  }
  // Sidebar and native Library controls
  function libraryTools() {
    const header = $(".Root__nav-bar .main-yourLibraryX-headerContent");
    if (!header) return;
    let button = $("#so-filters", header);
    if (!button) {
      button = btn("Library filters", "filter", () => save({ simpleLibrary: !pref.simpleLibrary }));
      button.id = "so-filters";
      header.append(button);
    }
    button.setAttribute("aria-expanded", String(!pref.simpleLibrary));
    button.title = pref.simpleLibrary ? "Show library filters" : "Hide library filters";
  }
  function navigation() {
    const parent = $(".Root__nav-bar"),
      path = route();
    root.toggleAttribute("data-so-search", Boolean(parent && pref.links && pref.sidebarSearch));
    root.toggleAttribute("data-so-searching", path.startsWith("/search"));
    libraryTools();
    if (!pref.links || !parent) {
      nav?.remove();
      $("#so-preferences")?.remove();
      nav = null;
      return;
    }
    if (!nav?.isConnected || nav.parentNode !== parent) {
      nav?.remove();
      nav = el("nav");
      nav.id = "so-links";
      nav.setAttribute("aria-label", "Sonora");
      const links = [
        ["Home", "home", "/"],
        ["Search", "search", "/search", focusSearch],
        ["Queue", "queue", "queue", openQueue],
        ["Liked Songs", "heart", "/collection/tracks"],
        ["Albums", "album", "/collection/albums"],
        ["Artists", "artist", "/collection/artists"],
      ];
      for (const [label, glyph, destination, action] of links) {
        const b = btn(label, glyph, action || (() => go(destination)), "", true);
        b.dataset.path = destination;
        nav.append(b);
      }
      parent.prepend(nav);
    }
    if (!$("#so-preferences", parent)) {
      const footer = el("div");
      footer.id = "so-preferences";
      footer.append(btn("Settings", "gear", openSettings, "", true));
      parent.append(footer);
    }
    for (const b of nav.children) {
      if (b.dataset.path === "queue") {
        b.setAttribute("aria-pressed", String(queueIsOpen()));
        continue;
      }
      const selected =
        b.dataset.path === path || (b.dataset.path === "/search" && path.startsWith("/search/"));
      if (selected) b.setAttribute("aria-current", "page");
      else b.removeAttribute("aria-current");
    }
    const settingsButton = $("#so-preferences button", parent);
    if (path === "/preferences") settingsButton.setAttribute("aria-current", "page");
    else settingsButton.removeAttribute("aria-current");
  }

  function playerUnavailable(selector) {
    const button = $(".main-nowPlayingBar-center " + selector);
    return !!button && (button.disabled || button.getAttribute("aria-disabled") === "true");
  }
  function play(t) {
    if (t.uri === current()?.uri) return P.togglePlay();
    if (t.uri && P.playUri) return P.playUri(t.uri);
    if (t.path) return go(t.path);
  }
  // Home uses visible Spotify cards and the in-memory player queue.
  function hero(t, playing, shuffle) {
    const box = el("div", "so-hero"),
      tools = el("div", "so-tools"),
      details = el("div", "so-info"),
      buttons = el("div", "so-actions");
    tools.append(btn("Toggle queue", "queue", openQueue), btn("Sonora settings", "paint", openSettings));
    if (t?.img) {
      if (pref.art) box.append(cover(t, "so-bg"));
      box.append(cover(t, "so-art"));
    }
    const label = el("div", "so-kicker");
    label.append(icon("wave"), playing ? "Now playing" : t ? "Jump back in" : "Spotify");
    const title = el("h1", "so-title", t?.title || "Your music");
    title.title = title.textContent;
    details.append(
      label,
      title,
      el("div", "so-by", t?.artist || (t ? "" : "Play a song to match the colors to its cover.")),
    );
    if (t) {
      const sh = btn(
        "Shuffle",
        "shuffle",
        () => {
          P.toggleShuffle();
          setTimeout(refresh, 180);
        },
        "so-pill",
        true,
      );
      sh.setAttribute("aria-pressed", String(shuffle));
      const toggle = btn(
        playing ? "Pause" : "Play",
        playing ? "pause" : "play",
        () => P.togglePlay(),
        "so-pill so-primary",
        true,
      );
      toggle.disabled = playerUnavailable('[data-testid="control-button-playpause"]');
      sh.disabled = playerUnavailable(
        ':is([data-testid="control-button-shuffle"],.player-controls__left > button:first-child:not([data-testid="control-button-skip-back"]))',
      );
      buttons.append(toggle, sh);
      if (t.path) buttons.append(btn("Open", "open", () => go(t.path), "so-pill so-outline", true));
    } else {
      buttons.append(
        btn("Liked Songs", "heart", () => go("/collection/tracks"), "so-pill so-primary", true),
        btn("Search", "search", focusSearch, "so-pill", true),
      );
    }
    details.append(buttons);
    box.append(details, tools);
    return box;
  }
  function unique(items, max = 16) {
    const seen = new Set();
    return items
      .filter((t) => {
        if (!t) return false;
        const id = t.uri || t.path || t.title;
        if (seen.has(id)) return false;
        seen.add(id);
        return true;
      })
      .slice(0, max);
  }
  function spotifyCards(page, selector) {
    const data = [];
    for (const node of page.querySelectorAll(selector)) {
      if (data.length === 16) break;
      if (node.closest('#so-home,[data-testid*="sponsor" i],[data-testid*="advert" i]')) continue;
      const link = node.matches("a") ? node : $("a[href]", node),
        img = $("img", node);
      const path = (link?.getAttribute("href") || "").replace(/^https:\/\/open\.spotify\.com/, "");
      if (!/^\/(album|artist|playlist|show|episode|track|collection|genre)\//.test(path)) continue;
      const title =
        $(
          '.view-homeShortcutsGrid-name,.view-homeShortcutsGrid-title,[data-encore-id="cardTitle"],[data-testid="card-title"],.main-cardHeader-text',
          node,
        )?.textContent?.trim() ||
        link.textContent?.trim() ||
        img?.alt ||
        link.getAttribute("aria-label");
      const artist =
        $(
          '[data-encore-id="cardSubtitle"],[data-testid="card-subtitle"],.main-cardSubHeader-root',
          node,
        )?.textContent?.trim() || path.split("/")[1].replace(/^./, (x) => x.toUpperCase());
      if (title && img?.src) data.push({ path, title, artist, img: imageURL(img.currentSrc || img.src) });
    }
    return unique(data);
  }
  function card(t, row) {
    const b = btn(t.title + " · " + t.artist, null, () => play(t), row ? "so-row" : "so-tile");
    const copy = el("span", "so-copy");
    copy.append(el("strong", "", t.title), el("small", "", t.artist));
    b.append(cover(t), copy);
    if (row) {
      if (t.uri === current()?.uri) {
        b.setAttribute("aria-current", "true");
        b.append(icon("wave"));
      }
      const secs = Math.floor(t.duration / 1000);
      if (secs > 0)
        b.append(el("span", "so-time", Math.floor(secs / 60) + ":" + String(secs % 60).padStart(2, "0")));
    }
    return b;
  }
  function shelf(name, items, row = false) {
    const section = el("section"),
      head = el("div", "so-head"),
      list = el("div", row ? "so-grid" : "so-strip");
    head.append(el("h2", "", name));
    if (!row) {
      const slide = (dir) =>
        list.scrollBy({
          left: dir * list.clientWidth * 0.85,
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        });
      head.append(
        btn("Previous covers", "prev", () => slide(-1)),
        btn("More covers", "next", () => slide(1)),
      );
    }
    for (const t of items) list.append(card(t, row));
    section.append(head, list);
    return section;
  }
  function dashboard(page, item, playing, shuffle, scan) {
    if (!page || !pref.home) {
      home?.remove();
      home = null;
      return;
    }
    if (!home?.isConnected || home.parentNode !== page) {
      home?.remove();
      home = el("div");
      home.id = "so-home";
      home.append(el("div"), el("div", "so-shelves"));
      page.prepend(home);
      stateKey = contentKey = "";
      scan = true;
    }
    const state = [
      trackKey,
      playing,
      shuffle,
      item?.title,
      item?.artist,
      playerUnavailable(".player-controls__left > button:first-child"),
    ].join("|");
    if (state !== stateKey) {
      home.firstChild.replaceWith(hero(item, playing, shuffle));
      stateKey = state;
    }
    if (!scan) return;
    const queue = get(() => S.Queue, {});
    const history = unique([...recent, ...(queue.prevTracks || []).slice(-24).reverse().map(normalize)], 20);
    const shortcuts = spotifyCards(
      page,
      '.view-homeShortcutsGrid-shortcut,[data-testid="home-shortcut"],[data-testid="shortcut"]',
    );
    const cards = spotifyCards(page, '[data-encore-id="card"],.main-card-card,[data-testid="card"]');
    // Do not append tracks from the same album to the native shortcuts.
    let jump = shortcuts.length
      ? shortcuts
      : unique(history.filter((t) => t.img && t.uri !== item?.uri && t.img !== item?.img));
    let more = cards.filter((c) => !jump.some((j) => j.path === c.path));
    if (!jump.length && more.length >= 6) jump = more.splice(0, Math.min(8, Math.ceil(more.length / 2)));
    const fromQueue = !more.length;
    if (fromQueue)
      more = unique(
        (queue.nextTracks || [])
          .slice(0, 24)
          .map(normalize)
          .filter((t) => t?.img),
      );
    const rows = history.slice(0, 8);
    const signature = JSON.stringify([jump, more, rows, fromQueue]);
    if (signature === contentKey) return;
    contentKey = signature;
    const area = home.lastChild,
      offsets = [...area.querySelectorAll(".so-strip")].map((x) => x.scrollLeft);
    area.replaceChildren();
    if (jump.length) area.append(shelf("Jump back in", jump));
    if (more.length) area.append(shelf(fromQueue ? "Coming up" : "For you", more));
    if (rows.length) area.append(shelf("Recently played", rows, true));
    if (area.children.length)
      area.append(
        btn(
          "Spotify Home",
          "down",
          () =>
            (
              page.querySelector(".main-gridContainer-homepageContent") || home.nextElementSibling
            )?.scrollIntoView({ block: "start" }),
          "so-feed",
          true,
        ),
      );
    area.querySelectorAll(".so-strip").forEach((list, i) => (list.scrollLeft = offsets[i] || 0));
  }
  // Synchronize mounted views without replacing the Spotify player.
  function refresh(scan = true) {
    const item = normalize(current()),
      playing = get(() => P.isPlaying(), false),
      shuffle = get(() => P.getShuffle(), false);
    root.toggleAttribute("data-so-playing", playing);
    const id = [item?.uri, item?.img].join("|");
    if (id !== trackKey) {
      trackKey = id;
      scan = true;
    }
    if (item && playing && recent[0]?.uri !== item.uri) {
      recent.unshift(item);
      scan = true;
    }
    if (recent.length > 24) recent.length = 24;
    if (artKey !== id) {
      artKey = id;
      recolor(item);
    }
    startupQueue();
    navigation();
    mountSettings();
    const page = $('[data-testid="home-page"],.main-home-home');
    dashboard(page, item, playing, shuffle, scan);
  }
  function later() {
    if (!timer)
      timer = setTimeout(() => {
        timer = null;
        refresh();
      }, 160);
  }
  // Lifecycle
  function start() {
    S = window.Spicetify;
    P = S?.Player;
    if (!P?.addEventListener || !document.body) return setTimeout(start, 350);
    root.dataset.sonoraVersion = "1.2";
    reflectPrefs();
    paint(pref.color);
    get(() => new S.Menu.Item("Sonora settings", false, openSettings).register());
    document.addEventListener("keydown", (e) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey || e.repeat) return;
      if (e.shiftKey && e.code === "KeyM") {
        e.preventDefault();
        openSettings();
      }
      if (!e.shiftKey && e.code === "KeyL" && pref.sidebarSearch && pref.links) {
        e.preventDefault();
        focusSearch();
      }
    });
    for (const event of ["songchange", "onplaypause"]) P.addEventListener(event, later);
    get(() => S.Platform.History.listen(later));
    refresh();
    document.addEventListener(
      "click",
      (event) => {
        if (event.target instanceof Element && event.target.closest('[data-testid="control-button-queue"]')) {
          queuePending = false;
          later();
        }
      },
      true,
    );
    // Refresh when Spotify lazily loads shelves or remounts its React views.
    const watched = [
      '[data-testid="home-page"]',
      ".Root__nav-bar",
      '[data-encore-id="card"]',
      ".main-card-card",
      ".view-homeShortcutsGrid-shortcut",
      '[data-testid="settings-page"]',
      ".x-settings-section",
      '[data-testid="preferences-page"]',
      "[data-settings-row]",
      ".main-yourLibraryX-headerContent",
      '[data-testid="control-button-queue"]',
    ].join(",");
    const watch = new MutationObserver((records) => {
      for (const record of records) {
        if (
          !record.addedNodes.length ||
          record.target.closest?.("#so-home,#so-links,#so-settings,#so-preferences")
        )
          continue;
        for (const node of record.addedNodes) {
          if (!(node instanceof Element) || node.id.startsWith("so-")) continue;
          if (node.matches(watched) || node.querySelector(watched)) {
            later();
            return;
          }
        }
      }
    });
    watch.observe($("#main") || document.body, { childList: true, subtree: true });
    // Fallback for old clients missing queue events or lazy-loaded images.
    setInterval(() => {
      if (!document.hidden) refresh(true);
    }, 6000);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) later();
    });
  }
  start();
})();
