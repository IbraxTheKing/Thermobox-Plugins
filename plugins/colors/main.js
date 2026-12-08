// Couleurs sur mesure — toutes les couleurs de l'application, en clair et en sombre.
// Tourne isolé, sans accès à Internet : ses réglages dans thermobox.storage, ses couleurs par thermobox.ui.css.

/** Les couleurs réglables : leur nom, leur libellé, leur valeur de départ en clair et en sombre. */
const FIELDS = [
  { key: 'accent', label: 'Accentuation', hint: 'Boutons, liens, sélection', light: '#2f6b58', dark: '#8fcdb2' },
  { key: 'background', label: 'Fond', hint: 'Le fond des pages et de la fenêtre', light: '#e9efec', dark: '#121816' },
  { key: 'surface', label: 'Cartes', hint: 'Cartes, panneaux, champs', light: '#f6f8f7', dark: '#1e2624' },
  { key: 'bars', label: 'Barres et navigation', hint: 'Barre de titre, barre latérale', light: '#fbfcfb', dark: '#1a211f' },
  { key: 'text', label: 'Texte', hint: 'Titres et texte', light: '#23302b', dark: '#e4ebe7' },
  { key: 'muted', label: 'Texte secondaire', hint: 'Légendes, détails', light: '#5f6d67', dark: '#a0ada7' },
  { key: 'stable', label: 'Pièce à température', hint: 'État « confortable »', light: '#3f7d5a', dark: '#8fcfa6' },
  { key: 'heating', label: 'Pièce qui chauffe', hint: 'État « chauffe » et « un peu chaud »', light: '#a8701c', dark: '#e8b56a' },
  { key: 'hot', label: 'Pièce trop chaude', hint: 'État « trop chaud », erreurs', light: '#b0473a', dark: '#f2a092' },
];

/** Des palettes prêtes : [clair, sombre], dans l'ordre de FIELDS. */
const PRESETS = [
  { id: 'ocean', name: 'Océan',
    light: ['#1c6fb8', '#e6eef6', '#f7fafd', '#ffffff', '#16283a', '#556b80', '#2e7d6b', '#b7791f', '#c2413a'],
    dark: ['#8cc4f5', '#0f1822', '#172331', '#131d29', '#e2ecf6', '#9fb2c4', '#7fd1b9', '#f0c070', '#f59a8e'] },
  { id: 'forest', name: 'Forêt',
    light: ['#3d6b2f', '#eef0e6', '#fafbf5', '#ffffff', '#262d1f', '#636b57', '#3d7d4a', '#b0761b', '#b4452f'],
    dark: ['#a7d48f', '#141812', '#1e241a', '#191e16', '#e7ecdf', '#a8b19c', '#94d1a0', '#e5b866', '#f0a08c'] },
  { id: 'lavender', name: 'Lavande',
    light: ['#6a4fb3', '#f0edf7', '#fbfaff', '#ffffff', '#2a2438', '#6c6680', '#3f8064', '#b27a26', '#bf4365'],
    dark: ['#c6b3ff', '#15121d', '#211c2c', '#1a1624', '#ece8f6', '#aba4bd', '#8fd1b2', '#e7bd73', '#f5a1b8'] },
  { id: 'sunset', name: 'Coucher de soleil',
    light: ['#c2410c', '#f8efe8', '#fffaf6', '#ffffff', '#33241b', '#7a6558', '#4f7d4a', '#c07a12', '#b91c1c'],
    dark: ['#fdba74', '#1b1410', '#2a1f19', '#221a15', '#f5e9e0', '#bfaa9c', '#9fd09a', '#f6c26b', '#f8a3a3'] },
  { id: 'graphite', name: 'Graphite',
    light: ['#4b5563', '#eceef1', '#fafafa', '#ffffff', '#1f2328', '#646b75', '#3f7d5a', '#a8701c', '#b0473a'],
    dark: ['#c9ced6', '#131416', '#1e2024', '#18191c', '#eceef1', '#a3a8b0', '#8fcfa6', '#e8b56a', '#f2a092'] },
  { id: 'contrast', name: 'Contraste élevé',
    light: ['#0040c0', '#ffffff', '#ffffff', '#ffffff', '#000000', '#2b2b2b', '#006b2e', '#8a4b00', '#b00020'],
    dark: ['#7cc4ff', '#000000', '#0d0d0d', '#000000', '#ffffff', '#e0e0e0', '#5ff59a', '#ffc44d', '#ff7b8a'] },
];

const HEX = /^#[0-9a-f]{6}$/i;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Les réglages : { on, light: {accent…} | null, dark: {…} | null, editing: 'light' | 'dark' } */
let state = { on: true, light: null, dark: null, editing: 'light' };

function defaults(mode) {
  return Object.fromEntries(FIELDS.map((f) => [f.key, f[mode]]));
}

function colorsOf(mode) {
  const saved = state[mode] ?? {};
  const out = defaults(mode);
  for (const f of FIELDS) if (HEX.test(saved[f.key] ?? '')) out[f.key] = saved[f.key].toLowerCase();
  return out;
}

/** Noir ou blanc, le plus lisible sur cette couleur. */
function onColor(hex) {
  const n = parseInt(hex.slice(1), 16);
  const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  const l = 0.2126 * lin(n >> 16) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
  return l > 0.36 ? '#111111' : '#ffffff';
}

/** Les variables d'un thème : celles de l'application et leurs équivalents de chaque système. */
function vars(c, dark) {
  const mix = (a, b, p) => `color-mix(in srgb, ${a} ${p}%, ${b})`;
  const container = (x) => mix(x, c.surface, dark ? 28 : 18);
  const onContainer = (x) => mix(x, c.text, 70);
  const list = {
    // Accentuation
    '--md-primary': c.accent,
    '--md-on-primary': onColor(c.accent),
    '--md-primary-container': container(c.accent),
    '--md-on-primary-container': onContainer(c.accent),
    '--md-inverse-primary': c.accent,
    '--md-secondary-container': mix(c.accent, c.surface, dark ? 22 : 14),
    '--md-on-secondary-container': c.text,
    '--tb-series-1': c.accent,
    // Fond
    '--tb-background': c.background,
    '--tb-tint-base': c.background,
    '--tb-tint-page': c.background,
    '--md-surface': c.background,
    // Cartes et surfaces
    '--md-surface-container-lowest': mix(c.surface, c.background, 70),
    '--md-surface-container-low': mix(c.surface, c.background, 55),
    '--md-surface-container': mix(c.surface, c.background, 40),
    '--md-surface-container-high': mix(c.text, c.background, dark ? 10 : 7),
    '--md-surface-container-highest': mix(c.text, c.background, dark ? 15 : 11),
    '--tb-glass': c.surface,
    '--tb-glass-hover': mix(c.surface, c.text, 96),
    '--tb-glass-solid': c.surface,
    '--tb-tile': c.surface,
    '--tb-field': c.surface,
    '--tb-field-hover': mix(c.surface, c.text, 96),
    // Texte
    '--md-on-surface': c.text,
    '--md-on-surface-variant': c.muted,
    '--md-outline': mix(c.muted, c.background, 70),
    '--md-outline-variant': mix(c.text, c.background, 14),
    '--md-inverse-surface': c.text,
    '--md-inverse-on-surface': c.background,
    // États des pièces
    '--tb-stable': c.stable,
    '--tb-stable-container': container(c.stable),
    '--tb-on-stable-container': onContainer(c.stable),
    '--tb-heating': c.heating,
    '--tb-heating-container': container(c.heating),
    '--tb-on-heating-container': onContainer(c.heating),
    '--tb-star': c.heating,
    '--tb-hot': c.hot,
    '--tb-hot-container': container(c.hot),
    '--tb-on-hot-container': onContainer(c.hot),
    '--md-error': c.hot,
    '--md-error-container': container(c.hot),
    '--md-on-error-container': onContainer(c.hot),
    // Linux (libadwaita)
    '--lx-window': c.background,
    '--lx-view': mix(c.surface, c.background, 50),
    '--lx-header': c.bars,
    '--lx-sidebar': c.bars,
    '--lx-card': c.surface,
    '--lx-dialog': c.background,
    '--lx-popover': c.surface,
    '--lx-fg': c.text,
    '--lx-dim': c.muted,
    '--lx-focus': mix(c.accent, 'transparent', 50),
    // macOS
    '--mac-content': c.background,
    '--mac-paint': c.background,
    '--mac-box': c.surface,
    '--mac-sidebar-paint': c.bars,
    '--mac-label': c.text,
    '--mac-secondary': c.muted,
    '--mac-menu': c.surface,
    '--mac-sheet': c.background,
    // Windows (Fluent)
    '--wf-layer': mix(c.surface, 'transparent', 70),
    '--wf-control': mix(c.surface, 'transparent', 85),
    '--wf-text-secondary': c.muted,
    '--wf-flyout-bg': c.surface,
  };
  return Object.entries(list).map(([k, v]) => `    ${k}: ${v} !important;`).join('\n');
}

function css() {
  if (!state.on) return '';
  let out = '';
  if (state.light) out += `:root:root:root:root:not([data-theme="dark"]) {\n${vars(colorsOf('light'), false)}\n}\n`;
  if (state.dark) out += `:root:root:root:root[data-theme="dark"] {\n${vars(colorsOf('dark'), true)}\n}\n`;
  // Les barres de chaque système dans la couleur choisie
  const bars = (mode, sel) => (state[mode] ? `${sel} :is(.tb-headerbar, .tb-titlebar, .tb-mac-toolbar.tb-mac-scrolled) { background: ${colorsOf(mode).bars} !important; }\n` : '');
  out += bars('light', ':root:root:root:root:not([data-theme="dark"])');
  out += bars('dark', ':root:root:root:root[data-theme="dark"]');
  return out;
}

async function save() {
  await thermobox.storage.set('state', state);
  thermobox.ui.css(css());
}

// ---- Au démarrage : les couleurs enregistrées
(async () => {
  const saved = await thermobox.storage.get('state');
  if (saved && typeof saved === 'object') state = { ...state, ...saved };
  thermobox.ui.css(css());
})();

// ---- Ses réglages (Plugins › Couleurs sur mesure)
thermobox.ui.panel({ id: 'settings', slot: 'settings', title: 'Couleurs' }, {
  open: (view) => render(view),
  actions: {
    toggle: async (view, e) => { state.on = e.values.on === true; await save(); render(view); },
    mode: (view, e) => { state.editing = e.values.mode === 'dark' ? 'dark' : 'light'; render(view); },
    set: async (view, e) => {
      const mode = state.editing;
      const next = colorsOf(mode);
      for (const f of FIELDS) if (HEX.test(e.values[f.key] ?? '')) next[f.key] = e.values[f.key].toLowerCase();
      state[mode] = next;
      await save();
    },
    preset: async (view, e) => {
      const p = PRESETS.find((x) => x.id === e.data.preset);
      if (!p) return;
      state.light = Object.fromEntries(FIELDS.map((f, i) => [f.key, p.light[i]]));
      state.dark = Object.fromEntries(FIELDS.map((f, i) => [f.key, p.dark[i]]));
      state.on = true;
      await save();
      thermobox.ui.toast(`Palette « ${p.name} » appliquée`);
      render(view);
    },
    reset: async (view) => {
      state[state.editing] = null;
      await save();
      thermobox.ui.toast(state.editing === 'dark' ? 'Couleurs d\'origine du thème sombre' : 'Couleurs d\'origine du thème clair');
      render(view);
    },
    resetAll: async (view) => {
      state = { on: true, light: null, dark: null, editing: state.editing };
      await save();
      thermobox.ui.toast('Couleurs d\'origine');
      render(view);
    },
  },
});

function render(view) {
  const mode = state.editing;
  const c = colorsOf(mode);
  const custom = state[mode] != null;
  const swatch = (hex) => `<span style="display:inline-block;width:14px;height:14px;border-radius:50%;background:${hex};box-shadow:0 0 0 1px rgba(0,0,0,.15)"></span>`;
  view.render(`
    <label class="tb-label" style="display:flex;align-items:center;gap:10px">
      <input type="checkbox" name="on" data-change="toggle" ${state.on ? 'checked' : ''}>
      Utiliser mes couleurs
    </label>

    <p class="tb-label" style="margin-top:14px">Palettes</p>
    <div class="tb-actions" style="flex-wrap:wrap;justify-content:flex-start;gap:6px">
      ${PRESETS.map((p) => `<button type="button" class="tb-btn tb-tonal" data-action="preset" data-preset="${p.id}">
        <span style="display:inline-flex;gap:3px">${swatch(p.light[0])}${swatch(p.light[1])}${swatch(p.dark[0])}</span>${esc(p.name)}</button>`).join('')}
    </div>

    <p class="tb-label" style="margin-top:14px">Thème à modifier</p>
    <div style="display:flex;gap:16px">
      <label style="display:flex;align-items:center;gap:6px"><input type="radio" name="mode" value="light" data-change="mode" ${mode === 'light' ? 'checked' : ''}> Clair</label>
      <label style="display:flex;align-items:center;gap:6px"><input type="radio" name="mode" value="dark" data-change="mode" ${mode === 'dark' ? 'checked' : ''}> Sombre</label>
    </div>
    <p class="tb-muted" style="margin:6px 0 0">${custom ? 'Couleurs personnalisées.' : 'Couleurs d\'origine : changez-en une pour personnaliser ce thème.'}</p>

    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px 16px;margin-top:12px">
      ${FIELDS.map((f) => `
        <label style="display:flex;align-items:center;gap:10px">
          <input type="color" name="${f.key}" value="${c[f.key]}" data-change="set" style="width:44px;height:32px;padding:0;border:0;background:none;cursor:pointer">
          <span style="display:flex;flex-direction:column;line-height:1.25"><span>${esc(f.label)}</span><small class="tb-muted">${esc(f.hint)}</small></span>
        </label>`).join('')}
    </div>

    <div class="tb-actions" style="margin-top:14px">
      <button type="button" class="tb-btn tb-flat" data-action="reset"><i class="pi pi-undo"></i>Rétablir ce thème</button>
      <button type="button" class="tb-btn tb-flat" data-action="resetAll"><i class="pi pi-refresh"></i>Tout rétablir</button>
    </div>`);
}
