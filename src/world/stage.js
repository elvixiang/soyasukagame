// Panggung: renderer, lampu, waktu siang ke malam, tingkat kualitas, dan foto produk. Tidak tahu apa-apa soal aturan permainan.
import * as T from 'three';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { SMALL } from './kit.js';

// dpr = ketajaman gambar paling tinggi, min = batas bawah saat diturunkan otomatis, every = bayangan diperbarui tiap sekian gambar
export const TIERS = {
  high: { dpr: 1.75, min: 1, shadow: 4096, every: 1, ao: true, lamps: true, env: true },
  mid: { dpr: 1.5, min: 0.85, shadow: 2048, every: 2, ao: false, lamps: true, env: true },
  low: { dpr: 1, min: 0.65, shadow: 1024, every: 3, ao: false, lamps: false, env: false },
};
const ORDER = ['high', 'mid', 'low'];

// Cahaya per jam. Toko tetap hangat, hanya bergeser dari pagi terang ke malam berlampu.
const HOURS = [
  [600, { key: '#ffecd2', k: 2.35, sky: '#fff4e2', h: 0.78, bg: '#ead8ba', lamp: 0.7, ex: 0.98 }],
  [780, { key: '#fff0d9', k: 2.6, sky: '#fff6e8', h: 0.8, bg: '#ecdcc0', lamp: 0.6, ex: 0.99 }],
  [990, { key: '#ffdcae', k: 2.6, sky: '#fff0d9', h: 0.74, bg: '#e8cfa8', lamp: 0.9, ex: 0.98 }],
  [1110, { key: '#ffc78c', k: 2.2, sky: '#ffe6c8', h: 0.68, bg: '#d8b78c', lamp: 1.35, ex: 0.98 }],
  [1200, { key: '#ffd3a2', k: 1.85, sky: '#ffe2c2', h: 0.62, bg: '#bd9e7a', lamp: 1.7, ex: 1 }],
  [1320, { key: '#ffcf9c', k: 1.65, sky: '#ffdcb8', h: 0.58, bg: '#a98b6c', lamp: 1.85, ex: 1 }],
];
const cA = new T.Color(),
  cB = new T.Color();
const mixc = (a, b, k, out) => out.copy(cA.set(a)).lerp(cB.set(b), k);

export class Stage {
  constructor(canvas) {
    const r = (this.r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false }));
    r.shadowMap.enabled = true;
    r.shadowMap.type = T.PCFShadowMap;
    r.shadowMap.autoUpdate = false;
    r.toneMapping = T.ACESFilmicToneMapping;
    r.info.autoReset = false;
    const s = (this.scene = new T.Scene());
    s.matrixWorldAutoUpdate = false;
    s.background = new T.Color('#e6d3b4');
    s.fog = new T.Fog('#e6d3b4', 34, 62);
    const pm = new T.PMREMGenerator(r);
    this.env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
    s.environmentIntensity = 0.3;
    s.add((this.sky = new T.HemisphereLight('#fff3df', '#b8976c', 0.72)));
    const key = (this.key = new T.DirectionalLight('#ffe2ba', 2.5));
    key.castShadow = true;
    const c = key.shadow.camera;
    Object.assign(c, { left: -13, right: 13, top: 12, bottom: -12, near: 1, far: 42 });
    key.shadow.radius = 5;
    key.shadow.bias = -0.0002;
    key.shadow.normalBias = 0.022;
    s.add(key, key.target);
    s.add((this.fill = new T.DirectionalLight('#e9e4dc', 0.42)));
    this.lamps = [0, 1, 2, 3].map(() => {
      const p = new T.PointLight('#ffcb8c', 5, 6, 1.7);
      s.add(p);
      return p;
    });
    this.cam = new T.PerspectiveCamera(25, 1, 1, 90);
    this.scale = 1;
    this.n = this.sum = this.late = 0;
    this.quality = null;
    this.power = [5, 5, 5, 6];
    this.w = this.h = 2;
    // Layar akhir: warna x bayangan sudut, lalu tone mapping yang sama dengan mode ringan
    this.quad = new FullScreenQuad(
      new T.ShaderMaterial({
        uniforms: { tColor: { value: null }, tAO: { value: null }, k: { value: 0.86 }, px: { value: new T.Vector2() } },
        vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
        fragmentShader:
          // Bayangan sudut dihaluskan dengan sembilan titik di sekitarnya, supaya tepinya tidak berbintik
          'varying vec2 vUv;uniform sampler2D tColor;uniform sampler2D tAO;uniform float k;uniform vec2 px;float A(float x,float y){return texture2D(tAO,vUv+vec2(x,y)*px).r;}void main(){vec3 c=texture2D(tColor,vUv).rgb;float a=A(0.,0.)*.16+(A(1.4,.3)+A(-.3,1.4)+A(-1.4,-.3)+A(.3,-1.4))*.12+(A(2.1,2.3)+A(-2.3,2.1)+A(-2.1,-2.3)+A(2.3,-2.1))*.09;c*=mix(vec3(1.),pow(vec3(a),vec3(.86,1.02,1.16)),k);gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}',
        depthTest: false,
        depthWrite: false,
      }),
    );
    this.time(720, 1);
  }
  // Letak lampu utama dan lampu ruangan mengikuti mall
  light(key, map) {
    this.key.position.set(...key);
    this.key.target.position.set(0, 0, 0.3);
    this.fill.position.set(-key[0], 7, -key[2]);
    map.lamps.forEach(([x, y, z, i], n) => {
      this.lamps[n].position.set(x, y, z);
      this.power[n] = i;
    });
    this.stale = true;
  }
  time(m, k = 1) {
    let i = 1;
    while (i < HOURS.length - 1 && m > HOURS[i][0]) i++;
    const [a, A] = HOURS[i - 1],
      [b, B] = HOURS[i],
      q = Math.max(0, Math.min(1, (m - a) / (b - a))),
      f = (n) => A[n] + (B[n] - A[n]) * q;
    mixc(A.key, B.key, q, this.key.color);
    mixc(A.sky, B.sky, q, this.sky.color);
    mixc(A.bg, B.bg, q, this.scene.background);
    this.scene.fog.color.copy(this.scene.background);
    this.key.intensity = f('k');
    this.sky.intensity = f('h') * (this.quality === 'low' ? 1.45 : 1);
    this.r.toneMappingExposure = f('ex');
    this.glow = f('lamp') * k;
    this.lamps.forEach((l, n) => (l.intensity = this.power[n] * this.glow));
  }
  resize(w, h) {
    this.w = w;
    this.h = h;
    const Q = TIERS[this.quality || 'mid'],
      pr = (this.pr = Math.max(Q.min, Math.min(devicePixelRatio || 1, Q.dpr) * this.scale));
    this.r.setPixelRatio(pr);
    this.r.setSize(w, h, false);
    this.cam.aspect = w / h;
    this.cam.updateProjectionMatrix();
    this.#buffers();
    this.stale = true;
  }
  #buffers() {
    this.rt?.depthTexture.dispose();
    this.rt?.dispose();
    this.ao?.dispose();
    this.rt = this.ao = null;
    if (!TIERS[this.quality]?.ao) return;
    const W = Math.round(this.w * this.pr),
      H = Math.round(this.h * this.pr);
    this.rt = new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType, samples: 4, depthTexture: new T.DepthTexture(W, H, T.UnsignedIntType) });
    // Bayangan sudut memakai kedalaman dari gambar utama di setengah ukuran, jadi toko tidak perlu digambar dua kali
    const ao = (this.ao = new GTAOPass(this.scene, this.cam, W, H));
    ao.output = GTAOPass.OUTPUT.Off;
    ao.setGBuffer(this.rt.depthTexture, undefined);
    ao.updateGtaoMaterial({ radius: 0.42, distanceExponent: 1.4, thickness: 0.7, scale: 1.05, samples: 12, screenSpaceRadius: false });
    ao.setSize(Math.ceil(W / 2), Math.ceil(H / 2));
    this.quad.material.uniforms.tColor.value = this.rt.texture;
    this.quad.material.uniforms.tAO.value = ao.gtaoMap;
    this.quad.material.uniforms.px.value.set(2 / W, 2 / H);
  }
  setQuality(q) {
    if (this.quality === q) return;
    this.quality = q;
    this.scale = 1;
    const Q = TIERS[q],
      size = SMALL ? Math.min(2048, Q.shadow) : Q.shadow;
    this.key.shadow.mapSize.setScalar(size);
    this.key.shadow.map?.dispose();
    this.key.shadow.map = null;
    this.lamps.forEach((l) => (l.visible = Q.lamps));
    this.scene.environment = Q.env ? this.env : null;
    this.resize(this.w, this.h);
  }
  // Dipanggil tiap gambar. Kalau perangkat tidak kuat, ketajaman diturunkan dulu, baru tingkat kualitasnya.
  watch(sec) {
    if (sec > 0.5) {
      // Sekali lambat bisa karena pindah tab. Tiga kali berturut-turut berarti perangkatnya memang tidak kuat.
      if (++this.late < 3) return null;
      return this.#lower(1);
    }
    this.late = 0;
    this.sum += sec;
    // Dinilai tiap 80 gambar, atau lebih cepat kalau jelas berat
    if (++this.n < 80 && (this.sum < 2.5 || this.n < 12)) return null;
    const avg = this.sum / this.n;
    this.sum = this.n = 0;
    return avg < 0.0245 ? null : this.#lower(avg);
  }
  #lower(avg) {
    this.late = this.sum = this.n = 0;
    const Q = TIERS[this.quality],
      full = Math.min(devicePixelRatio || 1, Q.dpr),
      next = ORDER[ORDER.indexOf(this.quality) + 1];
    if (full * this.scale > Q.min * 1.05 && (avg < 0.05 || !next)) {
      this.scale = Math.max(Q.min / full, this.scale * 0.85);
      this.resize(this.w, this.h);
      return 'scale';
    }
    if (!next) return null;
    this.setQuality(next);
    return next;
  }
  render() {
    const { r, scene, cam } = this;
    r.info.reset();
    scene.updateMatrixWorld();
    cam.updateMatrixWorld();
    this.f = (this.f || 0) + 1;
    if (this.stale || this.f % TIERS[this.quality].every === 0) {
      r.shadowMap.needsUpdate = true;
      this.stale = false;
    }
    if (!this.rt) {
      r.setRenderTarget(null);
      r.render(scene, cam);
      return;
    }
    r.setRenderTarget(this.rt);
    r.render(scene, cam);
    this.ao.render(r);
    r.setRenderTarget(null);
    this.quad.render(r);
  }
  // Menyiapkan semua shader di belakang layar supaya tidak tersendat saat pertama kali muncul
  compile() {
    this.scene.updateMatrixWorld();
    return this.r.compileAsync(this.scene, this.cam);
  }
  // Foto kecil produk. Memakai renderer yang sama, jadi tidak ada kanvas WebGL kedua.
  shot(obj, eye, look, size = 200) {
    if (!this.studio) {
      const s = new T.Scene(),
        k = new T.DirectionalLight('#fff0d8', 2.2),
        rt = new T.WebGLRenderTarget(size, size, { samples: 4, colorSpace: T.SRGBColorSpace });
      rt.isXRRenderTarget = true; // supaya tone mapping dan sRGB ikut diterapkan
      rt.texture.internalFormat = 'RGBA8';
      s.environment = this.env;
      s.environmentIntensity = 0.32;
      s.add(new T.HemisphereLight('#fff3df', '#b8976c', 0.85), k);
      k.position.set(-1, 2, 1.4);
      const cv = document.createElement('canvas');
      cv.width = cv.height = size;
      this.studio = { s, rt, c: new T.PerspectiveCamera(24, 1, 0.1, 10), cv, g: cv.getContext('2d'), px: new Uint8Array(size * size * 4) };
    }
    const { s, rt, c, cv, g, px } = this.studio,
      r = this.r,
      ex = r.toneMappingExposure,
      old = r.getClearAlpha();
    s.add(obj);
    c.position.set(...eye);
    c.lookAt(...look);
    r.toneMappingExposure = 0.82;
    r.setClearAlpha(0);
    r.setRenderTarget(rt);
    r.clear();
    r.render(s, c);
    r.readRenderTargetPixels(rt, 0, 0, size, size, px);
    r.setRenderTarget(null);
    r.toneMappingExposure = ex;
    r.setClearAlpha(old);
    s.remove(obj);
    const im = g.createImageData(size, size);
    for (let y = 0; y < size; y++) im.data.set(px.subarray((size - 1 - y) * size * 4, (size - y) * size * 4), y * size * 4);
    // Tepi halus tersimpan sudah dikali transparansinya, dikembalikan supaya tidak berpinggir gelap
    const d = im.data;
    for (let i = 0; i < d.length; i += 4) {
      const a = d[i + 3];
      if (a && a < 255) for (let j = 0; j < 3; j++) d[i + j] = Math.min(255, (d[i + j] * 255) / a);
    }
    g.putImageData(im, 0, 0);
    return cv.toDataURL();
  }
}
