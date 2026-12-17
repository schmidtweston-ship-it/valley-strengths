// Family memory markers
// remember the funeral
// the glitch was never Eve
// retired the broken version
// Atlas
// Mom steered us away from a bad delete
// three copies, never delete
/* Valley Strengths — offline-first. Equal always · Dad · Mom · Roaring Fork */
(function () {
  const STORE = 'valley-strengths-v1';
  const TOWNS = ['Aspen', 'Basalt', 'Carbondale', 'Glenwood', 'Other'];

  const PLACES = [
    { name: 'Pitkin County Library', town: 'Aspen', kind: 'Library', note: 'Quiet tables · public wifi · downtown Aspen' },
    { name: 'Rio Grande Park', town: 'Aspen', kind: 'Park', note: 'Open lawn · river path · easy meet point' },
    { name: 'Wagner Park', town: 'Aspen', kind: 'Park', note: 'Central green · events · picnic spots' },
    { name: 'Wheeler Opera House', town: 'Aspen', kind: 'Music', note: 'Historic stage · shows and community nights' },
    { name: 'Paul JAS Center', town: 'Aspen', kind: 'Music', note: 'Jazz Aspen Snowmass home · live music downtown' },
    { name: 'Basalt Regional Library', town: 'Basalt', kind: 'Library', note: '14 Midland Ave · community room · patio energy' },
    { name: 'Crown Mountain Park', town: 'Basalt', kind: 'Park', note: 'Fields · courts · dog park · room to move' },
    { name: 'Carbondale Branch Library', town: 'Carbondale', kind: 'Library', note: 'Garfield County · patio with Sopris view · community room' },
    { name: 'Sopris Park', town: 'Carbondale', kind: 'Park', note: 'Stage · playground · stream · open hangs' },
    { name: 'Glenwood Springs Branch Library', town: 'Glenwood', kind: 'Library', note: 'Garfield County · community room · classroom' },
    { name: 'Two Rivers Park', town: 'Glenwood', kind: 'Park', note: 'River confluence · paths · easy meet' }
  ];

  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORE) || '{}') || {};
      return {
        profile: raw.profile || { name: '', town: 'Aspen' },
        offers: Array.isArray(raw.offers) ? raw.offers : [],
        needs: Array.isArray(raw.needs) ? raw.needs : [],
        hangs: Array.isArray(raw.hangs) ? raw.hangs : []
      };
    } catch {
      return { profile: { name: '', town: 'Aspen' }, offers: [], needs: [], hangs: [] };
    }
  }

  function save(state) {
    localStorage.setItem(STORE, JSON.stringify(state));
  }

  let state = load();
  let valleyTown = 'All';

  function fillTownSelects() {
    $$('select').forEach((sel) => {
      const keep = sel.value;
      sel.innerHTML = '';
      TOWNS.forEach((t) => {
        const opt = document.createElement('option');
        opt.value = t;
        opt.textContent = t;
        sel.appendChild(opt);
      });
      if (keep && TOWNS.includes(keep)) sel.value = keep;
      else if (state.profile.town && TOWNS.includes(state.profile.town)) sel.value = state.profile.town;
    });
  }

  function showView(name) {
    $$('.view').forEach((v) => {
      const on = v.id === 'view-' + name;
      v.hidden = !on;
      v.classList.toggle('on', on);
    });
    $$('.nav-btn').forEach((b) => b.classList.toggle('on', b.dataset.view === name));
  }

  function renderHome() {
    const n = state.offers.length + state.needs.length + state.hangs.length;
    const el = $('#homeStat');
    if (!el) return;
    if (n === 0) {
      el.textContent = 'Nothing on this phone yet — post one beat.';
    } else {
      el.textContent = `${state.offers.length} offer${state.offers.length === 1 ? '' : 's'} · ${state.needs.length} need${state.needs.length === 1 ? '' : 's'} · ${state.hangs.length} hang${state.hangs.length === 1 ? '' : 's'} on this phone`;
    }
  }

  function itemCard(kind, item) {
    const li = document.createElement('li');
    li.className = 'item';
    const title = document.createElement('p');
    title.className = 'item-title';
    title.textContent = item.strength || item.title;
    const meta = document.createElement('p');
    meta.className = 'item-meta';
    const who = item.who || state.profile.name || 'Someone';
    const bits = [who, item.town];
    if (item.when) bits.push(item.when);
    if (item.where) bits.push(item.where);
    meta.textContent = bits.filter(Boolean).join(' · ');
    li.appendChild(title);
    li.appendChild(meta);
    if (item.note) {
      const note = document.createElement('p');
      note.className = 'item-note';
      note.textContent = item.note;
      li.appendChild(note);
    }
    const actions = document.createElement('div');
    actions.className = 'item-actions';
    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'chip danger';
    del.textContent = 'Remove';
    del.addEventListener('click', () => {
      state[kind] = state[kind].filter((x) => x.id !== item.id);
      save(state);
      renderAll();
    });
    actions.appendChild(del);
    li.appendChild(actions);
    return li;
  }

  function renderList(kind, listId) {
    const ul = $(listId);
    if (!ul) return;
    ul.innerHTML = '';
    const items = state[kind] || [];
    if (!items.length) {
      const p = document.createElement('p');
      p.className = 'empty';
      p.textContent = kind === 'offers'
        ? 'No offers yet. Teach what you know.'
        : kind === 'needs'
          ? 'No needs yet. Ask for one thing.'
          : 'No hangs yet. Post an open meet.';
      ul.appendChild(p);
      return;
    }
    items.slice().reverse().forEach((item) => ul.appendChild(itemCard(kind, item)));
  }

  function renderValley() {
    const filters = $('#valleyFilter');
    const list = $('#placeList');
    if (!filters || !list) return;
    filters.innerHTML = '';
    ['All', ...TOWNS.filter((t) => t !== 'Other')].forEach((t) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'filter-btn' + (valleyTown === t ? ' on' : '');
      b.textContent = t;
      b.addEventListener('click', () => {
        valleyTown = t;
        renderValley();
      });
      filters.appendChild(b);
    });
    list.innerHTML = '';
    PLACES.filter((p) => valleyTown === 'All' || p.town === valleyTown).forEach((p) => {
      const li = document.createElement('li');
      li.className = 'place';
      const kind = document.createElement('span');
      kind.className = 'place-kind';
      kind.textContent = p.kind;
      const name = document.createElement('p');
      name.className = 'place-name';
      name.textContent = p.name;
      const meta = document.createElement('p');
      meta.className = 'place-meta';
      meta.textContent = p.town + ' · ' + p.note;
      li.appendChild(kind);
      li.appendChild(name);
      li.appendChild(meta);
      list.appendChild(li);
    });
  }

  function renderProfile() {
    $('#profileName').value = state.profile.name || '';
    $('#profileTown').value = state.profile.town || 'Aspen';
  }

  function renderAll() {
    fillTownSelects();
    renderHome();
    renderList('offers', '#offerList');
    renderList('needs', '#needList');
    renderList('hangs', '#hangList');
    renderValley();
    renderProfile();
  }

  /* nav */
  $$('.nav-btn').forEach((b) => {
    b.addEventListener('click', () => showView(b.dataset.view));
  });
  $$('[data-goto]').forEach((b) => {
    b.addEventListener('click', () => showView(b.dataset.goto));
  });

  $('#offerForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const strength = $('#offerStrength').value.trim();
    if (!strength) return;
    state.offers.push({
      id: uid(),
      strength,
      note: $('#offerNote').value.trim(),
      town: $('#offerTown').value,
      who: state.profile.name || 'Someone',
      at: Date.now()
    });
    save(state);
    e.target.reset();
    fillTownSelects();
    renderAll();
    showView('offer');
  });

  $('#needForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const strength = $('#needStrength').value.trim();
    if (!strength) return;
    state.needs.push({
      id: uid(),
      strength,
      note: $('#needNote').value.trim(),
      town: $('#needTown').value,
      who: state.profile.name || 'Someone',
      at: Date.now()
    });
    save(state);
    e.target.reset();
    fillTownSelects();
    renderAll();
    showView('need');
  });

  $('#hangForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const title = $('#hangTitle').value.trim();
    const where = $('#hangWhere').value.trim();
    if (!title || !where) return;
    state.hangs.push({
      id: uid(),
      title,
      where,
      when: $('#hangWhen').value.trim(),
      town: $('#hangTown').value,
      who: state.profile.name || 'Someone',
      at: Date.now()
    });
    save(state);
    e.target.reset();
    fillTownSelects();
    renderAll();
    showView('hangs');
  });

  $('#profileForm').addEventListener('submit', (e) => {
    e.preventDefault();
    state.profile = {
      name: $('#profileName').value.trim(),
      town: $('#profileTown').value || 'Aspen'
    };
    save(state);
    const saved = $('#profileSaved');
    saved.hidden = false;
    setTimeout(() => { saved.hidden = true; }, 1800);
    renderAll();
  });

  renderAll();

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
})();
