// Vue simplifiée — toute l'interface en plus simple, chaque simplification réglable à part.
// Tourne isolé, sans accès à Internet : ses réglages dans thermobox.storage, son style par thermobox.ui.css.

const P = ':root:root:root:root body';

/** Les simplifications : leur nom, leur libellé, leur explication, leur valeur de départ, leur CSS. */
const OPTIONS = [
  {
    key: 'big', label: 'Grand affichage', hint: 'Textes, températures et boutons plus grands', on: true,
    css: `
${P} .tb-main { zoom: 1.12; }
${P} :is(.tb-btn, .tb-dest, .tb-segmented > button) { min-height: 44px !important; }
${P} .tb-dest-label { font-size: 15px !important; }`,
  },
  {
    key: 'curves', label: 'Sans courbes', hint: 'Les cartes des pièces sans leur courbe des dernières 24 h', on: true,
    css: `
${P} :is(.tb-room-tile-curve, .tb-room-tile-curve-wait, .tb-cell-curve, .tb-cell-curve-wait) { display: none !important; }`,
  },
  {
    key: 'notices', label: 'Sans annonces', hint: 'Ni bandeaux de mise à jour ni alertes en tête de l\'accueil', on: true,
    css: `
${P} .tb-page > .tb-banner, ${P} .tb-main .tb-banner:not(.tb-plugin-view .tb-banner) { display: none !important; }`,
  },
  {
    key: 'decor', label: 'Sans décorations', hint: 'Ni fêtes, ni fonds d\'écran, ni salutations', on: true,
    css: `
${P} :is(.tb-season, .tb-season-greeting, .tb-background-page) { display: none !important; }`,
  },
  {
    key: 'tools', label: 'Sans outils d\'affichage', hint: 'Ni choix de la taille des cartes, ni boutons secondaires', on: true,
    css: `
${P} :is(.tb-size-cards, .tb-section-meta) { display: none !important; }`,
  },
  {
    key: 'room', label: 'Pièces sans détails', hint: 'Une pièce : sa température et sa consigne, sans historique ni boîtiers', on: true,
    css: `
${P} :is(.tb-history, .tb-section:has(> .tb-section-title .pi-wifi)) { display: none !important; }`,
  },
  {
    key: 'nav', label: 'Navigation essentielle', hint: 'Seulement Maison, Pièces et Plugins (les autres pages restent dans les Préférences)', on: false,
    css: `
${P} :is(a.tb-dest[href="/app/measurements"], a.tb-dest[href="/app/management"], a.tb-dest[href="/app/server"]) { display: none !important; }`,
  },
];

let state = Object.fromEntries(OPTIONS.map((o) => [o.key, o.on]));

function css() {
  return OPTIONS.filter((o) => state[o.key]).map((o) => o.css).join('\n');
}

async function save() {
  await thermobox.storage.set('options', state);
  thermobox.ui.css(css());
}

// ---- Au démarrage : les simplifications choisies
(async () => {
  const saved = await thermobox.storage.get('options');
  if (saved && typeof saved === 'object') for (const o of OPTIONS) if (typeof saved[o.key] === 'boolean') state[o.key] = saved[o.key];
  thermobox.ui.css(css());
})();

// ---- Ses réglages (Plugins › Vue simplifiée)
thermobox.ui.panel({ id: 'settings', slot: 'settings', title: 'Simplifications' }, {
  open: (view) => render(view),
  actions: {
    set: async (view, e) => {
      for (const o of OPTIONS) if (typeof e.values[o.key] === 'boolean') state[o.key] = e.values[o.key];
      await save();
    },
    all: async (view) => { for (const o of OPTIONS) state[o.key] = true; await save(); render(view); },
    none: async (view) => { for (const o of OPTIONS) state[o.key] = false; await save(); render(view); },
  },
});

function render(view) {
  view.render(`
    <div style="display:flex;flex-direction:column;gap:12px">
      ${OPTIONS.map((o) => `
        <label style="display:flex;align-items:flex-start;gap:10px">
          <input type="checkbox" name="${o.key}" data-change="set" ${state[o.key] ? 'checked' : ''} style="margin-top:3px">
          <span style="display:flex;flex-direction:column;line-height:1.3"><span>${o.label}</span><small class="tb-muted">${o.hint}</small></span>
        </label>`).join('')}
    </div>
    <div class="tb-actions" style="margin-top:14px">
      <button type="button" class="tb-btn tb-flat" data-action="all"><i class="pi pi-check-square"></i>Tout simplifier</button>
      <button type="button" class="tb-btn tb-flat" data-action="none"><i class="pi pi-stop"></i>Interface complète</button>
    </div>`);
}
