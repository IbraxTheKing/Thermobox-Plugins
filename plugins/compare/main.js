// Comparer des salles — plusieurs salles sur la même courbe, sur 24 h, 7 jours, 30 jours ou un an.
// Tourne isolé, sans accès à Internet : les mesures par thermobox.server (GET, avec vos droits),
// le graphique dessiné ici en SVG et affiché comme une image.

const PERIODS = [
  { id: '24h', label: '24 h', ms: 24 * 3600e3 },
  { id: '7d', label: '7 jours', ms: 7 * 24 * 3600e3 },
  { id: '30d', label: '30 jours', ms: 30 * 24 * 3600e3 },
  { id: '1y', label: '1 an', ms: 365 * 24 * 3600e3 },
];
const PALETTE = ['#2f80ed', '#e4572e', '#3f9b5f', '#9b51e0', '#d99a00', '#00a3a3', '#d6457a', '#6b7a8f'];
const MAX = 8;

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const deg = (v) => (v == null || Number.isNaN(v) ? '—' : `${v.toFixed(1).replace('.', ',')} °C`);

/** Ce qui est choisi : les salles (ids), la période, le filtre de la liste. */
let state = { rooms: [], period: '24h', q: '' };
let theme = 'light';
const views = new Map();

async function load() {
  const saved = await thermobox.storage.get('state');
  if (saved && typeof saved === 'object') {
    if (Array.isArray(saved.rooms)) state.rooms = saved.rooms.filter((x) => Number.isInteger(x)).slice(0, MAX);
    if (PERIODS.some((p) => p.id === saved.period)) state.period = saved.period;
  }
  theme = (await thermobox.ui.context()).theme === 'dark' ? 'dark' : 'light';
}
const ready = load();
const save = () => thermobox.storage.set('state', { rooms: state.rooms, period: state.period });

thermobox.on('app:theme', (e) => {
  theme = e.theme === 'dark' ? 'dark' : 'light';
  views.forEach((v) => render(v));
});

/** Les salles que l'on voit, avec où elles sont (« Bâtiment A › 1er étage »). */
async function rooms() {
  const tree = await thermobox.server.get('/hierarchy/tree');
  const byId = new Map(tree.nodes.map((n) => [n.id, n]));
  const where = (n) => {
    const path = [];
    for (let p = byId.get(n.parentId); p; p = byId.get(p.parentId)) path.unshift(p.name ?? '');
    return path.filter(Boolean).join(' › ');
  };
  return tree.nodes
    .filter((n) => n.kind === 'ROOM' && n.accessible)
    .map((n) => ({ id: n.id, name: n.name ?? `#${n.id}`, where: where(n), temperature: n.temperature, favorite: n.favorite }))
    .sort((a, b) => a.where.localeCompare(b.where) || a.name.localeCompare(b.name));
}

// ---- La page
thermobox.ui.page({ id: 'compare', title: 'Comparer', icon: 'pi-chart-line' }, {
  open: (view) => { views.set(view.instance, view); return render(view); },
  close: (view) => views.delete(view.instance),
  actions: {
    toggle: async (view, e) => {
      const id = Number(e.data.room);
      if (state.rooms.includes(id)) state.rooms = state.rooms.filter((x) => x !== id);
      else if (state.rooms.length < MAX) state.rooms = [...state.rooms, id];
      else thermobox.ui.toast(`${MAX} salles au plus`, 'warn');
      await save();
      render(view);
    },
    period: async (view, e) => {
      if (!PERIODS.some((p) => p.id === e.data.period)) return;
      state.period = e.data.period;
      await save();
      render(view);
    },
    filter: (view, e) => { state.q = String(e.values.q ?? ''); render(view, true); },
    clear: async (view) => { state.rooms = []; await save(); render(view); },
    refresh: (view) => render(view),
  },
});

// ---- Dans une salle : « Comparer avec d'autres salles »
thermobox.ui.panel({ id: 'compare-room', slot: 'room', title: 'Comparer' }, {
  open: (view) => {
    if (view.context?.kind !== 'ROOM') { view.render(''); return; }
    const on = state.rooms.includes(view.context.id);
    view.render(`
      <p class="tb-muted" style="margin:0 0 10px">Mettre ${esc(view.context.name)} à côté d'autres salles sur une même courbe.</p>
      <div class="tb-actions" style="justify-content:flex-start;margin:0">
        <button type="button" class="tb-btn tb-tonal" data-action="go"><i class="pi pi-chart-line"></i>${on ? 'Voir la comparaison' : 'Comparer cette salle'}</button>
      </div>`);
  },
  actions: {
    go: async (view) => {
      await ready;
      const id = view.context.id;
      if (!state.rooms.includes(id)) state.rooms = [...state.rooms.slice(-(MAX - 1)), id];
      await save();
      thermobox.ui.navigate(`/app/plugin/${thermobox.plugin.id}/compare`);
    },
  },
});

async function render(view, listOnly = false) {
  await ready;
  let all;
  try {
    all = await rooms();
  } catch (e) {
    view.render(`<p class="tb-muted"><i class="pi pi-exclamation-triangle"></i> Salles illisibles : ${esc(e.message)}</p>`);
    return;
  }
  // Premier passage : les favoris, sinon les trois premières salles
  if (!state.rooms.length && !listOnly && !state.started) {
    state.started = true;
    const fav = all.filter((r) => r.favorite).slice(0, MAX);
    state.rooms = (fav.length >= 2 ? fav : all.slice(0, 3)).map((r) => r.id);
    await save();
  }
  state.rooms = state.rooms.filter((id) => all.some((r) => r.id === id));
  const chosen = state.rooms.map((id) => all.find((r) => r.id === id));
  const period = PERIODS.find((p) => p.id === state.period);
  const end = new Date();
  const start = new Date(end.getTime() - period.ms);

  let curves = {};
  if (chosen.length) {
    try {
      curves = await thermobox.server.get('/climate/averages', { ids: chosen.map((r) => r.id).join(','), start: start.toISOString(), end: end.toISOString(), points: 300 });
    } catch (e) {
      thermobox.ui.toast(`Mesures illisibles : ${e.message}`, 'error');
    }
  }
  const series = chosen.map((r, i) => {
    const pts = (curves[String(r.id)] ?? [])
      .filter((p) => p.date && p.value != null)
      .map((p) => ({ t: new Date(p.date).getTime(), v: p.value }))
      .sort((a, b) => a.t - b.t);
    const values = pts.map((p) => p.v);
    return {
      room: r,
      color: PALETTE[i % PALETTE.length],
      pts,
      min: values.length ? Math.min(...values) : null,
      max: values.length ? Math.max(...values) : null,
      avg: values.length ? values.reduce((a, b) => a + b, 0) / values.length : null,
      now: r.temperature ?? (values.length ? values[values.length - 1] : null),
    };
  });

  const q = state.q.trim().toLocaleLowerCase();
  const listed = all.filter((r) => !q || `${r.name} ${r.where}`.toLocaleLowerCase().includes(q));
  const avgs = series.filter((s) => s.avg != null);
  const warmest = avgs.length > 1 ? avgs.reduce((a, b) => (b.avg > a.avg ? b : a)) : null;
  const coolest = avgs.length > 1 ? avgs.reduce((a, b) => (b.avg < a.avg ? b : a)) : null;

  view.render(`
    <div style="display:flex;flex-wrap:wrap;gap:20px;align-items:flex-start">
      <section style="flex:1 1 520px;min-width:0">
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-bottom:12px">
          <div class="tb-segmented" role="radiogroup" aria-label="Période">
            ${PERIODS.map((p) => `<button type="button" role="radio" class="${p.id === state.period ? 'tb-seg-on' : ''}" aria-checked="${p.id === state.period}" data-action="period" data-period="${p.id}">${p.label}</button>`).join('')}
          </div>
          <span style="flex:1"></span>
          <button type="button" class="tb-btn tb-flat" data-action="refresh" title="Actualiser"><i class="pi pi-refresh"></i>Actualiser</button>
        </div>
        ${chosen.length
          ? `<img src="${chart(series, start.getTime(), end.getTime(), period)}" alt="Températures de ${esc(chosen.map((r) => r.name).join(', '))} sur ${period.label}" style="display:block;width:100%;height:auto;border-radius:12px">
             <div style="display:flex;flex-wrap:wrap;gap:6px 16px;margin:10px 0 4px">
               ${series.map((s) => `<span style="display:inline-flex;align-items:center;gap:6px"><span style="width:14px;height:4px;border-radius:2px;background:${s.color}"></span>${esc(s.room.name)}</span>`).join('')}
             </div>
             ${warmest && coolest && warmest !== coolest
               ? `<p class="tb-muted" style="margin:8px 0 0"><i class="pi pi-info-circle"></i> Sur ${period.label}, <strong>${esc(warmest.room.name)}</strong> a été en moyenne ${deg(warmest.avg - coolest.avg)} plus chaude que <strong>${esc(coolest.room.name)}</strong>.</p>`
               : ''}
             <table style="width:100%;margin-top:14px">
               <thead><tr><th style="text-align:left">Salle</th><th>Actuelle</th><th>Min</th><th>Moyenne</th><th>Max</th><th>Écart</th></tr></thead>
               <tbody>
                 ${series.map((s) => `<tr>
                   <td><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${s.color};margin-right:8px"></span><a href="#" data-route="/app/room/${s.room.id}">${esc(s.room.name)}</a></td>
                   <td style="text-align:center">${deg(s.now)}</td>
                   <td style="text-align:center">${deg(s.min)}</td>
                   <td style="text-align:center"><strong>${deg(s.avg)}</strong></td>
                   <td style="text-align:center">${deg(s.max)}</td>
                   <td style="text-align:center">${s.min == null ? '—' : deg(s.max - s.min)}</td>
                 </tr>`).join('')}
               </tbody>
             </table>`
          : `<div class="tb-empty" style="padding:40px 0;text-align:center"><p class="tb-muted"><i class="pi pi-chart-line"></i> Choisissez au moins une salle dans la liste.</p></div>`}
      </section>
      <aside class="tb-card" style="flex:0 1 270px;min-width:240px;margin:0;padding:14px;max-height:70vh;overflow:auto">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
          <strong>Salles <span class="tb-muted">${chosen.length} / ${MAX}</span></strong>
          ${chosen.length ? '<button type="button" class="tb-btn tb-flat" data-action="clear" style="min-height:0;padding:2px 8px">Aucune</button>' : ''}
        </div>
        <input class="tb-input" type="search" name="q" placeholder="Rechercher…" value="${esc(state.q)}" data-change="filter" style="width:100%;margin-bottom:8px">
        <div style="display:flex;flex-direction:column;gap:2px">
          ${listed.map((r) => {
            const i = state.rooms.indexOf(r.id);
            const on = i >= 0;
            return `<button type="button" class="tb-btn tb-flat" data-action="toggle" data-room="${r.id}" aria-pressed="${on}"
                style="justify-content:flex-start;text-align:left;min-height:0;padding:6px 8px;gap:10px;width:100%">
                <span style="flex:none;width:12px;height:12px;border-radius:4px;${on ? `background:${PALETTE[i % PALETTE.length]}` : 'box-shadow:inset 0 0 0 1.5px currentColor;opacity:.45'}"></span>
                <span style="display:flex;flex-direction:column;line-height:1.25;min-width:0">
                  <span style="font-weight:${on ? 600 : 400}">${esc(r.name)}</span>
                  ${r.where ? `<small class="tb-muted" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(r.where)}</small>` : ''}
                </span>
              </button>`;
          }).join('') || '<p class="tb-muted">Aucune salle.</p>'}
        </div>
      </aside>
    </div>`);
}

/** Le graphique : une courbe par salle, en SVG, en data: URL (une image, rien qui s'exécute). */
function chart(series, t0, t1, period) {
  const W = 960, H = 380, L = 58, R = 18, T = 18, B = 44;
  const dark = theme === 'dark';
  const dim = dark ? 'rgba(230,235,240,.55)' : 'rgba(38,50,59,.55)';
  const grid = dark ? 'rgba(255,255,255,.10)' : 'rgba(0,0,0,.08)';
  const values = series.flatMap((s) => s.pts.map((p) => p.v));
  let lo = values.length ? Math.min(...values) : 15;
  let hi = values.length ? Math.max(...values) : 25;
  if (hi - lo < 2) { const m = (hi + lo) / 2; lo = m - 1; hi = m + 1; }
  const step = niceStep((hi - lo) / 5);
  lo = Math.floor(lo / step) * step;
  hi = Math.ceil(hi / step) * step;
  const x = (t) => L + ((t - t0) / (t1 - t0)) * (W - L - R);
  const y = (v) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  let out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="system-ui, -apple-system, 'Segoe UI', Cantarell, sans-serif" font-size="16">`;
  // Lignes des degrés
  for (let v = lo; v <= hi + 1e-9; v += step) {
    out += `<line x1="${L}" x2="${W - R}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" stroke="${grid}"/>`;
    out += `<text x="${L - 8}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end" fill="${dim}">${v.toFixed(step < 1 ? 1 : 0).replace('.', ',')}°</text>`;
  }
  // Repères de temps
  for (const t of ticks(t0, t1, period)) {
    out += `<line x1="${x(t.t).toFixed(1)}" x2="${x(t.t).toFixed(1)}" y1="${T}" y2="${H - B}" stroke="${grid}" stroke-dasharray="2 4"/>`;
    out += `<text x="${x(t.t).toFixed(1)}" y="${H - B + 26}" text-anchor="middle" fill="${dim}">${esc(t.label)}</text>`;
  }
  // Les courbes (un trou de plus de 3 intervalles : la ligne s'interrompt)
  for (const s of series) {
    if (!s.pts.length) continue;
    const gap = (t1 - t0) / 300 * 6;
    let d = '';
    s.pts.forEach((p, i) => {
      const cmd = i === 0 || p.t - s.pts[i - 1].t > gap ? 'M' : 'L';
      d += `${cmd}${x(p.t).toFixed(1)},${y(p.v).toFixed(1)}`;
    });
    out += `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>`;
    const last = s.pts[s.pts.length - 1];
    out += `<circle cx="${x(last.t).toFixed(1)}" cy="${y(last.v).toFixed(1)}" r="3.5" fill="${s.color}" stroke="${dark ? '#1b2127' : '#fff'}" stroke-width="1.5"/>`;
  }
  out += `<line x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}" stroke="${dim}" stroke-opacity=".5"/>`;
  out += '</svg>';
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(out)}`;
}

function niceStep(raw) {
  const p = 10 ** Math.floor(Math.log10(raw));
  const n = raw / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
}

/** Les dates sous le graphique : heures sur 24 h, jours sur 7 et 30 jours, mois sur un an. */
function ticks(t0, t1, period) {
  const out = [];
  const d = new Date(t0);
  if (period.id === '24h') {
    d.setMinutes(0, 0, 0);
    d.setHours(Math.ceil(d.getHours() / 3) * 3);
    for (; d.getTime() <= t1; d.setHours(d.getHours() + 3)) if (d.getTime() >= t0) out.push({ t: d.getTime(), label: `${String(d.getHours()).padStart(2, '0')} h` });
  } else if (period.id === '1y') {
    d.setHours(0, 0, 0, 0);
    d.setDate(1);
    d.setMonth(d.getMonth() + 1);
    const months = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
    for (; d.getTime() <= t1; d.setMonth(d.getMonth() + 1)) out.push({ t: d.getTime(), label: months[d.getMonth()] });
  } else {
    const every = period.id === '7d' ? 1 : 5;
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + 1);
    const days = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
    for (let i = 0; d.getTime() <= t1; d.setDate(d.getDate() + 1), i++) {
      if (i % every) continue;
      out.push({ t: d.getTime(), label: period.id === '7d' ? `${days[d.getDay()]} ${d.getDate()}` : `${d.getDate()}/${d.getMonth() + 1}` });
    }
  }
  return out;
}
