// Layar permainan: bar atas, tiket, layar kasir, label di atas kepala, dan penghubung ke panel lain.
import { sfx, sound } from '../audio/sound.js';
import { voice } from '../audio/voice.js';
import { i18n, tr } from './i18n.js';
import { board } from './board.js';
import { Work } from './work.js';
import { esc, h, no3, put, wide } from './dom.js';
import { icon } from './icons.js';
import { goWide, isFull, isPhone, onLayout, safe, size, stacked } from './layout.js';
import { Guide } from './guide.js';
import { openTitle } from './title.js';
import { openPause, openSettings } from './panels.js';
import { openReport } from './report.js';
import { STATIONS, STATION_SETS } from '../data/recipes.js';
import { makeSpeech, CREW } from '../data/speech.js';
import { rng } from '../sim/sim.js';

const small = () => stacked();
const POST = { cashier: 'kasir', bar: 'bar', sendoff: 'send off' };

export class UI {
  constructor(o) {
    Object.assign(this, o);
    this.el = document.getElementById('ui');
    this.tags = document.getElementById('tags');
    this.pool = new Map();
    this.bubs = new Map();
    this.floats = [];
    this.player = board.name;
    this.guide = new Guide(this);
    voice.rate = this.cfg.voice.rate;
    voice.version = this.cfg.version;
    this.#shell();
    this.work = new Work(this);
    addEventListener('keydown', (e) => this.#key(e));
    // Pindah tab saat bermain: game dijeda sendiri
    document.addEventListener('visibilitychange', () => {
      sound.sleep(document.hidden);
      if (document.hidden && this.sim && !this.sim.done) this.pause(true);
    });
    // Di HP, keluar dari layar penuh (misalnya tombol kembali tertekan) juga menjeda. Tombol Lanjut membuatnya penuh lagi
    let full = false;
    document.addEventListener('fullscreenchange', () => {
      if (full && !isFull() && isPhone() && this.sim && !this.sim.done) this.pause(true);
      full = isFull();
    });
  }
  $(s) {
    return this.el.querySelector(s);
  }
  #key(e) {
    const s = this.sim;
    if (!s || e.repeat || e.target.tagName === 'INPUT' || this.$('.cover')) return;
    if (e.code === 'Space') {
      if (s.issue && !s.issue.called) {
        e.preventDefault();
        this.#callSM();
      } else if (!s.current && s.atCounter && s.onPost) {
        e.preventDefault();
        this.#greet();
      }
    }
    const k = e.key.toLowerCase();
    if (k === 'p' || e.key === 'Escape') {
      const pop = this.$('.pop');
      if (e.key === 'Escape' && pop && !pop.hidden) pop.hidden = true;
      else this.pause(true);
    }
    if (k === 'g') this.$('#help button')?.click();
  }
  #shell() {
    const ctl = (a, i, t) => `<button data-a="${a}" class="icb" aria-label="${t}" title="${tr(t)}">${icon(i)}</button>`;
    this.el.ht = `
    <div id="hud" hidden><div><div class="clock"></div><small class="dy"></small></div><div class="rev"><small class="tg"></small><b class="rv"></b><div class="bar"><i></i></div></div><div><small>Transaksi</small><b class="tx"></b></div><div><small>Kepuasan</small><b class="sf"></b></div><div class="hidem"><small>Antre</small><b class="qu"></b></div><div class="stk" hidden>${icon('heart')}<b></b></div><div class="day" aria-hidden="true"><i></i></div></div>
    <div id="kds" hidden></div>
    <div id="ctl" hidden>${ctl('pause', 'pause', 'Jeda')}<button data-a="speed" class="icb" aria-label="Kecepatan"><b>1x</b></button>${ctl('view', 'view', 'Lihat dari depan')}${ctl('cam', 'reset', 'Kembalikan kamera')}${ctl('snd', 'sound', 'Suara')}${ctl('full', 'full', 'Layar penuh')}${ctl('set', 'gear', 'Pengaturan')}</div>
    <div id="cap" hidden><b></b><p></p></div><div id="help"></div><aside id="work" aria-label="Panel kerja" hidden></aside>
    <div id="alert" role="alertdialog" aria-label="Pelanggan komplain" hidden><div><b></b><span></span></div><button class="btn">Panggil SM</button><i></i></div>
    <div id="pitch" hidden><p></p><div></div></div>
    <aside id="pos" aria-label="Layar kasir"><header><span class="ham"><i></i><i></i><i></i></span><div><b class="st" translate="no"></b><small></small></div><time></time><em>Online</em></header>
      <div class="main"><div class="top"><button class="mode"></button><div class="info"><small>Info tambahan / nama customer</small><span></span></div></div>
        <section><nav></nav><div class="crumb"></div><div id="items"></div></section></div>
      <div class="side"><div class="acts"><button data-u="topping">Tawar topping</button><button data-u="drink">Tawar minuman</button></div>
        <div class="bill"><h4></h4><ul></ul><div class="sum"><span>Kuantitas</span><b class="q"></b><button class="tot"><span>TOTAL</span><b class="t"></b></button></div></div>
        <div class="foot"><button class="again">Tanya ulang</button><button class="clr">Kosongkan</button><button class="pay"></button></div></div>
      <div class="pop" hidden></div></aside>
    <div id="toast" role="status"></div>`;
    // Elemen yang disentuh tiap gambar dicari sekali saja
    this.q = Object.fromEntries(
      ['.clock', '.dy', '.rv', '.tx', '.sf', '.qu', '.stk', '#cap', '#alert', '#kds', '#pos', '#toast'].map((k) => [k.slice(1), this.$(k)]),
    );
    this.q.revbar = this.$('.rev .bar i');
    this.q.day = this.$('.day');
    this.q.time = this.$('#pos time');
    this.S = makeSpeech(this.menu, i18n.lang);
    voice.stop();
    voice.load();
    this.$('.again').onclick = () => {
      sfx.tap();
      this.sim.repeat();
    };
    this.$('.clr').onclick = () => {
      while (this.sim.cart.length) this.sim.removeAt(0);
    };
    this.$('.pay').onclick = this.$('.tot').onclick = () => this.#payment();
    this.$('.mode').onclick = () => this.#mode();
    this.el.querySelectorAll('[data-u]').forEach((b) => (b.onclick = () => this.sim.upsell(b.dataset.u)));
    const act = {
      pause: () => this.pause(true),
      speed: () => this.#speed(this.game.speed === 1 ? 2 : 1),
      cam: () => this.view.resetCam(),
      view: () => {
        this.front = !this.front;
        this.#cam();
      },
      snd: () => {
        if (!sound.toggle()) voice.stop();
        this.#snd();
      },
      full: goWide,
      set: () => {
        this.pause(true);
        openSettings(this);
      },
    };
    this.el.querySelectorAll('[data-a]').forEach(
      (b) =>
        (b.onclick = () => {
          sfx.tap();
          act[b.dataset.a](b);
          b.blur();
        }),
    );
    this.#snd();
    this.q.kds.onclick = (e) => {
      const b = e.target.closest('button'),
        s = this.sim;
      if (!b) return;
      sfx.tap();
      if (b.dataset.k) {
        const k = [s.draft, ...s.orders]
          .filter(Boolean)
          .flatMap((o) => o.items)
          .find((q) => q.key === b.dataset.k);
        if (k) s.claim(k);
      } else s.openCheck(s.orders.find((o) => o.no === +b.dataset.o));
    };
    this.$('#alert .btn').onclick = () => this.#callSM();
  }
  relang() {
    this.#shell();
  }
  #snd() {
    const b = this.$('[data-a=snd]'),
      t = sound.on ? 'Matikan suara' : 'Nyalakan suara';
    b.innerHTML = icon(sound.on ? 'sound' : 'mute');
    b.title = tr(t);
    b.setAttribute('aria-label', tr(t));
    b.classList.toggle('off', !sound.on);
  }
  #cam() {
    const s = this.sim,
      m = s && (s.mode === 'greeting' || s.mode === 'toGreet') ? 'greet' : this.front ? 'front' : 'bar';
    if (this.view.mode !== m) {
      this.view.setMode(m);
      this.view.canvas.animate?.([{ opacity: 0.25 }, { opacity: 1 }], { duration: 380 });
    }
    const b = this.$('[data-a=view]'),
      t = this.front ? 'Lihat dari bar' : 'Lihat dari depan';
    b.title = tr(t);
    b.setAttribute('aria-label', tr(t));
    b.classList.toggle('on', !!this.front);
    b.hidden = m === 'greet';
  }
  // Tombol bantu: greeter, bantu pos lain, atau balik ke pos sendiri
  #help() {
    const s = this.sim,
      L = [],
      wait = s.taskAt(s.role),
      away = s.me.post !== s.role;
    if (s.mode === 'greeting')
      L.push([
        'greet',
        !wait ? `Balik ke ${POST[s.role]}` : s.role === 'cashier' ? `Ada ${wait} pelanggan, balik ke kasir` : `Ada tugas, balik ke ${POST[s.role]}`,
        wait,
      ]);
    else if (away && s.free) L.push(['home', wait ? `Ada tugas, balik ke ${POST[s.role]}` : `Balik ke ${POST[s.role]}`, wait]);
    else {
      if (s.canGreet) L.push(['greet', 'Jadi greeter']);
      for (const p of s.assists) L.push([p, `Bantu ${POST[p]} (${s.taskAt(p)})`]);
    }
    const key = L.join('|');
    if (key === this.hk) return;
    this.hk = key;
    const e = this.$('#help');
    e.ht = '';
    for (const [k, t, hot] of L) {
      const b = h(`<button class="btn${hot ? ' hot' : ''}">${t}</button>`);
      b.onclick = () => {
        sfx.hello();
        if (k === 'greet') s.mode === 'greeting' ? s.goWork() : s.goGreet();
        else s.goPost(k === 'home' ? s.role : k);
      };
      e.append(b);
    }
  }
  #callSM() {
    if (this.sim.callSM()) {
      sfx.tap();
      this.toast('SM datang membantu');
    }
  }
  #speed(v) {
    this.game.setSpeed(v);
    const b = this.$('[data-a=speed]');
    b.innerHTML = `<b>${v}x</b>`;
    b.classList.toggle('on', v === 2);
    b.title = tr(v === 2 ? 'Kembali ke kecepatan biasa' : 'Percepat dua kali');
  }
  pause(on) {
    if (!this.sim || this.sim.done || on === this.game.paused) return;
    this.game.setPaused(on);
    sound.hush(on);
    if (on) {
      voice.stop();
      this.work.release?.();
      openPause(this);
    } else for (const k of ['#settings', '#pause']) this.$(k)?.shut();
  }
  #greet() {
    sfx.hello();
    this.sim.greet();
  }
  toast(t) {
    const e = this.q.toast;
    e.tt = t;
    e.classList.add('on');
    clearTimeout(this.tt);
    this.tt = setTimeout(() => e.classList.remove('on'), 2600);
  }
  // Bagian layar yang tertutup panel, supaya kamera menggeser tokonya ke bagian yang kosong
  panelInset() {
    const t = this.$('#title .panel');
    if (t) return small() ? { x: 0, y: (size().h - t.offsetTop) * 0.87 } : { x: -t.offsetWidth, y: 0 };
    const g = this.$('#pitch');
    if (g && !g.hidden) return { x: 0, y: g.offsetHeight + 40 };
    if (this.work?.open) return small() ? { x: 0, y: size().h * 0.56 } : { x: this.work.el.offsetWidth + 14 + safe.r, y: 0 };
    const p = this.q.pos;
    if (!p.classList.contains('open')) return { x: 0, y: 0 };
    return small() ? { x: 0, y: p.offsetHeight } : { x: p.offsetWidth + 14 + safe.r, y: 0 };
  }
  targetOf(mall, day) {
    return { ...this.cfg.days[day], ...this.cfg.malls?.[mall]?.[day] }.target;
  }
  title() {
    this.sim = null;
    for (const s of ['#hud', '#kds', '#ctl']) this.$(s).hidden = true;
    openTitle(this);
  }
  play() {
    const S = this.settings;
    this.game.start({ mall: S.get('mall'), day: S.get('day'), role: S.get('role'), avatar: S.get('avatar'), name: this.player });
  }
  // Kembali ke layar awal dari jeda atau laporan
  home() {
    this.el.querySelectorAll('.cover').forEach((c) => (c.shut ? c.shut() : c.remove()));
    this.guide.stop();
    this.work.reset();
    voice.stop();
    this.#pos(null);
    for (const q of ['#alert', '#pitch', '#cap']) this.$(q).hidden = true;
    this.$('#help').ht = '';
    this.game.setPaused(false);
    sound.hush(false);
    this.game.showcase(this.settings.get('mall'));
    this.title();
  }
  attach(sim) {
    this.sim = sim;
    this.parts = { wait: 0, accuracy: 0, quality: 0, service: 0, n: 0 };
    for (const s of ['#hud', '#kds', '#ctl']) this.$(s).hidden = false;
    this.#speed(1);
    this.pool.forEach((e) => e.remove());
    this.pool.clear();
    this.floats.forEach((f) => f.e.remove());
    this.floats = [];
    this.pops = [];
    this.bubs.clear();
    this.later = [];
    this.chatAt = performance.now() + 9000;
    this.warned = false;
    this.heard = null;
    this.front = false;
    this.serving = null;
    this.kk = null;
    this.hk = null;
    this.hudAt = 0;
    this.$('#help').ht = '';
    this.work.reset();
    for (const q of ['#alert', '#pitch']) this.$(q).hidden = true;
    this.#cam();
    this.#pos(null);
    this.$('.tg').tt = 'Target ' + this.rp(sim.targetRevenue);
    this.$('#pos .st').textContent = sim.map.store;
    this.q.stk.hidden = true;
    // Garis hari: bagian yang lebih tebal warnanya adalah jam ramai
    const { open, close } = this.cfg,
      at = (m) => (((m - open) / (close - open)) * 100).toFixed(1) + '%';
    this.q.day.style.setProperty(
      '--rush',
      sim.rushHours.length
        ? `linear-gradient(90deg,${sim.rushHours.map(([a, b]) => `transparent ${at(a)},var(--rushc) ${at(a)} ${at(b)},transparent ${at(b)}`).join(',')})`
        : 'none',
    );
    this.guide.start();
    const W = () => this.work.render();
    sim
      .on('make', W)
      .on('check', W)
      .on('post', (p) => {
        if (p !== sim.role) this.toast({ cashier: 'Kamu bantu di kasir', bar: 'Kamu bantu di bar', sendoff: 'Kamu bantu di send off' }[p]);
      })
      .on('slip', (id) => this.toast(`Belum saatnya pakai ${STATIONS[id].name}`))
      .on('rush', (on) => {
        if (on) this.toast('Jam ramai mulai, siap-siap');
      })
      .on('streak', ({ n, had }) => {
        const k = this.q.stk;
        k.hidden = n < 2;
        if (n >= 2) {
          put(k.querySelector('b'), n + 'x');
          k.classList.remove('hit');
          void k.offsetWidth;
          k.classList.add('hit');
        } else if (had >= 3) this.toast(`Beruntun ${had}x putus, mulai lagi`);
        if (n >= 3 && n % 5 === 0) this.toast(`${n} pelanggan puas beruntun`);
      })
      .on('call', (o) => {
        const s = o.byMe ? sim.me : sim.staff[1],
          fem = this.view.actors.get(s.id)?.fem,
          c = o.customer;
        voice.say(this.S.call(o.no), { id: CREW.find((q) => q.fem === !!fem).id, polite: true, vol: 0.9 });
        if (o.byMe || this.#r(c)() < 0.35)
          this.later.push({
            at: performance.now() + 1900,
            f: () => c.state === 'called' && this.#line(c, 'called', { num: o.no, long: sim.sec - o.sec > 45 }, { polite: true }),
          });
      })
      .on('consolidated', (o) => sim.at('sendoff') && this.toast(`Nomor ${no3(o.no)} siap dicek`))
      .on('pos', (c) => {
        if (c) {
          const g = this.#order(c, !c.repeats);
          this.bubs.delete(c.id);
          voice.say(g, { id: this.#v(c).id, seed: c.look, vol: c.by === sim.me ? 1 : 0.85, tag: 'o' + c.id });
          this.heard = c;
          if (voice.failed && !this.warned) {
            this.warned = true;
            this.toast('Suara belum termuat, teks pesanan tetap tampil');
          }
        } else if (this.serving) voice.stop();
        if (!c || c.by === sim.me) this.#pos(c);
      })
      .on('void', (o) => this.toast(`${o.customer.name} batal pesan`))
      .on('cart', () => sim.serving && this.#cart())
      .on('upsell', (u) => {
        if (!sim.serving) return;
        this.#line(sim.current, u.ok ? 'upsell.yes' : 'upsell.no');
        if (u.ok) this.toast(`Pelanggan setuju: ${u.text}`);
        this.el.querySelectorAll('[data-u]').forEach((b) => (b.disabled = true));
      })
      .on('mode', (m) => {
        this.#cam();
        if (m === 'greeting') this.toast('Klik orang yang lewat untuk menyapa');
      })
      .on('complaint', (i) => {
        this.q.toast.classList.remove('on');
        const c = i.c,
          g = this.S.complain(this.#v(c), i.o, c, this.#r(c), this.#cf(sim.staff[1]));
        this.#talk(c, g, { sec: 60, polite: this.#ordering() });
        i.say = this.S.text(g);
      })
      .on('talk', (p) => {
        this.q.toast.classList.remove('on');
        if (p) this.#talk(p, this.S.line(this.#v(p), 'passerby.looking.' + p.need.k, this.#r(p), { crewFem: this.#cf(sim.me) }), { sec: 9 });
        else voice.stop();
        this.#pitch(p);
      })
      .on('pitch', ({ ok, p, match }) => {
        this.$('#pitch').hidden = true;
        const w = ok ? sim.customers.find((c) => c.look === p.look) : p;
        this.bubs.delete(p.id);
        if (w) this.#line(w, ok ? 'passerby.yes' : 'passerby.no', { need: p.need.k });
        this.toast(ok ? 'Berhasil, dia mampir ke kasir' : match ? 'Belum tertarik kali ini' : 'Kurang pas dengan yang dia cari');
      })
      .on('issueEnd', (i) => {
        this.#line(i.c, i.ok ? 'smResolved' : 'smTooLate', {}, { polite: this.#ordering() });
        this.toast(i.ok ? 'SM menyelesaikan komplain, pelanggan tenang lagi' : 'Komplain tidak tertangani, pelanggan pergi kecewa');
      })
      .on('paid', (o) => {
        if (sim.make?.o === o) this.work.label();
        this.#float(o.customer, `+${this.rp(o.total)}`);
        this.toast(`Nomor ${no3(o.no)} dicetak, ${this.rp(o.total)} via ${o.pay}`);
      })
      .on('recheck', (o) => this.toast(`Send off menemukan item salah di nomor ${no3(o.no)}, dibuat ulang`))
      .on('lost', (c) => {
        this.toast('Satu pelanggan pergi karena antre terlalu lama');
        if (c.arrived) this.#line(c, 'smTooLate', {}, { polite: true });
      })
      .on(
        'leaveSeat',
        (c) =>
          this.#r(c)() < 0.6 &&
          this.#line(
            c,
            c.sat >= 80 ? 'feedback.good' : 'feedback.ok',
            { dine: true, long: c.parts.wait < 0.75, drink: c.order.items.some((k) => k.it.kind === 'drink') },
            { polite: true, vol: 0.55 },
          ),
      )
      .on('received', ({ c, o }) => {
        for (const k in c.parts) this.parts[k] += c.parts[k];
        this.parts.n++;
        this.pops.push({ c, until: performance.now() + 3200 });
        const it = o.items.map((k) => k.made || k.it);
        if (!c.complaint && this.#r(c)() < 0.8)
          this.#line(
            c,
            c.mood < 0 ? 'feedback.bad' : 'pickupThanks',
            {
              bowl: !o.takeaway && it.some((k) => this.menu.look(k)),
              daifuku: it.some((k) => k.id === 'daifuku'),
              long: c.parts.wait < 0.6,
              warm: c.parts.quality < 0.7 && it.some((k) => k.kind === 'drink' && k.ice !== 'HOT'),
            },
            { polite: true, vol: 0.8 },
          );
      })
      .on('end', (r) => {
        this.guide.stop();
        setTimeout(() => {
          if (this.sim !== sim) return;
          this.q.toast.classList.remove('on');
          voice.stop();
          openReport(this, r);
        }, 2200);
      });
  }
  // Angka yang melayang naik dari pelanggan
  #float(c, t) {
    const e = document.createElement('div');
    e.className = 'float';
    e.innerHTML = `<span translate="no">${t}</span>`;
    this.tags.append(e);
    const f = { e, x: c.x, z: c.z };
    this.floats.push(f);
    setTimeout(() => {
      e.remove();
      this.floats.splice(this.floats.indexOf(f), 1);
    }, 1500);
  }
  #pitch(p) {
    const e = this.$('#pitch');
    e.hidden = !p;
    if (!p) return;
    e.querySelector('p').textContent = `“${this.bubs.get(p.id)?.text || ''}”`;
    const d = e.querySelector('div'),
      A = this.cfg.greeter.pitches,
      r = this.#r(p),
      mix = (L) =>
        L.map((x) => [r(), x])
          .sort((x, y) => x[0] - y[0])
          .map((x) => x[1]),
      hit = A.find((o) => o.id === p.need.pitch);
    d.ht = '';
    // Tiga tawaran: satu yang pas dengan yang dia cari, dua lainnya acak
    for (const o of mix([...(hit ? [hit] : []), ...mix(A.filter((q) => q !== hit))].slice(0, 3))) {
      const M = this.menu,
        it = o.item === 'cheapest' ? [...M.sets, ...M.drinks, ...M.desserts].sort((x, y) => x.price - y.price)[0] : M.by[o.item],
        b = h(
          `<button class="it2"><b>${o.label}</b><span>${it ? o.say.replace('{item}', it.label).replace('{price}', this.rp(it.price)) : o.say}</span></button>`,
        );
      b.onclick = () => {
        sfx.tap();
        this.sim.pitch(o.id);
      };
      d.append(b);
    }
  }
  // ---------- layar kasir, mengikuti susunan ESB POSLite ----------
  #pos(c) {
    const p = this.$('#pos');
    p.classList.toggle('open', !!c);
    document.body.classList.toggle('serving', !!c);
    if (!c) {
      this.serving = null;
      return;
    }
    if (this.serving !== c) {
      this.serving = c;
      this.cat = 'favorit';
      this.$('.pop').hidden = true;
      this.$('.info span').tt = c.name;
      p.querySelector('header small').tt = `Kasir ${this.player} | Shift Open`;
      this.$('nav').ht = '';
      for (const [k, n] of [
        ['favorit', 'Favorit'],
        ['main', 'Main'],
        ['drink', 'Drink'],
        ['dessert', 'Dessert'],
        ['topping', 'Topping'],
      ]) {
        const b = h(`<button data-c="${k}">${n}</button>`);
        b.onclick = () => {
          sfx.tap();
          this.cat = k;
          this.#items();
        };
        this.$('nav').append(b);
      }
    }
    this.#items();
    this.#cart();
  }
  // ---------- ucapan pelanggan ----------
  #r(a) {
    return (a.rr ||= rng((a.look ^ 0x5bd1) >>> 0));
  }
  #v(a) {
    return a.vo?.lang === i18n.lang ? a.vo : (a.vo = { lang: i18n.lang, ...this.S.voiceOf(this.view.isFem(a.look), a.look) });
  }
  #ordering() {
    const c = this.sim.current;
    return !!c && voice.speaking('o' + c.id);
  } // pesanan yang sedang disebutkan tidak boleh terpotong
  #cf(s) {
    return this.view.actors.get(s?.id)?.fem ?? true;
  }
  // Tanya ulang memakai kalimat yang sama tanpa sapaan, kecuali pesanannya berubah karena tawaran
  #order(c, hello) {
    const k = i18n.lang + JSON.stringify(c.wanted);
    c.askedBag ??= c.takeaway;
    if (c.sp?.k !== k)
      c.sp = { k, g: this.S.order(this.#v(c), c, { r: this.#r(c), crewFem: this.#cf(c.by), t: this.sim.t, q: this.sim.queue.length, hello }) };
    else if (!hello) c.sp.g = c.sp.g.filter((x) => !x.hello);
    c.sp.text = this.S.text(c.sp.g);
    return c.sp.g;
  }
  #speech(c) {
    if (!c.sp) this.#order(c, !c.repeats);
    return `“${c.sp.text}”`;
  }
  #talk(a, g, { polite = false, vol = 1, sec = 0 } = {}) {
    if (!g) return null;
    const text = this.S.text(g);
    this.bubs.set(a.id, { a, text, n: (this.bn = (this.bn || 0) + 1), until: performance.now() + (sec ? sec * 1000 : 1500 + text.length * 62) });
    voice.say(g, { id: this.#v(a).id, seed: a.look, polite, vol });
    return text;
  }
  #line(a, path, x = {}, o = {}) {
    return this.#talk(a, this.S.line(this.#v(a), path, this.#r(a), { crewFem: this.#cf(a.by || a.order?.customer?.by || this.sim.me), ...x }), o);
  }
  // Celetukan pelanggan yang menunggu, hanya saat tidak ada yang sedang bicara
  #chat(now) {
    const s = this.sim;
    for (const l of this.later.filter((q) => q.at <= now)) l.f();
    this.later = this.later.filter((q) => q.at > now);
    if (now < this.chatAt) return;
    this.chatAt = now + 2500;
    if (voice.busy || s.current || s.issue || s.talkTo || s.mode === 'greeting') return;
    const L = s.customers.filter((c) => c.state === 'waiting' && !c.path.length && c.prepSec > 6 && !(c.chat > 1));
    if (!L.length) return;
    const c = L[Math.floor(Math.random() * L.length)];
    c.chat = (c.chat || 0) + 1;
    this.chatAt = now + 9000 + Math.random() * 6000;
    this.#line(c, 'waiting', { num: c.order.no, long: c.patience < 72, q: s.queue.length + L.length }, { polite: true, vol: 0.6 });
  }
  #items() {
    const M = this.menu,
      b = this.$('#items'),
      s = this.sim;
    this.el.querySelectorAll('[data-c]').forEach((x) => x.classList.toggle('on', x.dataset.c === this.cat));
    b.ht = '';
    b.scrollTop = 0;
    const pick = !s.diningType;
    this.$('#pos section').classList.toggle('pick', pick);
    if (pick) {
      this.$('.crumb').ht = '<b>Pilih mode transaksi dulu</b>';
      const g = h('<div class="two"></div>');
      for (const [k, n] of [
        ['dinein', 'Dine In'],
        ['takeaway', 'Take Away'],
      ]) {
        const e = h(`<button>${n}</button>`);
        e.onclick = () => {
          sfx.tap();
          s.setDining(k);
          this.#items();
        };
        g.append(e);
      }
      b.append(g);
      return;
    }
    const DB = { bowl: 1, label: 'DESSERT BOWL', price: 0, id: 'diy' };
    const L = {
      favorit: [M.by.harmony, M.by.midnight, DB, M.by.original, M.by.matcha, M.by.cheesecake, M.by.daifuku],
      main: [...M.sets, DB],
      drink: M.drinks,
      dessert: M.desserts,
      topping: M.toppings,
    }[this.cat];
    this.$('.crumb').ht = `Pilih Kategori <i>›</i> <b>${this.$(`[data-c=${this.cat}]`).textContent}</b>`;
    for (const x of L) {
      const e = h(`<button class="tile"><b>${x.label}</b><span>${x.bowl ? 'Pilih isi' : this.rp(x.price)}</span></button>`);
      e.onclick = () => {
        sfx.tap();
        if (x.bowl) this.#bowl();
        else if (x.group === 'drinks') this.#drink(x);
        else if (x.group === 'toppings') {
          const t = [...s.cart].reverse().find((i) => i.kind === 'set' || i.kind === 'diy');
          if (t) {
            (t.extra ||= []).push(x.id);
            this.#cart();
          } else this.toast('Topping ditambahkan ke bowl, masukkan bowl dulu');
        } else s.add({ kind: x.group === 'sets' ? 'set' : 'dessert', id: x.id });
      };
      b.append(e);
    }
  }
  #pop(title, body, foot) {
    const p = this.$('.pop');
    p.hidden = false;
    p.ht = '';
    const e = h(
      `<div><h4><span>${title}</span><button class="again">Tanya ulang</button><button class="x" aria-label="Tutup">×</button></h4><div class="in"></div></div>`,
    );
    const q = e.querySelectorAll('h4 button');
    q[0].onclick = () => {
      sfx.tap();
      this.sim.repeat();
    };
    q[1].onclick = () => (p.hidden = true);
    e.querySelector('.in').append(...body);
    if (foot) e.append(foot);
    p.append(e);
  }
  #choices(list, on, f) {
    const g = h('<div class="opts"></div>');
    for (const [id, n, pr] of list) {
      const e = h(`<button class="opt${on(id) ? ' on' : ''}" aria-pressed="${on(id)}">${n}${pr ? `<small>+${i18n.num(pr)}</small>` : ''}</button>`);
      e.onclick = () => {
        sfx.tap();
        f(id);
      };
      g.append(e);
    }
    return g;
  }
  #bowl(d = { toppings: [] }) {
    const M = this.menu,
      re = () => {
        const y = this.$('.pop .in')?.scrollTop || 0;
        this.#bowl(d);
        this.$('.pop .in').scrollTop = y;
      },
      m = (a) => a.map((x) => [x.id, x.label, x.price]),
      sec = (t) => h(`<h5>${t}</h5>`),
      ok = d.base && d.syrup && d.toppings.length >= M.diy.minToppings,
      f = h(
        `<button class="go" ${ok ? '' : 'disabled'}>${ok ? 'Terapkan | ' + this.rp(M.priceOf({ kind: 'diy', ...d })) : `Pilih base, min. ${M.diy.minToppings} topping, dan syrup`}</button>`,
      );
    f.onclick = () => {
      this.$('.pop').hidden = true;
      this.sim.add({ kind: 'diy', base: d.base, toppings: [...d.toppings], syrup: d.syrup });
    };
    this.#pop(
      'DESSERT BOWL',
      [
        sec('Base'),
        this.#choices(
          m(M.bases),
          (i) => d.base === i,
          (i) => {
            d.base = i;
            re();
          },
        ),
        sec('Topping'),
        this.#choices(
          m(M.toppings),
          (i) => d.toppings.includes(i),
          (i) => {
            if (d.toppings.includes(i)) d.toppings = d.toppings.filter((t) => t !== i);
            else if (d.toppings.length < M.diy.maxToppings) d.toppings.push(i);
            re();
          },
        ),
        sec('Syrup'),
        this.#choices(
          m(M.syrups),
          (i) => d.syrup === i,
          (i) => {
            d.syrup = i;
            re();
          },
        ),
      ],
      f,
    );
  }
  #drink(x, d = { sugar: '100% SUGAR', ice: '100% ICE' }) {
    const O = this.menu.drinkOptions,
      l = (a) => a.map((t) => [t, t]),
      f = h(`<button class="go">Terapkan | ${this.rp(x.price)}</button>`);
    f.onclick = () => {
      this.$('.pop').hidden = true;
      this.sim.add({ kind: 'drink', id: x.id, ...d });
    };
    this.#pop(
      x.label,
      [
        h('<h5>Sugar</h5>'),
        this.#choices(
          l(O.sugar),
          (i) => d.sugar === i,
          (i) => this.#drink(x, { ...d, sugar: i }),
        ),
        h('<h5>Ice</h5>'),
        this.#choices(
          l(O.ice),
          (i) => d.ice === i,
          (i) => this.#drink(x, { ...d, ice: i }),
        ),
      ],
      f,
    );
  }
  #mode() {
    sfx.tap();
    this.#pop('Mode Transaksi', [
      this.#choices(
        [
          ['dinein', 'Dine In'],
          ['takeaway', 'Take Away'],
        ],
        (i) => this.sim.diningType === i,
        (i) => {
          this.sim.setDining(i);
          this.$('.pop').hidden = true;
          this.#items();
        },
      ),
    ]);
  }
  #payment() {
    const s = this.sim,
      c = s.current;
    if (!c || !s.cart.length || !s.diningType) return;
    sfx.tap();
    const key = c.pay.toLowerCase(),
      said = (c.paySaid ||= this.#line(c, 'pay.' + key)),
      n = h('<p class="quo" translate="no"></p>'),
      g = h('<div class="two"></div>');
    for (const i of this.cfg.paymentMethods) {
      n.textContent = `“${said}”`;
      const b = h(`<button>${i}</button>`);
      b.onclick = () => {
        if (i !== c.pay) {
          sfx.tap();
          n.textContent = `“${this.#line(c, 'pay.wrongMethod', { pay: c.pay })}”`;
          return;
        }
        this.$('.pop').hidden = true;
        s.pay();
      };
      g.append(b);
    }
    this.#pop(`Pembayaran | ${this.rp(s.cartTotal)}`, [n, g]);
  }
  #cart() {
    const s = this.sim,
      M = this.menu,
      u = this.$('.bill ul');
    u.ht = s.cart.length ? '' : '<li class="none">Belum ada pesanan</li>';
    s.cart.forEach((it, i) => {
      const e = h(
        `<li><i>1</i><div><p><b>${M.nameOf(it)}</b><span>${this.rp(M.baseOf(it))}</span></p>${M.partsOf(it)
          .map((p) => `<small>+ ${p.t}<span>${p.price ? '+' + i18n.num(p.price) : ''}</span></small>`)
          .join('')}</div><button aria-label="Hapus ${M.nameOf(it)}">×</button></li>`,
      );
      e.querySelector('button').onclick = () => {
        sfx.tap();
        s.removeAt(i);
      };
      u.append(e);
    });
    u.scrollTop = 1e4;
    const d = { dinein: 'Dine In', takeaway: 'Take Away' }[s.diningType];
    this.$('.mode').tt = d || 'Mode Transaksi';
    this.$('.mode').classList.toggle('set', !!d);
    this.$('.bill h4').tt = d ? `${d} - ${this.serving?.name || ''}` : 'Mode transaksi belum dipilih';
    this.$('.sum .q').tt = s.cart.length;
    this.$('.sum .t').tt = this.rp(s.cartTotal);
    this.el
      .querySelectorAll('[data-u]')
      .forEach(
        (b) =>
          (b.disabled =
            !s.cart.length || s.current?.upsold || (b.dataset.u === 'topping' && !s.cart.some((i) => i.kind === 'set' || i.kind === 'diy'))),
      );
    const t = this.$('.pay');
    t.disabled = this.$('.tot').disabled = !s.cart.length;
    t.ht = `Bayar | <b>${this.rp(s.cartTotal)}</b>`;
  }
  // ---------- label di atas dunia 3D ----------
  #tag(id, html, cls) {
    let e = this.pool.get(id);
    if (!e) {
      e = document.createElement('div');
      e.className = 'tag';
      this.tags.append(e);
      this.pool.set(id, e);
    }
    if (e.dataset.k !== cls) {
      e.dataset.k = cls;
      e.ht = html;
      e.pat = e.querySelector('.pat i');
      e.fresh = true;
    }
    return e;
  }
  #pat(e, v) {
    wide(e.pat, v / 100);
    const c = v < 30 ? 'low' : v < 55 ? 'mid' : '';
    if (e.pat.className !== c) e.pat.className = c;
  }
  frame() {
    const s = this.sim;
    if (!s) {
      this.pool.forEach((e) => e.remove());
      this.pool.clear();
      return;
    }
    const seen = new Set(),
      sm = small(),
      { w: W, h: H } = size(),
      low = H <= 520 && !sm,
      // Di HP, tombol di atas kepala pelanggan tidak boleh tertutup kolom tiket di kiri
      side = low && !s.serving && !this.work.open && !this.q.kds.hidden && this.q.kds.childElementCount ? 204 : 0,
      panel = this.panelInset(),
      inset = panel.x,
      now = performance.now();
    // Lebar kolom yang tidak tertutup panel, dipakai balon ucapan
    const free = sm ? W : W - inset;
    if (free !== this.free) {
      this.free = free;
      document.body.style.setProperty('--free', free + 'px');
      this.pool.forEach((e) => (e.fresh = true));
    }
    const at = (id, x, y, z, html, cls) => {
      const e = this.#tag(id, html, cls),
        [qx, qy] = this.view.project(x, y, z);
      if (e.fresh) {
        e.w = e.offsetWidth;
        e.hh = e.offsetHeight;
        e.fresh = false;
      }
      const say = cls.startsWith('say'),
        btn = cls.startsWith('greet'),
        py = say
          ? sm
            ? H - (panel.y || H * 0.63) - 10
            : Math.max(e.hh + (low ? 68 : 104), low ? Math.min(H - 8, qy) : qy)
          : btn && low
            ? Math.min(H - 8, Math.max(e.hh + 66, qy))
            : qy,
        hw = e.w / 2 + 8,
        px =
          btn || say || cls.startsWith('bub')
            ? Math.min((btn || sm ? W - safe.r : W - inset) - hw, Math.max(hw + safe.l + (btn ? side : 0), qx))
            : qx,
        t = `translate(${px.toFixed(1)}px,${py.toFixed(1)}px) translate(-50%,-100%)`;
      if (e.t !== t) {
        e.t = t;
        e.style.transform = t;
      }
      seen.add(id);
      return e;
    };
    // Pesanan yang diterima kasir NPC tetap terbaca di mana pun pemain bekerja
    const hc = this.heard,
      live = hc && hc.by !== s.me && (s.current === hc || voice.speaking('o' + hc.id)),
      cap = !!live && (this.work.open || s.mode !== 'cashier' || s.current !== hc || sm),
      ce = this.q.cap;
    if (ce.hidden === cap) ce.hidden = !cap;
    if (cap && ce.dataset.c !== hc.id) {
      ce.dataset.c = hc.id;
      ce.querySelector('b').tt = `${hc.name}, di kasir`;
      ce.querySelector('p').textContent = this.#speech(hc);
    }
    if (!this.game.paused && !s.done) this.#chat(now);
    this.pops = this.pops.filter((p) => p.until > now);
    for (const f of this.floats) {
      const [x, y] = this.view.project(f.x, 1.95, f.z);
      f.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`;
    }
    for (const c of s.customers) {
      const pop = this.pops.find((p) => p.c === c);
      if (pop) {
        at(
          c.id,
          c.x,
          1.85,
          c.z,
          `<span class="num ${c.mood >= 0.9 ? 'good' : c.mood < 0 ? 'bad' : ''}">${c.complaint && c.mood < 0 ? 'Kecewa' : c.complaint ? 'Komplain beres' : c.mood >= 0.9 ? 'Semoga Suka' : 'Oke'}, ${c.sat}</span>`,
          'pop',
        );
        continue;
      }
      if (c === s.atCounter && !c.greeted && s.onPost && !s.issue) {
        const e = at(c.id, c.x, 2.18, c.z, '<button class="greet">Sambut pelanggan</button>', 'greet');
        e.firstChild.onclick = () => this.#greet();
      } else if (c === s.current && s.serving) {
        if (voice.speaking('o' + c.id) && !this.game.paused) c.speechUntil = Math.max(c.speechUntil, s.sec + 1.2);
        const bb = this.bubs.get(c.id),
          rep = bb && bb.until > now ? bb : null,
          on = !!rep || c.speechUntil > s.sec,
          e = at(
            c.id,
            c.x,
            2.0,
            c.z,
            `<div class="say${on ? '' : ' gone'}"><b>${c.name}</b>${on ? `<p translate="no">${rep ? `“${rep.text}”` : this.#speech(c)}</p>` : '<p>Sudah selesai menyebutkan pesanan.</p>'}<span class="pat"><i></i></span></div>`,
            'say' + on + c.repeats + (rep ? 'b' + rep.n : ''),
          );
        this.#pat(e, c.patience);
      } else if (c === s.current && !cap)
        at(c.id, c.x, 2.0, c.z, `<div class="say"><b>${c.name}</b><p translate="no">${this.#speech(c)}</p></div>`, 'say npc' + c.id);
      else if (c.state === 'complaint') at(c.id, c.x, 2.0, c.z, '<span class="num bad">Komplain</span>', 'cp');
      else if (c.state === 'called' && c.order.byMe && !c.path.length) {
        const e = at(c.id, c.x, 2.0, c.z, '<button class="greet">Serahkan pesanan</button>', 'greet give');
        e.firstChild.onclick = () => {
          if (s.handOver()) sfx.tap();
        };
      } else if (c.state === 'waiting' || c.state === 'called') {
        const e = at(
          c.id,
          c.x,
          1.72,
          c.z,
          `<span class="num${c.state === 'called' ? ' call' : ''}">${no3(c.order.no)}</span>${c.state === 'called' ? '' : '<span class="pat"><i></i></span>'}`,
          c.state,
        );
        if (e.pat) this.#pat(e, c.patience);
      } else if (c.state === 'queue') this.#pat(at(c.id, c.x, 1.72, c.z, '<span class="pat"><i></i></span>', 'q'), c.patience);
    }
    if (s.mode === 'greeting')
      for (const p of s.passers)
        if (p !== s.talkTo && s.canTalk(p)) {
          const e = at(p.id, p.x, 1.85, p.z, '<button class="greet sm">Sapa</button>', 'hi');
          e.firstChild.onclick = () => {
            sfx.hello();
            s.talk(p);
          };
        }
    for (const [id, b] of this.bubs) {
      const a = b.a;
      if (b.until < now || !(s.customers.includes(a) || s.passers.includes(a))) {
        this.bubs.delete(id);
        continue;
      }
      if (a === s.current && s.serving) continue;
      if (s.mode !== 'greeting' && s.passers.includes(a)) continue;
      at('b' + id, a.x, 1.86, a.z, `<div class="bub${a.state === 'complaint' ? ' bad' : ''}" translate="no">${b.text}</div>`, 'bub' + b.n);
    }
    // Label alat di dunia 3D saat meracik
    const mk = s.make;
    if (mk && mk.phase === 'choose' && !sm && !low) {
      const kind = mk.k.it.kind === 'drink' ? 'drink' : mk.k.it.kind === 'dessert' ? 'dessert' : 'bowl',
        hint = s.sec - mk.since > this.cfg.bar.hintAfter;
      for (const id of STATION_SETS[kind]) {
        const S = STATIONS[id],
          e = at('st' + id, ...(S.hand ? [s.me.x, 2.15, s.me.z] : s.map.stations[id].label), `<button class="stn">${S.name}</button>`, 'stn');
        e.firstChild.onclick = () => this.work.go(id);
        e.firstChild.classList.toggle('hint', hint && id === s.task.st);
      }
    }
    this.work.tick?.();
    this.guide.tick();
    this.#help();
    if (s.issue?.called) {
      const m = s.staff.find((q) => q.role === 'sm');
      at('sm', m.x, 2.0, m.z, '<span class="num sm">SM</span>', 'smt');
    }
    const al = this.q.alert,
      is = s.issue,
      off = !is || is.called;
    if (al.hidden !== off) {
      al.hidden = off;
      if (!off) {
        al.querySelector('b').tt = `Nomor ${no3(is.o.no)} komplain`;
        al.querySelector('span').textContent = `“${is.say}”`;
      }
    }
    if (!off) wide(al.querySelector('i'), is.left / this.cfg.sm.callSeconds);
    this.pool.forEach((e, id) => {
      if (!seen.has(id)) {
        e.remove();
        this.pool.delete(id);
      }
    });
    if (now - this.hudAt > 120) {
      this.hudAt = now;
      this.#hud(s);
    }
    this.#kds(s);
  }
  #hud(s) {
    const q = this.q,
      a = s.stats.sats,
      { open, close } = this.cfg;
    put(q.clock, this.clock(s.t));
    put(q.dy, s.rush ? 'Jam ramai' : `${s.map.short}, ${s.day.label}`);
    q.dy.classList.toggle('rush', s.rush);
    put(q.rv, this.rp(s.stats.revenue));
    wide(q.revbar, s.stats.revenue / s.targetRevenue);
    put(q.tx, s.stats.tx);
    put(q.sf, a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) + '%' : '–');
    put(q.qu, s.queue.length);
    wide(q.day.firstChild, (s.t - open) / (close - open));
    if (s.current) put(q.time, `${s.day.label}, ${this.clock(s.t)}`);
  }
  // Tiket dapur
  #kds(s) {
    const k = this.q.kds,
      canMake = s.at('bar') && !s.make && !s.me.carrying,
      canCheck = s.at('sendoff') && !s.check,
      dr = s.me.post === 'bar' ? s.draft : null,
      all = [...(dr ? [dr] : []), ...s.orders],
      key = [canMake, canCheck, ...all.map((o) => o.no + o.state + o.items.map((i) => i.state + (i.mine ? 'm' : '')))].join();
    if (key !== this.kk) {
      this.kk = key;
      const L = { prep: 'Diracik', check: 'Siap dicek', called: 'Dipanggil', complaint: 'Komplain' },
        line = (i, act) =>
          `<li class="${i.state === 'ready' ? 'ok' : ''}"><span>${this.menu.nameOf(i.it)}</span>${i.state === 'ready' ? '<span>siap</span>' : act && i.state === 'todo' ? `<button class="do" data-k="${i.key}">${act}</button>` : `<div class="bar"><i data-i="${i.key}"></i></div>`}</li>`;
      k.ht =
        (dr
          ? `<div class="tk dr"><h4>${esc(dr.customer.name)}<span>Sedang pesan, ${dr.takeaway ? 'take away' : 'dine in'}</span></h4><ul>${dr.items.map((i) => line(i, canMake && 'Cicil')).join('')}</ul></div>`
          : '') +
        s.orders
          .slice(0, dr ? 4 : 5)
          .map(
            (o) =>
              `<div class="tk ${o.state === 'called' ? 'call' : ''}"><h4>${no3(o.no)}<span>${L[o.state] || 'Diserahkan'}, ${o.takeaway ? 'take away' : 'dine in'}</span></h4><ul>${o.items.map((i) => line(i, canMake && o.state === 'prep' && 'Buat')).join('')}</ul>${canCheck && o.state === 'check' && o !== s.staff[1].task ? `<button class="do wide" data-o="${o.no}">Cek pesanan</button>` : ''}</div>`,
          )
          .join('');
      this.kbar = new Map([...k.querySelectorAll('[data-i]')].map((b) => [b.dataset.i, b]));
    }
    for (const o of all)
      for (const i of o.items) if (i.state === 'doing' || i.state === 'carry') wide(this.kbar.get(i.key), i.state === 'carry' ? 1 : i.progress || 0);
  }
}
