// Onglets : plusieurs pages ouvertes à la fois, comme dans un navigateur.
// Tourne isolé, sans accès à Internet : ses réglages dans thermobox.storage, les onglets par thermobox.ui.tabs.

const PAGES = [
  { path: '/app/overview', label: 'Aperçu (Maison)' },
  { path: '/app/rooms', label: 'Bâtiments et salles (Pièces)' },
  { path: '/app/measurements', label: 'Températures (Historique)' },
];

let options = { restore: true, always: false, home: '/app/overview' };

function apply() {
  return thermobox.ui.tabs.enable(options);
}

(async () => {
  const saved = await thermobox.storage.get('options');
  if (saved && typeof saved === 'object') {
    if (typeof saved.restore === 'boolean') options.restore = saved.restore;
    if (typeof saved.always === 'boolean') options.always = saved.always;
    if (PAGES.some((p) => p.path === saved.home)) options.home = saved.home;
  }
  await apply();
})();

thermobox.ui.panel({ id: 'settings', slot: 'settings', title: 'Onglets' }, {
  open: (view) => render(view),
  actions: {
    set: async (view, e) => {
      options = {
        restore: e.values.restore === true,
        always: e.values.always === true,
        home: PAGES.some((p) => p.path === e.values.home) ? e.values.home : '/app/overview',
      };
      await thermobox.storage.set('options', options);
      await apply();
    },
  },
});

function render(view) {
  const row = (name, label, hint) => `
    <label style="display:flex;align-items:flex-start;gap:10px">
      <input type="checkbox" name="${name}" data-change="set" ${options[name] ? 'checked' : ''} style="margin-top:3px">
      <span style="display:flex;flex-direction:column;line-height:1.3"><span>${label}</span><small class="tb-muted">${hint}</small></span>
    </label>`;
  view.render(`
    <div style="display:flex;flex-direction:column;gap:12px">
      ${row('restore', 'Retrouver les onglets au démarrage', 'Les onglets ouverts reviennent à la prochaine ouverture, pour chaque serveur')}
      ${row('always', 'Toujours afficher la barre d\'onglets', 'Sinon elle n\'apparaît qu\'à partir de deux onglets')}
      <label style="display:flex;flex-direction:column;gap:6px">
        <span>Page d'un nouvel onglet</span>
        <select class="tb-input" name="home" data-change="set">
          ${PAGES.map((p) => `<option value="${p.path}" ${options.home === p.path ? 'selected' : ''}>${p.label}</option>`).join('')}
        </select>
      </label>
    </div>
    <p class="tb-label" style="margin-top:16px">Raccourcis</p>
    <ul class="tb-muted" style="margin:4px 0 0;padding-left:18px;line-height:1.7">
      <li><strong>Ctrl+clic</strong> ou <strong>clic du milieu</strong> sur une salle, un lien : l'ouvrir dans un nouvel onglet (avec Maj : y aller)</li>
      <li><strong>Ctrl+T</strong> (⌘T) : nouvel onglet · <strong>Ctrl+W</strong> : fermer l'onglet</li>
      <li><strong>Ctrl+Tab</strong>, <strong>Ctrl+Maj+Tab</strong> : onglet suivant, précédent · <strong>Ctrl+1</strong> à <strong>Ctrl+9</strong> : aller à un onglet</li>
      <li>Glisser un onglet pour le déplacer, clic du milieu pour le fermer, clic droit pour ses commandes</li>
    </ul>`);
}
