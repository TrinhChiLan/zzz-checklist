(function () {
  'use strict';

  /* ------------------------------------------------------------------ *
   * Configuration
   * ------------------------------------------------------------------ */

  const DATA = Object.freeze({
    avatars: 'https://raw.githubusercontent.com/EnkaNetwork/API-docs/master/store/zzz/avatars.json',
    locs: 'https://raw.githubusercontent.com/EnkaNetwork/API-docs/master/store/zzz/locs.json',
    imageBase: 'https://enka.network',
    sourceName: 'Enka.Network'
  });

  const OWNED_KEY = 'zzz_owned_ids';
  const CACHE_KEY = 'zzz_roster_cache';
  const CACHE_VERSION = 2;
  const CACHE_TTL = 86400000;
  const FETCH_TIMEOUT = 12000;
  const IMAGE_TIMEOUT = 8000;
  const ID_RE = /^\d+$/;
  const ICON_RE = /^\/ui\/zzz\/[A-Za-z0-9_]+\.png$/;
  const RANKS = Object.freeze(['S', 'A']);
  // Canonical element keys used in data/storage; the UI shows ELEMENT_LABELS instead.
  const ELEMENTS = Object.freeze([
    { key: 'Physical', label: 'Physical' },
    { key: 'Fire', label: 'Fire' },
    { key: 'Ice', label: 'Ice' },
    { key: 'Elec', label: 'Electric' },
    { key: 'Ether', label: 'Ether' },
    { key: 'Wind', label: 'Wind' },
    { key: 'Lumen', label: 'Lumiflux' }
  ]);
  const ELEMENT_LABELS = Object.freeze(ELEMENTS.reduce(function (map, entry) {
    map[entry.key] = entry.label;
    return map;
  }, {}));
  const ELEMENT_BY_TOKEN = Object.freeze({
    physics: 'Physical',
    physical: 'Physical',
    fire: 'Fire',
    ice: 'Ice',
    elec: 'Elec',
    electric: 'Elec',
    ether: 'Ether',
    wind: 'Wind',
    lumen: 'Lumen',
    lumiflux: 'Lumen'
  });
  const HIDDEN_IDS = Object.freeze([]);
  const FONT_STACK = '"Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif';

  const EXPORT = Object.freeze({
    width: 1080,
    scale: 2,
    inset: 20,
    pad: 40,
    gap: 16,
    card: 100,
    headerH: 120,
    sectionH: 44,
    footerH: 56,
    radius: 14
  });

  const SILHOUETTE = 'data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 142 142">' +
    '<rect width="142" height="142" fill="#1d1d24"/>' +
    '<circle cx="71" cy="56" r="23" fill="#34343d"/>' +
    '<path d="M26 132c3-29 22-44 45-44s42 15 45 44z" fill="#34343d"/>' +
    '</svg>'
  );

  /* FALLBACK_ROSTER_START */
  const FALLBACK_ROSTER = {"generatedAt":"2026-12-04","roster":[{"id":"1011","name":"Anby","rank":"A","element":"Elec","role":"Stun","icon":"/ui/zzz/IconRoleCircle01.png"},{"id":"1021","name":"Nekomata","rank":"S","element":"Physical","role":"Attack","icon":"/ui/zzz/IconRoleCircle11.png"},{"id":"1031","name":"Nicole","rank":"A","element":"Ether","role":"Support","icon":"/ui/zzz/IconRoleCircle12.png"},{"id":"1041","name":"Soldier 11","rank":"S","element":"Fire","role":"Attack","icon":"/ui/zzz/IconRoleCircle05.png"},{"id":"1051","name":"Yidhari","rank":"S","element":"Ice","role":"Rupture","icon":"/ui/zzz/IconRoleCircle52.png"},{"id":"1061","name":"Corin","rank":"A","element":"Physical","role":"Attack","icon":"/ui/zzz/IconRoleCircle09.png"},{"id":"1071","name":"Caesar","rank":"S","element":"Physical","role":"Defense","icon":"/ui/zzz/IconRoleCircle25.png"},{"id":"1081","name":"Billy","rank":"A","element":"Physical","role":"Attack","icon":"/ui/zzz/IconRoleCircle10.png"},{"id":"1091","name":"Miyabi","rank":"S","element":"Ice","role":"Anomaly","icon":"/ui/zzz/IconRoleCircle13.png"},{"id":"1101","name":"Koleda","rank":"S","element":"Fire","role":"Stun","icon":"/ui/zzz/IconRoleCircle14.png"},{"id":"1111","name":"Anton","rank":"A","element":"Elec","role":"Attack","icon":"/ui/zzz/IconRoleCircle15.png"},{"id":"1121","name":"Ben","rank":"A","element":"Fire","role":"Defense","icon":"/ui/zzz/IconRoleCircle16.png"},{"id":"1131","name":"Soukaku","rank":"A","element":"Ice","role":"Support","icon":"/ui/zzz/IconRoleCircle17.png"},{"id":"1141","name":"Lycaon","rank":"S","element":"Ice","role":"Stun","icon":"/ui/zzz/IconRoleCircle18.png"},{"id":"1151","name":"Lucy","rank":"A","element":"Fire","role":"Support","icon":"/ui/zzz/IconRoleCircle27.png"},{"id":"1161","name":"Lighter","rank":"S","element":"Fire","role":"Stun","icon":"/ui/zzz/IconRoleCircle26.png"},{"id":"1171","name":"Burnice","rank":"S","element":"Fire","role":"Anomaly","icon":"/ui/zzz/IconRoleCircle32.png"},{"id":"1181","name":"Grace","rank":"S","element":"Elec","role":"Anomaly","icon":"/ui/zzz/IconRoleCircle20.png"},{"id":"1191","name":"Ellen","rank":"S","element":"Ice","role":"Attack","icon":"/ui/zzz/IconRoleCircle21.png"},{"id":"1201","name":"Harumasa","rank":"S","element":"Elec","role":"Attack","icon":"/ui/zzz/IconRoleCircle35.png"},{"id":"1211","name":"Rina","rank":"S","element":"Elec","role":"Support","icon":"/ui/zzz/IconRoleCircle22.png"},{"id":"1221","name":"Yanagi","rank":"S","element":"Elec","role":"Anomaly","icon":"/ui/zzz/IconRoleCircle31.png"},{"id":"1241","name":"Zhu Yuan","rank":"S","element":"Ether","role":"Attack","icon":"/ui/zzz/IconRoleCircle23.png"},{"id":"1251","name":"Qingyi","rank":"S","element":"Elec","role":"Stun","icon":"/ui/zzz/IconRoleCircle29.png"},{"id":"1261","name":"Jane","rank":"S","element":"Physical","role":"Anomaly","icon":"/ui/zzz/IconRoleCircle24.png"},{"id":"1271","name":"Seth","rank":"A","element":"Elec","role":"Defense","icon":"/ui/zzz/IconRoleCircle30.png"},{"id":"1281","name":"Piper","rank":"A","element":"Physical","role":"Anomaly","icon":"/ui/zzz/IconRoleCircle28.png"},{"id":"1291","name":"Hugo","rank":"S","element":"Ice","role":"Attack","icon":"/ui/zzz/IconRoleCircle42.png"},{"id":"1301","name":"Orphie & Magus","rank":"S","element":"Fire","role":"Attack","icon":"/ui/zzz/IconRoleCircle49.png"},{"id":"1311","name":"Astra Yao","rank":"S","element":"Ether","role":"Support","icon":"/ui/zzz/IconRoleCircle36.png"},{"id":"1321","name":"Evelyn","rank":"S","element":"Fire","role":"Attack","icon":"/ui/zzz/IconRoleCircle37.png"},{"id":"1331","name":"Vivian","rank":"S","element":"Ether","role":"Anomaly","icon":"/ui/zzz/IconRoleCircle41.png"},{"id":"1341","name":"Zhao","rank":"S","element":"Ice","role":"Defense","icon":"/ui/zzz/IconRoleCircle56.png"},{"id":"1351","name":"Pulchra","rank":"A","element":"Physical","role":"Stun","icon":"/ui/zzz/IconRoleCircle38.png"},{"id":"1361","name":"Trigger","rank":"S","element":"Elec","role":"Stun","icon":"/ui/zzz/IconRoleCircle39.png"},{"id":"1371","name":"Yixuan","rank":"S","element":"Ether","role":"Rupture","icon":"/ui/zzz/IconRoleCircle44.png"},{"id":"1381","name":"Soldier 0 - Anby","rank":"S","element":"Elec","role":"Attack","icon":"/ui/zzz/IconRoleCircle40.png"},{"id":"1391","name":"Ju Fufu","rank":"S","element":"Fire","role":"Stun","icon":"/ui/zzz/IconRoleCircle43.png"},{"id":"1401","name":"Alice","rank":"S","element":"Physical","role":"Anomaly","icon":"/ui/zzz/IconRoleCircle46.png"},{"id":"1411","name":"Yuzuha","rank":"S","element":"Physical","role":"Support","icon":"/ui/zzz/IconRoleCircle47.png"},{"id":"1421","name":"Pan Yinhu","rank":"A","element":"Physical","role":"Defense","icon":"/ui/zzz/IconRoleCircle45.png"},{"id":"1431","name":"Ye Shunguang","rank":"S","element":"Physical","role":"Attack","icon":"/ui/zzz/IconRoleCircle55.png"},{"id":"1441","name":"Manato","rank":"A","element":"Fire","role":"Rupture","icon":"/ui/zzz/IconRoleCircle51.png"},{"id":"1451","name":"Lucia","rank":"S","element":"Ether","role":"Support","icon":"/ui/zzz/IconRoleCircle50.png"},{"id":"1461","name":"Seed","rank":"S","element":"Elec","role":"Attack","icon":"/ui/zzz/IconRoleCircle48.png"},{"id":"1471","name":"Banyue","rank":"S","element":"Fire","role":"Rupture","icon":"/ui/zzz/IconRoleCircle53.png"},{"id":"1481","name":"Dialyn","rank":"S","element":"Physical","role":"Stun","icon":"/ui/zzz/IconRoleCircle54.png"},{"id":"1491","name":"Sunna","rank":"S","element":"Physical","role":"Support","icon":"/ui/zzz/IconRoleCircle58.png"},{"id":"1501","name":"Aria","rank":"S","element":"Ether","role":"Anomaly","icon":"/ui/zzz/IconRoleCircle57.png"},{"id":"1511","name":"Nangong Yu","rank":"S","element":"Ether","role":"Stun","icon":"/ui/zzz/IconRoleCircle59.png"},{"id":"1521","name":"Cissia","rank":"S","element":"Elec","role":"Attack","icon":"/ui/zzz/IconRoleCircle60.png"},{"id":"1531","name":"Starlight - Billy","rank":"S","element":"Physical","role":"Rupture","icon":"/ui/zzz/IconRoleCircle62.png"},{"id":"1541","name":"Promeia","rank":"S","element":"Ice","role":"Anomaly","icon":"/ui/zzz/IconRoleCircle61.png"},{"id":"1551","name":"Pyrois","rank":"S","element":"Ether","role":"Attack","icon":"/ui/zzz/IconRoleCircle63.png"},{"id":"1561","name":"Velina","rank":"S","element":"Wind","role":"Anomaly","icon":"/ui/zzz/IconRoleCircle64.png"},{"id":"1571","name":"Norma","rank":"S","element":"Fire","role":"Stun","icon":"/ui/zzz/IconRoleCircle65.png"},{"id":"1581","name":"Remielle","rank":"S","element":"Lumen","role":"Anomaly","icon":"/ui/zzz/IconRoleCircle67.png"},{"id":"1591","name":"Sigrid","rank":"S","element":"Ice","role":"Attack","icon":"/ui/zzz/IconRoleCircle66.png"},{"id":"1601","name":"Sunbringer","rank":"S","element":"Fire","role":"Armorer","icon":"/ui/zzz/IconRoleCircle1601.png"},{"id":"1611","name":"Claret","rank":"S","element":"Elec","role":"Armorer","icon":"/ui/zzz/IconRoleCircle1611.png"},{"id":"1621","name":"Roxy","rank":"S","element":"Wind","role":"Stun","icon":"/ui/zzz/IconRoleCircle68.png"},{"id":"1631","name":"Severian","rank":"S","element":"Wind","role":"Attack","icon":"/ui/zzz/IconRoleCircle1631.png"},{"id":"1641","name":"Phoenix","rank":"S","element":"Fire","role":"Anomaly","icon":"/ui/zzz/IconRoleCircle1641.png"},{"id":"1651","name":"Kafka","rank":"S","element":"Elec","role":"Anomaly","icon":"/ui/zzz/IconRoleCircle1651.png"},{"id":"1661","name":"Robin","rank":"S","element":"Ether","role":"Defense","icon":"/ui/zzz/IconRoleCircle1661.png"}]};
  /* FALLBACK_ROSTER_END */

  /* ------------------------------------------------------------------ *
   * State
   * ------------------------------------------------------------------ */

  const state = {
    roster: [],
    byId: new Map(),
    groups: { S: [], A: [] },
    owned: new Set(),
    filters: { rank: 'all', role: 'all', element: 'all', unownedOnly: false },
    dataSource: 'loading',
    dataTs: 0,
    stale: false,
    loading: false,
    exporting: false,
    storageWarned: false,
    imagePromises: new Map(),
    resolvedImages: new Map(),
    grayCache: new Map()
  };

  const els = {};
  let toastTimer = 0;
  let liveTimer = 0;
  let lastLive = '';

  /* ------------------------------------------------------------------ *
   * Small helpers
   * ------------------------------------------------------------------ */

  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  function $all(selector, root) {
    return Array.from((root || document).querySelectorAll(selector));
  }

  function numericCompare(a, b) {
    return Number(a) - Number(b);
  }

  function formatNumber(value) {
    return Number(value).toLocaleString('en-US');
  }

  function percent(part, total) {
    return total > 0 ? Math.round((part / total) * 100) : 0;
  }

  function setText(selector, text) {
    const el = $(selector);
    if (el) el.textContent = text;
  }

  function timeAgo(ts) {
    if (!ts) return 'unknown';
    const diff = Math.max(0, Date.now() - ts);
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return 'just now';
    if (minutes < 60) return minutes + ' min ago';
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return hours + ' h ago';
    return formatDate(ts);
  }

  function formatDate(ts) {
    if (!ts) return 'unknown';
    try {
      return new Date(ts).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    } catch (error) {
      return new Date(ts).toDateString();
    }
  }

  function toast(message) {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      els.toast.classList.remove('is-visible');
    }, 3200);
  }

  function announce(message) {
    if (!els.live || message === lastLive) return;
    lastLive = message;
    window.clearTimeout(liveTimer);
    liveTimer = window.setTimeout(function () {
      if (els.live) els.live.textContent = message;
    }, 250);
  }

  function warnStorage(kind) {
    if (state.storageWarned) return;
    state.storageWarned = true;
    console.warn('localStorage ' + kind + ' failed; continuing in memory.');
    toast('Local storage is unavailable — progress will not be saved.');
  }

  /* ------------------------------------------------------------------ *
   * Storage
   * ------------------------------------------------------------------ */

  function readStoredOwned() {
    try {
      const raw = window.localStorage.getItem(OWNED_KEY);
      if (!raw) return new Set();
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return new Set();
      return new Set(parsed.filter(function (id) {
        return typeof id === 'string' && ID_RE.test(id);
      }));
    } catch (error) {
      warnStorage('read');
      return new Set();
    }
  }

  function saveOwned() {
    try {
      const ids = Array.from(state.owned).sort(numericCompare);
      window.localStorage.setItem(OWNED_KEY, JSON.stringify(ids));
      return true;
    } catch (error) {
      warnStorage('write');
      return false;
    }
  }

  function readCache() {
    try {
      const raw = window.localStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.v !== CACHE_VERSION || typeof parsed.ts !== 'number' || !Array.isArray(parsed.roster)) {
        return null;
      }
      const roster = parsed.roster.map(sanitizeAgent).filter(Boolean);
      if (roster.length < 10) return null;
      return { ts: parsed.ts, roster: roster };
    } catch (error) {
      return null;
    }
  }

  function saveCache(roster) {
    try {
      window.localStorage.setItem(CACHE_KEY, JSON.stringify({
        v: CACHE_VERSION,
        ts: Date.now(),
        roster: roster
      }));
    } catch (error) {
      /* A full or blocked cache is not fatal; the app still works live. */
    }
  }

  /* ------------------------------------------------------------------ *
   * Data loading
   * ------------------------------------------------------------------ */

  function sanitizeAgent(agent) {
    if (!agent || typeof agent !== 'object') return null;
    const id = typeof agent.id === 'string' ? agent.id : '';
    if (!ID_RE.test(id)) return null;
    if (typeof agent.name !== 'string' || !agent.name.trim()) return null;
    if (agent.rank !== 'S' && agent.rank !== 'A') return null;
    if (typeof agent.icon !== 'string' || !ICON_RE.test(agent.icon)) return null;
    return {
      id: id,
      name: agent.name.trim().slice(0, 80),
      rank: agent.rank,
      element: ELEMENT_LABELS[agent.element] ? agent.element : 'Unknown',
      role: typeof agent.role === 'string' && agent.role ? agent.role.slice(0, 40) : 'Unknown',
      icon: agent.icon
    };
  }

  function normalizeRoster(avatars, locs) {
    if (!avatars || typeof avatars !== 'object') {
      throw new Error('Invalid avatar data');
    }
    const en = locs && typeof locs === 'object' && locs.en && typeof locs.en === 'object' ? locs.en : {};
    const roster = [];

    Object.keys(avatars).forEach(function (id) {
      if (!ID_RE.test(id) || HIDDEN_IDS.indexOf(id) >= 0) return;
      const avatar = avatars[id];
      if (!avatar || typeof avatar !== 'object') return;
      if (typeof avatar.CircleIcon !== 'string' || !ICON_RE.test(avatar.CircleIcon)) return;

      const rawName = typeof avatar.Name === 'string' ? en[avatar.Name] : '';
      const name = typeof rawName === 'string' && rawName.trim() ? rawName.trim() : 'Agent ' + id;

      let element = 'Unknown';
      if (Array.isArray(avatar.ElementTypes)) {
        avatar.ElementTypes.forEach(function (token) {
          const key = typeof token === 'string' ? ELEMENT_BY_TOKEN[token.toLowerCase()] : '';
          if (key) element = key;
        });
      }

      roster.push({
        id: id,
        name: name.slice(0, 80),
        rank: avatar.Rarity === 4 ? 'S' : 'A',
        element: element,
        role: typeof avatar.ProfessionType === 'string' && avatar.ProfessionType
          ? avatar.ProfessionType.slice(0, 40)
          : 'Unknown',
        icon: avatar.CircleIcon
      });
    });

    roster.sort(function (a, b) {
      return numericCompare(a.id, b.id);
    });
    return roster;
  }

  function fallbackRoster() {
    const list = Array.isArray(FALLBACK_ROSTER.roster) ? FALLBACK_ROSTER.roster : [];
    return list.map(sanitizeAgent).filter(Boolean).sort(function (a, b) {
      return numericCompare(a.id, b.id);
    });
  }

  async function fetchRoster() {
    const controller = new AbortController();
    const timer = window.setTimeout(function () {
      controller.abort();
    }, FETCH_TIMEOUT);

    try {
      const responses = await Promise.all([
        fetch(DATA.avatars, { signal: controller.signal, cache: 'no-cache' }),
        fetch(DATA.locs, { signal: controller.signal, cache: 'no-cache' })
      ]);
      const avatarRes = responses[0];
      const locRes = responses[1];
      if (!avatarRes.ok || !locRes.ok) {
        throw new Error('Roster request failed (' + avatarRes.status + '/' + locRes.status + ')');
      }
      const payloads = await Promise.all([avatarRes.json(), locRes.json()]);
      const roster = normalizeRoster(payloads[0], payloads[1]);
      if (roster.length < 10) throw new Error('Roster data was incomplete');
      return roster;
    } finally {
      window.clearTimeout(timer);
    }
  }

  function applyRoster(roster, source, ts) {
    state.roster = roster;
    state.dataSource = source;
    state.dataTs = typeof ts === 'number' ? ts : Date.now();
    state.stale = false;
    state.byId = new Map(roster.map(function (agent) { return [agent.id, agent]; }));
    state.groups = { S: [], A: [] };
    roster.forEach(function (agent) {
      state.groups[agent.rank].push(agent);
    });

    pruneOwned();

    if (state.filters.element !== 'all' && !roster.some(function (agent) {
      return agent.element === state.filters.element;
    })) {
      setElementFilter('all', true);
    }

    if (state.filters.role !== 'all' && !roster.some(function (agent) {
      return agent.role === state.filters.role;
    })) {
      setRoleFilter('all', true);
    }

    updateFilterCounts();
    renderRoster();
    refreshUi();
    updateDataStatus();
  }

  function pruneOwned() {
    let removed = false;
    Array.from(state.owned).forEach(function (id) {
      if (!state.byId.has(id)) {
        state.owned.delete(id);
        removed = true;
      }
    });
    if (removed) saveOwned();
  }

  async function refreshRoster(options) {
    const opts = options || {};
    if (state.loading) return;
    state.loading = true;
    setRefreshBusy(true);
    if (!state.roster.length) renderSkeleton();

    try {
      const roster = await fetchRoster();
      applyRoster(roster, 'network', Date.now());
      saveCache(roster);
      updateDataStatus();
      if (!opts.silent) toast('Roster refreshed — ' + roster.length + ' agents.');
    } catch (error) {
      console.warn('Could not load the roster:', error);
      if (state.roster.length) {
        state.stale = true;
        updateDataStatus(state.dataSource === 'fallback'
          ? 'Offline snapshot — refresh failed · dated ' + formatDate(state.dataTs)
          : 'Could not refresh — using saved data.');
        if (!opts.silent) toast('Could not refresh the roster. Using saved data.');
      } else {
        const fallback = fallbackRoster();
        if (fallback.length) {
          applyRoster(fallback, 'fallback', Date.parse(FALLBACK_ROSTER.generatedAt + 'T12:00:00Z') || Date.now());
          toast('Network unavailable — showing the offline snapshot.');
        } else {
          renderFatalError(error);
        }
      }
    } finally {
      state.loading = false;
      setRefreshBusy(false);
    }
  }

  async function initRoster() {
    const cached = readCache();
    if (cached) {
      applyRoster(cached.roster, 'cache', cached.ts);
      if (Date.now() - cached.ts >= CACHE_TTL) {
        void refreshRoster({ silent: true });
      }
      return;
    }

    renderSkeleton();
    await refreshRoster({ silent: true });
  }

  /* ------------------------------------------------------------------ *
   * Rendering
   * ------------------------------------------------------------------ */

  function renderSkeleton() {
    els.panel.setAttribute('aria-busy', 'true');
    els.status.hidden = false;
    els.status.textContent = 'Loading roster…';
    els.empty.hidden = true;

    const grid = document.createElement('div');
    grid.className = 'skeleton-grid';
    grid.setAttribute('aria-hidden', 'true');
    for (let index = 0; index < 12; index += 1) {
      const card = document.createElement('div');
      card.className = 'skeleton-card';
      grid.append(card);
    }
    els.sections.replaceChildren(grid);
  }

  function renderRoster() {
    els.panel.setAttribute('aria-busy', 'false');
    els.status.hidden = true;

    const fragment = document.createDocumentFragment();
    RANKS.forEach(function (rank) {
      const agents = state.groups[rank];
      if (!agents.length) return;

      const section = document.createElement('section');
      section.className = 'rank-section';
      section.dataset.rank = rank;
      const headingId = 'rank-' + rank.toLowerCase() + '-title';
      section.setAttribute('aria-labelledby', headingId);

      const heading = document.createElement('div');
      heading.className = 'rank-heading';

      const h2 = document.createElement('h2');
      h2.id = headingId;
      const dot = document.createElement('span');
      dot.className = 'rank-dot';
      dot.setAttribute('aria-hidden', 'true');
      const title = document.createElement('span');
      title.textContent = rank + '-Rank';
      h2.append(dot, title);

      const count = document.createElement('span');
      count.className = 'rank-count';
      count.textContent = String(agents.length);

      heading.append(h2, count);

      const grid = document.createElement('div');
      grid.className = 'roster-grid';
      grid.dataset.rankGrid = rank;
      agents.forEach(function (agent) {
        grid.append(createCard(agent));
      });

      section.append(heading, grid);
      fragment.append(section);
    });

    els.sections.replaceChildren(fragment);
    els.empty.hidden = state.roster.length > 0;
  }

  function createCard(agent) {
    const owned = state.owned.has(agent.id);
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'agent-card';
    card.dataset.id = agent.id;
    card.dataset.rank = agent.rank;
    card.dataset.element = agent.element;
    card.classList.toggle('is-owned', owned);
    card.setAttribute('aria-pressed', String(owned));
    card.setAttribute('aria-label', cardLabel(agent, owned));
    card.title = cardTitle(agent, owned);

    const img = document.createElement('img');
    img.src = DATA.imageBase + agent.icon;
    img.alt = '';
    img.width = 142;
    img.height = 142;
    img.loading = 'lazy';
    img.decoding = 'async';
    img.addEventListener('error', handleImageError, { once: true });

    const name = document.createElement('span');
    name.className = 'agent-name';
    name.textContent = agent.name;

    card.append(img, name);
    return card;
  }

  function cardLabel(agent, owned) {
    return agent.name + ', ' + agent.rank + '-Rank, ' + elementLabel(agent.element) + ', ' + agent.role +
      ', ' + (owned ? 'owned' : 'not owned');
  }

  function cardTitle(agent, owned) {
    return agent.name + ' · ' + agent.rank + '-Rank · ' + elementLabel(agent.element) + ' · ' + agent.role +
      (owned ? ' · Owned' : ' · Not owned');
  }

  function elementLabel(key) {
    return ELEMENT_LABELS[key] || 'Unknown';
  }

  function handleImageError(event) {
    const img = event.currentTarget;
    if (!img || img.dataset.fallback === '1') return;
    img.dataset.fallback = '1';
    img.classList.add('is-missing');
    img.src = SILHOUETTE;
  }

  function updateCardOwned(card, id) {
    const agent = state.byId.get(id);
    if (!agent) return;
    const owned = state.owned.has(id);
    card.classList.toggle('is-owned', owned);
    card.setAttribute('aria-pressed', String(owned));
    card.setAttribute('aria-label', cardLabel(agent, owned));
    card.title = cardTitle(agent, owned);
  }

  function refreshAllCards() {
    $all('.agent-card', els.sections).forEach(function (card) {
      updateCardOwned(card, card.dataset.id);
    });
  }

  function updateFilterCounts() {
    const total = state.roster.length;
    setText('[data-count="all"]', String(total));
    setText('[data-count="S"]', String(state.groups.S.length));
    setText('[data-count="A"]', String(state.groups.A.length));

    $all('[data-element-count]').forEach(function (el) {
      const element = el.getAttribute('data-element-count');
      const count = state.roster.filter(function (agent) {
        return agent.element === element;
      }).length;
      el.textContent = String(count);
    });

    $all('[data-class-count]').forEach(function (el) {
      const role = el.getAttribute('data-class-count');
      const count = state.roster.filter(function (agent) {
        return agent.role === role;
      }).length;
      el.textContent = String(count);
    });
  }

  function updateCounts() {
    const total = state.roster.length;
    let owned = 0;
    state.owned.forEach(function (id) {
      if (state.byId.has(id)) owned += 1;
    });
    const percentage = percent(owned, total);

    els.ownedCount.textContent = total ? formatNumber(owned) + ' / ' + formatNumber(total) : '— / —';
    els.ownedPercent.textContent = total ? percentage + '%' : '—';
    els.progress.setAttribute('aria-valuemax', String(total));
    els.progress.setAttribute('aria-valuenow', String(owned));
    els.progress.setAttribute('aria-valuetext', owned + ' of ' + total + ' agents owned');
    els.progressFill.style.width = (total ? percentage : 0) + '%';

    els.selectAll.disabled = total === 0 || owned === total;
    els.clearAll.disabled = owned === 0;
    els.savePng.disabled = total === 0 || state.exporting;

    announce('Owned ' + owned + ' of ' + total + ' agents, ' + percentage + ' percent.');
    return { owned: owned, total: total, percentage: percentage };
  }

  function isFilterActive() {
    return state.filters.rank !== 'all' ||
      state.filters.role !== 'all' ||
      state.filters.element !== 'all' ||
      state.filters.unownedOnly;
  }

  function agentMatches(agent) {
    if (state.filters.rank !== 'all' && agent.rank !== state.filters.rank) return false;
    if (state.filters.role !== 'all' && agent.role !== state.filters.role) return false;
    if (state.filters.element !== 'all' && agent.element !== state.filters.element) return false;
    if (state.filters.unownedOnly && state.owned.has(agent.id)) return false;
    return true;
  }

  function applyFilters() {
    const counts = { S: 0, A: 0 };
    let visibleTotal = 0;

    $all('.agent-card', els.sections).forEach(function (card) {
      const agent = state.byId.get(card.dataset.id);
      const visible = Boolean(agent) && agentMatches(agent);
      card.hidden = !visible;
      if (visible) {
        visibleTotal += 1;
        counts[agent.rank] += 1;
      }
    });

    RANKS.forEach(function (rank) {
      const section = $('.rank-section[data-rank="' + rank + '"]', els.sections);
      if (!section) return;
      section.hidden = counts[rank] === 0;
      const countEl = $('.rank-count', section);
      if (countEl) {
        countEl.textContent = isFilterActive()
          ? counts[rank] + ' / ' + state.groups[rank].length
          : String(state.groups[rank].length);
      }
    });

    const hasRoster = state.roster.length > 0;
    els.empty.hidden = !hasRoster || visibleTotal > 0;
    els.showing.hidden = !hasRoster || !isFilterActive();
    if (!els.showing.hidden) {
      els.showing.textContent = 'Showing ' + visibleTotal + ' of ' + state.roster.length + ' agents';
    }
    els.clearFilters.hidden = !isFilterActive();

    const stats = updateCounts();
    if (isFilterActive() && stats.total > 0) {
      announce('Showing ' + visibleTotal + ' of ' + stats.total + ' agents. ' + stats.owned + ' owned.');
    }
  }

  function refreshUi() {
    applyFilters();
  }

  /* ------------------------------------------------------------------ *
   * Owned state changes
   * ------------------------------------------------------------------ */

  function toggleOwned(id) {
    if (!state.byId.has(id)) return;
    if (state.owned.has(id)) state.owned.delete(id);
    else state.owned.add(id);
    saveOwned();
    const card = $('.agent-card[data-id="' + id + '"]', els.sections);
    if (card) updateCardOwned(card, id);
    applyFilters();
  }

  function selectAllOwned() {
    if (!state.roster.length) return;
    state.owned = new Set(state.roster.map(function (agent) { return agent.id; }));
    saveOwned();
    refreshAllCards();
    applyFilters();
    toast('Selected all ' + state.roster.length + ' agents.');
  }

  function clearAllOwned() {
    state.owned = new Set();
    saveOwned();
    refreshAllCards();
    applyFilters();
    toast('Checklist cleared.');
  }

  function openClearDialog() {
    if (!state.owned.size) return;
    els.clearCopy.textContent = 'This removes all ' + state.owned.size + ' owned agent' +
      (state.owned.size === 1 ? '' : 's') + ' from this browser. This can’t be undone.';
    if (typeof els.clearDialog.showModal === 'function') {
      els.clearDialog.returnValue = '';
      els.clearDialog.showModal();
    } else if (window.confirm('Clear the entire checklist? This can’t be undone.')) {
      clearAllOwned();
    }
  }

  /* ------------------------------------------------------------------ *
   * Filters
   * ------------------------------------------------------------------ */

  function setRankFilter(rank, silent) {
    state.filters.rank = rank;
    $all('[data-rank-filter]').forEach(function (chip) {
      chip.setAttribute('aria-pressed', String(chip.dataset.rankFilter === rank));
    });
    if (!silent) applyFilters();
  }

  function setElementFilter(element, silent) {
    state.filters.element = element;
    $all('[data-element-filter]').forEach(function (chip) {
      chip.setAttribute('aria-pressed', String(chip.dataset.elementFilter === element));
    });
    if (!silent) applyFilters();
  }

  function setRoleFilter(role, silent) {
    state.filters.role = role;
    $all('[data-class-filter]').forEach(function (chip) {
      chip.setAttribute('aria-pressed', String(chip.dataset.classFilter === role));
    });
    if (!silent) applyFilters();
  }

  function setUnownedOnly(value, silent) {
    state.filters.unownedOnly = Boolean(value);
    els.unownedOnly.setAttribute('aria-pressed', String(state.filters.unownedOnly));
    if (!silent) applyFilters();
  }

  function clearFilters() {
    setRankFilter('all', true);
    setRoleFilter('all', true);
    setElementFilter('all', true);
    setUnownedOnly(false, true);
    applyFilters();
  }

  /* ------------------------------------------------------------------ *
   * Data status
   * ------------------------------------------------------------------ */

  function updateDataStatus(overrideMessage) {
    if (!els.dataStatus) return;
    let text;

    if (overrideMessage) {
      text = overrideMessage;
    } else if (state.dataSource === 'network') {
      text = 'Live data · updated ' + timeAgo(state.dataTs) + ' · ' + state.roster.length + ' agents';
    } else if (state.dataSource === 'cache') {
      text = 'Cached data · updated ' + timeAgo(state.dataTs);
    } else if (state.dataSource === 'fallback') {
      text = 'Offline snapshot · generated ' + formatDate(state.dataTs) + ' · may be outdated';
    } else {
      text = 'Loading roster data…';
    }

    els.dataStatus.textContent = text;
    els.statusLine.classList.toggle('is-warning', state.dataSource === 'fallback' || state.stale);
  }

  function setRefreshBusy(busy) {
    if (!els.refresh) return;
    els.refresh.disabled = Boolean(busy);
    els.refresh.textContent = busy ? 'Refreshing…' : 'Refresh';
    els.refresh.setAttribute('aria-busy', String(Boolean(busy)));
  }

  function renderFatalError() {
    els.sections.replaceChildren();
    els.empty.hidden = true;
    els.status.hidden = true;
    els.panel.setAttribute('aria-busy', 'false');

    const box = document.createElement('div');
    box.className = 'fatal-error';
    const title = document.createElement('h2');
    title.textContent = 'Couldn’t load the roster';
    const copy = document.createElement('p');
    copy.textContent = 'The agent data could not be fetched. Check your connection and try again.';
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.className = 'btn btn-primary';
    retry.textContent = 'Retry';
    retry.addEventListener('click', function () {
      void refreshRoster({ silent: false });
    });
    box.append(title, copy, retry);
    els.sections.append(box);

    els.ownedCount.textContent = '— / —';
    els.ownedPercent.textContent = '—';
    els.progress.setAttribute('aria-valuenow', '0');
    els.progressFill.style.width = '0%';
    els.selectAll.disabled = true;
    els.clearAll.disabled = true;
    els.savePng.disabled = true;
    updateDataStatus('Could not load roster data.');
    els.statusLine.classList.add('is-warning');
  }

  /* ------------------------------------------------------------------ *
   * PNG export
   * ------------------------------------------------------------------ */

  function getVisibleGroups() {
    return RANKS.map(function (rank) {
      return {
        rank: rank,
        agents: state.groups[rank].filter(function (agent) {
          return agentMatches(agent);
        })
      };
    }).filter(function (group) {
      return group.agents.length > 0;
    });
  }

  function loadCorsImage(url) {
    if (state.imagePromises.has(url)) return state.imagePromises.get(url);

    const promise = new Promise(function (resolve) {
      const img = new Image();
      let settled = false;
      let timer = 0;

      function finish(value) {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        state.resolvedImages.set(url, value);
        resolve(value);
      }

      img.crossOrigin = 'anonymous';
      img.onload = function () {
        finish(img.naturalWidth ? img : null);
      };
      img.onerror = function () {
        finish(null);
      };
      timer = window.setTimeout(function () {
        finish(null);
      }, IMAGE_TIMEOUT);
      img.src = url;
    });

    state.imagePromises.set(url, promise);
    return promise;
  }

  async function preloadImages(agents, onProgress) {
    const urls = Array.from(new Set(agents.map(function (agent) {
      return DATA.imageBase + agent.icon;
    })));
    const total = urls.length;
    let cursor = 0;
    let completed = 0;

    async function worker() {
      while (cursor < total) {
        const url = urls[cursor];
        cursor += 1;
        await loadCorsImage(url);
        completed += 1;
        if (typeof onProgress === 'function') onProgress(completed, total);
      }
    }

    const workers = [];
    const workerCount = Math.min(6, total);
    for (let index = 0; index < workerCount; index += 1) {
      workers.push(worker());
    }
    await Promise.all(workers);
  }

  function grayscaleImage(img, url) {
    if (state.grayCache.has(url)) return state.grayCache.get(url);
    try {
      const canvas = document.createElement('canvas');
      const width = img.naturalWidth || 142;
      const height = img.naturalHeight || 142;
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return null;
      ctx.drawImage(img, 0, 0, width, height);
      const imageData = ctx.getImageData(0, 0, width, height);
      const pixels = imageData.data;
      for (let index = 0; index < pixels.length; index += 4) {
        const luminance = 0.2126 * pixels[index] +
          0.7152 * pixels[index + 1] +
          0.0722 * pixels[index + 2];
        const value = luminance * 0.5;
        pixels[index] = value;
        pixels[index + 1] = value;
        pixels[index + 2] = value;
      }
      ctx.putImageData(imageData, 0, 0);
      state.grayCache.set(url, canvas);
      return canvas;
    } catch (error) {
      console.warn('Could not desaturate a portrait for export:', error);
      return null;
    }
  }

  function roundRectPath(ctx, x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2);
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(x, y, width, height, r);
      return;
    }
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + width, y, x + width, y + height, r);
    ctx.arcTo(x + width, y + height, x, y + height, r);
    ctx.arcTo(x, y + height, x, y, r);
    ctx.arcTo(x, y, x + width, y, r);
    ctx.closePath();
  }

  function drawSilhouette(ctx, x, y, size) {
    ctx.fillStyle = '#1d1d24';
    ctx.fillRect(x, y, size, size);
    ctx.fillStyle = '#34343d';
    ctx.beginPath();
    ctx.arc(x + size / 2, y + size * 0.4, size * 0.17, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + size / 2, y + size * 0.98, size * 0.34, size * 0.28, 0, Math.PI, Math.PI * 2);
    ctx.fill();
  }

  function truncateText(ctx, text, maxWidth) {
    if (ctx.measureText(text).width <= maxWidth) return text;
    let low = 0;
    let high = text.length;
    while (low < high) {
      const mid = Math.ceil((low + high) / 2);
      const candidate = text.slice(0, mid) + '…';
      if (ctx.measureText(candidate).width <= maxWidth) low = mid;
      else high = mid - 1;
    }
    return text.slice(0, low).trimEnd() + '…';
  }

  function filterSummaryText() {
    const parts = [];
    if (state.filters.rank !== 'all') parts.push(state.filters.rank + '-Rank');
    if (state.filters.role !== 'all') parts.push(state.filters.role + ' class');
    if (state.filters.element !== 'all') parts.push(elementLabel(state.filters.element));
    if (state.filters.unownedOnly) parts.push('Unowned only');
    return parts.join(' · ');
  }

  function drawExportCard(ctx, agent, x, y) {
    const size = EXPORT.card;
    const owned = state.owned.has(agent.id);
    const url = DATA.imageBase + agent.icon;

    ctx.save();
    roundRectPath(ctx, x, y, size, size, EXPORT.radius);
    ctx.clip();
    ctx.fillStyle = '#17171b';
    ctx.fillRect(x, y, size, size);

    const image = state.resolvedImages.get(url) || null;
    if (image) {
      const source = owned ? image : grayscaleImage(image, url);
      if (source) ctx.drawImage(source, x, y, size, size);
      else drawSilhouette(ctx, x, y, size);
    } else {
      drawSilhouette(ctx, x, y, size);
    }

    const gradient = ctx.createLinearGradient(0, y + size - 40, 0, y + size);
    gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0.88)');
    ctx.fillStyle = gradient;
    ctx.fillRect(x, y + size - 40, size, 40);

    ctx.fillStyle = owned ? '#ffffff' : '#c8c8d0';
    ctx.font = '600 12px ' + FONT_STACK;
    ctx.textAlign = 'left';
    const label = truncateText(ctx, agent.name, size - 14);
    ctx.fillText(label, x + 7, y + size - 9);
    ctx.restore();

    roundRectPath(ctx, x + 1, y + 1, size - 2, size - 2, EXPORT.radius - 1);
    ctx.lineWidth = owned ? 2.5 : 1.5;
    ctx.strokeStyle = owned
      ? (agent.rank === 'S' ? '#ffb700' : '#a855f7')
      : '#2a2a30';
    ctx.stroke();
  }

  function buildExportCanvas(groups) {
    const sectionsInput = groups || getVisibleGroups();
    const total = state.roster.length;
    let owned = 0;
    state.owned.forEach(function (id) {
      if (state.byId.has(id)) owned += 1;
    });
    const ownedPercent = percent(owned, total);

    const contentWidth = EXPORT.width - 2 * (EXPORT.inset + EXPORT.pad);
    const columns = Math.max(1, Math.floor((contentWidth + EXPORT.gap) / (EXPORT.card + EXPORT.gap)));
    const gridWidth = columns * EXPORT.card + (columns - 1) * EXPORT.gap;
    const gridX = EXPORT.inset + EXPORT.pad + (contentWidth - gridWidth) / 2;

    const sections = sectionsInput.map(function (group) {
      return {
        rank: group.rank,
        agents: group.agents,
        rows: Math.ceil(group.agents.length / columns)
      };
    });

    const sectionsHeight = sections.reduce(function (sum, section) {
      return sum + EXPORT.sectionH + section.rows * (EXPORT.card + EXPORT.gap);
    }, 0);
    const height = EXPORT.inset * 2 + EXPORT.pad * 2 + EXPORT.headerH + sectionsHeight + EXPORT.footerH;

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(EXPORT.width * EXPORT.scale);
    canvas.height = Math.round(height * EXPORT.scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D is unavailable');
    ctx.scale(EXPORT.scale, EXPORT.scale);
    ctx.textBaseline = 'alphabetic';

    ctx.fillStyle = '#121214';
    ctx.fillRect(0, 0, EXPORT.width, height);

    roundRectPath(ctx, EXPORT.inset, EXPORT.inset, EXPORT.width - EXPORT.inset * 2, height - EXPORT.inset * 2, 18);
    ctx.fillStyle = '#1b1b1f';
    ctx.fill();
    ctx.strokeStyle = '#2c2c32';
    ctx.lineWidth = 1;
    ctx.stroke();

    const left = EXPORT.inset + EXPORT.pad;
    const right = left + contentWidth;
    let y = EXPORT.inset + EXPORT.pad;

    ctx.textAlign = 'left';
    ctx.fillStyle = '#d9ff3f';
    ctx.font = '700 11px ' + FONT_STACK;
    ctx.fillText('ZENLESS ZONE ZERO', left, y + 12);

    ctx.fillStyle = '#f4f4f7';
    ctx.font = '700 30px ' + FONT_STACK;
    ctx.fillText('Agent Collection', left, y + 46);

    ctx.fillStyle = '#a3a3ad';
    ctx.font = '500 14px ' + FONT_STACK;
    ctx.fillText(owned + ' / ' + total + ' owned · ' + ownedPercent + '%', left, y + 72);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#85858f';
    ctx.font = '500 12px ' + FONT_STACK;
    ctx.fillText(formatDate(Date.now()), right, y + 18);
    const filterText = filterSummaryText();
    if (filterText) {
      ctx.fillStyle = '#d9ff3f';
      ctx.font = '600 12px ' + FONT_STACK;
      ctx.fillText('Filtered: ' + filterText, right, y + 40);
    }

    const barY = y + 88;
    roundRectPath(ctx, left, barY, contentWidth, 6, 3);
    ctx.fillStyle = '#26262c';
    ctx.fill();
    if (ownedPercent > 0) {
      roundRectPath(ctx, left, barY, Math.max(6, (contentWidth * ownedPercent) / 100), 6, 3);
      ctx.fillStyle = '#d9ff3f';
      ctx.fill();
    }

    y += EXPORT.headerH;

    sections.forEach(function (section) {
      const rankColor = section.rank === 'S' ? '#ffb700' : '#a855f7';
      ctx.textAlign = 'left';
      ctx.fillStyle = rankColor;
      ctx.font = '700 13px ' + FONT_STACK;
      ctx.fillText(section.rank + '-RANK', left, y + 18);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#85858f';
      ctx.font = '500 12px ' + FONT_STACK;
      ctx.fillText(String(section.agents.length), right, y + 18);

      ctx.strokeStyle = '#2a2a30';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(left, y + 30);
      ctx.lineTo(right, y + 30);
      ctx.stroke();

      y += EXPORT.sectionH;

      section.agents.forEach(function (agent, index) {
        const column = index % columns;
        const row = Math.floor(index / columns);
        const x = gridX + column * (EXPORT.card + EXPORT.gap);
        const cardY = y + row * (EXPORT.card + EXPORT.gap);
        drawExportCard(ctx, agent, x, cardY);
      });

      y += section.rows * (EXPORT.card + EXPORT.gap);
    });

    ctx.textAlign = 'left';
    ctx.fillStyle = '#6f6f7a';
    ctx.font = '500 11px ' + FONT_STACK;
    ctx.fillText('Data: ' + DATA.sourceName + ' · Not affiliated with HoYoverse', left, y + 24);
    ctx.textAlign = 'right';
    ctx.fillText('Generated with ZZZ Agent Collection', right, y + 24);

    return canvas;
  }

  function canvasToBlob(canvas) {
    return new Promise(function (resolve, reject) {
      canvas.toBlob(function (blob) {
        if (blob) resolve(blob);
        else reject(new Error('toBlob returned null'));
      }, 'image/png');
    });
  }

  function todayStamp() {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return now.getFullYear() + '-' + month + '-' + day;
  }

  async function downloadCanvas(canvas) {
    const blob = await canvasToBlob(canvas);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'zzz-agents-' + todayStamp() + '.png';
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 10000);
  }

  async function exportPng() {
    if (state.exporting || state.loading) return;
    const groups = getVisibleGroups();
    const agents = groups.flatMap(function (group) { return group.agents; });
    if (!agents.length) {
      toast('Nothing is visible. Clear the filters first.');
      return;
    }

    state.exporting = true;
    const label = els.savePng.textContent;
    els.savePng.disabled = true;

    try {
      await preloadImages(agents, function (done, total) {
        els.savePng.textContent = 'Saving… ' + done + '/' + total;
      });
      const canvas = buildExportCanvas(groups);
      await downloadCanvas(canvas);
      toast('PNG saved.');
    } catch (error) {
      console.error('PNG export failed:', error);
      toast('Could not create the PNG. Please try again.');
    } finally {
      state.exporting = false;
      els.savePng.disabled = state.roster.length === 0;
      els.savePng.textContent = label;
    }
  }

  /* ------------------------------------------------------------------ *
   * Events / init
   * ------------------------------------------------------------------ */

  function cacheElements() {
    els.sections = $('#roster-sections');
    els.status = $('#roster-status');
    els.panel = $('#roster-panel');
    els.empty = $('#empty-state');
    els.emptyClearFilters = $('#empty-clear-filters');
    els.ownedCount = $('#owned-count');
    els.ownedPercent = $('#owned-percent');
    els.progress = $('#progress');
    els.progressFill = $('#progress-fill');
    els.showing = $('#showing-line');
    els.selectAll = $('#select-all');
    els.clearAll = $('#clear-all');
    els.savePng = $('#save-png');
    els.unownedOnly = $('#unowned-only');
    els.clearFilters = $('#clear-filters');
    els.importBanner = $('#import-banner');
    els.dataStatus = $('#data-status');
    els.statusLine = $('.status-line');
    els.refresh = $('#refresh');
    els.clearDialog = $('#clear-dialog');
    els.clearCopy = $('#clear-copy');
    els.toast = $('#toast');
    els.live = $('#live-region');
  }

  function bindEvents() {
    els.sections.addEventListener('click', function (event) {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;
      const card = target.closest('.agent-card');
      if (card && els.sections.contains(card)) {
        toggleOwned(card.dataset.id);
      }
    });

    els.selectAll.addEventListener('click', selectAllOwned);
    els.clearAll.addEventListener('click', openClearDialog);
    els.savePng.addEventListener('click', function () {
      void exportPng();
    });

    $all('[data-rank-filter]').forEach(function (chip) {
      chip.addEventListener('click', function () {
        setRankFilter(chip.dataset.rankFilter);
      });
    });

    $all('[data-element-filter]').forEach(function (chip) {
      chip.addEventListener('click', function () {
        setElementFilter(chip.dataset.elementFilter);
      });
    });

    $all('[data-class-filter]').forEach(function (chip) {
      chip.addEventListener('click', function () {
        setRoleFilter(chip.dataset.classFilter);
      });
    });

    els.unownedOnly.addEventListener('click', function () {
      setUnownedOnly(!state.filters.unownedOnly);
    });
    els.clearFilters.addEventListener('click', clearFilters);
    els.emptyClearFilters.addEventListener('click', clearFilters);

    els.importBanner.addEventListener('click', function (event) {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;
      if (target.closest('[data-import-dismiss]')) els.importBanner.hidden = true;
    });

    els.clearDialog.addEventListener('close', function () {
      if (els.clearDialog.returnValue === 'confirm') clearAllOwned();
    });

    els.refresh.addEventListener('click', function () {
      void refreshRoster({ silent: false });
    });

    window.addEventListener('storage', function (event) {
      if (event.key !== OWNED_KEY && event.key !== null) return;
      state.owned = readStoredOwned();
      pruneOwned();
      refreshAllCards();
      applyFilters();
    });
  }

  function init() {
    cacheElements();
    state.owned = readStoredOwned();

    bindEvents();
    renderSkeleton();
    updateDataStatus();
    retireLegacyShareHash();
    void initRoster();
  }

  /**
   * Share links were removed. Old #owned= bookmarks are no longer imported:
   * strip the payload from the URL and explain once, without touching the local checklist.
   */
  function retireLegacyShareHash() {
    if (!/^#owned=/.test(window.location.hash)) return;
    try {
      window.history.replaceState(null, '', window.location.href.split('#')[0]);
    } catch (error) {
      /* Some file:// contexts disallow replaceState; the hash is harmless once sharing is off. */
    }
    if (els.importBanner) els.importBanner.hidden = false;
  }

  /* A tiny test hook used by the headless verification pass. */
  window.__zzzDebug = {
    getState: function () {
      return {
        roster: state.roster.slice(),
        owned: Array.from(state.owned),
        filters: Object.assign({}, state.filters),
        source: state.dataSource,
        loading: state.loading,
        ownedCount: Array.from(state.owned).filter(function (id) {
          return state.byId.has(id);
        }).length
      };
    },
    prepareExportCanvas: async function () {
      const groups = getVisibleGroups();
      await preloadImages(groups.flatMap(function (group) { return group.agents; }));
      return buildExportCanvas(groups);
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
