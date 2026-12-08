// Mode Pro ou Maison : le mode de cet appareil, quel que soit celui du serveur.
// Tourne isolé, sans accès à Internet : son choix dans thermobox.storage, appliqué par thermobox.ui.mode.

/** 'server' (suivre le serveur), 'home' (toujours Maison), 'pro' (toujours Pro) */
let choice = 'server';

const CHOICES = [
  { id: 'server', label: 'Suivre le serveur', hint: 'Le mode choisi par l\'administrateur, comme sans ce plugin' },
  { id: 'home', label: 'Toujours Maison', hint: 'Pièces, couleurs selon la température, fêtes : la maison' },
  { id: 'pro', label: 'Toujours Pro', hint: 'Bâtiments, salles, tableaux : le poste de supervision' },
];

async function apply() {
  await thermobox.ui.mode.set(choice === 'server' ? null : choice);
}

(async () => {
  const saved = await thermobox.storage.get('choice');
  if (saved === 'home' || saved === 'pro' || saved === 'server') choice = saved;
  await apply();
})();

thermobox.ui.panel({ id: 'settings', slot: 'settings', title: 'Mode de cet appareil' }, {
  open: (view) => render(view),
  actions: {
    choose: async (view, e) => {
      const next = e.values.choice;
      if (!CHOICES.some((c) => c.id === next)) return;
      choice = next;
      await thermobox.storage.set('choice', choice);
      await apply();
      render(view);
    },
  },
});

async function render(view) {
  const mode = await thermobox.ui.mode.get();
  const name = (m) => (m === 'pro' ? 'Pro' : 'Maison');
  view.render(`
    <p class="tb-muted" style="margin:0 0 12px">Le serveur est en mode <strong>${name(mode.server)}</strong>. Cet appareil affiche le mode <strong>${name(mode.shown)}</strong>.</p>
    <div style="display:flex;flex-direction:column;gap:10px">
      ${CHOICES.map((c) => `
        <label style="display:flex;align-items:flex-start;gap:10px">
          <input type="radio" name="choice" value="${c.id}" data-change="choose" ${choice === c.id ? 'checked' : ''} style="margin-top:3px">
          <span style="display:flex;flex-direction:column;line-height:1.3"><span>${c.label}</span><small class="tb-muted">${c.hint}</small></span>
        </label>`).join('')}
    </div>
    <p class="tb-muted" style="margin:12px 0 0"><i class="pi pi-info-circle"></i> Seulement sur cet appareil : les autres utilisateurs et vos autres appareils gardent le mode du serveur.</p>`);
}
