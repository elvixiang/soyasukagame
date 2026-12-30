// Simulasi satu hari operasional. Tidak menyentuh grafis sama sekali, jadi bisa diuji di Node.
import { MAPS } from '../maps/index.js';
import { STATIONS, stepsFor, assemble, mutate } from '../data/recipes.js';

const NAMES = [
  'Kak Sinta',
  'Kak Bagas',
  'Kak Mei',
  'Kak Rara',
  'Kak Dimas',
  'Kak Putri',
  'Kak Andre',
  'Kak Nadia',
  'Kak Kevin',
  'Kak Ayu',
  'Kak Tasya',
  'Kak Yoga',
  'Kak Clara',
  'Kak Fajar',
  'Kak Intan',
  'Kak Jessica',
  'Kak Rian',
  'Kak Laras',
  'Kak Vino',
  'Kak Hana',
  'Kak Tio',
  'Kak Winda',
  'Kak Felix',
  'Kak Sari',
];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Sim {
  constructor(menu, cfg, dayKey, seed = Date.now(), role = 'cashier', map = MAPS.moi) {
    this.map = map;
    this.role = role;
    this.menu = menu;
    this.cfg = cfg;
    this.dayKey = dayKey;
    // Tiap mall boleh punya target dan kurva pengunjung sendiri di config.json > malls
    this.day = { ...cfg.days[dayKey], ...cfg.malls?.[map.id]?.[dayKey] };
    this.r = rng(seed);
    this.t = cfg.open;
    this.sec = 0;
    this.rate = (cfg.close - cfg.open) / this.day.seconds;
    this.customers = [];
    this.orders = [];
    this.queue = [];
    this.seq = 0;
    this.orderNo = 0;
    this.listeners = {};
    this.seatFree = map.seats.map(() => true);
    this.waitFree = map.waits.map(() => true);
    this.slotBusy = {};
    this.current = null;
    this.cart = [];
    this.diningType = null;
    this.done = false;
    this.lastCalled = null;
    this.targetRevenue = this.day.target;
    this.stats = {
      revenue: 0,
      tx: 0,
      bowls: 0,
      drinks: 0,
      desserts: 0,
      waits: [],
      sats: [],
      complaints: 0,
      wrong: 0,
      lost: 0,
      served: 0,
      upsellTry: 0,
      upsellYes: 0,
      resolved: 0,
      unresolved: 0,
      approached: 0,
      invited: 0,
      early: 0,
      reasons: {},
      made: 0,
      madeOk: 0,
      madeQ: 0,
      slips: 0,
      remade: 0,
      items: 0,
      handled: 0,
      checkOk: 0,
      handSec: 0,
      helped: 0,
      tillSec: 0,
      tillPar: 0,
      tills: 0,
      barSec: 0,
      barPar: 0,
      streak: 0,
      best: 0,
    };
    this.make = null;
    this.check = null;
    this.auto = false;
    this.wasRush = false;
    this.mode = 'cashier';
    this.passers = [];
    this.pn = 0;
    this.nextPass = 1;
    this.talkTo = null;
    this.issue = null;
    this.arrivals = this.#schedule();
    this.staff = [];
    this.#addStaff('cashier', map.cashier);
    this.#addStaff('sendoff', map.sendoff);
    this.#addStaff('sm', map.smHome);
    if (role === 'bar') this.#addStaff('bar', map.barHome);
    for (let i = role === 'bar' ? 1 : 0; i < this.day.prepStaff; i++) this.#addStaff('prep', map.staffHome[i], ['drink', 'bowl', 'dessert'][i]);
    this.me = this.staff.find((s) => s.role === role);
    this.me.me = true;
    this.me.post = role;
    this.me.speed = 3.2;
  }
  on(e, f) {
    (this.listeners[e] ||= []).push(f);
    return this;
  }
  emit(e, d) {
    (this.listeners[e] || []).forEach((f) => f(d));
  }

  // Jam ramai, dari kurva pengunjung di config.json
  get rush() {
    return this.t < this.cfg.lastOrder && this.#trafficAt(this.t) >= this.cfg.rushFrom;
  }

  get rushHours() {
    const out = [];
    for (let m = this.cfg.open; m <= this.cfg.lastOrder; m += 10) {
      if (this.#trafficAt(m) < this.cfg.rushFrom) continue;
      if (out.length && out.at(-1)[1] === m - 10) out.at(-1)[1] = m;
      else out.push([m, m]);
    }
    return out.filter(([a, b]) => b > a);
  }

  // ---------- persiapan ----------
  #addStaff(role, pos, prefer) {
    this.staff.push({
      id: 's' + this.staff.length,
      role,
      prefer,
      home: pos,
      x: pos[0],
      z: pos[1],
      face: this.map.face[role],
      path: [],
      speed: 1.9,
      state: 'idle',
      timer: 0,
      anim: 'idle',
      carrying: null,
    });
  }
  #trafficAt(m) {
    const T = this.day.traffic;
    for (let i = 1; i < T.length; i++)
      if (m <= T[i][0]) {
        const [a, va] = T[i - 1],
          [b, vb] = T[i];
        return va + ((vb - va) * (m - a)) / (b - a);
      }
    return T.at(-1)[1];
  }
  #schedule() {
    const { open, lastOrder } = this.cfg,
      n = this.day.customers,
      step = 5;
    let sum = 0;
    const cum = [];
    for (let m = open; m < lastOrder; m += step) {
      sum += this.#trafficAt(m);
      cum.push([m, sum]);
    }
    const out = [];
    for (let i = 0; i < n; i++) {
      const target = ((i + 0.15 + this.r() * 0.7) / n) * sum;
      out.push(cum.find((c) => c[1] >= target)[0] + this.r() * step);
    }
    out[0] = open + 3;
    return out.sort((a, b) => a - b);
  }
  #pick(pairs) {
    let s = pairs.reduce((a, p) => a + p[1], 0) * this.r();
    for (const [v, w] of pairs) if ((s -= w) <= 0) return v;
    return pairs[0][0];
  }
  #any(arr) {
    return arr[Math.floor(this.r() * arr.length)];
  }
  #makeItem(cat) {
    const M = this.menu;
    if (cat === 'drink')
      return { kind: 'drink', id: this.#any(M.drinks).id, sugar: this.#pick(this.cfg.drinkMix.sugar), ice: this.#pick(this.cfg.drinkMix.ice) };
    if (cat === 'dessert') return { kind: 'dessert', id: this.#any(M.desserts).id };
    const b = this.#pick(Object.entries(this.cfg.bowlMix));
    if (b !== 'diy') return { kind: 'set', id: b };
    const n = this.#pick([
        [2, 0.6],
        [3, 0.4],
      ]),
      pool = M.toppings.map((t) => t.id),
      toppings = [];
    while (toppings.length < n) toppings.push(pool.splice(Math.floor(this.r() * pool.length), 1)[0]);
    return { kind: 'diy', base: this.#any(M.bases).id, toppings, syrup: this.#any(M.syrups).id };
  }
  #makeOrder() {
    const n = this.#pick(this.day.items),
      out = [];
    const mix = Object.entries(this.cfg.categoryMix);
    out.push(this.#makeItem(this.r() < 0.75 ? 'bowl' : this.#pick(mix)));
    let guard = 0;
    while (out.length < n && guard++ < 40) {
      const it = this.#makeItem(this.#pick(mix));
      if (!out.some((o) => this.menu.signature(o) === this.menu.signature(it))) out.push(it);
    }
    return out;
  }

  // ---------- pelanggan ----------
  #spawn(from) {
    const start = from || this.#any(this.map.spawnFrom),
      i = this.seq++,
      c = {
        id: 'c' + i,
        n: i,
        name: NAMES[(i * 7 + Math.floor(this.r() * 3)) % NAMES.length],
        look: from ? from.look : Math.floor(this.r() * 1e9),
        x: from ? from.x : start[0],
        z: from ? from.z : start[1],
        face: 0,
        invited: !!from,
        path: [],
        speed: 1.75 + this.r() * 0.3,
        state: 'queue',
        anim: 'idle',
        wanted: this.#makeOrder(),
        takeaway: this.r() < this.cfg.takeawayRate,
        pay: this.#any(this.cfg.paymentMethods),
        patience: 100,
        qSec: 0,
        prepSec: 0,
        service: 0.85,
        greeted: false,
        repeats: 0,
        upsold: false,
        seat: -1,
        wait: -1,
        born: this.sec,
      };
    this.customers.push(c);
    if (this.queue.length >= this.map.queue.length) {
      c.state = 'leaving';
      this.stats.lost++;
      this.emit('spawn', c);
      this.emit('lost', c);
      this.#go(c, [this.map.spawnFrom[0]]);
      return;
    }
    this.queue.push(c);
    this.#go(c, this.map.go.enter(this.queue.length - 1));
    this.emit('spawn', c);
  }
  #go(a, path) {
    a.path = path.map((p) => [...p]);
  }
  #shiftQueue() {
    this.queue.forEach((c, i) => this.#go(c, this.map.go.shift(c, i)));
  }
  #leave(c, from) {
    c.state = 'leaving';
    c.carry = c.takeaway && c.order ? 'bag' : null;
    const { go, away, spawnFrom } = this.map,
      home = this.#any(away);
    this.#go(c, from === 'queue' ? go.quit(c, this.#any(spawnFrom)) : from === 'seat' ? go.fromSeat(c.seat, home) : go.fromPickup(c, home));
  }
  #walkout(c) {
    this.queue = this.queue.filter((q) => q !== c);
    this.stats.lost++;
    this.#streak(-1);
    this.#reason('Terlalu lama antre');
    if (this.current === c) {
      this.current = null;
      this.cart = [];
      this.#void(c.draft);
      this.emit('pos', null);
    }
    c.mood = -1;
    this.#leave(c, 'queue');
    this.#shiftQueue();
    this.emit('lost', c);
  }
  #reason(k) {
    this.stats.reasons[k] = (this.stats.reasons[k] || 0) + 1;
  }

  // ---------- aksi kasir (pemain) ----------
  // Pemain bisa pindah pos untuk membantu; pos menentukan aksi yang boleh dipakai
  at(post) {
    return !(this.auto && post !== 'cashier') && this.me.post === post && !this.me.path.length && this.mode === 'cashier';
  }
  get onPost() {
    return this.at('cashier');
  }
  get till() {
    return this.me.post === 'cashier' ? this.me : this.staff[0];
  }
  get serving() {
    return !!this.current && this.current.by === this.me;
  }
  // Semua peran boleh jadi greeter saat posnya sendiri kosong
  get canGreet() {
    return (
      !this.auto &&
      this.free &&
      this.me.post === this.role &&
      !this.taskAt(this.role) &&
      !this.current?.by?.me &&
      !this.issue &&
      this.t < this.cfg.lastOrder
    );
  }
  goGreet() {
    if (!this.canGreet) return false;
    this.mode = 'toGreet';
    const g = this.me;
    g.speed = 5;
    g.anim = 'idle';
    this.#go(g, this.map.go.greetOut(g));
    this.nextPass = Math.min(this.nextPass, 0.5);
    this.emit('mode', this.mode);
    return true;
  }
  goWork() {
    if (this.mode !== 'greeting') return false;
    if (this.talkTo) this.#passOn(this.talkTo);
    this.mode = 'toCashier';
    this.#go(this.me, this.map.go.greetBack(this.me, this.#home(this.role)));
    this.emit('mode', this.mode);
    return true;
  }
  #home(p) {
    const m = this.map;
    return p === 'cashier' ? m.cashier : p === 'bar' ? m.barHome : m.sendoff;
  }
  canTalk(p) {
    const g = this.me;
    return (
      this.mode === 'greeting' &&
      !this.talkTo &&
      p.near &&
      p.state === 'walk' &&
      !p.asked &&
      Math.hypot(p.x - g.x, p.z - g.z) < this.cfg.greeter.reach
    );
  }
  talk(p) {
    if (!this.canTalk(p)) return false;
    p.asked = true;
    p.state = 'stop';
    p.rest = p.path;
    p.path = [];
    p.timer = this.cfg.greeter.talkSeconds;
    this.talkTo = p;
    this.stats.approached++;
    const g = this.me;
    g.anim = 'wave';
    g.timer = 1.1;
    p.face = Math.atan2(g.x - p.x, g.z - p.z);
    g.face = Math.atan2(p.x - g.x, p.z - g.z);
    this.emit('talk', p);
    return true;
  }
  pitch(id) {
    const p = this.talkTo,
      G = this.cfg.greeter;
    if (!p) return null;
    const ok =
      this.t < this.cfg.lastOrder &&
      this.queue.length < this.map.queue.length &&
      this.r() < (p.need.pitch === null ? G.hurryRate : p.need.pitch === id ? G.matchRate : G.missRate);
    this.me.anim = 'offer';
    this.me.timer = 1.2;
    this.talkTo = null;
    if (ok) {
      this.stats.invited++;
      this.passers.splice(this.passers.indexOf(p), 1);
      this.emit('gone', p);
      this.#spawn(p);
    } else this.#passOn(p);
    this.emit('pitch', { ok, p, match: p.need.pitch === id });
    return ok;
  }
  #passOn(p) {
    p.state = 'walk';
    p.path = p.rest || p.path;
    if (this.talkTo === p) {
      this.talkTo = null;
      this.emit('talk', null);
    }
  }
  callSM() {
    const i = this.issue;
    if (!i || i.called) return false;
    i.called = true;
    const m = this.staff.find((s) => s.role === 'sm');
    m.speed = 3.4;
    this.#go(m, this.map.go.smIn(m));
    this.emit('smCalled', i);
    return true;
  }
  get atCounter() {
    const c = this.queue[0];
    return c && !c.path.length && c.state === 'queue' ? c : null;
  }
  greet(by = this.me) {
    const c = this.atCounter;
    if (!c || c.greeted || this.current || (by === this.me && !this.onPost)) return false;
    c.greeted = true;
    c.by = by;
    this.current = c;
    this.cart = [];
    this.diningType = null;
    c.patience = Math.min(100, c.patience + 8);
    // Kasir NPC yang melayani: pesanan yang terdengar jadi tiket sementara, supaya bar bisa mulai mencicil
    if (by !== this.me)
      c.draft = {
        uid: 'u' + c.n,
        no: 0,
        customer: c,
        takeaway: c.takeaway,
        sec: this.sec,
        state: 'draft',
        items: c.wanted.map((it, k) => this.#item(JSON.parse(JSON.stringify(it)), `d${c.n}-${k}`)),
      };
    c.service = clamp(c.service + (c.qSec < 25 ? 0.15 : 0.05), 0, 1);
    c.speechUntil = this.sec + this.cfg.speechSeconds.base + this.cfg.speechSeconds.perItem * c.wanted.length;
    c.anim = 'talk';
    by.anim = 'wave';
    by.timer = 1.2;
    this.emit('pos', c);
    return true;
  }
  repeat() {
    const c = this.current;
    if (!c) return;
    c.repeats++;
    c.service = clamp(c.service - 0.12, 0, 1);
    c.patience = Math.max(5, c.patience - 5);
    c.speechUntil = this.sec + this.cfg.speechSeconds.base + this.cfg.speechSeconds.perItem * c.wanted.length;
    this.emit('pos', c);
  }
  #item(it, key) {
    return {
      it,
      key,
      state: 'todo',
      quality: 1,
      mistake: false,
      station: it.kind === 'drink' ? 'drink' : it.kind === 'dessert' ? 'dessert' : 'bowl',
    };
  }
  get draft() {
    return this.current?.draft || null;
  }
  #void(o) {
    if (!o) return;
    o.state = 'void';
    if (this.make?.o === o) {
      this.make = null;
      this.me.anim = 'idle';
      this.emit('make', null);
    }
    if (this.me.drop?.o === o) {
      this.me.drop = null;
      this.me.carrying = null;
    }
    this.emit('void', o);
  }
  add(it) {
    if (!this.current) return;
    this.cart.push(it);
    this.till.anim = 'type';
    this.till.timer = 0.9;
    this.emit('cart');
  }
  removeAt(i) {
    this.cart.splice(i, 1);
    this.emit('cart');
  }
  setDining(v) {
    this.diningType = v;
    this.emit('cart');
  }
  get cartTotal() {
    return this.cart.reduce((s, it) => s + this.menu.priceOf(it), 0);
  }
  upsell(kind) {
    const c = this.current;
    if (!c || c.upsold || !this.cart.length) return null;
    c.upsold = true;
    this.stats.upsellTry++;
    const M = this.menu;
    let item = null,
      text = '';
    const bowl = this.cart.find((i) => i.kind === 'set' || i.kind === 'diy');
    const chance = this.cfg.upsellAcceptRate * (0.5 + c.patience / 200) * (kind === 'topping' && !bowl ? 0 : 1);
    if (this.r() > chance) {
      c.service = clamp(c.service - 0.03, 0, 1);
      this.emit('upsell', { ok: false });
      return { ok: false };
    }
    if (kind === 'topping') {
      const has = new Set(M.look(bowl).toppings);
      const t = this.#any(M.toppings.filter((x) => !has.has(x.id)));
      const sig = M.signature(bowl);
      const w = c.wanted.find((i) => M.signature(i) === sig);
      (bowl.extra ||= []).push(t.id);
      if (w && w !== bowl) (w.extra ||= []).push(t.id);
      text = t.label;
    } else {
      const d = this.#any(M.drinks);
      item = { kind: 'drink', id: d.id, sugar: '100% SUGAR', ice: '100% ICE' };
      this.cart.push({ ...item });
      c.wanted.push(item);
      text = d.label;
    }
    this.stats.upsellYes++;
    this.emit('cart');
    this.emit('upsell', { ok: true, text });
    return { ok: true, text };
  }
  pay() {
    const c = this.current;
    if (!c || !this.cart.length || this.diningType === null) return null;
    const M = this.menu,
      total = this.cartTotal,
      no = ++this.orderNo;
    const d = c.draft,
      left = d ? [...d.items] : [],
      items = this.cart.map((it, k) => {
        const i = left.findIndex((q) => M.signature(q.it) === M.signature(it));
        return i >= 0 ? left.splice(i, 1)[0] : this.#item(it, `${no}-${k}`);
      });
    const o = Object.assign(d || {}, {
      uid: 'u' + c.n,
      no,
      customer: c,
      takeaway: this.diningType === 'takeaway',
      total,
      pay: c.pay,
      at: this.t,
      sec: this.sec,
      state: 'prep',
      items,
    });
    const want = c.wanted.map(M.signature).sort(),
      got = this.cart.map(M.signature).sort();
    let miss = 0;
    const g = [...got];
    for (const s of want) {
      const i = g.indexOf(s);
      if (i < 0) miss++;
      else g.splice(i, 1);
    }
    miss = Math.max(miss, g.length);
    o.cashierWrong = miss;
    o.diningWrong = o.takeaway !== c.takeaway;
    c.takeaway = o.takeaway;
    this.orders.push(o);
    c.order = o;
    this.stats.revenue += total;
    this.stats.tx++;
    for (const { it } of o.items) this.stats[it.kind === 'drink' ? 'drinks' : it.kind === 'dessert' ? 'desserts' : 'bowls']++;
    this.queue.shift();
    this.current = null;
    this.cart = [];
    c.anim = 'idle';
    c.state = 'waiting';
    c.patience = Math.min(100, c.patience + 25);
    const w = Math.max(0, this.waitFree.indexOf(true));
    c.wait = w;
    this.waitFree[w] = false;
    this.#go(c, this.map.go.wait(c, w));
    c.waitFace = this.map.waitFace(w);
    this.#shiftQueue();
    if (c.by === this.me) {
      const S = this.stats;
      S.tills++;
      S.tillSec += this.sec - (c.frontAt ?? c.born);
      S.tillPar += this.cfg.par.till + this.cfg.par.tillItem * o.items.length;
      if (this.role !== 'cashier') S.helped++;
    }
    c.by.anim = 'type';
    c.by.timer = 1;
    this.stats.items += o.items.length;
    this.emit('pos', null);
    if (d) this.emit('merge', o);
    this.emit('paid', o);
    this.#whole(o);
    return o;
  }

  // ---------- tim NPC ----------
  #cashier(s, dt) {
    // NPC kasir, dipakai saat pemain memilih peran lain
    if (s.timer > 0) s.timer -= dt;
    else if (!s.path.length) s.anim = this.current ? 'attend' : 'idle';
    if (this.me.post === 'cashier' && !(this.current?.by === s)) {
      this.#yield(s, this.map.tillAside);
      return;
    }
    if (this.#back(s)) return;
    const c = this.current,
      N = this.cfg.npc;
    if (!c) {
      if (this.atCounter && this.greet(s)) s.work = N.cashierBase + N.cashierPerItem * this.current.wanted.length;
      return;
    }
    if (c.by !== s) return;
    s.work -= dt;
    if (s.work > 0) return;
    const items = c.wanted.map((i) => JSON.parse(JSON.stringify(i)));
    if (this.r() < N.cashierMistakeRate && c.draft.items.every((k) => k.state === 'todo'))
      items[0] = { kind: 'dessert', id: this.#any(this.menu.desserts).id };
    items.forEach((i) => this.add(i));
    if (this.r() < N.cashierUpsellRate) this.upsell('drink');
    this.setDining(c.takeaway ? 'takeaway' : 'dinein');
    this.pay();
  }
  #yield(s, spot) {
    if (!s.aside) {
      s.aside = true;
      this.#go(s, this.map.go.aside(s, spot));
    } else if (!s.path.length) {
      s.face = this.map.face[s.role];
      s.anim = 'idle';
    }
  }
  #back(s) {
    if (!s.aside) return !!s.path.length;
    if (this.me.post === s.role || (this.me.path.length && Math.hypot(this.me.x - s.home[0], this.me.z - s.home[1]) < 1)) return true;
    s.aside = false;
    this.#go(s, this.map.go.unaside(s));
    return true;
  }
  // ---------- bantu pos lain ----------
  get todo() {
    return this.orders.reduce((n, o) => n + (o.state === 'prep' ? o.items.filter((k) => k.state === 'todo').length : 0), 0);
  }
  get toCheck() {
    return this.orders.filter((o) => o.state === 'check' && o !== this.staff[1].task).length;
  }
  taskAt(post) {
    return post === 'cashier'
      ? this.queue.length
      : post === 'bar'
        ? this.todo
        : this.toCheck + this.orders.filter((o) => o.byMe && o.state === 'called').length;
  }
  get free() {
    return (
      !this.make &&
      !this.check &&
      !this.serving &&
      !this.me.path.length &&
      !this.me.carrying &&
      this.mode === 'cashier' &&
      !this.orders.some((o) => o.byMe && o.state === 'called')
    );
  }
  get assists() {
    // tawaran bantuan muncul hanya saat pos sendiri kosong dan pos lain ada tugas
    if (this.auto || !this.free || this.me.post !== this.role || this.taskAt(this.role)) return [];
    return ['cashier', 'bar', 'sendoff'].filter((p) => p !== this.role && this.taskAt(p));
  }
  goPost(p) {
    if (!this.free || (p !== this.role && !this.assists.includes(p)) || p === this.me.post) return false;
    this.me.post = p;
    this.me.anim = 'idle';
    this.#route(this.me, ...this.#home(p));
    this.emit('post', p);
    return true;
  }
  // ---------- pemain di bar ----------
  claim(k) {
    if (!this.at('bar') || this.make || this.me.carrying || k.state !== 'todo') return false;
    const o = [this.draft, ...this.orders].find((q) => q?.items.includes(k));
    if (!o || (o.state !== 'prep' && o.state !== 'draft')) return false;
    if (o.state === 'draft') this.stats.early++;
    k.state = 'doing';
    k.progress = 0;
    k.mine = true;
    this.make = { o, k, steps: stepsFor(k.it, this.menu), i: 0, picks: {}, prec: [], slips: 0, phase: 'choose', since: this.sec, used: 0 };
    this.emit('make', this.make);
    return true;
  }
  get task() {
    return this.make?.steps[this.make.i];
  }
  useStation(id) {
    const m = this.make;
    if (!m || m.phase !== 'choose') return false;
    const s = this.task;
    if (id !== s.st) {
      m.slips++;
      this.stats.slips++;
      this.emit('slip', id);
      return false;
    }
    const S = STATIONS[id];
    m.phase = 'walk';
    if (!S.hand) this.#route(this.me, ...this.#stand(id));
    this.emit('make', m);
    return true;
  }
  // Titik berdiri di depan alat. Kalau ada kru lain di situ, geser setengah meter sepanjang counter.
  #stand(id) {
    const { at, face } = this.map.stations[id],
      k = Math.cos(face) < 0 ? -1 : 1,
      tx = Math.cos(face) * k,
      tz = -Math.sin(face) * k;
    const hit = (x, z) => this.staff.some((s) => s !== this.me && !s.path.length && Math.hypot(s.x - x, s.z - z) < 0.5);
    for (const d of [0, 0.5, -0.5]) if (!hit(at[0] + tx * d, at[1] + tz * d)) return [at[0] + tx * d, at[1] + tz * d];
    return [...at];
  }
  act(v) {
    const m = this.make,
      s = this.task;
    if (!m || m.phase !== 'act') return false;
    if (s.act === 'choice') m.picks[s.pick] = v;
    else if (s.act === 'fill') {
      const B = this.cfg.bar;
      m.prec.push(clamp(1 - Math.max(0, Math.abs(v - B.fillTarget) - B.fillBand) * 3, 0, 1));
    } else if (s.act === 'tap') {
      const [a, b] = this.cfg.bar.shake;
      m.prec.push(v >= a && v <= b ? 1 : 0.4);
    }
    this.#advance();
    return true;
  }
  #advance() {
    const m = this.make;
    this.me.anim = 'idle';
    m.i++;
    m.k.progress = m.i / m.steps.length;
    m.since = this.sec;
    if (this.task) {
      m.phase = 'choose';
      this.emit('make', m);
      return;
    }
    const k = m.k,
      it = assemble(k.it, m.picks, this.menu),
      S = this.stats;
    k.made = it;
    k.mistake = !this.menu.same(it, k.it);
    k.quality = clamp(0.7 + 0.3 * (m.prec.length ? m.prec.reduce((a, b) => a + b, 0) / m.prec.length : 1) - 0.04 * m.slips, 0.4, 1);
    S.made++;
    S.barSec += m.used;
    S.barPar += m.steps.reduce((a, q) => a + this.cfg.par.step + (this.cfg.par[q.multi ? 'multi' : q.act] || 0), 0);
    S.madeQ += k.quality;
    if (!k.mistake) S.madeOk++;
    k.state = 'carry';
    this.me.carrying = k;
    this.make = null;
    this.me.drop = { o: m.o, k };
    this.#route(this.me, ...this.map.pass);
    this.emit('made', { o: m.o, k });
    this.emit('make', null);
  }
  remake() {
    const m = this.make;
    if (!m || m.phase !== 'choose' || !m.i) return false;
    m.i = 0;
    m.picks = {};
    m.prec = [];
    m.since = this.sec;
    m.k.progress = 0;
    this.stats.remade++;
    this.emit('make', m);
    return true;
  }
  #meStep(dt) {
    const s = this.me,
      m = this.make;
    if (s.timer > 0) s.timer -= dt;
    if (m && (m.phase === 'choose' || m.phase === 'act')) m.used += dt;
    if (s.path.length) return;
    if (s.drop) {
      const d = s.drop;
      s.drop = null;
      s.carrying = null;
      s.anim = 'idle';
      this.#ready(d.o, d.k);
      if (s.post === 'bar' && !this.make) this.#route(s, ...this.map.barHome);
      return;
    }
    if (m) {
      const q = this.task,
        S = STATIONS[q.st];
      if (m.phase === 'walk') {
        if (!S.hand) s.face = this.map.stations[q.st].face;
        s.anim = q.anim || 'scoop';
        if (q.act === 'auto') {
          m.phase = 'auto';
          m.left = q.sec;
        } else m.phase = 'act';
        this.emit('make', m);
      } else if (m.phase === 'auto') {
        m.left -= dt;
        if (m.left <= 0) this.#advance();
      } else if (m.phase === 'choose') s.anim = 'idle';
      return;
    }
    if (this.mode === 'greeting') {
      if (!(s.timer > 0)) s.anim = 'offer';
      return;
    }
    if (this.mode !== 'cashier') return;
    if (s.post === 'cashier') {
      if (!(s.timer > 0)) s.anim = this.serving ? 'attend' : 'idle';
      s.face = this.map.face.cashier;
    } else if (s.post === 'sendoff') {
      if (!(s.timer > 0)) s.anim = this.check ? 'scoop' : this.orders.some((o) => o.byMe && o.state === 'called') ? 'attend' : 'idle';
      s.face = this.map.face.sendoff;
    } else if (!(s.timer > 0)) {
      s.anim = 'idle';
      s.face = this.map.face.bar;
    }
  }
  // ---------- pemain di send off ----------
  openCheck(o) {
    if (!this.at('sendoff') || o.state !== 'check' || o === this.staff[1].task) return false;
    this.check = { o, bad: new Set() };
    this.emit('check', this.check);
    return true;
  }
  closeCheck() {
    this.check = null;
    this.emit('check', null);
  }
  mark(k) {
    const b = this.check?.bad;
    if (!b) return;
    b.has(k) ? b.delete(k) : b.add(k);
    this.emit('check', this.check);
  }
  sendBack() {
    const c = this.check;
    if (!c || !c.bad.size) return false;
    const o = c.o;
    let ok = 0;
    for (const k of c.bad) {
      if (k.mistake) {
        ok++;
        k.mistake = false;
      }
      k.state = 'todo';
      k.progress = 0;
      k.made = null;
      k.mine = false;
    }
    o.falseBack = (o.falseBack || 0) + c.bad.size - ok;
    o.caught = (o.caught || 0) + ok;
    o.state = 'prep';
    this.closeCheck();
    this.emit('recheck', o);
    return ok;
  }
  get pickupBusy() {
    return this.orders.some((o) => o.state === 'called' || o.state === 'complaint');
  }
  callOut(pack) {
    const c = this.check;
    if (!c || this.pickupBusy) return false;
    const o = c.o;
    o.byMe = true;
    o.packWrong = (pack === 'bag') !== o.takeaway;
    this.closeCheck();
    this.#call(this.me, o);
    return true;
  }
  handOver() {
    const o = this.orders.find((q) => q.byMe && q.state === 'called'),
      c = o?.customer;
    if (!c || c.state !== 'called' || c.path.length || !this.at('sendoff')) return false;
    this.me.anim = 'give';
    this.me.timer = 1.1;
    const S = this.stats;
    S.handled++;
    S.handSec += this.sec - (o.checkAt || this.sec);
    if (!o.packWrong && !o.falseBack && !o.items.some((k) => k.mistake)) S.checkOk++;
    this.#receive(c);
    return true;
  }
  #call(s, o) {
    o.state = 'called';
    this.lastCalled = o;
    o.customer.state = 'called';
    if (o.customer.wait >= 0) {
      this.waitFree[o.customer.wait] = true;
      o.customer.wait = -1;
    }
    s.anim = 'call';
    s.timer = 1.6;
    this.#go(o.customer, this.map.go.pickup(o.customer));
    this.emit('call', o);
  }
  #ready(o, k) {
    k.state = 'ready';
    this.emit('ready', { o, k });
    this.#whole(o);
  }
  #whole(o) {
    if (o.state === 'prep' && o.items.every((i) => i.state === 'ready')) {
      o.state = 'check';
      o.checkAt = this.sec;
      this.emit('consolidated', o);
    }
  }
  #nextTask(s) {
    const B = this.cfg.bar,
      mine = !this.auto && this.role === 'bar' && this.me.post === 'bar' && this.todo <= B.helpBacklog;
    const open = this.orders.filter((o) => o.state === 'prep' && !(mine && this.sec - o.sec < B.helpAfter));
    if (!open.length) return null;
    for (const pass of [0, 1])
      for (const o of open) {
        // order lama selalu didahulukan; pass 0 mencari spesialisasi di dua order terdepan
        if (pass === 0 && open.indexOf(o) > 1) break;
        for (const k of o.items) {
          if (k.state !== 'todo' || (pass === 0 && k.station !== s.prefer)) continue;
          const slots = this.map.slots[k.station];
          // Tempat yang sedang dipakai pemain dilewati, kecuali pesanannya sudah terlalu lama (pemain diam di situ)
          const old = this.auto || this.sec - o.sec > B.helpAfter * 2,
            i = slots.findIndex((p, i) => !this.slotBusy[k.station + i] && (old || Math.hypot(p[0] - this.me.x, p[1] - this.me.z) > 0.6));
          if (i >= 0) return { o, k, slot: slots[i], sid: k.station + i };
        }
      }
    return null;
  }
  #route(s, x, z) {
    this.#go(s, this.map.go.crew(s, x, z));
  }
  #prep(s, dt) {
    if (s.path.length) return;
    if (s.state === 'idle') {
      const t = this.#nextTask(s);
      if (t) {
        s.task = t;
        t.k.state = 'doing';
        this.slotBusy[t.sid] = true;
        s.state = 'walk';
        this.#route(s, t.slot[0], t.slot[1]);
        this.emit('task', t);
      } else {
        s.anim = 'idle';
        s.face = this.map.face.prep;
        if (Math.hypot(s.x - s.home[0], s.z - s.home[1]) > 0.3) this.#route(s, ...s.home);
      }
    } else if (s.state === 'walk') {
      s.state = 'work';
      const k = s.task.k;
      s.face = s.task.slot[2];
      s.total = s.timer = this.cfg.prepSeconds[k.it.kind === 'diy' ? 'diy' : k.station] * (0.85 + this.r() * 0.3);
      s.anim = k.station === 'drink' ? 'shake' : 'scoop';
    } else if (s.state === 'work') {
      s.timer -= dt;
      s.task.k.progress = 1 - s.timer / s.total;
      if (s.timer <= 0) {
        const k = s.task.k;
        k.quality = 0.82 + this.r() * 0.18;
        k.mistake = this.r() < (this.role === 'sendoff' ? this.cfg.sendoff.npcMistakeRate : this.cfg.npcMistakeRate);
        k.made = k.mistake ? mutate(k.it, this.menu, (a) => this.#any(a)) : k.it;
        k.state = 'carry';
        this.slotBusy[s.task.sid] = false;
        s.carrying = k;
        s.anim = 'carry';
        s.state = 'deliver';
        this.#route(s, ...this.map.pass);
      }
    } else if (s.state === 'deliver') {
      const { o, k } = s.task;
      s.carrying = null;
      s.anim = 'idle';
      s.state = 'idle';
      s.task = null;
      this.#ready(o, k);
    }
  }
  #sendoff(s, dt) {
    if (!s.me) {
      if (this.me.post === 'sendoff' && !s.task) {
        this.#yield(s, this.map.sendoffAside);
        return;
      }
      if (!s.task && this.#back(s)) return;
    }
    if (s.timer > 0) {
      s.timer -= dt;
      if (s.timer > 0) return;
    }
    if (s.task) {
      const o = s.task;
      s.task = null;
      const bad = o.items.filter((k) => k.mistake);
      if (bad.length && !o.rechecked) {
        o.rechecked = true;
        let caught = false;
        for (const k of bad)
          if (this.r() < this.cfg.sendOffCatchRate) {
            k.mistake = false;
            k.made = null;
            k.mine = false;
            k.state = 'todo';
            k.progress = 0;
            caught = true;
          }
        if (caught) {
          o.state = 'prep';
          s.anim = 'idle';
          this.emit('recheck', o);
          return;
        }
      }
      o.byMe = false;
      this.#call(s, o);
      return;
    }
    const busy = this.pickupBusy; // satu nomor dipanggil dalam satu waktu
    const o = busy ? null : this.orders.find((x) => x.state === 'check');
    if (o) {
      s.task = o;
      s.timer = this.cfg.checkSeconds;
      s.anim = 'scoop';
    } else s.anim = 'idle';
  }
  #receive(c) {
    const o = c.order,
      W = this.cfg.satisfactionWeights;
    const waitSec = this.sec - o.sec;
    o.waitSec = waitSec;
    const wrong = o.cashierWrong + o.items.filter((k) => k.mistake).length,
      n = o.items.length;
    const parts = {
      wait: clamp(1 - Math.max(0, c.qSec - 15) / 60 - Math.max(0, waitSec - 22) / 75, 0, 1),
      accuracy: clamp(1 - wrong / n - (o.diningWrong ? 0.25 : 0) - (o.packWrong ? 0.25 : 0), 0, 1),
      quality: o.items.reduce((a, k) => a + k.quality, 0) / n,
      service: c.service,
    };
    c.parts = parts;
    c.sat = Math.round(100 * Object.keys(W).reduce((a, k) => a + W[k] * parts[k], 0));
    if (wrong) c.sat = Math.min(c.sat, 62);
    if (o.packWrong) this.#reason('Kemasan tertukar');
    if (wrong || o.diningWrong) {
      this.stats.wrong++;
      this.#reason(o.cashierWrong ? 'Salah input di kasir' : o.diningWrong ? 'Dine in dan take away tertukar' : 'Salah racik, lolos dari cek');
    }
    if (wrong || c.sat < this.cfg.complaintBelow) {
      // komplain: pemain punya beberapa detik untuk memanggil SM
      this.stats.complaints++;
      c.complaint = true;
      if (!wrong && !o.diningWrong) this.#reason('Menunggu terlalu lama');
      o.state = 'complaint';
      c.state = 'complaint';
      c.mood = -1;
      this.issue = { c, o, left: this.cfg.sm.callSeconds, called: false, solve: 0 };
      this.emit('complaint', this.issue);
      return;
    }
    this.#settle(c);
  }
  // Beruntun: pelanggan puas berturut-turut tanpa komplain dan tanpa yang pergi
  #streak(d) {
    const S = this.stats;
    if (!d) return;
    const had = S.streak;
    S.streak = d > 0 ? had + 1 : 0;
    S.best = Math.max(S.best, S.streak);
    this.emit('streak', { n: S.streak, had });
  }
  #settle(c) {
    const o = c.order;
    o.state = 'done';
    this.stats.sats.push(c.sat);
    this.stats.waits.push(o.waitSec);
    this.stats.served++;
    this.#streak(c.complaint || c.sat < this.cfg.streak.keep ? -1 : c.sat >= this.cfg.streak.from ? 1 : 0);
    c.hold = 0.95;
    c.mood = c.sat >= 80 ? 1 : c.sat >= 62 ? 0.3 : -1;
    this.emit('received', { c, o });
    const s = c.takeaway || c.mood < 0 ? -1 : this.#freeSeat();
    if (s < 0) {
      this.#leave(c, 'pickup');
      return;
    }
    c.seat = s;
    this.seatFree[s] = false;
    c.state = 'toSeat';
    c.carry = 'tray';
    this.#go(c, this.map.go.seat(c, s));
  }
  #issueStep(dt) {
    const i = this.issue;
    if (!i) return;
    const m = this.staff.find((s) => s.role === 'sm'),
      S = this.cfg.sm;
    if (!i.called) {
      i.left -= dt;
      if (i.left <= 0) {
        this.stats.unresolved++;
        i.c.sat = Math.max(0, i.c.sat - S.unsolvedPenalty);
        this.issue = null;
        this.emit('issueEnd', { ...i, ok: false });
        this.#settle(i.c);
      }
      return;
    }
    if (m.path.length) return;
    m.face = this.map.face.sm;
    m.anim = 'attend';
    i.solve += dt;
    if (i.solve < S.solveSeconds) return;
    this.stats.resolved++;
    i.c.sat = Math.min(88, i.c.sat + S.solvedBonus);
    this.issue = null;
    m.anim = 'idle';
    this.#go(m, this.map.go.smOut(m));
    this.emit('issueEnd', { ...i, ok: true });
    this.#settle(i.c);
  }
  // ---------- orang lewat di mall ----------
  #passersStep(dt) {
    this.nextPass -= dt;
    if (this.nextPass <= 0 && this.passers.length < this.map.passers.max) {
      const greet = this.mode === 'greeting' || this.mode === 'toGreet',
        left = greet ? this.r() < 0.85 : this.r() < 0.5,
        dir = this.r() < 0.5 ? 1 : -1,
        p = {
          id: 'p' + this.pn++,
          look: Math.floor(this.r() * 1e9),
          near: left,
          state: 'walk',
          speed: 1.05 + this.r() * 0.5,
          need: this.#any(this.cfg.greeter.needs),
          anim: 'idle',
          patience: 100,
          path: [],
          face: 0,
        };
      const lane = this.#any(left ? this.map.passers.near : this.map.passers.far),
        [a, b] = dir > 0 ? lane : [lane[1], lane[0]];
      [p.x, p.z] = a;
      p.path = [[...b]];
      this.passers.push(p);
      this.emit('passer', p);
      this.nextPass = greet ? 1.6 + this.r() * 1.8 : 4 + this.r() * 5;
    }
    for (const p of [...this.passers]) {
      this.#move(p, dt);
      if (p.state === 'stop') {
        p.timer -= dt;
        if (p.timer <= 0) this.#passOn(p);
      } else if (!p.path.length) {
        this.passers.splice(this.passers.indexOf(p), 1);
        this.emit('gone', p);
      }
    }
  }
  #freeSeat() {
    const S = this.map.seats,
      f = this.seatFree.map((v, i) => (v ? i : -1)).filter((i) => i >= 0),
      taken = S.filter((s, i) => !this.seatFree[i]),
      room = f.filter((i) => !taken.some((t) => Math.hypot(t.x - S[i].x, t.z - S[i].z) < 0.5)),
      empty = room.filter((i) => !taken.some((t) => t.table === S[i].table));
    return f.length ? this.#any(empty.length ? empty : room.length ? room : f) : -1;
  }

  // ---------- gerak ----------
  #move(a, dt) {
    if (a.hold > 0) {
      a.hold -= dt;
      a.moving = false;
      return;
    }
    if (!a.path.length) {
      a.moving = false;
      return;
    }
    a.moving = true;
    let d = a.speed * dt;
    while (d > 0 && a.path.length) {
      const [x, z] = a.path[0],
        dx = x - a.x,
        dz = z - a.z,
        L2 = Math.hypot(dx, dz);
      if (L2 < 1e-3) {
        a.path.shift();
        continue;
      }
      a.face = Math.atan2(dx, dz);
      if (L2 <= d) {
        a.x = x;
        a.z = z;
        d -= L2;
        a.path.shift();
      } else {
        a.x += (dx / L2) * d;
        a.z += (dz / L2) * d;
        d = 0;
      }
    }
  }

  step(dt) {
    if (this.done) return;
    this.sec += dt;
    this.t = Math.min(this.cfg.close, this.t + dt * this.rate);
    while (this.arrivals.length && this.arrivals[0] <= this.t) {
      this.arrivals.shift();
      this.#spawn();
    }
    if (this.rush !== this.wasRush) {
      this.wasRush = this.rush;
      this.emit('rush', this.rush);
    }
    this.#passersStep(dt);
    this.#issueStep(dt);
    if (this.t >= this.cfg.close) {
      this.over = (this.over || 0) + dt;
      if (this.over > 45 && !this.auto) {
        this.auto = true;
        this.goWork();
        if (this.check) this.closeCheck();
        if (this.make) {
          this.make.k.state = 'todo';
          this.make.k.progress = 0;
          this.make = null;
          this.emit('make', null);
        }
        if (this.me.post !== this.role) {
          this.me.post = this.role;
          this.#route(this.me, ...this.me.home);
          this.emit('post', this.role);
        }
      }
    } // toko tutup: tim membereskan sisa order
    const g = this.me;
    if (this.mode === 'toGreet' && !g.path.length) {
      this.mode = 'greeting';
      g.face = this.map.face.greeter;
      this.emit('mode', this.mode);
    }
    if (this.mode === 'toCashier' && !g.path.length) {
      this.mode = 'cashier';
      g.face = this.map.face[this.role];
      g.speed = 3.2;
      this.emit('mode', this.mode);
    }
    for (const s of this.staff) {
      this.#move(s, dt);
      if (s.role === 'sm') continue;
      if (s.me) {
        if (s.role === 'sendoff' && this.auto && this.mode === 'cashier') this.#sendoff(s, dt);
        else this.#meStep(dt);
      } else if (s.role === 'prep') this.#prep(s, dt);
      else if (s.role === 'sendoff') this.#sendoff(s, dt);
      else this.#cashier(s, dt);
    }
    for (const c of [...this.customers]) {
      this.#move(c, dt);
      if (c.path.length) {
        if (c.state !== 'queue') continue;
      }
      if (c.state === 'queue') {
        if (!c.path.length) {
          c.face = this.map.queueFace(this.queue.indexOf(c));
          c.arrived = true;
          if (c === this.queue[0]) c.frontAt ??= this.sec;
        }
        if (!c.arrived) continue;
        c.qSec += dt;
        c.patience -= (100 / this.cfg.patience.queueSeconds) * dt * (c.greeted ? 0.45 : 1);
        if (c.patience <= 0) this.#walkout(c);
      } else if (c.state === 'waiting') {
        c.face = c.waitFace;
        c.prepSec += dt;
        c.patience = Math.max(0, c.patience - (100 / this.cfg.patience.waitSeconds) * dt);
      } else if (c.state === 'called') {
        c.face = this.map.pickupFace;
        if (c.order.byMe) {
          c.patience = Math.max(0, c.patience - (100 / this.cfg.patience.waitSeconds) * dt);
          c.service = Math.max(0, c.service - dt * 0.012);
          if (this.auto) this.#receive(c);
        } else this.#receive(c);
      } else if (c.state === 'toSeat') {
        c.state = 'eating';
        c.face = this.map.seats[c.seat].face;
        c.sat0 = this.sec;
        c.timer = this.cfg.eatSeconds[0] + this.r() * (this.cfg.eatSeconds[1] - this.cfg.eatSeconds[0]);
        this.emit('sit', c);
      } else if (c.state === 'eating') {
        c.timer -= dt;
        if (c.timer <= 0) {
          this.seatFree[c.seat] = true;
          this.emit('leaveSeat', c);
          this.#leave(c, 'seat');
        }
      } else if (c.state === 'leaving') {
        this.customers.splice(this.customers.indexOf(c), 1);
        this.emit('gone', c);
      }
    }
    this.orders = this.orders.filter((o) => o.state !== 'done');
    if (this.t >= this.cfg.close && !this.queue.length && !this.orders.length && !this.issue) {
      this.done = true;
      this.emit('end', this.report());
    }
  }
  // Skor 0 sampai 1000. Bobot tiap peran ada di config.json > score. Tiap bagian bernilai 0 sampai 1,
  // dan skalanya sengaja ketat supaya main biasa, main bagus, dan main sempurna terlihat bedanya.
  score() {
    const s = this.stats,
      avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0),
      scale = (v, a, b) => clamp((v - a) / (b - a), 0, 1),
      W = this.cfg.score[this.role],
      n = s.tx + s.lost,
      own = this.role === 'cashier' ? s.tills : this.role === 'bar' ? s.made : s.handled,
      // Tanpa ikut bekerja, kepuasan hasil kerja tim tidak ikut dihitung
      part = scale(own, 0, this.role === 'bar' ? s.items * 0.25 : s.tx * 0.5) || 0,
      pace = (sec, par) => (par ? scale(sec / par, 1.9, 0.75) : 0),
      others = { cashier: s.handled + s.made * 0.5, bar: s.helped + s.handled, sendoff: s.helped + s.made * 0.5 }[this.role],
      P = {
        satisfaction: part * scale(avg(s.sats), 60, 100) ** 1.5,
        revenue: scale(s.revenue / this.targetRevenue, 0.3, 1.25),
        accuracy: this.role === 'bar' ? (s.made ? (s.madeOk / s.made) ** 2 : 0) : s.tx ? (1 - s.wrong / s.tx) ** 2 : 0,
        quality: s.made ? scale(s.madeQ / s.made, 0.82, 1) : 0,
        share: s.items ? scale(s.made, 0, s.items * (this.day.prepStaff > 2 ? 0.6 : 0.85)) : 0,
        check: s.tx ? (s.checkOk / s.tx) ** 1.5 : 0,
        speed:
          this.role === 'cashier'
            ? pace(s.tillSec, s.tillPar)
            : this.role === 'bar'
              ? pace(s.barSec, s.barPar)
              : s.handled
                ? (s.handled / s.tx) * scale(s.handSec / s.handled, this.cfg.sendoff.quickSeconds * 2.6, this.cfg.sendoff.quickSeconds * 0.8)
                : 0,
        streak: part * scale(s.best, 0, clamp(n, 1, 15)),
        // Upsell yang diterima, orang yang diajak masuk, dan pos lain yang dibantu
        initiative: scale(s.upsellYes + s.invited + others, 0, this.day.customers * 0.9),
      };
    const parts = Object.entries(W).map(([k, w]) => ({ k, w, v: P[k] })),
      total = Math.round(1000 * parts.reduce((a, p) => a + p.w * p.v, 0));
    return { parts, total, stars: this.cfg.stars.filter((x) => total >= x).length };
  }
  report() {
    const s = this.stats,
      avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
    return {
      ...s,
      map: this.map.id,
      role: this.role,
      dayKey: this.dayKey,
      score: this.score(),
      avgTicket: s.tx ? s.revenue / s.tx : 0,
      avgWait: avg(s.waits),
      satisfaction: avg(s.sats),
      targetRevenue: this.targetRevenue,
      targetTx: this.day.targetTransactions,
      achievement: s.revenue / this.targetRevenue,
      day: this.day.label,
    };
  }
}
