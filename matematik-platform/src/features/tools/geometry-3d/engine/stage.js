// Three.js sahne motoru: çalışma matı, masa, ışıklar, kamera ve yumuşak gölge akümülasyonu + eksiksiz bellek temizliği.
import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const COL = { red: '#c8321f', ink: '#1c1b1a', paper: '#faf8f3', mat: '#1f5647', grey: '#6f6e6b' };

const hal = (i, b) => {
  let f = 1;
  let r = 0;
  let k = i + 1;
  while (k > 0) {
    f /= b;
    r += f * (k % b);
    k = Math.floor(k / b);
  }
  return r;
};

const cv = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};

export const tex = (c, o = {}) => {
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  Object.assign(t, o);
  return t;
};

export const smooth = (t) => t * t * (3 - 2 * t);
export const io = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
export const out = (t) => 1 - (1 - t) ** 3;
export const back = (t) => {
  const c = 1.4;
  return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2;
};

export class Stage {
  constructor(canvas, { lite = false } = {}) {
    this.lite = lite;
    this.cv = canvas;
    this.disposed = false;
    const r = (this.r = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }));
    r.shadowMap.enabled = true;
    r.shadowMap.type = T.PCFSoftShadowMap;
    r.localClippingEnabled = true;
    r.autoClear = false;
    const s = (this.s = new T.Scene());
    s.background = new T.Color('#191511');
    this.cam = new T.PerspectiveCamera(26, 1, 1, 400);
    const pm = new T.PMREMGenerator(r);
    const envScene = new RoomEnvironment();
    this.envRT = pm.fromScene(envScene, 0.04);
    s.environment = this.envRT.texture;
    s.environmentIntensity = 0.16;
    envScene.dispose?.();
    pm.dispose();

    const L = (c, i) => {
      const l = new T.DirectionalLight(c, i);
      l.castShadow = true;
      l.shadow.mapSize.setScalar(lite ? 1024 : 1536);
      l.shadow.bias = -0.00025;
      l.shadow.normalBias = 0.006;
      l.shadow.radius = 2.2;
      s.add(l, l.target);
      return l;
    };
    this.key = L('#fff7ec', 2.4);
    this.dome = L('#e6edf5', 1.5);
    this.samples = 0;
    this.maxS = lite ? 48 : 96;
    this.nMove = lite ? 3 : 5;
    this.view = { x: 0, y: 0, z: 0, w: 46, az: 0, el: 62, fov: 26, ap: 1 };
    this.usr = { az: 0, el: 0, zoom: 1, px: 0, pz: 0 };
    this.pad = { r: 0, b: 0 };
    this.dirty = true;

    const q = (this.quadGeo = new T.PlaneGeometry(2, 2));
    this.oc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const vs = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
    this.mAdd = new T.ShaderMaterial({
      uniforms: { t: { value: null }, a: { value: 1 } },
      vertexShader: vs,
      fragmentShader:
        'varying vec2 v;uniform sampler2D t;uniform float a;void main(){gl_FragColor=vec4(min(texture2D(t,v).rgb,vec3(6.)),a);}',
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    this.mOut = new T.ShaderMaterial({
      uniforms: { t: { value: null }, e: { value: 1.0 }, s: { value: 0 } },
      vertexShader: vs,
      fragmentShader: `varying vec2 v;uniform sampler2D t;uniform float e,s;
       vec3 neu(vec3 c){float x=min(c.r,min(c.g,c.b));float o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<.76)return c;float d=.24;float n=1.-d*d/(p+d-.76);c*=n/p;float g=1.-1./(.15*(p-n)+1.);return mix(c,vec3(n),g);}
       float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
       void main(){vec3 c=texture2D(t,v).rgb*e;vec2 q=v-.5;c*=1.-.42*smoothstep(.35,.95,length(q)*1.25);c=neu(c);c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));c+=(h(gl_FragCoord.xy)-.5)*.012;gl_FragColor=vec4(c,1.);}`,
      depthTest: false,
      depthWrite: false,
    });
    this.q1 = new T.Mesh(q, this.mAdd);
    this.q2 = new T.Mesh(q, this.mOut);
    this.q1.frustumCulled = this.q2.frustumCulled = false;
    this.sA = new T.Scene().add(this.q1);
    this.sO = new T.Scene().add(this.q2);
    const onRestored = () => {
      if (this.disposed) return;
      this.samples = 0;
      this.dirty = true;
      this.resize();
    };
    this._onRestored = onRestored;
    canvas.addEventListener('webglcontextrestored', onRestored);
    this.desk();
    this.resize();
  }

  desk() {
    const s = this.s;
    const g = (this.props = new T.Group());
    s.add(g);
    {
      const c = cv(1024, 1024);
      const x = c.getContext('2d');
      x.fillStyle = '#4a3527';
      x.fillRect(0, 0, 1024, 1024);
      for (let i = 0; i < 900; i++) {
        const y = Math.random() * 1024;
        x.strokeStyle = `rgba(${Math.random() < 0.5 ? '22,12,7' : '128,92,64'},${Math.random() * 0.11})`;
        x.lineWidth = 0.6 + Math.random() * 2.4;
        x.beginPath();
        x.moveTo(0, y);
        x.bezierCurveTo(300, y + Math.random() * 16 - 8, 700, y + Math.random() * 16 - 8, 1024, y);
        x.stroke();
      }
      const t = tex(c, { wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping });
      t.repeat.set(3, 5);
      const d = new T.Mesh(new T.PlaneGeometry(260, 200), new T.MeshStandardMaterial({ map: t, roughness: 0.62 }));
      d.rotation.x = -Math.PI / 2;
      d.position.y = -0.62;
      d.receiveShadow = true;
      g.add(d);
    }
    const MW = 64;
    const MH = 46;
    {
      const S = this.lite ? 26 : 40;
      const c = cv(MW * S, MH * S);
      const x = c.getContext('2d');
      x.fillStyle = '#1d5245';
      x.fillRect(0, 0, c.width, c.height);
      const n = x.getImageData(0, 0, c.width, c.height);
      for (let i = 0; i < n.data.length; i += 4) {
        const k = (Math.random() - 0.5) * 9;
        n.data[i] += k;
        n.data[i + 1] += k;
        n.data[i + 2] += k;
      }
      x.putImageData(n, 0, 0);
      x.strokeStyle = 'rgba(206,228,196,.5)';
      x.fillStyle = 'rgba(206,228,196,.72)';
      x.font = `${S * 0.62}px Helvetica,Arial`;
      x.textAlign = 'center';
      const m = 2;
      const w = MW - 4;
      const h = MH - 4;
      for (let i = 0; i <= w; i++) {
        x.lineWidth = i % 5 ? S * 0.018 : S * 0.045;
        x.globalAlpha = i % 5 ? 0.42 : 0.9;
        x.beginPath();
        x.moveTo((m + i) * S, m * S);
        x.lineTo((m + i) * S, (m + h) * S);
        x.stroke();
        if (i % 5 === 0) {
          x.fillText(i, (m + i) * S, (MH - 0.95) * S);
          x.fillText(i, (m + i) * S, 1.55 * S);
        }
      }
      for (let i = 0; i <= h; i++) {
        x.lineWidth = i % 5 ? S * 0.018 : S * 0.045;
        x.globalAlpha = i % 5 ? 0.42 : 0.9;
        x.beginPath();
        x.moveTo(m * S, (m + i) * S);
        x.lineTo((m + w) * S, (m + i) * S);
        x.stroke();
        if (i % 5 === 0 && i) x.fillText(i, 1.2 * S, (MH - m - i + 0.22) * S);
      }
      this.matTex = tex(c);
      const sh = new T.Shape();
      const R = 1.4;
      const a = MW / 2;
      const b = MH / 2;
      sh.moveTo(-a + R, -b)
        .lineTo(a - R, -b)
        .quadraticCurveTo(a, -b, a, -b + R)
        .lineTo(a, b - R)
        .quadraticCurveTo(a, b, a - R, b)
        .lineTo(-a + R, b)
        .quadraticCurveTo(-a, b, -a, b - R)
        .lineTo(-a, -b + R)
        .quadraticCurveTo(-a, -b, -a + R, -b);
      const G = new T.ExtrudeGeometry(sh, {
        depth: 0.3,
        bevelEnabled: true,
        bevelSize: 0.05,
        bevelThickness: 0.05,
        bevelSegments: 2,
        curveSegments: 10,
      });
      const uv = G.attributes.uv;
      const p = G.attributes.position;
      for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / MW + 0.5, p.getY(i) / MH + 0.5);
      const k = new T.Mesh(G, (this.matMat = new T.MeshStandardMaterial({ map: this.matTex, roughness: 0.78 })));
      k.rotation.x = -Math.PI / 2;
      k.position.y = -0.52;
      k.receiveShadow = k.castShadow = true;
      g.add(k);
      this.MW = MW;
      this.MH = MH;
    }
    // Çelik cetvel
    {
      const c = cv(1550, 150);
      const x = c.getContext('2d');
      x.fillStyle = '#b9bcbd';
      x.fillRect(0, 0, 1550, 150);
      for (let i = 0; i < 500; i++) {
        x.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '60,60,64'},${Math.random() * 0.08})`;
        x.fillRect(0, Math.random() * 150, 1550, 0.8);
      }
      x.fillStyle = '#222';
      x.font = '26px Helvetica,Arial';
      for (let i = 0; i <= 300; i++) {
        const h = i % 10 === 0 ? 46 : i % 5 === 0 ? 34 : 24;
        x.fillRect(25 + i * 5, 0, 1.3, h);
        if (i % 10 === 0) x.fillText(i / 10, 25 + i * 5 - (i >= 100 ? 14 : 7), 74);
      }
      const m = new T.Mesh(
        new T.BoxGeometry(31, 0.1, 3),
        new T.MeshStandardMaterial({ map: tex(c), roughness: 0.34, metalness: 0.75 }),
      );
      m.position.set(-3, -0.1, 18.7);
      m.rotation.y = 0.035;
      m.castShadow = m.receiveShadow = true;
      g.add(m);
    }
    const std = (c, r = 0.5, m = 0) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
    const lathe = (p, m) => {
      const o = new T.Mesh(new T.LatheGeometry(p.map((a) => new T.Vector2(...a)), 28), m);
      o.castShadow = true;
      return o;
    };
    // Kırmızı kalem
    {
      const p = (this.pen = new T.Group());
      p.add(
        lathe([[0, 0], [0.035, 0.06], [0.09, 0.5], [0.24, 1.5], [0.3, 1.9]], std('#b9b6ae', 0.3, 0.8)),
        lathe([[0.3, 1.9], [0.36, 2], [0.38, 5], [0.38, 11.4]], std('#c8321f', 0.32)),
        lathe([[0.38, 11.4], [0.4, 11.5], [0.4, 13.4], [0.3, 13.7], [0, 13.75]], std('#24211f', 0.45)),
      );
      const k = new T.Mesh(new T.BoxGeometry(0.16, 3, 0.1), std('#d2d0cb', 0.25, 0.9));
      k.position.set(0.46, 11.9, 0);
      k.castShadow = true;
      p.add(k);
      g.add(p);
    }
    // Maket bıçağı
    {
      const p = (this.knife = new T.Group());
      const sh = new T.Shape()
        .moveTo(0, 0)
        .lineTo(0.34, 0.75)
        .lineTo(0.34, 1.7)
        .lineTo(-0.2, 1.7)
        .lineTo(-0.2, 0.9)
        .lineTo(0, 0);
      const b = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: false }), std('#d8dadb', 0.18, 1));
      b.position.z = -0.015;
      b.castShadow = true;
      p.add(
        b,
        lathe(
          [[0.12, 1.4], [0.3, 1.7], [0.34, 2.4], [0.26, 2.6], [0.36, 2.9], [0.36, 4.4], [0.3, 4.6], [0.3, 12.4], [0.22, 12.7], [0, 12.75]],
          std('#aeb1b2', 0.32, 0.85),
        ),
      );
      g.add(p);
    }
    this.rest();
    // Silgi
    {
      const e = new T.Mesh(new RoundedBoxGeometry(2.6, 1, 1.5, 3, 0.14), std('#ece9e1', 0.85));
      e.position.set(26.6, 0.28, 8);
      e.rotation.y = 0.5;
      e.castShadow = e.receiveShadow = true;
      const b = new T.Mesh(new T.BoxGeometry(1.7, 1.03, 1.53), std('#2b4a6b', 0.7));
      b.position.copy(e.position);
      b.rotation.y = 0.5;
      b.translateX(0.42);
      b.castShadow = true;
      g.add(e, b);
    }
  }

  rest() {
    const lay = (o, x, z, a, y) => {
      o.scale.setScalar(1);
      o.position.set(x, y, z);
      o.rotation.set(Math.PI / 2, 0, 0);
      o.rotation.order = 'YXZ';
      o.rotation.y = a;
    };
    lay(this.pen, 25.4, -9.5, 0.16, 0.17);
    lay(this.knife, -25.2, -7.5, -0.12, 0.15);
    this.pen.busy = this.knife.busy = false;
  }

  resize() {
    if (this.disposed) return;
    const w = this.cv.clientWidth || innerWidth;
    const h = this.cv.clientHeight || innerHeight;
    if (w < 2 || h < 2) return;
    const d = Math.min(devicePixelRatio || 1, this.lite ? 1.75 : 1.6) * (this.q || 1);
    this.w = w;
    this.h = h;
    this.r.setPixelRatio(d);
    this.r.setSize(w, h, false);
    const W = Math.max(1, Math.round(w * d));
    const H = Math.max(1, Math.round(h * d));
    this.dpr = d;
    for (const k of ['rt', 'acc']) this[k]?.dispose();
    const o = { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter };
    this.rt = new T.WebGLRenderTarget(W, H, { ...o, depthBuffer: true });
    this.acc = new T.WebGLRenderTarget(W, H, { ...o, depthBuffer: false });
    this.cam.aspect = w / h;
    this.touch();
  }

  touch() {
    this.dirty = true;
  }

  place(k) {
    const v = this.view;
    const u = this.usr;
    const c = this.cam;
    const D = Math.PI / 180;
    const az = (v.az + u.az) * D;
    const el = Math.max(4, Math.min(89.5, v.el + u.el)) * D;
    const vw = Math.max(100, this.w - this.pad.r);
    const vh = Math.max(100, this.h - this.pad.b);
    c.fov = v.fov;
    const t = Math.tan((v.fov * D) / 2);
    const need = Math.max((v.w * this.h) / vw, ((v.h || v.w * 0.5) * this.h) / vh);
    const d = (need / (2 * t)) * u.zoom;
    this.dist = d;
    const tg = new T.Vector3(v.x + u.px, v.y, v.z + u.pz);
    const p = new T.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el))
      .multiplyScalar(d)
      .add(tg);
    c.position.copy(p);
    c.up.set(0, 1, 0);
    if (el > 89 * D) c.up.set(-Math.sin(az), 0, -Math.cos(az));
    c.lookAt(tg);
    let jx = 0;
    let jy = 0;
    if (k != null) {
      jx = hal(k, 2) - 0.5;
      jy = hal(k, 3) - 0.5;
      const a = 2 * Math.PI * hal(k, 5);
      const r =
        Math.sqrt(hal(k, 7)) *
        d *
        0.0036 *
        v.ap *
        (1 - 0.8 * smooth(Math.max(0, Math.min(1, (v.el + u.el - 40) / 22))));
      const X = new T.Vector3().setFromMatrixColumn(c.matrixWorld, 0);
      const Y = new T.Vector3().setFromMatrixColumn(c.matrixWorld, 1);
      c.updateMatrixWorld();
      X.setFromMatrixColumn(c.matrixWorld, 0);
      Y.setFromMatrixColumn(c.matrixWorld, 1);
      c.position.addScaledVector(X, Math.cos(a) * r).addScaledVector(Y, Math.sin(a) * r);
      c.lookAt(tg);
    }
    c.near = Math.max(0.5, d - 70);
    c.far = d + 190;
    c.setViewOffset(this.w, this.h, this.pad.r / 2 + jx / this.dpr, this.pad.b / 2 + jy / this.dpr, this.w, this.h);
    c.updateProjectionMatrix();
    c.updateMatrixWorld();
    this.tg = tg;
    return d;
  }

  lights(k) {
    const S = Math.min(44, Math.max(9, this.dist * 0.36));
    const t = this.tg;
    const set = (l, d) => {
      l.target.position.copy(t);
      l.position.copy(t).addScaledVector(d, 70);
      l.target.updateMatrixWorld();
      const c = l.shadow.camera;
      c.left = c.bottom = -S;
      c.right = c.top = S;
      c.near = 5;
      c.far = 130;
      c.updateProjectionMatrix();
    };
    const a = 2 * Math.PI * hal(k, 3);
    const r = Math.sqrt(hal(k, 2)) * 0.17;
    const n = new T.Vector3(-0.66, 1, 0.34).normalize();
    const x = new T.Vector3(0, 1, 0).cross(n).normalize();
    const y = n.clone().cross(x);
    set(this.key, n.clone().addScaledVector(x, Math.cos(a) * r).addScaledVector(y, Math.sin(a) * r).normalize());
    const u1 = hal(k, 2);
    const u2 = hal(k, 5);
    const q = Math.sqrt(u1 * 0.94);
    const b = 2 * Math.PI * u2 + 1.1;
    set(this.dome, new T.Vector3(q * Math.cos(b), Math.sqrt(1 - q * q), q * Math.sin(b)).normalize());
  }

  frame(moving) {
    if (this.disposed) return false;
    if (moving || this.dirty) {
      this.samples = 0;
      this.dirty = false;
    }
    if (this.samples >= this.maxS) return false;
    const n = moving ? this.nMove : this.lite ? 3 : 6;
    const r = this.r;
    for (let i = 0; i < n; i++) {
      const k = this.samples;
      this.place(k);
      this.lights(k);
      r.setRenderTarget(this.rt);
      r.clear();
      r.render(this.s, this.cam);
      this.mAdd.uniforms.t.value = this.rt.texture;
      this.mAdd.uniforms.a.value = 1 / (k + 1);
      r.setRenderTarget(this.acc);
      r.render(this.sA, this.oc);
      this.samples++;
    }
    r.setRenderTarget(null);
    this.mOut.uniforms.t.value = this.acc.texture;
    r.render(this.sO, this.oc);
    return true;
  }

  pick(px, py) {
    if (this.disposed || !this.w || !this.h) return null;
    this.place();
    const v = new T.Vector3((px / this.w) * 2 - 1, -(py / this.h) * 2 + 1, 0.5)
      .unproject(this.cam)
      .sub(this.cam.position);
    const t = -this.cam.position.y / v.y;
    return t > 0 ? [this.cam.position.x + v.x * t, this.cam.position.z + v.z * t] : null;
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    if (this._onRestored) {
      this.cv.removeEventListener('webglcontextrestored', this._onRestored);
      this._onRestored = null;
    }
    this.rt?.dispose();
    this.acc?.dispose();
    this.envRT?.dispose();
    this.key?.shadow?.map?.dispose();
    this.dome?.shadow?.map?.dispose();
    this.s.environment = null;
    this.s.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      const mats = Array.isArray(obj.material) ? obj.material : obj.material ? [obj.material] : [];
      for (const m of mats) {
        if (m.map) m.map.dispose();
        m.dispose();
      }
    });
    this.quadGeo?.dispose();
    this.mAdd?.dispose();
    this.mOut?.dispose();
    this.r.dispose();
  }
}

export function hold(o, x, z, y = 0, tilt = 0.62, yaw = 0.75, s = 1) {
  o.busy = true;
  o.scale.setScalar(s);
  o.position.set(x, y, z);
  o.rotation.order = 'YXZ';
  o.rotation.set(tilt * 0.55, -yaw, -tilt);
}

export { T, cv };
