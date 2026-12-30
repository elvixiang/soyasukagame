# Uji lewat browser sungguhan: main sehari penuh dengan klik di layar, dua mall x tiga peran x dua bahasa, plus jeda, pengaturan, HP, dan versi web.
# npm run build, lalu python3 test/browser.py [main|layar|bahasa|web|semua] [--foto FOLDER]
import sys, json, time, subprocess, os
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILE = 'file://' + ROOT + '/dist/soya-suka-game.html'
FOTO = sys.argv[sys.argv.index('--foto') + 1] if '--foto' in sys.argv else None
ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--enable-precise-memory-info']
OK = ('GPU stall', 'parallel_shader', 'sigmaRadians', '502', '409', 'Failed to load resource')

class Page:
    def __init__(s, p, url=FILE, w=1366, h=768, lang='id', mall='moi', seen=True, quality='mid', store=None):
        s.b = p.chromium.launch(args=ARGS); s.ctx = s.b.new_context(viewport={'width': w, 'height': h}, has_touch=w <= 820, is_mobile=w <= 820, accept_downloads=True)
        s.pg = s.ctx.new_page(); s.pg.set_default_timeout(180000); s.err = []
        s.pg.on('pageerror', lambda e: s.err.append('PAGE ' + str(e))); s.pg.on('console', lambda m: s.err.append(m.text) if m.type in ('error', 'warning') else None)
        s.pg.add_init_script('window.__soyaTest=(g)=>{window.__game=g}')  # hanya jendela uji yang memegang kendali permainan
        s.pg.add_init_script("if(!localStorage.getItem('soyasuka.settings.v1')){localStorage.setItem('soyasuka.settings.v1',%s);localStorage.setItem('soyasuka.lang','%s')}" % (json.dumps(json.dumps({'mall': mall, 'quality': quality, 'seen': {'cashier': 1, 'bar': 1, 'sendoff': 1} if seen else {}})), lang))
        s.open(url)
    def until(s, code, sec=180):  # wait_for_function dari Playwright memakai eval, dan itu diblokir aturan keamanan versi web
        t = time.time()
        while not s.pg.evaluate(code):
            assert time.time() - t < sec, 'terlalu lama menunggu ' + code
            s.pg.wait_for_timeout(50)
    def open(s, url):
        t = time.time(); s.pg.goto(url); s.until('!!(window.__game&&window.__game.ready)'); s.load = time.time() - t; s.js('__game.freeze=true;__game.lockQuality=true')
    def js(s, code, arg=None): return s.pg.evaluate(code, arg)
    def click(s, sel): s.js("q=>{const e=document.querySelector(q);if(!e||e.disabled||!e.offsetParent&&getComputedStyle(e).position!=='fixed')throw Error('tidak bisa klik '+q);e.click()}", sel)
    def draw(s, n=30): s.js("n=>{const g=__game,v=g.view;v.focus=g.focusOf(g.sim);for(let i=0;i<n;i++)v.update(.05,g.ui.panelInset());v.stage.stale=true;v.render();g.ui.hudAt=0;g.ui.frame();g.ui.frame()}", n)
    def settle(s): s.js("document.getAnimations().forEach(a=>{try{a.finish()}catch(e){}})"); s.pg.wait_for_timeout(60)  # tunggu gerakan panel selesai
    def foto(s, name, n=40):
        if not FOTO: return s.settle()
        s.draw(n); s.settle(); s.pg.screenshot(path=f'{FOTO}/{name}.png')
    def start(s, day='weekday', role='cashier', name='Tia', av='sokaGuy'):
        s.click(f'[data-day={day}]'); s.click(f'[data-r={role}]'); s.click(f'[data-av={av}]'); s.pg.fill('#pname', name); s.click('.go')
    def bad(s): return [e for e in s.err if not any(k in e for k in OK)]
    def done(s, why=''):
        b = s.bad(); assert not b, (why, b[:5]); s.b.close()

# Teks yang memang sama di kedua bahasa: nama menu, angka, dan istilah toko. Selain itu harus punya terjemahan.
SAME = set('Online|TOTAL|Crew|Soka Guy|Soya Girl|Weekday|Weekend|Bar / Preparation|Send Off|Leaderboard|Main|Drink|Dessert|Topping|Dine In|Take Away|Base|Syrup|QRIS|Debit|SM|Bowl|Tray|Paper bag|Sugar|Ice|Hand mixer|Shaker|Ice bin|Paste|Cup sealer|Shake|Black sesame paste|Taro paste|Red bean purple rice paste|Favorites|Work panel|HOT|Topping bar|Cocoa powder|Matcha powder|Liquid sugar'.split('|'))
MISS = r"[...__game.i18n.miss].filter(t=>!/^[+]?\s*(Rp )?[\d.,%x]+( (SUGAR|ICE))?$/.test(t)).map(t=>t.replace(/^[+] /,'')).filter(t=>!Object.values(__game.view.menu.by).some(x=>x.label===t)&&t!=='DESSERT BOWL')"

# Satu hari penuh. Semua tindakan pemain lewat tombol di layar, seperti orang main.
DAY = r"""(role) => { const g=__game,s=g.sim,u=g.ui,M=g.view.menu,Q=(q)=>document.querySelector(q),A=(q)=>[...document.querySelectorAll(q)],C=(q)=>{const e=typeof q==='string'?Q(q):q;if(!e||e.disabled)throw Error('tidak bisa klik '+q+' di pos '+s.me.post);e.click()};
  const T=(q,t)=>{const e=A(q).find((x)=>(x.querySelector('b')?.textContent||x.firstChild.textContent)===t);if(!e||e.disabled)throw Error('tidak ada '+t+' di '+q);e.click()};
  const L=(it)=>M.look(it),ans=(q,it)=>({dessert:it.id,base:L(it)?.base,toppings:L(it)&&[...new Set(L(it).toppings)],syrup:L(it)?.syrup,sugar:it.sugar,ice:it.ice,powder:{choco:'cocoa',matcha:'matcha'}[it.id],paste:{sesamemilk:'sesame',tarocloud:'taro',redbeanvelvet:'redbean'}[it.id]})[q.pick];
  const cat={set:'main',diy:'main',drink:'drink',dessert:'dessert'},log={klik:0,total:0,tx:0,uang:0,sambut:0,bantu:0};let n=0,wait=0,up=0;
  while(!s.done&&n++<60000){s.step(1/30);if(n%10||--wait>0)continue;g.view.focus=g.focusOf(s);g.view.update(.02,u.panelInset());u.frame();
    if(s.issue&&!s.issue.called){C('#alert .btn');log.klik++;continue}
    const p=s.me.post;
    if(s.serving){const c=s.current;if(!s.diningType){if(A('.tile').length)throw Error('menu muncul sebelum mode dipilih');C(A('.two button')[c.takeaway?1:0]);continue}
      if(s.cart.length<c.wanted.length&&!up){const it=c.wanted[s.cart.length];C(`[data-c=${cat[it.kind]}]`);if(it.kind==='diy'){T('.tile','DESSERT BOWL');for(const x of M.partsOf(it))T('.pop .opt',x.t);C('.pop .go')}else{T('.tile',M.nameOf(it));if(it.kind==='drink'){T('.pop .opt',it.sugar);T('.pop .opt',it.ice);C('.pop .go')}}log.klik++;continue}
      if(!up){up=1;const mau=c.wanted.reduce((a,i)=>a+M.priceOf(i),0);if(s.cartTotal!==mau)throw Error('total beda '+s.cartTotal+' '+mau);if(log.tx%3===1&&!Q('[data-u=drink]').disabled){C('[data-u=drink]');wait=6;continue}}
      C(log.tx%2?'.tot':'.pay');if(A('.pop .two button').map((b)=>b.textContent).join()!=='QRIS,Debit')throw Error('cara bayar');const sum=s.cartTotal;if(log.tx===2)C(A('.pop .two button').find((b)=>b.textContent!==c.pay));if(s.current!==c)throw Error('cara bayar salah diterima');C(A('.pop .two button').find((b)=>b.textContent===c.pay));log.uang+=sum;log.tx++;up=0;continue}
    if(p==='cashier'&&s.atCounter&&!s.current&&Q('.tag .greet:not(.sm)')){C('.tag .greet:not(.sm)');log.sambut++;wait=role==='cashier'?14:6;continue}
    if(p==='bar'){const m=s.make;if(!m){if(Q('#kds .do')){C('#kds .do');log.klik++;continue}}else if(m.phase==='choose'){C(`#work [data-st="${s.task.st}"]`);continue}else if(m.phase==='act'){const q=s.task;if(q.act==='choice'){for(const v of [].concat(ans(q,m.k.it)))C(`#work [data-o="${v}"]`);if(q.multi)C('#work .btn.wide')}else{if(!Q('#work .btn.wide'))throw Error('tombol tahan hilang');s.act(q.act==='fill'?.8:7)}continue}}
    if(p==='sendoff'){const sd=A('#work .act>.btn.wide').find((b)=>!b.hidden);if(s.check&&!s.check.bad.size&&sd){C(sd);continue}if(s.check){const o=s.check.o,rows=A('#work .row'),b=o.items.findIndex((k)=>k.mistake&&!s.check.bad.has(k));if(b>=0){C(rows[b].querySelector('button'));continue}if(s.check.bad.size){C('#work .act .btn');continue}const bs=A('#work .opt.big');if(!bs[0].disabled){C(bs[o.takeaway?1:0]);log.klik++}continue}if(Q('.tag .give'))continue;const gv=A('.tag .greet').find((b)=>b.textContent.length&&s.orders.some((o)=>o.byMe&&o.state==='called'&&!o.customer.path.length));if(gv){C(gv);continue}if(Q('#kds .do')){C('#kds .do');continue}}
    const hp=A('#help .btn');if(hp.length&&p!==role&&s.free&&(s.taskAt(role)||!s.taskAt(p))){C(hp[0]);continue}
    if(p===role&&s.assists.length&&log.bantu<4&&s.mode==='cashier'){const b=hp.at(-1);if(b){C(b);log.bantu++;wait=4}}
  }
  const r=s.report();if(!s.done)throw Error('hari tidak selesai');if(role==='cashier'&&(r.revenue!==log.uang||r.tx!==log.tx))throw Error('laporan beda '+[r.revenue,log.uang,r.tx,log.tx]);if(r.served!==r.tx)throw Error('ada pesanan tertinggal');
  return {...log,skor:r.score.total,bintang:r.score.stars,puas:Math.round(r.satisfaction),komplain:r.complaints,pergi:r.lost,dibuat:r.made,diserahkan:r.handled,beruntun:r.best} }"""

def main(p):
    i = 0
    for mall in ('moi', 'bxc'):
        for role in ('cashier', 'bar', 'sendoff'):
            for day in ('weekday', 'weekend'):
                lang = ('id', 'en')[i % 2]; i += 1; q = Page(p, lang=lang, mall=mall, seen=lang == 'id'); q.start(day, role, 'Tia', ('sokaGuy', 'soyaGirl')[i % 2]); r = q.js(DAY, role); q.pg.wait_for_selector('#report', timeout=9000); q.pg.wait_for_timeout(1300)
                s = q.js("[+document.querySelector('.grade b').textContent,document.querySelectorAll('.stars .on').length,document.querySelector('.rk').textContent,document.querySelector('#report .note').textContent]"); assert s[0] == r['skor'] and s[1] == r['bintang'], (s, r)
                q.foto(f'laporan-{mall}-{role}-{day}-{lang}', 3); q.click('#report .lb'); own = q.js("[[...document.querySelectorAll('#boards .on')].map(b=>b.textContent),document.querySelector('.lbs .me')?.textContent,[...document.querySelectorAll('.lbs li')].length]"); assert own[0][0] == mall.upper() and str(r['skor']) in own[1].replace('.', '').replace(',', ''), own
                q.click(f"[data-m={'bxc' if mall == 'moi' else 'moi'}]"); assert q.js("document.querySelectorAll('.lbs li').length") == 0, 'skor bocor ke mall lain'; q.click('#boards .x'); q.click('.ag'); assert q.js("[__game.sim.t,__game.sim.map.id]") == [600, mall]
                miss = [t for t in q.js(MISS) if t not in SAME] if lang == 'en' else []; assert not miss, miss; print(mall, day.ljust(7), role.ljust(7), lang, json.dumps(r)); q.done(mall + role)

def layar(p):
    # Halaman biasa, tanpa jendela uji: tetap jalan, dan kendali permainan tidak bisa dipegang dari luar
    b = p.chromium.launch(args=ARGS); g = b.new_page(); g.goto(FILE); g.wait_for_selector('#title .go', timeout=120000); g.fill('#pname', 'Tamu'); g.click('.go'); g.wait_for_selector('#hud:not([hidden])'); assert g.evaluate("[typeof window.__game,typeof window.__soyaTest]") == ['undefined', 'undefined']; b.close()
    # Panduan pertama main maju sendiri, lalu tidak muncul lagi
    q = Page(p, seen=False, mall='bxc'); q.foto('awal-laptop'); q.start('weekday', 'cashier'); G = "document.querySelector('#guide small')?.textContent"; assert q.js(G) == 'Panduan 1 dari 5'; q.foto('panduan')
    q.js("(()=>{const s=__game.sim;while(!s.atCounter)s.step(1/30);s.greet()})()"); q.pg.wait_for_timeout(700); q.js('__game.ui.frame()'); assert q.js(G) == 'Panduan 2 dari 5', q.js(G)
    q.click('#guide .lnk'); assert not q.js("!!document.querySelector('#guide')"); assert q.js("__game.settings.seen('cashier')")
    # Jeda dari tombol, pengaturan, volume, kualitas, lanjut
    t0 = q.js('__game.sim.t'); q.click('[data-a=pause]'); assert q.js('__game.paused'); q.foto('jeda', 2); q.click('#pause .st'); q.foto('pengaturan', 2); q.js("(()=>{const r=document.querySelector('[data-v=music]');r.value=0;r.oninput()})()"); assert q.js("__game.settings.get('vol').music") == 0
    for k in ('low', 'high', 'mid'): q.click(f'[data-q={k}]'); assert q.js('__game.view.quality') == k; q.draw(2)
    q.click('#settings .x'); q.click('#pause .go'); assert not q.js('__game.paused') and q.js('__game.sim.t') == t0 and not q.js("!!document.querySelector('.cover')")
    q.pg.keyboard.press('p'); assert q.js('__game.paused'); q.pg.keyboard.press('Escape'); assert not q.js('__game.paused')
    q.click('[data-a=speed]'); assert q.js('__game.speed') == 2; q.click('[data-a=snd]'); assert q.js("__game.settings.get('sound')") is False
    # Ke layar awal harus dua kali klik, lalu tokonya hidup lagi di belakang
    q.click('[data-a=pause]'); q.click('#pause .hm'); assert q.js('!!__game.sim'); q.click('#pause .hm'); assert q.js('!__game.sim&&!!__game.demo') and q.js("!!document.querySelector('#title')"); q.done('jeda')
    # Bolak-balik mall tidak menumpuk memori
    q = Page(p); mem = []
    for k in range(4):
        for m in ('bxc', 'moi'):
            q.click(f'[data-mall={m}]'); q.until(f"!!(__game.demo&&__game.demo.map.id==='{m}')"); q.draw(2)
        mem.append(q.js("[__game.view.stage.r.info.memory.geometries,__game.view.stage.r.info.memory.textures,Math.round(performance.memory.usedJSHeapSize/1e6)]"))
    print('memori ganti mall [bentuk, tekstur, MB]:', mem); assert mem[-1][0] < mem[0][0] * 1.4 + 30; q.done('memori')
    # Dua hari berturut-turut: orang yang pulang tidak meninggalkan sampah di memori
    q = Page(p, mall='bxc'); q.start('weekend', 'sendoff'); RUN = "(()=>{const g=__game,s=g.sim;let n=0;while(!s.done&&n++<30000){s.step(1/30);if(n%60===0){g.view.update(.05,{x:0,y:0});if(n%600===0)g.view.render()}if(s.issue&&!s.issue.called)s.callSM();if(s.check){const o=s.check.o;s.callOut(o.takeaway?'bag':'tray')}else if(!s.handOver()){const o=s.orders.find(o=>o.state==='check');if(o)s.openCheck(o)}}g.view.update(.05,{x:0,y:0});g.view.render();return [g.view.stage.r.info.memory.geometries,g.view.stage.r.info.memory.textures,g.view.actors.size,g.view.props.size]})()"
    a = q.js(RUN); q.pg.wait_for_selector('#report', timeout=9000); q.click('.ag'); b = q.js(RUN); print('memori hari 1 dan 2 [bentuk, tekstur, orang, barang]:', a, b); q.pg.wait_for_selector('#report', timeout=9000); q.click('.ag'); c = q.js(RUN); print('hari 3:', c); assert c[0] < 300 and c[0] - b[0] < 45 and c[1] < 190 and c[1] - b[1] < 25; q.done('sampah')  # simpanan model dan wajah ada batasnya, jadi berhenti tumbuh
    # Komplain: panggil SM tepat waktu, lalu biarkan habis waktunya. Greeter: sapa, tawarkan, kembali
    for mall in ('moi', 'bxc'):
        q = Page(p, mall=mall); q.start('weekday', 'cashier', av='soyaGirl'); WR = "(()=>{const s=__game.sim;let n=0;while(!s.atCounter&&n++<9000)s.step(1/30);s.greet();const x=s.current.wanted.some(i=>i.id==='peanutbites')?'daifuku':'peanutbites';s.add({kind:'dessert',id:x});s.add({kind:'dessert',id:x});s.setDining('dinein');s.pay();n=0;while(!s.issue&&n++<9000)s.step(1/30);s.step(.6);__game.ui.frame();return !!s.issue})()"
        assert q.js(WR); q.foto('komplain-' + mall); q.click('#alert .btn'); q.js('__game.advance(8)'); assert q.js('__game.sim.stats.resolved') == 1; assert q.js(WR); q.js('__game.advance(3)'); assert q.js('__game.sim.stats.unresolved') == 1
        q.js("(()=>{const s=__game.sim;let n=0;while(!s.canGreet&&n++<20000){if(s.issue&&!s.issue.called)s.callSM();if(s.atCounter&&!s.current&&s.greet()){JSON.parse(JSON.stringify(s.current.wanted)).forEach(x=>s.add(x));s.setDining('dinein');s.pay()}s.step(1/30)}__game.ui.frame()})()"); q.click('#help .btn')
        q.js("(()=>{const g=__game,s=g.sim;let n=0;while(!(s.mode==='greeting'&&s.passers.some(p=>s.canTalk(p)))&&n++<3000)s.step(1/30);for(let i=0;i<40;i++)g.view.update(.05,{x:0,y:0});g.ui.frame()})()"); q.foto('greeter-' + mall); q.click('.greet.sm'); q.js('__game.sim.r=()=>.1'); q.foto('sapa-' + mall); q.click('.it2'); assert q.js('__game.sim.stats.invited') == 1; q.js('__game.ui.frame()'); q.click('#help .btn'); q.js('__game.advance(14);__game.ui.frame()'); assert q.js('[__game.sim.mode,__game.view.mode]') == ['cashier', 'bar'], q.js('[__game.sim.mode,__game.view.mode]'); q.done('greeter ' + mall)
    # HP tegak, HP miring, tablet
    for w, h, n in ((390, 844, 'hp'), (844, 390, 'miring'), (820, 1180, 'tablet'), (1024, 768, 'tablet-miring'), (1920, 1080, 'besar')):
        q = Page(p, w=w, h=h, mall='bxc'); q.foto('awal-' + n); q.start('weekend', 'cashier'); q.js("(()=>{const s=__game.sim;while(!s.atCounter)s.step(1/30)})()"); q.foto('main-' + n); q.js("(()=>{const g=__game;for(let i=0;i<40;i++)g.view.update(.05,g.ui.panelInset());g.ui.frame()})()"); q.click('.greet'); q.foto('sambut-' + n)
        q.js("document.querySelector('.two button').click();[...document.querySelectorAll('.tile')].find(e=>e.textContent.includes('DESSERT BOWL')).click()"); q.foto('bowl-' + n, 4); v = q.js("(()=>{const e=document.querySelector('.pop>div').getBoundingClientRect();return e.left>=-1&&e.right<=innerWidth+1&&e.bottom<=innerHeight+1})()"); assert v, n + ' popup keluar layar'
        over = q.js("[...document.querySelectorAll('#hud,#ctl,#pos,#help,#guide')].filter(e=>e.offsetParent!==null||getComputedStyle(e).position==='fixed').map(e=>[e.id,e.getBoundingClientRect()]).filter(([i,r])=>r.width&&(r.right>innerWidth+2&&i!=='pos'||r.left<-2)).map(x=>x[0])"); assert not over, (n, over); q.done(n)
        q = Page(p, w=w, h=h, mall='moi'); q.start('weekend', 'bar'); q.js("(()=>{const s=__game.sim;let n=0;while(!s.todo&&n++<20000)s.step(1/30);s.step(.3);__game.ui.frame()})()"); q.foto('tiket-' + n); q.click('#kds .do'); q.foto('racik-' + n); assert q.js("getComputedStyle(document.querySelector('#work li.on')).display!=='none'&&document.querySelector('#work li.on').dataset.n==='1'"), n + ' langkah tidak terlihat'; q.done(n + ' bar')

def bahasa(p):
    # English: layar awal, jeda, pengaturan, dan leaderboard tidak menyisakan teks Indonesia
    q = Page(p, lang='en', mall='bxc', seen=False); q.click('.lb'); q.click('#boards .x'); q.start('weekend', 'cashier'); q.click('[data-a=pause]'); q.click('#pause .st'); q.click('[data-q=low]'); q.click('[data-q=auto]'); q.click('#settings .gd'); q.click('#settings .x'); q.click('#pause .hm')
    miss = [t for t in q.js(MISS) if t not in SAME]; assert not miss, miss
    # Ganti bahasa di layar awal langsung berlaku
    q.click('#pause .hm'); q.click('#title [data-l=id]'); assert 'Mau jaga toko mana' in q.js("document.querySelector('#title').textContent"); q.click('#title [data-l=en]'); assert 'Which store' in q.js("document.querySelector('#title').textContent")
    # Semua bunyi, dekat dan jauh, bisa dimainkan
    n = q.js("(async()=>{const S=__game.sfx;S.init();S.mute(false);S.music.start();S.ambience.start();for(const k of S.list()){S.play(k,{n:4});S.play(k,{far:true,delay:.1});await new Promise(r=>setTimeout(r,25))}await new Promise(r=>setTimeout(r,900));const r=[S.list().length,S.ctx.state,S.music.playing];S.music.stop();S.ambience.stop();return r})()"); assert n[0] > 30 and n[1:] == ['running', True], n; q.done('bahasa')

def web(p):
    srv = subprocess.Popen(['node', ROOT + '/test/server.mjs']); time.sleep(1.5); U = 'http://localhost:4173/'
    try:
        q = Page(p, U, mall='bxc'); assert q.js("document.fonts.check('600 20px Figtree')"); assert q.js("typeof __game.ui.targetOf('bxc','weekday')") == 'number'; q.start('weekday', 'sendoff', 'Rani'); r = q.js(DAY, 'sendoff'); q.pg.wait_for_selector('#report', timeout=9000); q.pg.wait_for_timeout(1500); assert 'Peringkat 1' in q.pg.inner_text('.rk'), q.pg.inner_text('.rk')
        # Bagikan skor menghasilkan gambar
        with q.pg.expect_download() as d: q.click('.sh')
        f = d.value.path(); assert open(f, 'rb').read(4) == b'\x89PNG'; 
        if FOTO: d.value.save_as(FOTO + '/kartu-skor.png')
        # Gagal kirim lalu terkirim sendiri
        q.pg.request.get(U + '__down'); q.js("(async()=>{window.R=await __game.board.send({id:'telat',name:'Budi',mall:'bxc',day:'weekend',role:'bar',score:999,revenue:1,tx:1,sat:1}).catch(e=>e.message)})()"); q.pg.wait_for_timeout(500); assert q.js("JSON.parse(localStorage['soyasuka.pending.v1']).length") == 1; q.pg.request.get(U + '__up'); q.open(U); q.pg.wait_for_timeout(900); assert q.js("[JSON.parse(localStorage['soyasuka.pending.v1']).length,__game.board.list('bxc','weekend','bar')[0].name,__game.board.list('moi','weekend','bar').length]") == [0, 'Budi', 0]
        # Bisa dibuka lagi tanpa internet
        q.until("navigator.serviceWorker.ready.then(()=>true)"); q.open(U); q.js("__game.voice.load()"); q.pg.wait_for_timeout(2500); q.ctx.set_offline(True); q.open(U); assert q.js('__game.ready'); print('web: memuat', round(q.load, 1), 'dtk tanpa internet, suara', q.js("['id-f1','id-crewf'].map(n=>__game.voice.ready(n.slice(3)))")); q.err = [e for e in q.err if 'ERR_INTERNET' not in e and 'fetch' not in e.lower()]; q.done('web')
        h = subprocess.run(['curl', '-sI', '--noproxy', 'localhost', U], capture_output=True, text=True).stdout.lower(); assert 'content-security-policy' in h
    finally: srv.kill()

if __name__ == '__main__':
    w = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith('--') else 'semua'
    if FOTO: os.makedirs(FOTO, exist_ok=True)
    with sync_playwright() as p:
        for n, f in (('main', main), ('layar', layar), ('bahasa', bahasa), ('web', web)):
            if w in (n, 'semua'): t = time.time(); f(p); print(n, 'lolos dalam', round(time.time() - t), 'dtk')
