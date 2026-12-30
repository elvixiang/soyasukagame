// Panel kerja Bar dan Send Off
import { sfx } from '../audio/sound.js';
import { h, no3, wide } from './dom.js';
import { useSound } from '../audio/cues.js';
import { STATIONS, STATION_SETS } from '../data/recipes.js';
export class Work {
  constructor(ui) {
    this.ui = ui;
    addEventListener('keydown', (e) => {
      if (e.code === 'Space' && this.press && !e.repeat) {
        e.preventDefault();
        this.press();
      }
    });
    addEventListener('keyup', (e) => {
      if (e.code === 'Space' && this.release) this.release();
    });
    const up = () => this.release?.();
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);
  }
  get el() {
    return this.ui.$('#work');
  }
  get open() {
    return !this.el.hidden;
  }
  reset() {
    this.press = this.release = this.tick = null;
    this.el.hidden = true;
    document.body.classList.remove('working');
  }
  render() {
    const s = this.ui.sim;
    this.press = this.release = this.tick = null;
    if (s?.make) this.#make(s.make);
    else if (s?.check) this.#check(s.check);
    else {
      this.reset();
      return;
    }
    this.el.hidden = false;
    document.body.classList.add('working');
  }
  #pic(it, take = false) {
    return `<img alt="" src="${this.ui.view.thumb(it, take)}">`;
  }
  // ---------- Bar ----------
  #make(m) {
    const M = this.ui.menu,
      s = this.ui.sim,
      q = s.task,
      it = m.k.it,
      kind = it.kind === 'drink' ? 'drink' : it.kind === 'dessert' ? 'dessert' : 'bowl',
      e = this.el,
      isi = M.isi(it);
    e.ht = `<header><div class="pic">${this.#pic(it, m.o.takeaway)}</div><div><small class="who"></small><h3>${M.nameOf(it)}</h3></div></header><div class="isi">${isi.map((t) => `<span>${t}</span>`).join('')}</div><ol>${m.steps.map((x, i) => `<li data-n="${i + 1}" class="${i < m.i ? 'ok' : i === m.i ? 'on' : ''}">${x.label}</li>`).join('')}</ol><div class="act"></div><footer><button class="btn alt" ${m.i && m.phase === 'choose' ? '' : 'disabled'}>Ulang dari awal</button></footer>`;
    e.querySelector('footer button').onclick = () => {
      sfx.tap();
      s.remake();
    };
    this.label();
    const a = e.querySelector('.act');
    e.querySelector('li.on')?.scrollIntoView?.({ block: 'nearest' });
    if (m.phase === 'choose') {
      a.append(h('<p>Pakai yang mana?</p>'));
      const g = h('<div class="opts st"></div>');
      for (const id of STATION_SETS[kind]) {
        const b = h(`<button class="opt" data-st="${id}">${STATIONS[id].name}</button>`);
        b.onclick = () => this.go(id);
        g.append(b);
      }
      a.append(g);
      this.tick = () => {
        const hint = s.sec - m.since > this.ui.cfg.bar.hintAfter;
        g.querySelector(`[data-st=${q.st}]`).classList.toggle('hint', hint);
      };
    } else if (m.phase === 'walk') a.append(h(`<p>Menuju ${STATIONS[q.st].name}...</p>`));
    else if (m.phase === 'auto') {
      const b = h(`<div><p>${q.label}...</p><div class="bar"><i></i></div></div>`);
      a.append(b);
      this.tick = () => wide(b.querySelector('i'), 1 - m.left / q.sec);
    } else if (q.act === 'choice') this.#choice(a, q);
    else if (q.act === 'tap') this.#tap(a, q);
    else this.#hold(a, q);
  }
  label() {
    const o = this.ui.sim.make?.o,
      e = this.el.querySelector('.who');
    if (o && e) e.tt = o.state === 'draft' ? `Cicilan untuk ${o.customer.name}` : `Nomor ${no3(o.no)}`;
  }
  go(id) {
    const s = this.ui.sim;
    if (!s.make || s.make.phase !== 'choose') return;
    if (s.useStation(id)) sfx.tap();
    else {
      sfx.bad();
      const b = this.el.querySelector(`[data-st=${id}]`);
      b?.classList.remove('no');
      void b?.offsetWidth;
      b?.classList.add('no');
    }
  }
  #choice(a, q) {
    const s = this.ui.sim,
      on = new Set();
    a.append(h(`<p>${q.label}</p>`));
    const g = h('<div class="opts"></div>');
    a.append(g);
    let ok;
    if (q.multi) {
      ok = h('<button class="btn wide" disabled>Selesai topping</button>');
      ok.onclick = () => {
        sfx.tap();
        s.act([...on]);
      };
      a.append(ok);
    }
    for (const o of q.options) {
      const b = h(`<button class="opt" data-o="${o.id}">${o.t}</button>`);
      b.onclick = () => {
        useSound(q);
        if (!q.multi) return void s.act(o.id);
        on.has(o.id) ? on.delete(o.id) : on.add(o.id);
        b.classList.toggle('on', on.has(o.id));
        ok.disabled = !on.size;
      };
      g.append(b);
    }
  }
  #hold(a, q) {
    const s = this.ui.sim,
      B = this.ui.cfg.bar,
      fill = q.act === 'fill',
      T = fill ? B.fillSeconds : B.holdSeconds;
    let t0 = 0,
      done = false;
    const v = () => Math.min(1, (performance.now() - t0) / 1000 / T);
    const w = h(
        `<div class="hold ${fill ? 'fill' : ''}"><p>${q.label}. ${fill ? 'Tahan tombol, lepas di area hijau.' : 'Tahan sampai penuh.'}</p><div class="meter">${fill ? `<b style="left:${(B.fillTarget - B.fillBand) * 100}%;width:${B.fillBand * 200}%"></b>` : ''}<i></i></div><button class="btn wide">Tahan</button></div>`,
      ),
      i = w.querySelector('i');
    a.append(w);
    const end = (x) => {
      if (done) return;
      done = true;
      this.press = this.release = this.tick = null;
      s.act(x);
    };
    this.press = () => {
      if (!t0) {
        t0 = performance.now();
        useSound(q);
      }
    };
    w.querySelector('button').onpointerdown = (e) => {
      e.preventDefault();
      this.press?.();
    };
    this.release = () => {
      if (!t0) return;
      const x = v();
      if (fill) {
        if (x < 0.12) {
          t0 = 0;
          i.style.width = 0;
          return;
        }
        end(x);
      } else if (x < 1) {
        t0 = 0;
        i.style.width = 0;
      }
    };
    this.tick = () => {
      if (!t0) return;
      const x = v();
      i.style.width = x * 100 + '%';
      if (x >= 1) end(1);
    };
  }
  #tap(a, q) {
    const s = this.ui.sim,
      [lo, hi] = this.ui.cfg.bar.shake;
    let n = 0,
      last = 0,
      done = false;
    const w = h(`<div class="tap"><p>${q.label}</p><div class="dots">${'<i></i>'.repeat(hi)}</div><button class="btn wide">Shake</button></div>`),
      d = w.querySelectorAll('.dots i');
    a.append(w);
    this.press = () => {
      if (done) return;
      n++;
      last = performance.now();
      sfx.shake();
      d[Math.min(n, hi) - 1].classList.add(n > hi ? 'over' : 'on');
      w.querySelector('button').tt = n < lo ? 'Shake lagi' : 'Cukup';
    };
    w.querySelector('button').onpointerdown = (e) => {
      e.preventDefault();
      this.press?.();
    };
    this.tick = () => {
      if (n >= lo && performance.now() - last > 650) {
        done = true;
        this.press = this.tick = null;
        s.act(n);
      }
    };
  }
  // ---------- Send Off ----------
  #check(c) {
    const s = this.ui.sim,
      M = this.ui.menu,
      o = c.o,
      e = this.el,
      list = (a) => a.map((t) => `<span>${t}</span>`).join('');
    e.ht = `<header><div><small>Cek pesanan</small><h3>Nomor ${no3(o.no)}</h3></div><em class="${o.takeaway ? 'ta' : ''}">${o.takeaway ? 'Take Away' : 'Dine In'}</em></header><p class="note">Bandingkan tiket dengan isi tray. Tandai yang salah.</p><div class="rows"></div><div class="act"></div><footer><button class="btn alt">Tutup</button></footer>`;
    const R = e.querySelector('.rows');
    for (const k of o.items) {
      const made = k.made || k.it,
        bad = c.bad.has(k),
        kol = (t, x) => `<div><small>${t}</small><b>${x.kind === 'set' || x.kind === 'diy' ? 'Bowl' : M.nameOf(x)}</b>${list(M.isi(x))}</div>`,
        r = h(
          `<div class="row${bad ? ' bad' : ''}"><div class="top"><div class="pic">${this.#pic(made, o.takeaway)}</div><b>${M.nameOf(k.it)}</b><button class="opt" aria-pressed="${bad}">${bad ? 'Batal' : 'Salah'}</button></div><div class="cmp">${kol('Tiket', k.it)}${kol('Di tray', made)}</div></div>`,
        );
      r.querySelector('button').onclick = () => {
        sfx.tap();
        s.mark(k);
      };
      R.append(r);
    }
    const a = e.querySelector('.act');
    if (c.bad.size) {
      const b = h(`<button class="btn wide">Kembalikan ${c.bad.size} item ke bar</button>`);
      b.onclick = () => {
        const n = c.bad.size,
          ok = s.sendBack();
        ok === n ? sfx.good() : sfx.bad();
        this.ui.toast(ok === n ? 'Tepat, item salah dibuat ulang' : 'Ada item yang sebenarnya sudah benar');
      };
      a.append(b);
    } else {
      const p = h('<p></p>'),
        g = h('<div class="opts two2"></div>');
      for (const [k, t] of [
        ['tray', 'Tray'],
        ['bag', 'Paper bag'],
      ]) {
        const b = h(`<button class="opt big">${t}</button>`);
        b.onclick = () => {
          sfx.tap();
          s.callOut(k);
        };
        g.append(b);
      }
      const f = h('<button class="btn wide" hidden></button>');
      f.onclick = () => {
        if (s.handOver()) sfx.tap();
      };
      a.append(p, g, f);
      this.tick = () => {
        const w = s.pickupBusy,
          q = s.orders.find((x) => x.byMe && x.state === 'called');
        f.hidden = !q || q.customer.path.length > 0;
        g.hidden = !f.hidden;
        if (!f.hidden) f.tt = `Serahkan nomor ${no3(q.no)} dulu`;
        g.querySelectorAll('button').forEach((b) => (b.disabled = w));
        p.tt = w ? 'Tunggu nomor sebelumnya diambil dulu.' : 'Semua sesuai? Pilih kemasan, lalu nomor dipanggil.';
      };
      this.tick();
    }
    e.querySelector('footer button').onclick = () => {
      sfx.tap();
      s.closeCheck();
    };
  }
}
