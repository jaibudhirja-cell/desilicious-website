/* ==========================================================================
   DesiLicious — shared app logic: layout, cart, countdowns, art, utilities
   ========================================================================== */
(function () {
  'use strict';
  const C = DL.CONFIG, R = C.rules, S = C.sample;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  DL.$ = $; DL.$$ = $$;
  DL.fmt = n => '£' + (Math.round(n * 100) / 100).toFixed(2);
  DL.esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const SVC = { tiffin: 'Tiffin', alc: 'À La Carte', frozen: 'Frozen Food', catering: 'Catering' };
  DL.SVC = SVC;
  const PAGE = document.body.dataset.page || '';

  /* ---------- safe storage ---------- */
  const mem = {};
  DL.store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return k in mem ? mem[k] : d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { mem[k] = v; } }
  };

  /* ---------- UK time ---------- */
  DL.ukNow = function () {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).formatToParts(new Date());
    const o = {}; parts.forEach(p => o[p.type] = p.value);
    return new Date(+o.year, +o.month - 1, +o.day, +o.hour % 24, +o.minute, +o.second);
  };
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); x.setHours(0, 0, 0, 0); return x; };
  DL.addDays = addDays;
  DL.dateLabel = d => d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  DL.isoDate = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  DL.alcStatus = function () {
    const n = DL.ukNow(), cut = new Date(n); cut.setHours(R.alcCutoffHour, 0, 0, 0);
    const open = n < cut;
    return { open, ms: open ? cut - n : 0, earliest: addDays(n, open ? 1 : 2) };
  };
  DL.frozenEarliest = () => addDays(DL.ukNow(), R.frozenPrepDays[1]);
  DL.tiffinDeadline = function () {
    const n = DL.ukNow(), t = S.tiffinCutoff;
    const cut = new Date(n); cut.setHours(t.hour, 0, 0, 0);
    let diff = (t.day - n.getDay() + 7) % 7;
    cut.setDate(cut.getDate() + diff);
    if (cut <= n) cut.setDate(cut.getDate() + 7);
    return { ms: cut - n, cut };
  };
  const dur = ms => {
    let s = Math.max(0, Math.floor(ms / 1000));
    const d = Math.floor(s / 86400); s -= d * 86400;
    const h = Math.floor(s / 3600); s -= h * 3600;
    const m = Math.floor(s / 60); s -= m * 60;
    const p = x => String(x).padStart(2, '0');
    return (d ? d + 'd ' : '') + p(h) + 'h ' + p(m) + 'm ' + p(s) + 's';
  };
  function tickDeadlines() {
    $$('[data-deadline]').forEach(el => {
      const k = el.dataset.deadline;
      if (k === 'alc') {
        const s = DL.alcStatus();
        el.classList.toggle('closed', !s.open);
        el.innerHTML = s.open
          ? '<i></i><span>Order for next-day delivery in <b>' + dur(s.ms) + '</b> <span class="muted">(7 PM UK)</span></span>'
          : '<i></i><span>Next-day cut-off (7 PM) passed — earliest delivery <b>' + DL.dateLabel(s.earliest) + '</b></span>';
      } else if (k === 'tiffin') {
        const t = DL.tiffinDeadline();
        el.innerHTML = '<i></i><span>Next week’s plans close in <b>' + dur(t.ms) + '</b> <span class="muted">(Sat 7 PM · sample)</span></span>';
      } else if (k === 'frozen') {
        el.innerHTML = '<i></i><span>Allow <b>2–3 days</b> preparation · earliest delivery <b>' + DL.dateLabel(DL.frozenEarliest()) + '</b></span>';
      }
    });
  }

  /* ---------- illustrated dish art (stand-in for photography) ---------- */
  function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { let a = seed; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const BGS = ['#F0DDB8', '#EBCFB0', '#DCE3C6', '#F2D6C6', '#E8D9BC', '#CFDCCB'];
  const pt = (r, rn, cx = 100, cy = 82) => { const a = rn() * 6.283, d = r * Math.sqrt(rn()); return [cx + Math.cos(a) * d, cy + Math.sin(a) * d]; };
  const plate = (r = 66) => `<ellipse cx="104" cy="90" rx="${r}" ry="${r - 2}" fill="#231A14" opacity=".14"/><circle cx="100" cy="82" r="${r}" fill="#FFFDF8" stroke="#231A14" stroke-opacity=".25"/><circle cx="100" cy="82" r="${r - 9}" fill="none" stroke="#231A14" stroke-opacity=".08"/>`;
  const ART = {
    curry(a, rn) {
      let o = plate() + `<circle cx="100" cy="82" r="52" fill="${a.c}"/><circle cx="100" cy="82" r="52" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="2"/>`;
      o += `<path d="M66 78 q22-26 56-6 q14 8 8 26" fill="none" stroke="#FFF3DC" stroke-opacity=".55" stroke-width="5" stroke-linecap="round"/>`;
      const p = a.p || 'none';
      for (let i = 0; i < 7; i++) {
        const [x, y] = pt(34, rn), rot = Math.floor(rn() * 90);
        if (p === 'paneer') o += `<rect x="${x - 7}" y="${y - 7}" width="14" height="14" rx="3" fill="#F7E7B9" stroke="#C9A55C" stroke-width="1" transform="rotate(${rot} ${x} ${y})"/>`;
        else if (p === 'chicken') o += `<path d="M${x - 8} ${y} q4-9 12-5 q6 6-2 11 q-8 3-10-6z" fill="#8A3A17" stroke="#5A220C" stroke-width="1" transform="rotate(${rot} ${x} ${y})"/>`;
        else if (p === 'beans') o += `<ellipse cx="${x}" cy="${y}" rx="5.5" ry="4" fill="#D3984A" stroke="#8A5A22" stroke-width=".8" transform="rotate(${rot} ${x} ${y})"/>`;
        else if (p === 'lentil') o += `<circle cx="${x}" cy="${y}" r="2.2" fill="#2E140A" opacity=".5"/>`;
        else if (p === 'egg' && i < 3) o += `<ellipse cx="${x}" cy="${y}" rx="9" ry="7" fill="#FFF8E6" stroke="#C9A55C" stroke-width="1" transform="rotate(${rot} ${x} ${y})"/><circle cx="${x}" cy="${y}" r="3.5" fill="#F0B326"/>`;
      }
      for (let i = 0; i < 6; i++) { const [x, y] = pt(40, rn); o += `<ellipse cx="${x}" cy="${y}" rx="4" ry="2" fill="#4D7A2E" transform="rotate(${Math.floor(rn() * 180)} ${x} ${y})"/>`; }
      o += `<circle cx="${100 + (rn() - .5) * 30}" cy="${82 + (rn() - .5) * 30}" r="4" fill="#FFF3DC" opacity=".9"/>`;
      return o;
    },
    rice(a, rn) {
      let o = plate() + `<ellipse cx="100" cy="86" rx="46" ry="34" fill="#FFF6DE" stroke="#E7D7B0"/>`;
      for (let i = 0; i < 90; i++) { const [x, y] = pt(40, rn, 100, 82); o += `<ellipse cx="${x}" cy="${y * .96 + 4}" rx="4.2" ry="1.5" fill="${rn() > .93 ? '#C9822A' : '#FFFDF3'}" stroke="#E3D3A8" stroke-width=".5" transform="rotate(${Math.floor(rn() * 180)} ${x} ${y})"/>`; }
      for (let i = 0; i < 10; i++) { const [x, y] = pt(36, rn); o += `<circle cx="${x}" cy="${y}" r="1.2" fill="#5A3A1A"/>`; }
      return o;
    },
    biryani(a, rn) {
      let o = plate() + `<circle cx="100" cy="82" r="52" fill="#F6E2B0"/>`;
      for (let i = 0; i < 120; i++) { const [x, y] = pt(48, rn); const k = rn(); o += `<ellipse cx="${x}" cy="${y}" rx="4.4" ry="1.5" fill="${k > .6 ? '#FFFBEA' : k > .25 ? a.c : '#E58A2B'}" transform="rotate(${Math.floor(rn() * 180)} ${x} ${y})"/>`; }
      for (let i = 0; i < 14; i++) { const [x, y] = pt(40, rn); o += `<path d="M${x} ${y} q8-6 14 0" fill="none" stroke="#6B3A16" stroke-width="2" stroke-linecap="round"/>`; }
      o += `<ellipse cx="124" cy="62" rx="12" ry="9" fill="#FFF8E6" stroke="#C9A55C"/><circle cx="124" cy="62" r="4.5" fill="#F0B326"/>`;
      for (let i = 0; i < 5; i++) { const [x, y] = pt(36, rn); o += `<ellipse cx="${x}" cy="${y}" rx="5" ry="2.4" fill="#4D7A2E" transform="rotate(${Math.floor(rn() * 180)} ${x} ${y})"/>`; }
      return o;
    },
    naan(a, rn) {
      let o = `<ellipse cx="104" cy="92" rx="62" ry="54" fill="#231A14" opacity=".13"/>`;
      o += `<path d="M100 20 C146 36 156 98 120 140 C108 152 92 152 80 140 C44 98 54 36 100 20Z" fill="#E9C98A" stroke="#B88A3E" stroke-width="2"/>`;
      for (let i = 0; i < 22; i++) { const [x, y] = pt(40, rn, 100, 88); o += `<ellipse cx="${x}" cy="${y}" rx="${2 + rn() * 4}" ry="${1.5 + rn() * 3}" fill="#9A6224" opacity=".7"/>`; }
      o += `<path d="M84 60 q16 -12 34 0" stroke="#FFF3C8" stroke-width="5" opacity=".7" fill="none" stroke-linecap="round"/><ellipse cx="104" cy="70" rx="9" ry="5" fill="#F7D56B" opacity=".9"/>`;
      return o;
    },
    roti(a, rn) {
      let o = `<ellipse cx="104" cy="90" rx="62" ry="58" fill="#231A14" opacity=".13"/><circle cx="100" cy="82" r="58" fill="#E6C07E" stroke="#B88A3E" stroke-width="2"/>`;
      if (a.layered) for (let i = 1; i < 6; i++) o += `<circle cx="100" cy="82" r="${i * 9}" fill="none" stroke="#C99A52" stroke-width="1.6" opacity=".8"/>`;
      for (let i = 0; i < 20; i++) { const [x, y] = pt(50, rn); o += `<ellipse cx="${x}" cy="${y}" rx="${2 + rn() * 4}" ry="${1.5 + rn() * 3}" fill="#8A5A22" opacity=".65"/>`; }
      return o;
    },
    samosa(a, rn) {
      let o = `<ellipse cx="100" cy="124" rx="70" ry="16" fill="#231A14" opacity=".14"/>`;
      o += `<path d="M30 118 L84 30 L128 118Z" fill="#DCA640" stroke="#9A6A14" stroke-width="2.5" stroke-linejoin="round"/>`;
      o += `<path d="M84 30 L84 118" stroke="#9A6A14" stroke-width="1.5" opacity=".6"/><path d="M60 118 L84 70 L108 118" fill="none" stroke="#B98722" stroke-width="2" opacity=".6"/>`;
      o += `<path d="M96 126 L140 52 L178 126Z" fill="#E7B64C" stroke="#9A6A14" stroke-width="2.5" stroke-linejoin="round"/><path d="M140 52L140 126" stroke="#9A6A14" stroke-width="1.5" opacity=".5"/>`;
      for (let i = 0; i < 26; i++) { const [x, y] = pt(44, rn, 80, 92); o += `<circle cx="${x}" cy="${y}" r="1.4" fill="#9A6A14" opacity=".55"/>`; }
      o += `<circle cx="168" cy="132" r="14" fill="#fff" stroke="#231A14" stroke-opacity=".3"/><circle cx="168" cy="132" r="9" fill="#4D7A2E"/><circle cx="32" cy="132" r="12" fill="#fff" stroke="#231A14" stroke-opacity=".3"/><circle cx="32" cy="132" r="7.5" fill="#7A2E14"/>`;
      return o;
    },
    bhaji(a, rn) {
      let o = plate();
      [[82, 72], [118, 70], [96, 100], [126, 102]].forEach(([x, y]) => {
        o += `<circle cx="${x}" cy="${y}" r="19" fill="#D9A23A" stroke="#8A5A14" stroke-width="2"/>`;
        for (let i = 0; i < 12; i++) { const [px, py] = pt(15, rn, x, y); o += `<path d="M${px} ${py} q3 -5 6 0" stroke="#8A5A14" fill="none" stroke-width="1.5"/>`; }
      });
      o += `<path d="M48 118 a22 22 0 0 1 36 6z" fill="#E7D44B" stroke="#8A7A14"/>`;
      return o;
    },
    tikka(a, rn) {
      let o = plate();
      for (let i = 0; i < 6; i++) { const [x, y] = pt(36, rn); o += `<rect x="${x - 11}" y="${y - 11}" width="22" height="22" rx="5" fill="${a.c}" stroke="#4A1A0A" stroke-width="1.5" transform="rotate(${Math.floor(rn() * 60)} ${x} ${y})"/><path d="M${x - 6} ${y - 4} l8 2 M${x - 4} ${y + 4} l9 1" stroke="#3A1608" stroke-width="2" opacity=".7" transform="rotate(${Math.floor(rn() * 60)} ${x} ${y})"/>`; }
      for (let i = 0; i < 3; i++) { const [x, y] = pt(38, rn); o += `<circle cx="${x}" cy="${y}" r="9" fill="none" stroke="#B084A8" stroke-width="3" opacity=".85"/>`; }
      o += `<path d="M150 120 a20 20 0 0 1 28 -26z" fill="#D8E26A" stroke="#8A9A14"/><circle cx="50" cy="118" r="9" fill="#4D7A2E"/>`;
      return o;
    },
    gulab(a, rn) {
      let o = `<ellipse cx="104" cy="94" rx="64" ry="56" fill="#231A14" opacity=".13"/><circle cx="100" cy="82" r="60" fill="#FFFDF8" stroke="#231A14" stroke-opacity=".3"/><circle cx="100" cy="82" r="50" fill="#E8A34A"/><circle cx="100" cy="82" r="50" fill="none" stroke="#B8731A" stroke-width="2"/>`;
      [[80, 76], [118, 74], [100, 104]].forEach(([x, y]) => { o += `<circle cx="${x}" cy="${y}" r="19" fill="#6E2C12"/><circle cx="${x - 6}" cy="${y - 7}" r="6" fill="#fff" opacity=".28"/>`; });
      for (let i = 0; i < 9; i++) { const [x, y] = pt(46, rn); o += `<ellipse cx="${x}" cy="${y}" rx="4" ry="2" fill="#E78FA0" transform="rotate(${Math.floor(rn() * 180)} ${x} ${y})"/>`; }
      return o;
    },
    kheer(a, rn) {
      let o = `<ellipse cx="104" cy="94" rx="64" ry="56" fill="#231A14" opacity=".13"/><circle cx="100" cy="82" r="60" fill="#F3EAD6" stroke="#231A14" stroke-opacity=".3"/><circle cx="100" cy="82" r="50" fill="#FBF1DA" stroke="#D9C79A"/>`;
      for (let i = 0; i < 30; i++) { const [x, y] = pt(46, rn); o += `<ellipse cx="${x}" cy="${y}" rx="3.5" ry="1.4" fill="#fff" stroke="#E3D3A8" stroke-width=".5" transform="rotate(${Math.floor(rn() * 180)} ${x} ${y})"/>`; }
      for (let i = 0; i < 14; i++) { const [x, y] = pt(36, rn); o += `<rect x="${x}" y="${y}" width="5" height="2.6" rx="1" fill="#7FA23A" transform="rotate(${Math.floor(rn() * 180)} ${x} ${y})"/>`; }
      for (let i = 0; i < 5; i++) { const [x, y] = pt(30, rn); o += `<circle cx="${x}" cy="${y}" r="2.6" fill="#6B3A16"/>`; }
      o += `<path d="M90 70 q10 -8 20 2 M96 74 q8 -4 12 4" stroke="#E58A2B" stroke-width="1.5" fill="none"/>`;
      return o;
    },
    lassi(a, rn) {
      return `<rect x="30" y="136" width="140" height="6" rx="3" fill="#231A14" opacity=".15"/>
      <path d="M62 38 H138 L128 136 Q127 142 120 142 H80 Q73 142 72 136Z" fill="${a.c}" stroke="#231A14" stroke-opacity=".5" stroke-width="2"/>
      <path d="M62 38 H138 L135 62 H65Z" fill="#fff" opacity=".55"/><path d="M70 72 L76 130" stroke="#fff" stroke-width="5" opacity=".35" stroke-linecap="round"/>
      <path d="M108 8 L120 100" stroke="#B5381F" stroke-width="7" stroke-linecap="round"/><path d="M110 28 L113 52 M114 62 L117 82" stroke="#fff" stroke-width="4" opacity=".8"/>
      <ellipse cx="92" cy="40" rx="10" ry="5" fill="#4D7A2E" transform="rotate(-20 92 40)"/><circle cx="120" cy="38" r="2" fill="#7A4A1A"/>`;
    },
    box(a, rn) {
      let o = `<ellipse cx="104" cy="92" rx="78" ry="62" fill="#231A14" opacity=".12"/><rect x="24" y="18" width="152" height="128" rx="14" fill="#CDD2D4" stroke="#5E6568" stroke-width="2"/><rect x="30" y="24" width="140" height="116" rx="10" fill="#E8ECED"/>`;
      o += `<circle cx="64" cy="62" r="30" fill="${a.c}" stroke="#5E6568"/><path d="M44 58 q18 -14 38 0" stroke="#FFF3DC" stroke-opacity=".5" stroke-width="4" fill="none" stroke-linecap="round"/>`;
      for (let i = 0; i < 4; i++) { const [x, y] = pt(18, rn, 64, 64); o += `<circle cx="${x}" cy="${y}" r="4" fill="#fff" opacity=".35"/>`; }
      o += `<circle cx="138" cy="62" r="30" fill="#FFF6DE" stroke="#5E6568"/>`;
      for (let i = 0; i < 44; i++) { const [x, y] = pt(25, rn, 138, 62); o += `<ellipse cx="${x}" cy="${y}" rx="3.6" ry="1.3" fill="#E7D7B0" transform="rotate(${Math.floor(rn() * 180)} ${x} ${y})"/>`; }
      o += `<rect x="36" y="100" width="62" height="34" rx="10" fill="${a.c2}" stroke="#5E6568"/>`;
      for (let i = 0; i < 8; i++) { const [x, y] = pt(20, rn, 67, 117); o += `<circle cx="${x}" cy="${y}" r="3" fill="#fff" opacity=".3"/>`; }
      o += `<circle cx="132" cy="118" r="20" fill="#E6C07E" stroke="#B88A3E"/><circle cx="142" cy="112" r="18" fill="#EACB8E" stroke="#B88A3E"/><circle cx="140" cy="110" r="5" fill="#8A5A22" opacity=".6"/><circle cx="148" cy="118" r="3" fill="#8A5A22" opacity=".6"/>`;
      return o;
    }
  };
  DL.art = function (spec, id) {
    const rn = rng(hash((id || '') + (spec.k || '') + (spec.c || '')));
    const bg = BGS[hash((id || spec.k) + 'bg') % BGS.length];
    return `<svg viewBox="0 0 200 164" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration of ${spec.k}"><rect width="200" height="164" fill="${bg}"/>${(ART[spec.k] || ART.curry)(spec, rn)}</svg>`;
  };
  DL.dishImg = function (it) {
    if (C.usePhotos) return `<img src="assets/img/${it.id}.jpg" alt="${DL.esc(it.n)}" loading="lazy">`;
    return DL.art(it.art, it.id);
  };

  /* ---------- item lookup ---------- */
  DL.itemById = function (id) {
    let it = DL.ALC.find(x => x.id === id); if (it) return { id, name: it.n, price: it.p, svc: 'alc', art: it.art, ref: it };
    it = DL.FRZ.find(x => x.id === id); if (it) return { id, name: it.n, price: it.p, svc: 'frozen', art: it.art, meta: it.w, ref: it };
    it = DL.BOXES.find(x => x.id === id); if (it) return { id, name: it.n, price: it.p, svc: 'catering', art: it.art, ref: it };
    return null;
  };

  /* ---------- cart ---------- */
  const KEY = 'dl_cart_v1';
  const cart = DL.cart = {
    items: DL.store.get(KEY, []),
    save() { DL.store.set(KEY, this.items); document.dispatchEvent(new CustomEvent('cart:change')); },
    qty(id) { const i = this.items.find(x => x.id === id); return i ? i.qty : 0; },
    add(item, q = 1) {
      const e = this.items.find(x => x.id === item.id);
      if (e) e.qty += q; else this.items.push({ id: item.id, name: item.name, price: item.price, svc: item.svc, meta: item.meta || '', freeDel: !!item.freeDel, qty: q });
      this.save();
    },
    set(id, q) { const i = this.items.findIndex(x => x.id === id); if (i < 0) return; if (q <= 0) this.items.splice(i, 1); else this.items[i].qty = q; this.save(); },
    remove(id) { this.set(id, 0); },
    clear() { this.items = []; this.save(); },
    count() { return this.items.reduce((a, b) => a + b.qty, 0); },
    sub(svc) { return this.items.filter(i => !svc || i.svc === svc).reduce((a, b) => a + b.price * b.qty, 0); },
    total() { return this.sub(); },
    mins() {
      const out = [];
      [['alc', R.alcMin], ['frozen', R.frozenMin]].forEach(([svc, min]) => {
        const sub = this.sub(svc), has = this.items.some(i => i.svc === svc);
        if (has) out.push({ svc, min, sub, ok: sub >= min, need: Math.max(0, min - sub) });
      });
      return out;
    },
    valid() { return this.items.length > 0 && this.mins().every(m => m.ok); }
  };
  DL.reorder = function () {
    const last = DL.store.get('dl_last_order', null);
    if (!last || !last.items) return false;
    last.items.forEach(i => cart.add(i, i.qty));
    DL.toast('Your last order is back in the basket'); openCart(); return true;
  };

  /* ---------- toast / modal ---------- */
  DL.toast = function (msg) {
    let w = $('.toast-wrap'); if (!w) { w = document.createElement('div'); w.className = 'toast-wrap'; w.setAttribute('aria-live', 'polite'); document.body.appendChild(w); }
    const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = '<i>✓</i>' + DL.esc(msg); w.appendChild(t);
    setTimeout(() => t.remove(), 3300);
  };
  let modalEl;
  DL.modal = function (html, onOpen) {
    if (!modalEl) { modalEl = document.createElement('div'); modalEl.className = 'modal'; modalEl.setAttribute('role', 'dialog'); modalEl.setAttribute('aria-modal', 'true'); document.body.appendChild(modalEl); modalEl.addEventListener('click', e => { if (e.target === modalEl) DL.closeModal(); }); }
    modalEl.innerHTML = '<div class="modal__box"><button class="x modal__x" data-close aria-label="Close">×</button>' + html + '</div>';
    requestAnimationFrame(() => modalEl.classList.add('on'));
    document.body.classList.add('lock');
    modalEl.querySelector('[data-close]').addEventListener('click', DL.closeModal);
    $$('[data-close-link]', modalEl).forEach(b => b.addEventListener('click', DL.closeModal));
    if (onOpen) onOpen(modalEl);
    const f = modalEl.querySelector('input,button:not([data-close])'); if (f && matchMedia('(hover:hover)').matches) setTimeout(() => f.focus(), 100);
  };
  DL.closeModal = function () { if (modalEl) modalEl.classList.remove('on'); if (!$('.drawer.open')) document.body.classList.remove('lock'); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { DL.closeModal(); closeCart(); closeNav(); } });

  /* ---------- layout: header / footer / drawer ---------- */
  const WA = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 00-8.6 15L2 22l5.2-1.4A10 10 0 1012 2zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8 0-1.4.7-2 1-2.3.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.8-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.4.1.1.1.7-.1 1.3z"/></svg>';
  DL.WA = WA;
  DL.waLink = txt => 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(txt || 'Hi DesiLicious, I would like to place an order.');
  const LOGO = '<svg viewBox="0 0 30 34" aria-hidden="true"><path d="M15 2c3 0 5 2 5 4" fill="none" stroke="#231A14" stroke-width="2" stroke-linecap="round"/><rect x="5" y="6" width="20" height="6" rx="3" fill="#E3A12B" stroke="#231A14" stroke-width="1.6"/><rect x="4" y="13" width="22" height="7" rx="3" fill="#B5381F" stroke="#231A14" stroke-width="1.6"/><rect x="5" y="21" width="20" height="8" rx="3" fill="#2C4636" stroke="#231A14" stroke-width="1.6"/><path d="M3 6v23M27 6v23" stroke="#231A14" stroke-width="1.6" stroke-linecap="round"/></svg>';
  const NAV = [['tiffin.html', 'Tiffin', 'tiffin'], ['a-la-carte.html', 'À La Carte', 'alc'], ['frozen.html', 'Frozen Food', 'frozen'], ['catering.html', 'Catering', 'catering'], ['about.html', 'About', 'about']];

  function layout() {
    const rib = document.createElement('div');
    if (!DL.store.get('dl_rib_closed', false) && !sessionStorage.getItem('dl_rib')) {
      rib.className = 'ribbon'; rib.innerHTML = '<b>Interactive Preview V1</b> · Menu items &amp; prices are <b>sample content</b>. Payments, delivery checks &amp; submissions are <b>simulated</b> — nothing is sent or charged.<button aria-label="Dismiss">×</button>';
      rib.querySelector('button').onclick = () => { rib.remove(); try { sessionStorage.setItem('dl_rib', 1); } catch (e) { } };
      document.body.prepend(rib);
    }
    const hd = $('#app-header');
    if (hd) {
      hd.outerHTML = `<header class="hdr" id="hdr"><div class="wrap hdr__in">
        <a class="logo" href="index.html" aria-label="DesiLicious home">${LOGO}<span>Desi<em>Licious</em></span></a>
        <nav class="nav" aria-label="Main">${NAV.map(n => `<a href="${n[0]}" class="${PAGE === n[2] ? 'on' : ''}">${n[1]}</a>`).join('')}</nav>
        <div class="hdr__act"><button class="btn btn--primary btn--sm" data-order>Order now</button>
          <button class="cart-btn" data-open-cart aria-label="Open basket"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 8h14l-1.2 12H6.2L5 8zM9 8V6a3 3 0 016 0v2"/></svg><span class="t">Basket</span><span class="n" data-count>0</span></button>
          <button class="burger" aria-label="Menu" aria-expanded="false"><i></i><i></i><i></i></button></div></div></header>
        <div class="mnav" id="mnav">${NAV.map((n, i) => `<a href="${n[0]}">${n[1]}<small>0${i + 1}</small></a>`).join('')}<a href="delivery.html">Delivery<small>06</small></a><a href="contact.html">Contact<small>07</small></a><button class="btn btn--primary" data-order>Order now</button></div>`;
    }
    const ft = $('#app-footer');
    if (ft) ft.outerHTML = `<footer class="ftr"><div class="wrap"><div class="ftr__grid">
      <div><a class="logo" href="index.html">${LOGO}<span>Desi<em>Licious</em></span></a><p style="margin-top:14px;max-width:34ch;opacity:.8">Authentic Indian home-style food, cooked in Solihull and brought to your table across the UK.</p>
      <div class="demo-note"><b>Preview V1 notice.</b> Sample menu, prices, delivery zones &amp; contact numbers are placeholders. Only the minimum-order, deadline, preparation-time and plan-saving rules come from the brief. No payments or submissions are real.</div></div>
      <div><h4>Order</h4><ul><li><a href="tiffin.html">Tiffin Service</a></li><li><a href="a-la-carte.html">À La Carte</a></li><li><a href="frozen.html">Frozen Food</a></li><li><a href="catering.html">Catering</a></li></ul></div>
      <div><h4>Info</h4><ul><li><a href="about.html">About us</a></li><li><a href="delivery.html">Delivery &amp; collection</a></li><li><a href="faq.html">FAQs</a></li><li><a href="contact.html">Contact</a></li><li><a href="checkout.html">Basket &amp; checkout</a></li></ul></div>
      <div><h4>Talk to us</h4><ul><li><a href="tel:${C.phoneTel}">${C.phoneDisplay}</a> <span class="tag-sample" style="color:inherit">placeholder</span></li><li><a href="${DL.waLink()}" target="_blank" rel="noopener">WhatsApp ordering</a></li><li>${C.location}</li><li><a href="https://www.desilicious.uk/" target="_blank" rel="noopener">desilicious.uk</a></li></ul></div>
      </div><div class="ftr__bot"><span>© ${new Date().getFullYear()} DesiLicious. Interactive concept preview.</span><span>Designed &amp; built as a front-end prototype</span></div></div></footer>`;

    // drawer
    const dr = document.createElement('div');
    dr.innerHTML = `<div class="scrim" id="scrim"></div><aside class="drawer" id="drawer" aria-label="Basket"><div class="drawer__h"><h2>Your basket</h2><button class="x" data-close-cart aria-label="Close basket">×</button></div><div class="drawer__b" id="drawer-b"></div><div class="drawer__f" id="drawer-f"></div></aside>
    <div class="fab"><a class="wa" href="${DL.waLink()}" target="_blank" rel="noopener" aria-label="Order on WhatsApp">${WA}</a></div>`;
    document.body.append(...dr.children);
    // mobile sticky CTA
    const stickCfg = {
      tiffin: ['Build my plan', '#planner'], catering: ['Plan my event', '#enquiry'],
      alc: ['basket', null], frozen: ['basket', null]
    }[PAGE] || ['Order now', null];
    const st = document.createElement('div'); st.className = 'stick'; st.id = 'stick';
    st.innerHTML = stickCfg[0] === 'basket'
      ? `<button class="btn btn--primary" data-open-cart id="stick-cart">View basket</button>`
      : (stickCfg[1] ? `<a class="btn btn--primary" href="${stickCfg[1]}">${stickCfg[0]}</a>` : `<button class="btn btn--primary" data-order>${stickCfg[0]}</button>`);
    st.innerHTML += `<a class="btn btn--wa" href="${DL.waLink()}" target="_blank" rel="noopener" aria-label="WhatsApp">${WA}</a><a class="btn btn--light" href="tel:${C.phoneTel}" style="flex:0 0 auto">Call</a>`;
    document.body.appendChild(st);

    const hdr = $('#hdr'); addEventListener('scroll', () => hdr && hdr.classList.toggle('stuck', scrollY > 8), { passive: true });
    const bg = $('.burger'); if (bg) bg.onclick = () => { const o = !$('#mnav').classList.contains('open'); $('#mnav').classList.toggle('open', o); bg.setAttribute('aria-expanded', o); document.body.classList.toggle('lock', o); };
    $$('#mnav a').forEach(a => a.addEventListener('click', closeNav));
  }
  function closeNav() { const m = $('#mnav'); if (m) { m.classList.remove('open'); $('.burger').setAttribute('aria-expanded', false); if (!$('.drawer.open')) document.body.classList.remove('lock'); } }

  /* ---------- order picker modal ---------- */
  DL.orderModal = function () {
    closeNav();
    const last = DL.store.get('dl_last_order', null);
    DL.modal(`<span class="eyebrow">Start an order</span><h2 style="margin-top:10px">What are we <em style="color:var(--chilli)">cooking</em> for you?</h2>
      <div class="opts" style="grid-template-columns:1fr 1fr">
      <a class="opt" href="tiffin.html" style="text-decoration:none">Tiffin<small>Daily, weekly or monthly · save up to 15%</small></a>
      <a class="opt" href="a-la-carte.html" style="text-decoration:none">À La Carte<small>Min £30 · order by 7 PM for next day</small></a>
      <a class="opt" href="frozen.html" style="text-decoration:none">Frozen Food<small>Min £50 · 2–3 days preparation</small></a>
      <a class="opt" href="catering.html" style="text-decoration:none">Catering<small>Packages, boxes & quotes</small></a></div>
      ${last ? '<p style="margin-top:16px"><button class="btn btn--ink btn--sm" id="m-reorder">↻ Reorder my last order</button></p>' : ''}
      <p class="small muted" style="margin-top:14px">Prefer to chat? <a class="link" href="${DL.waLink()}" target="_blank" rel="noopener">Order on WhatsApp</a> or <a class="link" href="tel:${C.phoneTel}">call ${C.phoneDisplay}</a>.</p>`,
      m => { const b = $('#m-reorder', m); if (b) b.onclick = () => { DL.closeModal(); DL.reorder(); }; });
  };

  /* ---------- cart UI ---------- */
  function openCart() { $('#drawer').classList.add('open'); $('#scrim').classList.add('on'); document.body.classList.add('lock'); }
  function closeCart() { const d = $('#drawer'); if (!d) return; d.classList.remove('open'); $('#scrim').classList.remove('on'); if (!$('.modal.on') && !$('#mnav.open')) document.body.classList.remove('lock'); }
  DL.openCart = openCart;
  const rowHTML = i => `<div class="crow"><b>${DL.esc(i.name)}</b><span class="lp">${DL.fmt(i.price * i.qty)}</span>${i.meta ? `<small>${DL.esc(i.meta)}</small>` : ''}<div class="stepper"><button data-cart="dec" data-id="${i.id}" aria-label="Decrease">−</button><output>${i.qty}</output><button data-cart="inc" data-id="${i.id}" aria-label="Increase">+</button></div><button class="rm" data-cart="rm" data-id="${i.id}">Remove</button></div>`;
  DL.cartLines = function (el) {
    if (!cart.items.length) { el.innerHTML = '<div class="empty"><p>Your basket is empty.</p><p style="margin-top:8px"><a class="link" href="a-la-carte.html">Browse the menu</a></p></div>'; return; }
    let h = ''; Object.keys(SVC).forEach(k => { const its = cart.items.filter(i => i.svc === k); if (its.length) h += `<div class="svc-group"><span>${SVC[k]}</span><span>${DL.fmt(cart.sub(k))}</span></div>` + its.map(rowHTML).join(''); });
    el.innerHTML = h;
  };
  DL.cartMins = function () {
    return cart.mins().map(m => {
      const pct = Math.min(100, m.sub / m.min * 100);
      return `<div><div class="meter ${m.ok ? 'ok' : ''}"><i style="width:${pct}%"></i></div><p class="min-msg ${m.ok ? 'good' : 'bad'}">${m.ok ? '✓ ' + SVC[m.svc] + ' minimum (' + DL.fmt(m.min) + ') reached' : 'Add ' + DL.fmt(m.need) + ' more ' + SVC[m.svc] + ' to reach the ' + DL.fmt(m.min) + ' minimum'}</p></div>`;
    }).join('');
  };
  function renderCart() {
    const n = cart.count();
    $$('[data-count]').forEach(e => { e.textContent = n; e.classList.remove('bump'); void e.offsetWidth; if (n) e.classList.add('bump'); });
    const sc = $('#stick-cart'); if (sc) sc.textContent = n ? `View basket · ${n} · ${DL.fmt(cart.total())}` : 'View basket';
    const db = $('#drawer-b'), df = $('#drawer-f'); if (!db) return;
    DL.cartLines(db);
    const last = DL.store.get('dl_last_order', null);
    if (!n && last) db.querySelector('.empty').insertAdjacentHTML('beforeend', '<p style="margin-top:14px"><button class="btn btn--ink btn--sm" data-reorder>↻ Reorder last order</button></p>');
    df.innerHTML = n ? `${DL.cartMins()}<div class="totline big"><span>Subtotal</span><span>${DL.fmt(cart.total())}</span></div><p class="small muted">Delivery &amp; any fees are shown at checkout.</p>
      <div style="display:flex;gap:10px;margin-top:12px"><a class="btn btn--primary arrow ${cart.valid() ? '' : 'is-disabled'}" href="checkout.html" style="flex:1">Checkout preview</a><button class="btn btn--ghost" data-cart="clear">Clear</button></div>` : '';
    syncCtl();
    $$('[data-minicart]').forEach(mc => renderMini(mc));
  }
  function renderMini(mc) {
    const svc = mc.dataset.minicart;
    const only = cart.items.filter(i => i.svc === svc);
    const m = cart.mins().find(x => x.svc === svc);
    const min = svc === 'alc' ? R.alcMin : R.frozenMin;
    const sub = cart.sub(svc);
    mc.innerHTML = `<h3>Your ${SVC[svc]} basket</h3><div class="minicart__body">${only.length ? only.map(rowHTML).join('') : '<div class="empty">Nothing here yet — tap “Add” on any dish.</div>'}</div>
    <div class="minicart__foot"><div class="meter ${sub >= min ? 'ok' : ''}"><i style="width:${Math.min(100, sub / min * 100)}%"></i></div>
    <p class="min-msg ${sub >= min ? 'good' : 'bad'}">${sub >= min ? '✓ Minimum order reached' : 'Add ' + DL.fmt(min - sub) + ' more to reach the ' + DL.fmt(min) + ' minimum'}</p>
    <div class="totline big"><span>Subtotal</span><span>${DL.fmt(sub)}</span></div>
    <button class="btn btn--primary arrow" style="width:100%;margin-top:10px" data-open-cart ${only.length ? '' : 'disabled'}>Review &amp; checkout</button></div>`;
  }
  function syncCtl() {
    $$('.ctl[data-id]').forEach(c => {
      const id = c.dataset.id, q = cart.qty(id);
      c.innerHTML = q ? `<div class="stepper"><button data-cart="dec" data-id="${id}" aria-label="Decrease">−</button><output>${q}</output><button data-cart="inc" data-id="${id}" aria-label="Increase">+</button></div>` : `<button class="btn btn--ink btn--sm" data-cart="add" data-id="${id}">Add +</button>`;
    });
  }
  DL.syncCtl = syncCtl;
  DL.dishCard = function (it, opt = {}) {
    const sp = [1, 2, 3].map(n => `<i class="${n <= it.s ? 'on' : ''}"></i>`).join('');
    return `<article class="dish" data-dish><div class="dish__img">${DL.dishImg(it)}${it.pop ? '<span class="badge">Popular</span>' : ''}</div><div class="dish__body">
      <div class="dish__top"><span class="diet ${it.v ? 'v' : 'nv'}"><i></i>${it.v ? 'Veg' : 'Non-veg'}</span>${it.s ? `<span class="spice" title="Spice level">${sp}</span>` : '<span class="small muted">Mild</span>'}</div>
      <h3>${DL.esc(it.n)}</h3><p>${DL.esc(it.d)}${it.w ? ` <span class="muted">· ${it.w}</span>` : ''}</p>
      <div class="dish__foot"><span class="price">${DL.fmt(it.p)}</span><span class="ctl" data-id="${it.id}"></span></div></div></article>`;
  };

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-cart],[data-open-cart],[data-close-cart],[data-order],[data-reorder],#scrim');
    if (!t) return;
    if (t.matches('[data-open-cart]')) { openCart(); return; }
    if (t.matches('[data-close-cart],#scrim')) { closeCart(); return; }
    if (t.matches('[data-order]')) { DL.orderModal(); return; }
    if (t.matches('[data-reorder]')) { DL.reorder(); return; }
    const act = t.dataset.cart, id = t.dataset.id;
    if (act === 'clear') { cart.clear(); return; }
    if (act === 'add') { const it = DL.itemById(id); if (it) { cart.add(it); DL.toast('Added ' + it.name); } }
    if (act === 'inc') cart.set(id, cart.qty(id) + 1);
    if (act === 'dec') cart.set(id, cart.qty(id) - 1);
    if (act === 'rm') cart.remove(id);
  });
  document.addEventListener('cart:change', renderCart);

  /* ---------- postcode checker ---------- */
  DL.checkPostcode = function (raw) {
    const p = String(raw || '').toUpperCase().replace(/\s+/g, '');
    let out = null;
    const full = p.match(/^([A-Z]{1,2}\d[A-Z\d]?)(\d[A-Z]{2})$/), part = p.match(/^[A-Z]{1,2}\d[A-Z\d]?$/);
    if (full) out = full[1]; else if (part) out = p;
    if (!out) return { s: 'bad' };
    if (S.coreZones.includes(out)) return { s: 'core', out };
    const letters = out.match(/^[A-Z]+/)[0];
    if (S.extendedPrefixes.includes(letters)) return { s: 'ext', out };
    return { s: 'out', out };
  };
  DL.pcMessage = function (r) {
    if (r.s === 'bad') return ['no', 'Please enter a valid UK postcode, e.g. <b>B91 3AB</b>.'];
    if (r.s === 'core') return ['ok', `✓ Good news — we deliver to <b>${r.out}</b> (sample delivery zone). Next-day orders close at 7 PM.`];
    if (r.s === 'ext') return ['mid', `<b>${r.out}</b> is outside our core area, but extended delivery may be possible. <a class="link" href="frozen.html#extended">Send an extended-delivery enquiry</a> or choose collection.`];
    return ['no', `<b>${r.out}</b> looks outside our delivery range. Collection in Solihull is available — or <a class="link" href="${DL.waLink('Hi DesiLicious, do you deliver to ' + r.out + '?')}" target="_blank" rel="noopener">ask us on WhatsApp</a>.`];
  };
  function bindPC() {
    $$('.pc-form').forEach(f => {
      const inp = $('input', f), res = f.parentElement.querySelector('.pc-res');
      const saved = DL.store.get('dl_pc', ''); if (saved && !inp.value) inp.value = saved;
      f.addEventListener('submit', e => {
        e.preventDefault(); const r = DL.checkPostcode(inp.value), m = DL.pcMessage(r);
        res.className = 'pc-res ' + m[0]; res.innerHTML = m[1];
        if (r.s !== 'bad') { DL.store.set('dl_pc', inp.value.toUpperCase()); DL.store.set('dl_pc_status', r.s); }
      });
    });
  }

  /* ---------- generic UI: tabs, reveal, forms ---------- */
  DL.validate = function (form) {
    let ok = true, first = null;
    $$('.f', form).forEach(f => {
      const i = $('input,select,textarea', f); if (!i || i.type === 'checkbox') return;
      let msg = '';
      const v = i.value.trim();
      if (i.required && !v) msg = 'This field is required.';
      else if (v && i.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) msg = 'Enter a valid email address.';
      else if (v && i.type === 'tel' && !/^(\+?44|0)\s?\d[\d\s]{8,12}$/.test(v)) msg = 'Enter a valid UK phone number.';
      else if (v && i.dataset.postcode !== undefined && DL.checkPostcode(v).s === 'bad') msg = 'Enter a valid UK postcode.';
      else if (v && i.type === 'number' && (+v < +(i.min || 0))) msg = 'Minimum is ' + i.min + '.';
      f.classList.toggle('err', !!msg);
      let em = $('.em', f); if (!em) { em = document.createElement('span'); em.className = 'em'; f.appendChild(em); } em.textContent = msg;
      if (msg) { ok = false; if (!first) first = i; }
    });
    if (first) first.focus();
    return ok;
  };
  DL.bindTabs = function (root, cb) {
    const tabs = $$('[role=tab]', root);
    tabs.forEach(t => t.addEventListener('click', () => {
      tabs.forEach(x => x.setAttribute('aria-selected', x === t));
      $$('.tabpanel', root).forEach(p => p.hidden = p.id !== t.getAttribute('aria-controls'));
      if (cb) cb(t);
    }));
  };
  function reveal() {
    const els = $$('.reveal'); if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    els.forEach(e => io.observe(e));
  }
  DL.reveal = reveal;
  DL.faqHTML = (list) => list.map(f => `<details><summary>${DL.esc(f.q)}</summary><div class="ans">${DL.esc(f.a)}</div></details>`).join('');

  /* ---------- boot ---------- */
  function boot() {
    layout(); bindPC(); renderCart();
    $$('[data-wa]').forEach(el => el.href = DL.waLink(el.dataset.wa || undefined));
    $$('[data-art]').forEach(el => { try { el.innerHTML = DL.art(JSON.parse(el.dataset.art), el.dataset.id || 'x'); } catch (e) { } }); tickDeadlines(); setInterval(tickDeadlines, 1000);
    document.dispatchEvent(new CustomEvent('dl:ready'));
    reveal();
  }
  DL.boot = boot;
})();
