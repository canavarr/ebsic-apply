// Illustrations in the EBS style (Brand Guidelines p. 42): 3D objects where every surface is a gradient,
// dark for shadow and light for highlight, with a little grain. All colours come from the EBS palette.
window.Art = function (canvas, N, still) {
  const T = window.THREE, PI = Math.PI;
  let renderer;
  try { renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch { return null; }
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(22, 1, .1, 120), DIST = 5 / Math.tan(11 * PI / 180);
  const rgb = h => new T.Vector3(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255);
  const K = { deep: '#001F4C', ink: '#00142F', blend: '#006ACC', royal: '#2A50C8', white: '#FFFFFF', light: '#D9F9F7', sky: '#A9D3F5', teal: '#6FDEB9', teal2: '#45C295', gold: '#F0CB78', amber: '#D9963F', lavender: '#BBA7F2', green: '#B8ED7A', magenta: '#F5B5E0', plum: '#7A5FC4' };
  const clamp = (t, a = 0, b = 1) => Math.min(b, Math.max(a, t)), ramp = (v, a, b) => clamp((v - a) / (b - a)), smooth = t => t * t * (3 - 2 * t);
  const back = t => t >= 1 ? 1 : 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
  const rnd = (i, k = 1) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };

  // ---- gradient + grain material ----
  const GRAIN = 'float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}';
  const VERT = `varying vec3 vP; varying vec3 vN; varying vec2 vU; varying vec3 vC;
    void main(){ vP = position; vU = uv; vC = vec3(0.); vec4 p = vec4(position,1.); vec3 n = normal;
    #ifdef USE_INSTANCING
      p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
    #endif
    #ifdef USE_INSTANCING_COLOR
      vC = instanceColor;
    #endif
      vN = normalize(mat3(modelMatrix) * n); gl_Position = projectionMatrix * viewMatrix * modelMatrix * p; }`;
  const FRAG = `uniform vec3 a,b,c,dir,shadow; uniform float lo,hi,depth; varying vec3 vP; varying vec3 vN; ${GRAIN}
    void main(){ float t = clamp((dot(vP,dir)-lo)/(hi-lo),0.,1.);
      vec3 col = t < .5 ? mix(a,b,smoothstep(0.,1.,t*2.)) : mix(b,c,smoothstep(0.,1.,t*2.-1.));
      float l = dot(normalize(vN), normalize(vec3(-.35,.75,.6)))*.5+.5;
      col = mix(shadow, col, mix(1., smoothstep(.08,.82,l), depth)); col += smoothstep(.93,1.,l)*.09;
      col += (hash(gl_FragCoord.xy)-.5)*.1; gl_FragColor = vec4(col,1.); }`;
  const box3 = (g, d) => { const p = g.attributes.position; let lo = 1e9, hi = -1e9; for (let i = 0; i < p.count; i++) { const v = p.getX(i) * d.x + p.getY(i) * d.y + p.getZ(i) * d.z; lo = Math.min(lo, v); hi = Math.max(hi, v); } return [lo, hi]; };
  function mesh(g, cols, dir = [1, .4, 0], depth = .8, shadow = 'deep') {
    const d = new T.Vector3(...dir).normalize(), [lo, hi] = box3(g, d), [a, b, c] = cols.length === 2 ? [cols[0], cols[0], cols[1]] : cols;
    const m = new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: T.DoubleSide, uniforms: { a: { value: rgb(K[a]) }, b: { value: cols.length === 2 ? rgb(K[a]).lerp(rgb(K[c]), .5) : rgb(K[b]) }, c: { value: rgb(K[c]) }, shadow: { value: rgb(K[shadow]) }, dir: { value: d }, lo: { value: lo }, hi: { value: hi + 1e-4 }, depth: { value: depth } } });
    return new T.Mesh(g, m);
  }
  const at = (m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); return m; };
  const group = (...m) => { const g = new T.Group(); m.forEach(x => g.add(x)); return g; };
  const box = (w, h, d, cols, dir, depth, sh) => mesh(new T.BoxGeometry(w, h, d), cols, dir, depth, sh);
  const cyl = (r1, r2, h, cols, dir, depth, sh) => mesh(new T.CylinderGeometry(r1, r2, h, 56), cols, dir, depth, sh);
  const ball = (r, cols, dir, depth, sh) => mesh(new T.SphereGeometry(r, 48, 32), cols, dir, depth, sh);
  const lathe = (pts, cols, dir, depth, sh) => mesh(new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), 56), cols, dir, depth, sh);
  const slab = (w, h, d, r, cols, dir, depth, sh) => {   // rounded block, w x h facing front
    const s = new T.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 12 }); g.translate(0, 0, -d / 2); return mesh(g, cols, dir, depth, sh);
  };

  // ---- objects. Each is about 5 units across; move(p, time) animates it with the scroll (p: 0..1) ----
  function cap(tone = ['royal', 'teal']) {
    const board = box(3.5, .15, 3.5, [tone[0], tone[1]], [1, 0, -1], .75), skull = cyl(1.12, 1.08, .95, ['ink', 'royal'], [1, 0, .3], .35), band = cyl(1.15, 1.13, .26, ['teal', 'sky'], [1, 0, 0], .5);
    const knob = cyl(.2, .2, .13, ['royal', 'teal'], [1, 0, 0], .5), cord = box(1.78, .05, .09, ['teal', 'sky'], [1, 0, 0], .2), drop = cyl(.04, .04, .95, ['sky', 'teal'], [0, 1, 0], .2);
    const bead = ball(.17, ['blend', 'teal'], [1, 1, 0], .6), hair = lathe([[0, .1], [.12, .08], [.2, -.4], [.3, -.95], [0, -.98]], ['green', 'teal2', 'light'], [.2, 1, 0], .5, 'teal2');
    const tassel = group(at(drop, 0, -.47), at(bead, 0, -.98), at(hair, 0, -1.12)), top = group(board, at(knob, 0, .13), at(cord, 0, .1, .87, 0, PI / 2), at(tassel, 0, .1, 1.78));
    const g = group(at(skull, 0, -.5), at(band, 0, -.95), top); g.userData = { top, tassel }; return g;
  }
  // Sit Ebsic (at scale k) inside the pile: the flat lower edge stays hidden behind the two front rows of stacks, however the scene is turned.
  const seat = (e, k, { rx, ry }) => { const Y = -1.2 + 2.41 * k, Z = -.2, z = Z * Math.cos(rx) - Y * Math.sin(rx); e.scale.setScalar(Math.max(.001, k)); e.position.set(-Math.sin(ry) * z, Y * Math.cos(rx) + Z * Math.sin(rx), Math.cos(ry) * z); };
  const ebsic = pose => window.Ebsic.build({ T, GRAIN }, pose);
  const make = {
    ebsic({ pose }) { const e = ebsic(pose), g = group(e); g.move = (p, t, x) => e.act(t, p, x.mix); return g; },
    // The cap lifts off the pile and Ebsic pops out from under it.
    opening() {
      const c = cap(), e = ebsic('cheer'), g = group(c, e);
      g.move = (p, t, x) => { c.position.y = .75 + smooth(ramp(p, .1, .55)) * 4.3; c.rotation.y = ramp(p, .1, 1) * PI * 1.5; c.userData.tassel.rotation.x = Math.sin(t * 1.6) * .1 + ramp(p, .2, .6) * .4; const r = back(ramp(p, .4, .7)); e.visible = r > .01; seat(e, .72 * r, x); e.act(t, p); }; return g;
    },
    finale() { const e = ebsic('toast'), g = group(e); g.move = (p, t, x) => { seat(e, .72, x); e.act(t, p); }; return g; },
    quiz() { const e = ebsic('think'), q = make.question(), g = group(e, q); g.move = (p, t, x) => { e.act(t, p, x.mix); q.move(p, t, x); q.scale.setScalar(.36); q.position.set(2.25, 1.75 + Math.sin(t * 1.3) * .1, 0); }; return g; },
    caps({ n }) {
      const tones = [['royal', 'teal'], ['royal', 'lavender'], ['royal', 'magenta'], ['blend', 'green'], ['royal', 'gold']], list = [];
      const k = Math.ceil(Math.sqrt(n)), g = group(); for (let i = 0; i < n; i++) { const c = cap(tones[i % tones.length]), h = group(c); h.position.set((i % k - (k - 1) / 2) * 1.75, 0, (Math.floor(i / k) - (k - 1) / 2) * 1.75); c.scale.setScalar(.42); list.push(c); g.add(h); }
      g.move = (p, t) => list.forEach((c, i) => { const e = back(ramp(p, -.35 + i * .05, -.1 + i * .05)), hop = ramp(p, .35 + i * .035, .6 + i * .035); c.scale.setScalar(Math.max(.001, .42 * e)); c.position.y = Math.sin(hop * PI) * 1.3; c.rotation.y = hop * PI * 2 + Math.sin(t + i) * .06; }); return g;
    },
    calendar({ n }) {
      const g = group(box(4.4, .5, 4.4, ['royal', 'plum', 'lavender'], [1, 0, -1], .7), at(box(4.1, .16, 4.1, ['light', 'sky', 'lavender'], [1, 0, 1], .45, 'plum'), 0, .32, 0), at(box(4.4, .36, .95, ['blend', 'lavender'], [1, 0, 0], .6), 0, .42, -1.74));
      for (const x of [-1.2, 1.2]) g.add(at(mesh(new T.TorusGeometry(.3, .08, 16, 32), ['light', 'plum'], [0, 1, 0], .5), x, .62, -1.95, 0, PI / 2, 0));
      const days = [], cols = 6; for (let i = 0; i < n; i++) { const d = at(box(.5, .26, .72, ['lavender', 'magenta'], [1, 0, 1], .6, 'plum'), (i % cols - 2.5) * .63, .5, -.72 + Math.floor(i / cols) * .92); days.push(d); g.add(d); }
      g.move = p => days.forEach((d, i) => { const e = ramp(p, -.1 + i * .045, .08 + i * .045); d.scale.y = Math.max(.02, back(e)); d.position.y = .4 + d.scale.y * .13 + Math.sin(e * PI) * .7; }); return g;
    },
    globe() {
      const land = group(ball(1.65, ['royal', 'blend', 'green'], [.8, .7, .2], .85)), rings = [];
      for (const [r, tilt] of [[1.66, 0], [1.66, PI / 3], [1.66, -PI / 3]]) land.add(at(mesh(new T.TorusGeometry(r, .022, 8, 90), ['light', 'teal'], [1, 0, 0], .2), 0, 0, 0, 0, tilt, 0));
      for (const y of [-.85, 0, .85]) land.add(at(mesh(new T.TorusGeometry(Math.sqrt(1.66 ** 2 - y * y), .022, 8, 90), ['light', 'teal'], [1, 0, 0], .2), 0, y, 0, PI / 2));
      const bub = (c1, c2, x, y, z, s) => { const b = slab(1.25, .85, .28, .26, [c1, c2], [1, .6, 0], .6, 'plum'), tail = at(mesh(new T.ConeGeometry(.17, .42, 4), [c1, c2], [1, 0, 0], .6, 'plum'), -.25 * s, -.52, 0, 0, 0, PI + .5 * s); const dots = [-1, 0, 1].map(i => at(ball(.085, ['deep', 'royal'], [1, 1, 0], .3), i * .3, 0, .17)); return at(group(b, tail, ...dots), x, y, z); };
      const b1 = bub('light', 'green', -1.65, 1.35, 1, -1), b2 = bub('gold', 'magenta', 1.75, .75, 1.2, 1), g = group(land, b1, b2);
      g.move = (p, t) => { land.rotation.y = p * PI * 1.6 + t * .12; const e1 = back(ramp(p, .02, .22)), e2 = back(ramp(p, .2, .42)); b1.scale.setScalar(Math.max(.001, e1)); b2.scale.setScalar(Math.max(.001, e2)); b1.position.y = 1.35 + Math.sin(t * 1.4) * .07; b2.position.y = .75 + Math.sin(t * 1.4 + 2) * .07; }; return g;
    },
    campus() {
      const steps = [0, 1, 2].map(i => at(box(4.6 - i * .35, .2, 3.2 - i * .35, ['royal', 'gold'], [1, 0, -.4], .7), 0, -1.6 + i * .2, 0)), hall = at(box(3, 1.75, 1.9, ['ink', 'royal'], [1, .3, 0], .4), 0, -.2, -.15);
      const pillars = [0, 1, 2, 3].map(i => { const c = cyl(.2, .23, 1.75, ['light', 'gold'], [1, -.5, 0], .8, 'royal'), k = box(.56, .12, .56, ['gold', 'light'], [1, 0, 0], .6, 'royal'); return at(group(c, at(k, 0, .88), at(k.clone(), 0, -.86)), (i - 1.5) * 1.03, -.2, 1.05); });
      const tri = new T.Shape(); tri.moveTo(-2.15, 0); tri.lineTo(2.15, 0); tri.lineTo(0, 1.15); tri.lineTo(-2.15, 0); const tg = new T.ExtrudeGeometry(tri, { depth: 2.7, bevelEnabled: false }); tg.translate(0, 0, -1.35);
      const roof = group(box(4.15, .3, 2.7, ['royal', 'gold'], [1, 0, -.3], .6), at(mesh(tg, ['blend', 'sky', 'gold'], [1, .5, 0], .75, 'royal'), 0, .15, 0), at(cyl(.27, .27, .1, ['gold', 'light'], [1, 1, 0], .4), 0, .55, 1.37, PI / 2)), g = group(...steps, hall, ...pillars, roof);
      g.move = p => { pillars.forEach((c, i) => { const e = smooth(ramp(p, -.1 + i * .1, .15 + i * .1)); c.scale.y = Math.max(.02, back(e)); c.position.y = -1.1 + c.scale.y * .9; }); const r = smooth(ramp(p, .1, .62)); roof.position.y = .85 + (1 - r) * 2.1; roof.rotation.y = (1 - r) * 1.2; }; return g;
    },
    pig() {
      const skin = ['plum', 'magenta', 'light'], body = ball(1.55, skin, [-.2, 1, .5], .75, 'plum'); body.scale.set(1.22, 1, 1);
      const snout = at(cyl(.5, .55, .5, ['magenta', 'light'], [0, 1, 0], .6, 'plum'), 1.95, -.05, 0, 0, 0, -PI / 2), g = group(body, snout);
      for (const z of [-.17, .17]) g.add(at(ball(.085, ['deep', 'plum'], [1, 0, 0], .2), 2.2, -.02, z)); for (const z of [-.62, .62]) g.add(at(ball(.12, ['ink', 'deep'], [1, 0, 0], .2), 1.48, .5, z));
      for (const z of [-.75, .75]) g.add(at(mesh(new T.ConeGeometry(.36, .68, 4), ['magenta', 'plum'], [0, -1, 0], .6, 'plum'), .95, 1.38, z, z * .4, .4, -.35));
      for (const x of [-.95, .95]) for (const z of [-.7, .7]) g.add(at(cyl(.3, .25, .85, ['plum', 'magenta'], [0, 1, 0], .7, 'royal'), x, -1.4, z));
      g.add(at(mesh(new T.TorusGeometry(.24, .07, 12, 40, PI * 1.7), ['plum', 'magenta'], [1, 1, 0], .5, 'plum'), -1.98, .25, 0), at(box(1, .05, .2, ['ink', 'deep'], [1, 0, 0], 0), 0, 1.54, 0));
      const o = group(g); o.move = (p, t) => { const b = Math.abs(Math.sin(t * 4)) * (still ? 0 : .025); g.scale.set(1 + b, 1 - b, 1 + b); g.rotation.z = Math.sin(t * 2) * .02; g.rotation.y = -.25 + ramp(p, 0, 1) * .5; }; return o;
    },
    race({ racers }) {   // one bull per winner, a bear for the loser
      const tones = [['ink', 'blend', 'teal'], ['ink', 'royal', 'lavender'], ['ink', 'plum', 'magenta'], ['ink', 'teal2', 'green'], ['ink', 'plum', 'gold']];
      const beast = (c, bear) => {
        const [lo, mid, hi] = c, body = ball(1, c, [-.2, 1, .4], .7, 'royal'), chest = ball(.86, c, [0, 1, .4], .7, 'royal'), head = group(), g = group(), legs = [];
        body.scale.set(1.45, .82, .72); g.add(body, at(chest, bear ? .6 : .7, bear ? .12 : .32, 0)); chest.scale.set(1.05, bear ? .95 : 1.08, .86);
        for (const x of [-.95, .95]) for (const z of [-.38, .38]) { const leg = group(at(cyl(.24, .17, .95, [lo, mid], [0, 1, 0], .6, 'royal'), 0, -.45, 0), at(cyl(.2, .21, .16, ['ink', 'deep'], [1, 0, 0], .2), 0, -.95, 0)); legs.push(at(leg, x, -.45, z)); g.add(leg); }
        head.add(ball(.52, c, [0, 1, .3], .6, 'royal'), at(ball(.33, [hi, mid], [1, 0, 0], .5, 'plum'), .48, -.16, 0)); for (const z of [-.3, .3]) head.add(at(ball(.075, ['ink', 'deep'], [1, 0, 0], .1), .38, .16, z));
        if (bear) { for (const z of [-.36, .36]) head.add(at(ball(.23, [lo, mid], [0, 1, 0], .5), -.08, .46, z)); head.add(at(ball(.11, ['ink', 'deep'], [1, 0, 0], .1), .78, -.06, 0)); g.add(at(ball(.2, [mid, hi], [0, 1, 0], .5), -1.45, .2, 0)); }
        else {
          head.add(at(mesh(new T.TorusGeometry(.56, .12, 14, 36, PI * 1.05), ['light', 'gold'], [0, -1, 0], .25, 'plum'), -.05, 1, 0, 0, .25, PI * .975), at(mesh(new T.TorusGeometry(.15, .045, 10, 24), ['gold', 'light'], [0, 1, 0], .2), .72, -.42, .1, 0, .5, 0));
          g.add(at(cyl(.05, .04, .9, [mid, hi], [0, 1, 0], .4), -1.55, .35, 0, 0, 0, .7), at(ball(.13, [hi, mid], [0, 1, 0], .4), -1.86, .72, 0));
        }
        g.add(at(head, 1.6, bear ? .35 : .2, 0, 0, 0, bear ? -.1 : -.16)); g.scale.setScalar(.31); g.userData = { legs, head }; return g;
      };
      const herd = racers.map((r, i) => beast(tones[i % tones.length], r.gain < 0)), o = group(...herd.map(b => group(b)));
      o.move = (p, t) => herd.forEach((b, i) => { const [x, y] = raceAt(racers, i, p), run = smooth(ramp(p, .04, .12)) * (1 - smooth(ramp(p, .68, .76))), k = p * 70 + t * 9 * run + i * 1.7, h = b.parent; h.position.set(x, y + Math.abs(Math.sin(k)) * .09 * run, 0); h.rotation.set(.22, -.38, Math.sin(k) * .07 * run);
        b.userData.legs.forEach((l, j) => { l.rotation.z = Math.sin(k + (j < 2 ? 0 : 2.2) + (j % 2) * .5) * .75 * run; }); b.userData.head.rotation.y = racers[i].gain < 0 ? ramp(p, .7, .8) * -.5 : 0; if (i === 0) h.position.y += Math.abs(Math.sin(t * 5)) * .1 * ramp(p, .78, .84); }); return o;
    },
    drinks() {
      const can = group(cyl(.62, .62, 2, ['royal', 'sky', 'light'], [1, .2, 0], .6), at(cyl(.52, .62, .16, ['light', 'sky'], [1, 0, 0], .5, 'royal'), 0, 1.08, 0), at(cyl(.62, .52, .16, ['sky', 'royal'], [1, 0, 0], .5), 0, -1.08, 0), at(cyl(.625, .625, .5, ['magenta', 'gold'], [1, 0, 0], .5, 'plum'), 0, .1, 0), at(box(.36, .04, .18, ['gold', 'light'], [1, 0, 0], .2), .08, 1.19, 0));
      const bottle = (c, band) => group(lathe([[0, -1.5], [.5, -1.5], [.56, -1.4], [.56, .25], [.5, .5], [.22, .95], [.19, 1.6], [0, 1.6]], c, [1, .4, 0], .7), at(cyl(.24, .24, .2, ['gold', 'light'], [1, 0, 0], .4, 'plum'), 0, 1.66, 0), at(cyl(.57, .57, .8, band, [1, 0, 0], .5, 'royal'), 0, -.5, 0));
      const loaf = ball(1, ['plum', 'gold'], [0, 1, .1], .6, 'plum'); loaf.scale.set(1.35, .68, .72); const bread = group(loaf); for (const x of [-.66, 0, .66]) { const cut = ball(1, ['gold', 'light', 'white'], [0, 1, 0], .2, 'gold'); cut.scale.set(.11, .07, .42); bread.add(at(cut, x, .68 * Math.sqrt(1 - (x / 1.35) ** 2) - .06, .22, .3, .4, 0)); }
      const wedge = new T.Shape(); wedge.moveTo(0, -1.05); wedge.lineTo(.72, .6); wedge.quadraticCurveTo(0, .85, -.72, .6); wedge.lineTo(0, -1.05);
      const slice = mesh(new T.ExtrudeGeometry(wedge, { depth: .14, bevelEnabled: false, curveSegments: 12 }), ['gold', 'light'], [0, 1, 0], .4, 'plum'), crust = at(cyl(.16, .16, 1.5, ['plum', 'gold'], [1, 0, 0], .5, 'plum'), 0, .7, .08, 0, 0, PI / 2), pizza = group(slice, crust);
      for (const [x, y] of [[-.28, .3], [.25, .22], [0, -.28]]) pizza.add(at(cyl(.17, .17, .06, ['plum', 'magenta'], [1, 0, 0], .4, 'plum'), x, y, .16, PI / 2));
      const dates = group(); for (const [x, y, z, r] of [[-.2, 0, 0, .5], [.22, -.02, .12, -.4], [0, .24, .05, .1]]) { const d = ball(.2, ['ink', 'plum', 'magenta'], [0, 1, .3], .6, 'ink'); d.scale.set(1.5, .85, .85); dates.add(at(d, x, y, z, 0, r, r * .4)); }
      const all = [at(can, -1.55, -.1, .1), at(bottle(['ink', 'blend', 'teal'], ['light', 'green']), -.1, .35, -.75), at(bottle(['plum', 'lavender', 'light'], ['gold', 'magenta']), 1.45, .35, -.35), at(bread, 1.05, -.8, 1.15, 0, .2, 0), at(pizza, -.75, -.45, 1.35, -.35, .25, -.25), at(dates, .1, -1.25, 1.95)], y = all.map(o => o.position.y), g = group(...all);
      g.move = (p, t) => all.forEach((o, i) => { const e = ramp(p, -.2 + i * .1, .05 + i * .1); o.scale.setScalar(Math.max(.001, back(e))); o.position.y = y[i] + Math.sin(t * 1.3 + i * 1.4) * .08; o.rotation.z = Math.sin(t * 1.1 + i) * .05 + (i > 3 ? (i === 4 ? -.25 : 0) : i === 3 ? 0 : (i - 1) * -.06); }); return g;
    },
    question() {
      const c = ['royal', 'blend', 'gold'], hook = at(mesh(new T.TorusGeometry(1.05, .36, 32, 70, PI * 1.45), c, [1, .8, 0], .7), 0, .95, 0, 0, 0, -PI * .5), cap1 = at(ball(.36, c, [1, 1, 0], .7), 1.05 * Math.cos(PI * .95), .95 + 1.05 * Math.sin(PI * .95), 0), stem = at(cyl(.36, .36, .7, ['blend', 'gold'], [1, 0, 0], .7), 0, -.42, 0), j = at(ball(.36, ['blend', 'gold'], [1, 0, 0], .7), 0, -.1, 0), e = at(ball(.36, ['blend', 'gold'], [1, 0, 0], .7), 0, -.77, 0), dot = at(ball(.45, ['royal', 'gold'], [1, 1, 0], .7), 0, -1.85, 0), g = group(hook, cap1, stem, j, e, dot);
      g.move = (p, t, x) => { g.rotation.y = .35 + Math.sin(t * .8) * .35 + x.mix * PI * 2; dot.position.y = -1.85 + Math.abs(Math.sin(t * 2.2)) * (still ? 0 : .12); }; return g;
    },
    phone() {   // hearts float up from the post on the screen
      const heart = (s, cols) => { const h = new T.Shape(); h.moveTo(0, -.9); h.bezierCurveTo(-.5, -.5, -1, -.1, -1, .35); h.bezierCurveTo(-1, .95, -.25, 1.05, 0, .5); h.bezierCurveTo(.25, 1.05, 1, .95, 1, .35); h.bezierCurveTo(1, -.1, .5, -.5, 0, -.9); const g = new T.ExtrudeGeometry(h, { depth: .34, bevelEnabled: true, bevelSize: .09, bevelThickness: .09, bevelSegments: 5, curveSegments: 20 }); g.translate(0, 0, -.17); g.scale(s, s, s); return mesh(g, cols, [1, .6, 0], .5, 'plum'); };
      const body = slab(2.5, 4.7, .34, .4, ['ink', 'royal', 'blend'], [1, .5, 0], .6), screen = at(slab(2.22, 4.42, .04, .3, ['light', 'sky', 'lavender'], [.3, -1, 0], .1), 0, 0, .18), pill = at(slab(.62, .13, .04, .06, ['ink', 'royal'], [1, 0, 0], .1), 0, 2, .22), face = at(slab(.34, .34, .05, .16, ['plum', 'magenta'], [1, 1, 0], .2), -.8, 1.6, .22), name = at(slab(.95, .13, .04, .06, ['royal', 'blend'], [1, 0, 0], .1), -.05, 1.6, .22);
      const photo = at(slab(1.96, 2.1, .05, .16, ['ink', 'royal', 'blend'], [.4, 1, 0], .1), 0, .25, .22), lines = [[1.5, -1.45], [1.05, -1.7]].map(([w, y]) => at(slab(w, .12, .04, .055, ['royal', 'blend'], [1, 0, 0], .1), (w - 1.96) / 2, y, .22)), like = at(heart(.17, ['plum', 'magenta']), -.8, -1.1, .26);
      const bars = [.5, .8, 1.15, 1.5].map((h, i) => { const b = box(.28, h, .14, [['lavender', 'magenta'], ['sky', 'light'], ['teal', 'green'], ['amber', 'gold']][i], [0, 1, 0], .3); b.geometry.translate(0, h / 2, 0); return at(b, (i - 1.5) * .43, -.62, .3); });
      const hearts = [0, 1, 2, 3].map(i => heart(.4 + (i % 2) * .12, [['plum', 'magenta', 'light'], ['plum', 'lavender', 'magenta']][i % 2])), g = group(body, screen, pill, face, name, photo, like, ...lines, ...bars, ...hearts), o = group(g);
      o.move = (p, t) => { g.rotation.z = .07 + Math.sin(t * 1.1) * .03; g.position.y = .1 + Math.sin(t * 1.4) * .08; like.scale.setScalar(1 + Math.max(0, Math.sin(t * 4)) ** 4 * .3); bars.forEach((b, i) => { b.scale.y = Math.max(.001, back(ramp(p, -.3 + i * .1, i * .1))) * (1 + Math.sin(t * 2 + i * 1.2) * .06); });
        hearts.forEach((h, i) => { const u = (i / 4 + .12 + t * .14) % 1; h.position.set(1.35 + Math.sin(u * 7 + i * 2) * .28 + u * .35, -1.1 + u * 3.5, .75); h.rotation.set(0, Math.sin(t * 1.2 + i) * .5, Math.sin(t * 1.6 + i) * .2); h.scale.setScalar(Math.max(.001, Math.min(1, u * 6, (1 - u) * 6))); }); }; return o;
    },
    briefcase() {   // a chart rises on the front
      const skin = ['ink', 'royal', 'blend'], body = slab(4, 2.7, 1.2, .32, skin, [1, .5, 0], .6), belt = box(4.04, .16, 1.24, ['plum', 'lavender'], [1, 0, 0], .5, 'plum'), grip = at(mesh(new T.TorusGeometry(.62, .13, 16, 40, PI), ['plum', 'magenta', 'light'], [1, .4, 0], .6, 'plum'), 0, 1.36, 0);
      const locks = [-1.25, 1.25].map(x => at(box(.42, .46, .12, ['gold', 'light'], [0, 1, 0], .4, 'plum'), x, .62, .64)), tones = [['lavender', 'magenta'], ['sky', 'light'], ['teal', 'green']];
      const bars = [.5, .85, 1.25].map((h, i) => { const b = box(.46, h, .16, tones[i], [0, 1, 0], .4); b.geometry.translate(0, h / 2, 0); return at(b, (i - 1) * .72, -1.12, .68); }), g = group(body, at(belt, 0, .62, 0), grip, ...locks, ...bars), o = group(g);
      o.move = (p, t) => { g.position.y = .1 + Math.sin(t * 1.4) * .07; g.rotation.z = Math.sin(t * 1.1) * .03; bars.forEach((b, i) => { b.scale.y = Math.max(.001, back(ramp(p, -.3 + i * .12, .05 + i * .12))) * (1 + Math.sin(t * 2.2 + i * 1.3) * .07); }); }; return o;
    },
    microphone() {
      const head = ball(1.02, ['royal', 'sky', 'light'], [.8, 1, 0], .7, 'royal'), rings = [-.5, 0, .5].map(y => at(mesh(new T.TorusGeometry(Math.sqrt(1.06 - y * y), .045, 10, 56), ['blend', 'teal'], [1, 0, 0], .4), 0, y, 0, PI / 2)), ribs = [0, 1, 2].map(i => at(mesh(new T.TorusGeometry(1.03, .04, 10, 56), ['blend', 'teal'], [0, 1, 0], .4), 0, 0, 0, 0, i * PI / 3));
      const collar = cyl(.74, .66, .34, ['gold', 'light'], [1, 0, 0], .5, 'plum'), body = cyl(.6, .36, 2.9, ['plum', 'magenta', 'light'], [1, .2, 0], .7, 'plum'), tip = cyl(.37, .33, .22, ['gold', 'light'], [1, 0, 0], .5, 'plum'), knob = slab(.2, .5, .14, .09, ['gold', 'light'], [0, 1, 0], .3, 'plum');
      const g = group(at(group(head, ...rings, ...ribs), 0, 1.55, 0), at(collar, 0, .62, 0), at(body, 0, -.98, 0), at(tip, 0, -2.5, 0), at(knob, 0, -.1, .56)), o = group(g); o.move = (p, t) => { g.rotation.z = -.42 + Math.sin(t * 1.5) * .09; g.rotation.y = Math.sin(t * .7) * .4; g.position.y = .15 + Math.abs(Math.sin(t * 2.2)) * .1; }; return o;
    },
    megaphone() {   // the coins come out of it: see the "shout" formation
      const horn = lathe(Array.from({ length: 21 }, (_, i) => [.42 + 1.2 * (i / 20) ** 2.2, -1 + 2.42 * i / 20]), ['plum', 'magenta', 'light'], [.8, .5, 0], .65, 'plum'), lip = at(mesh(new T.TorusGeometry(1.62, .1, 14, 60), ['gold', 'light'], [1, 0, 0], .5, 'plum'), 0, 1.42, 0, PI / 2), core = lathe([[0, .1], [.3, .12], [.34, .5], [.2, .72], [0, .76]], ['royal', 'sky'], [1, 0, 0], .5);
      const back2 = lathe([[0, -1.75], [.34, -1.72], [.46, -1.5], [.46, -.95], [0, -.95]], ['ink', 'royal', 'sky'], [1, 0, 0], .6), ring = cyl(.52, .52, .16, ['gold', 'light'], [1, 0, 0], .5, 'plum'), grip = slab(.42, 1.25, .36, .16, ['ink', 'royal', 'blend'], [0, 1, 0], .6);
      const g = group(horn, lip, core, back2, at(ring, 0, -.98, 0), at(grip, .88, -1.15, 0, 0, 0, 1.15)), o = group(g); o.move = (p, t) => { const k = Math.abs(Math.sin(t * 4.2)); g.rotation.z = -.95 + Math.sin(t * 2.1) * .05; g.position.set(-.95, -.65, 0); g.scale.set(1 + k * .03, 1 - k * .03, 1 + k * .03); }; return o;
    },
    gift() {
      const base = box(2.9, 2, 2.9, ['ink', 'royal', 'blend'], [1, .4, 0], .6), r1 = box(.55, 2.02, 2.94, ['teal', 'green'], [0, 1, 0], .6, 'teal2'), r2 = box(2.94, 2.02, .55, ['teal', 'green'], [0, 1, 0], .6, 'teal2');
      const loop = s => at(mesh(new T.TorusGeometry(.46, .14, 16, 40), ['teal', 'green', 'light'], [s, 1, 0], .5, 'teal2'), s * .45, .62, 0, 0, 0, s * .5), lid = group(box(3.2, .5, 3.2, ['royal', 'blend', 'teal'], [1, 0, -1], .6), box(.58, .52, 3.24, ['teal', 'green'], [0, 0, 1], .5, 'teal2'), box(3.24, .52, .58, ['teal', 'green'], [1, 0, 0], .5, 'teal2'), loop(-1), loop(1), at(ball(.2, ['teal', 'light'], [0, 1, 0], .5), 0, .4, 0)), g = group(at(base, 0, -.7), at(r1, 0, -.7), at(r2, 0, -.7), lid);
      g.move = (p, t) => { const o = back(ramp(p, .05, .4)); lid.position.set(o * .3, .5 + o * 1.35 + Math.sin(t * 1.5) * .05 * o, 0); lid.rotation.z = -o * .28; }; return g;
    },
  };
  // Where racer i is at scroll p: level start, some jostling, then distance in proportion to the gain in euros.
  const JOSTLE = [-.5, .5, .75, .35, .5];
  function raceAt(racers, i, p) { const top = Math.max(...racers.map(r => r.gain)), u = smooth(ramp(p, .05, .74)); return [-.95 + racers[i].gain / top * 2.95 * u + (JOSTLE[i] ?? 0) * Math.sin(u * PI), ((racers.length - 1) / 2 - i) * 1.2 - .1]; }

  // the rocket follows the price line
  const ship = group(lathe([[0, -.95], [.3, -.95], [.42, -.5], [.46, 0], [.4, .5], [.31, .78]], ['royal', 'sky', 'light'], [-1, .4, 0], .6, 'royal'), lathe([[.31, .78], [.2, 1.08], [.08, 1.32], [0, 1.38]], ['plum', 'magenta'], [-1, 0, 0], .5, 'plum'), lathe([[0, -1.1], [.27, -1.1], [.2, -.95]], ['ink', 'royal'], [1, 0, 0], .4));
  for (let i = 0; i < 3; i++) { const f = group(at(box(.42, .62, .07, ['plum', 'magenta'], [0, 1, 0], .4, 'plum'), .52, -.78, 0, 0, 0, .35)); f.rotation.y = i * 2.094 + .5; ship.add(f); }
  const pane = at(ball(.19, ['deep', 'blend'], [1, 1, 0], .3), 0, .3, .33), flame = lathe([[0, -1.95], [.13, -1.45], [.2, -1.1], [0, -1.05]], ['magenta', 'gold', 'light'], [0, 1, 0], 0); pane.scale.z = .6; ship.add(pane, flame); ship.rotation.order = 'ZYX'; scene.add(ship);   // roll around its own nose

  // ---- coins ----
  const mark = new T.CanvasTexture(window.Ebsic.coin), THICK = .2; mark.anisotropy = 8;   // the Ebsic coin, on both sides
  function coinGeometry() {
    const h = THICK / 2, g = new T.LatheGeometry([[0, -h * .6], [.82, -h * .6], [.86, -h], [1, -h], [1, h], [.86, h], [.82, h * .6], [0, h * .6]].map(q => new T.Vector2(...q)), 40).toNonIndexed(); g.computeVertexNormals();
    const P = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, .5 + P.getX(i) / 2 * Math.sign(P.getY(i)), .5 - P.getZ(i) / 2); g.rotateX(PI / 2); return g;
  }
  const coins = new T.InstancedMesh(coinGeometry(), new T.ShaderMaterial({ vertexShader: VERT, uniforms: { gild: { value: 0 }, mark: { value: mark }, deep: { value: rgb(K.deep) }, blend: { value: rgb(K.royal) } }, fragmentShader: `uniform sampler2D mark; uniform float gild; uniform vec3 deep, blend; varying vec3 vP; varying vec3 vN; varying vec2 vU; varying vec3 vC; ${GRAIN}
    void main(){ float t = clamp(dot(vP.xy, vec2(.72,.5))*.62+.5,0.,1.); float flatness = step(.5, abs(vP.z)/${(THICK / 2).toFixed(3)}) * step(length(vP.xy), .995); t = mix(clamp(vP.x*.4+.62,0.,1.), t, flatness);
      vec3 col = mix(blend, vC, smoothstep(.02,.8,t)); float l = dot(normalize(vN), normalize(vec3(-.35,.75,.6)))*.5+.5; col = mix(deep, col, smoothstep(.0,.72,l)); vec3 face = texture2D(mark, vU).rgb; face = mix(face, vC * (.3 + 1.15 * dot(face, vec3(.3,.55,.15))), gild * max(step(vC.b + .2, vC.r), step(vC.g + .2, vC.r))); col = mix(col, face * (.72 + .36*smoothstep(.1,.8,l)), flatness);
      col += (hash(gl_FragCoord.xy)-.5)*.1; gl_FragColor = vec4(col,1.); }` }), N);
  coins.instanceMatrix.setUsage(T.DynamicDrawUsage); coins.setColorAt(0, new T.Color()); coins.frustumCulled = false; scene.add(coins);

  // ---- liquid gradient at the edge of the dark blue ----
  const liquid = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { time: { value: 0 }, asp: { value: 1 }, spot: { value: new T.Vector2(1, .5) }, size: { value: .5 }, accent: { value: rgb(K.teal) }, mask: { value: [.6, .95, .3, 2] } },
    vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 1., 1.); }',
    fragmentShader: `uniform float time, asp, size; uniform vec4 mask; uniform vec2 spot; uniform vec3 accent; varying vec2 u; ${GRAIN}
      float cell(vec2 i){ return fract(sin(dot(i,vec2(127.1,311.7)))*43758.5453); }
      float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(cell(i),cell(i+vec2(1.,0.)),f.x),mix(cell(i+vec2(0.,1.)),cell(i+1.),f.x),f.y); }
      void main(){ vec3 deep=vec3(0.,.1216,.298), blend=vec3(0.,.4157,.8); vec2 p=vec2(u.x*asp,u.y), s=vec2(spot.x*asp,spot.y);
        float box = smoothstep(mask.x,mask.y,u.x)*smoothstep(mask.z,mask.z+.2,u.y)*(1.-smoothstep(mask.w-.2,mask.w,u.y)); if (box <= 0.) { gl_FragColor = vec4(deep+(hash(gl_FragCoord.xy)-.5)*.00875,1.); return; }
        vec2 w = vec2(n2(p*2.1+time*.07), n2(p*2.1+vec2(5.2,1.3)-time*.06)); vec2 q = p + (w-.5)*.62; float d = length((q-s)*vec2(1.,.72))/size;
        float band = fract(n2(q*1.7+w*1.4)*1.5 + d*1.15 - time*.02); band = abs(band*2.-1.);
        vec3 c = mix(deep, blend, smoothstep(.08,.42,band)); c = mix(c, vec3(.93,.99,1.), smoothstep(.45,.68,band)); c = mix(c, accent, smoothstep(.68,.92,band));
        float m = (1.-smoothstep(.45,1.,d))*box; vec3 col = mix(deep, c, m*m*(3.-2.*m)); col += (hash(gl_FragCoord.xy)-.5)*.035*(.25+m); gl_FragColor=vec4(col,1.); }` }));
  liquid.renderOrder = -10; liquid.frustumCulled = false; scene.add(liquid);

  // ---- coin formations, all built around the illustration's centre ----
  const E = new T.Euler(), q0 = new T.Quaternion(), q1 = new T.Quaternion(), qs = new T.Quaternion(), v = new T.Vector3(), v2 = new T.Vector3(), V1 = new T.Vector3(), M = new T.Matrix4(), AX = new T.Vector3(), ISO = new T.Quaternion().setFromEuler(new T.Euler(.5, 0, 0)), color = new T.Color();
  let tinted = null, vw = 1, vhh = 1, aspect = 1, W = 10, forms = [], specs = [], objs = [];
  const tint = h => { const c = rgb(K[h]); return [c.x, c.y, c.z]; };
  const blank = () => ({ p: new Float32Array(N * 3), q: new Float32Array(N * 4), s: new Float32Array(N), c: new Float32Array(N * 3), tags: [] });
  const put = (f, i, x, y, z, rx, ry, rz, s, c) => { f.p.set([x, y, z], i * 3); qs.setFromEuler(E.set(rx, ry, rz)); f.q.set([qs.x, qs.y, qs.z, qs.w], i * 4); f.s[i] = s; f.c.set(c, i * 3); };
  // Lay a point given in "floor" space (y up) into the tilted illustration view.
  const tilt = (f, i, A, x, y, z, ry, s, c) => { v.set(x, y, z).applyQuaternion(ISO).multiplyScalar(A.s); put(f, i, A.x + v.x, A.y + v.y, v.z, -PI / 2 + .5, 0, ry, s * A.s, c); };
  function frameFor(o) {
    if (o.hero && aspect >= 1 && vhh <= 520) return { x: 0, y: -1.75, s: .68 };
    if (o.hero) return { x: 0, y: aspect < 1 ? -1.35 : -1.7, s: Math.min(W / 5.2, aspect < 1 ? .9 : .8) };
    return aspect < 1 ? { x: 0, y: 2.05 + (o.up ?? 0) + (o.form !== 'bars' ? 0 : vhh < 600 ? .4 : vhh < 700 ? .25 : 0), s: Math.min(W * .96 / 5.6, .8) * (o.fit ?? 1) * (!/towers|bars|pie/.test(o.form) ? 1 : vhh < 600 ? .8 : vhh < 700 ? .93 : 1) } : { x: W * .245, y: 0, s: Math.min(W * .5 / 6, 1.34) };
  }
  const turnOf = (f, i, idle) => !f.live || f.path ? 0 : f.calm ? Math.sin(idle * .8 + i) * .45 : idle * (.5 + rnd(i, 4));   // ring coins sway, falling coins tumble
  const build = {
    pile(A, { c }) { const f = blank(), r = .42, cols = []; for (let q = -2; q <= 2; q++) for (let w = Math.max(-2, -q - 2); w <= Math.min(2, -q + 2); w++) cols.push([(q + w / 2) * 2 * r, w * r * 1.732]); cols.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
      const h = cols.map(([x, z], i) => (Math.abs(z) < .1 && Math.abs(x) < 1 ? .6 : i < 7 || Math.abs(z - .73) < .1 ? 1.14 : .92) + (rnd(i, 9) - .5) * .16), all = h.reduce((a, b) => a + b); let i = 0; cols.forEach((p, k) => { const n = k === cols.length - 1 ? N - i : Math.round(h[k] / all * N); for (let j = 0; j < n && i < N; j++, i++) tilt(f, i, A, p[0] + (rnd(i) - .5) * .05, -2.55 + j * THICK * r, p[1] + (rnd(i, 2) - .5) * .05, (rnd(i, 3) - .5) * .7, r, tint(c[(k + (j > n - 3 ? 1 : 0)) % c.length])); }); return f; },
    // A ring of big coins that face you, so Ebsic is readable on each; the rest wait at size 0.
    orbit(A, { c, r = 3.05, drop = .2 }) { const f = blank(), n = 40; f.calm = 1; f.n = n; f.live = (i, t, o) => { const a = (i % n) / n * PI * 2 + t * .16; v2.set(Math.cos(a) * r, Math.sin(a * 3 + t) * .05 + Math.sin(a) * .1 * r, Math.sin(a) * r).applyQuaternion(ISO).multiplyScalar(A.s); o[0] = A.x + v2.x; o[1] = A.y + v2.y - drop * A.s; o[2] = v2.z; }; for (let i = 0; i < N; i++) put(f, i, 0, 0, 0, -.12, (rnd(i, 4) - .5) * .9, (rnd(i, 3) - .5) * .5, i < n ? .215 * A.s : 0, tint(c[i % c.length])); return f; },
    plinth(A, { c, y = -1.95, r = 2.9 }) { const f = blank(); for (let i = 0; i < N; i++) { const R = r * Math.sqrt((i + .5) / N), a = i * 2.39996; tilt(f, i, A, Math.cos(a) * R, y, Math.sin(a) * R, (rnd(i, 3) - .5) * .5, .145, tint(c[Math.floor(i / N * c.length)])); } return f; },
    rain(A, { c, top = 4.4, slot = 1.55 }) { const f = blank(); f.live = (i, t, o, p) => { const u = (rnd(i) + t * .16 + p * .9) % 1, spread = (1 - u) ** .7; o[0] = A.x + (rnd(i, 2) - .5) * 3.6 * spread * A.s; o[1] = A.y + (slot + (top - slot) * (1 - u) ** .8) * A.s * .96; o[2] = (.7 + (rnd(i, 3) - .5) * 1.2 * spread) * A.s; o[3] = u > .93 ? (1 - u) / .07 : Math.min(1, u * 8); }; for (let i = 0; i < N; i++) put(f, i, 0, 0, 0, rnd(i, 4) * 6, rnd(i, 5) * 6, 0, (.1 + rnd(i, 6) * .05) * A.s * (i % 3 ? .75 : 1.25), tint(c[i % c.length])); return f; },
// Coins shouted out of the megaphone, growing as they spread. Each keeps its face towards you.
    shout(A, { c }) { const f = blank(), n = 90; f.calm = 1; f.n = n; f.live = (i, t, o) => { const u = (i / n + t * .13) % 1, a = .62 + (rnd(i, 2) - .5) * 1.05, far = 1.1 + u * 3.1; o[0] = A.x + (-.75 + Math.cos(a) * far) * A.s; o[1] = A.y + (-.5 + Math.sin(a) * far) * A.s; o[2] = (.3 + (rnd(i, 3) - .5) * 1.4 * u) * A.s; o[3] = Math.min(1, u * 5, (1 - u) * 6) * (.55 + u * .6); }; for (let i = 0; i < N; i++) put(f, i, 0, 0, 0, -.1, (rnd(i, 4) - .5) * .8, (rnd(i, 3) - .5) * .6, i < n ? .23 * A.s : 0, tint(c[i % c.length])); return f; },
    burst(A, { c }) { const f = blank(); f.live = (i, t, o, p) => { const u = smooth(ramp(p, .02, .6)), a = rnd(i) * 6.283, R = (.3 + rnd(i, 2) * 2.4) * u, y = -.6 + u * (1.2 + rnd(i, 3) * 3.1); v2.set(Math.cos(a) * R, y + Math.sin(t * .9 + i) * .06, Math.sin(a) * R).applyQuaternion(ISO).multiplyScalar(A.s); o[0] = A.x + v2.x; o[1] = A.y + v2.y; o[2] = v2.z; }; for (let i = 0; i < N; i++) put(f, i, 0, 0, 0, rnd(i, 4) * 6, rnd(i, 5) * 6, 0, (.08 + rnd(i, 6) * .07) * A.s, tint(c[i % c.length])); return f; },
    tape(A, { c }) { const f = blank(), L = W + 3; f.live = (i, t, o, p) => { o[0] = (((rnd(i) + p * .5 * (.6 + rnd(i, 2)) + t * .012) % 1) - .5) * -L; o[1] = -1.35 + (rnd(i, 3) - .5) * 4.4; o[2] = -1.5; }; for (let i = 0; i < N; i++) put(f, i, 0, 0, 0, rnd(i, 4) * 6, rnd(i, 5) * 6, 0, .1 + rnd(i, 6) * .08, tint(c[i % c.length])); return f; },
    lanes(A, { c, racers }) { const f = blank(), n = racers.length, per = N / n; for (let i = 0; i < N; i++) { const k = Math.floor(i / per), a0 = Math.ceil(k * per), m = Math.ceil((k + 1) * per) - a0, u = (i - a0) / (m - 1) - .5; put(f, i, A.x + u * 5.9 * A.s, A.y + (raceAt(racers, k, 0)[1] - .44) * A.s, -.6, -PI / 2 + .4, 0, rnd(i) * 6, .052 * A.s, tint(c[Math.floor((u + .5) * .999 * c.length)])); }
      f.track = (i, p) => { const [x, y] = raceAt(racers, i, p); return [A.x + x * A.s, A.y + (y + .42) * A.s, 0]; }; return f; },
    crowd(A, { c }) { const f = blank(), rows = 15, per = N / rows, g = .37; for (let i = 0; i < N; i++) { const row = Math.floor(i / per), a0 = Math.ceil(row * per), n = Math.ceil((row + 1) * per) - a0, u = (i - a0 - (n - 1) / 2) * (aspect < 1 ? .23 : .25), z = (row - rows / 2) * g; put(f, i, A.x + u * A.s, A.y + (2.1 - row * .3 - u * u * .03) * A.s, (row * .12) * A.s, -.32, u * .07, 0, .125 * A.s, tint(c[Math.floor(row / rows * c.length)])); } return f; },
    // A pie of coins that face you, with one slice pulled out to the upper right.
    pie(A, { c, slice }) {
      const f = blank(), mid = .75, R = 2.05, pts = Array.from({ length: N }, (_, i) => { const a = i * 2.39996, r = R * Math.sqrt((i + .5) / N); return [Math.cos(a) * r, Math.sin(a) * r, Math.abs(Math.atan2(Math.sin(a - mid), Math.cos(a - mid)))]; });
      const out = new Set(pts.map((p, i) => [p[2], i]).sort((a, b) => a[0] - b[0]).slice(0, slice).map(p => p[1])), dx = Math.cos(mid) * .5, dy = Math.sin(mid) * .5;
      pts.forEach(([x, y], i) => { const o = out.has(i); put(f, i, A.x + (x - .2 + (o ? dx : 0)) * A.s, A.y + (y - .1 + (o ? dy : 0)) * A.s, o ? .3 : 0, -.2, 0, (rnd(i, 3) - .5) * .3, (o ? .118 : .105) * A.s, tint(o ? c[2] : c[i % 2])); });
      f.tags = [[A.x + 1.55 * A.s, A.y + 2.45 * A.s, 0], [A.x - .2 * A.s, A.y - (aspect < 1 ? 3.15 : 2.85) * A.s, 0]]; return f;
    },
    towers(A, { groups }) {
      const f = blank(), shelves = 2, per = Math.ceil(groups.length / shelves), slot = (aspect < 1 ? W * .95 / A.s : 5.9) / per, hi = [0, 1].map(s => Math.max(...groups.slice(s * per, (s + 1) * per).map(g => g.n)) * THICK), gap = .85, r = Math.min(slot / 2.3, (6.1 - gap) / (hi[0] + hi[1])); let i = 0;
      groups.forEach((g, k) => { const s = Math.floor(k / per), base = -3.05 + (s ? 0 : hi[1] * r + gap), x = (k % per - (per - 1) / 2) * slot; for (let n = 0; n < g.n && i < N; n++, i++) { const y = (n + .5) * THICK * r; put(f, i, A.x + (x + (rnd(i) - .5) * r * .1) * A.s, A.y + (base + y) * A.s, y * .1, -PI / 2 + .34, 0, (rnd(i, 2) - .5) * .7, r * A.s, tint(g.color)); } f.tags.push([A.x + x * A.s, A.y + (base + g.n * THICK * r + r * .42) * A.s, 0]); });
      for (; i < N; i++) put(f, i, A.x, A.y, 0, 0, 0, 0, 0, tint('teal')); return f;
    },
    // One thin stack per post, in date order. The coins hover apart so that the differences show.
    bars(A, { bars, top }) {
      const f = blank(), slot = (aspect < 1 ? W * .9 / A.s : 5.8) / bars.length, r = slot * .47, hi = Math.max(...bars.map(b => b.n)), step = 3.9 / hi, base = -2.2, X = k => A.x + (k - (bars.length - 1) / 2) * slot * A.s; let i = 0;
      bars.forEach((b, k) => { for (let j = 0; j < b.n && i < N; j++, i++) put(f, i, X(k), A.y + (base + j * step) * A.s, j * .012, -PI / 2 + .6, 0, (rnd(i, 2) - .5) * .5, r * A.s, tint(b.color)); });
      f.tags = [[X(top), A.y + (base + hi * step + .16) * A.s, 0], ...[0, bars.length - 1].map(k => [X(k), A.y + (base - .62) * A.s, 0])]; return f;
    },
    line(A, { points, c }) {
      const f = blank(), lo = Math.min(...points.map(p => p.price)), hi = Math.max(...points.map(p => p.price)); f.path = points.map((p, k) => [A.x + (k / (points.length - 1) - .56) * 4.2 * A.s, A.y + (-1.45 + 2.6 * (p.price - lo) / (hi - lo)) * A.s]);
      const L = [0]; f.path.forEach((p, i) => i && L.push(L[i - 1] + Math.hypot(p[0] - f.path[i - 1][0], p[1] - f.path[i - 1][1]))); f.len = L.map(l => l / L.at(-1)); f.tags = f.path.map(p => [...p, 0]);
// Two coins in five shoot out of the engine, the rest draw the line.
      const jet = i => i % 5 < 2; for (let i = 0; i < N; i++) put(f, i, 0, 0, 0, 0, jet(i) ? (rnd(i, 3) - .5) * 1.4 : 1.05, 0, .19 * A.s, tint(c[Math.floor(i / N * c.length)]));
      f.live = (i, t, o, p, d) => {
        if (!jet(i)) { const a = along(f, d * i / (N - 1)); o[0] = a[0]; o[1] = a[1]; o[2] = 0; return; }
        const a = along(f, d), b = along(f, Math.max(0, d - .03)), g = a, l = Math.hypot(g[0] - b[0], g[1] - b[1]) || 1, x = (g[0] - b[0]) / l, y = (g[1] - b[1]) / l, u = (rnd(i) + t * 1.1) % 1, far = u * 1.7 * A.s, side = (rnd(i, 2) - .5) * (.2 + u * 1.3) * A.s;
        o[0] = a[0] - x * far - y * side; o[1] = a[1] - y * far + x * side; o[2] = .25; o[3] = .15 + .55 * (1 - u) * Math.min(1, u * 9);
      }; return f;
    },
  };
  function along(f, u) { let k = 1; while (k < f.len.length - 1 && f.len[k] < u) k++; const t = clamp((u - f.len[k - 1]) / (f.len[k] - f.len[k - 1] || 1)), a = f.path[k - 1], b = f.path[k]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }

  function setSize(w, h, ratio) { renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); vw = w; vhh = h; aspect = w / h; W = 10 * aspect; camera.aspect = aspect; camera.position.set(0, 0, DIST); camera.lookAt(0, 0, 0); camera.updateProjectionMatrix(); liquid.material.uniforms.asp.value = aspect; }
  function layout(list) {
    if (list) { specs = list; objs = specs.map(s => { if (!s.art) return null; const o = make[s.art](s), h = group(o); h.inner = o; h.visible = false; scene.add(h); return h; }); }
    setSize(innerWidth, canvas.clientHeight || innerHeight, Math.min(devicePixelRatio, 2, Math.max(1, Math.sqrt(5e6 / (innerWidth * (canvas.clientHeight || innerHeight)))))); forms = specs.map(s => { const A = frameFor(s), f = build[s.form](A, s); f.A = A; return f; });
    if (list) { const all = [ship, ...objs.filter(Boolean)]; all.forEach(o => { o.visible = true; o.traverse(m => { m.frustumCulled = false; }); }); renderer.render(scene, camera); all.forEach(o => { o.visible = false; o.traverse(m => { m.frustumCulled = true; }); }); }   // upload everything now, not mid-scroll
  }
  const A4 = [0, 0, 0, 1], B4 = [0, 0, 0, 1], spotA = new T.Vector2(), acc = new T.Vector3();
  // x, y, size of the liquid, then the box it may show in: x fade from/to, lowest y, highest y. It never reaches the copy.
  const spotOf = k => { const s = specs[k], tall = aspect < 1; if (s.dark || /towers|bars/.test(s.form)) return [1, .5, .01, 1.5, 2, 0, 2]; if (s.hero) return tall ? [1.04, .34, .3, .3, .9, .04, .62] : [1.02, .3, .6, .62, .95, .02, .6]; return tall ? [1.04, Math.max(.7, s.sy ?? .78), .34, .35, .85, .5, 2] : [1.04, s.sy ?? .5, .6, .56, .86, -.2, 2]; };

  function render({ from, to, t, ps, time, px, py, draw, fly, mix }) {
    const idle = still ? 0 : time, FA = forms[from], FB = forms[to], rest = from === to, shown = rest ? FA.n ?? N : N, recolour = !rest || FA !== tinted; tinted = rest ? FA : null; coins.count = shown;
    for (let i = 0; i < shown; i++) {
      const e = smooth(clamp(t * 1.55 - rnd(i, 5) * .55)), mid = still ? 0 : Math.sin(PI * e), d = rnd(i, 6) * 6.283;
      for (let j = 0; j < 3; j++) { A4[j] = FA.p[i * 3 + j]; B4[j] = FB.p[i * 3 + j]; } A4[3] = B4[3] = 1; FA.live?.(i, idle, A4, ps[from], draw); FB.live?.(i, idle, B4, ps[to], draw);
      v.set(A4[0] + (B4[0] - A4[0]) * e + Math.cos(d) * mid * (.7 + W * .1), A4[1] + (B4[1] - A4[1]) * e + Math.sin(d) * mid * 1.5, A4[2] + (B4[2] - A4[2]) * e + mid * (1 + rnd(i, 7) * 6));
      q0.fromArray(FA.q, i * 4); q1.fromArray(FB.q, i * 4); q0.slerp(q1, e); const loose = turnOf(FA, i, idle) * (1 - e) + turnOf(FB, i, idle) * e;
      if (mid > .001 || loose) q0.multiply(qs.setFromAxisAngle(AX.set(rnd(i, 8) - .5, rnd(i, 9) - .5, .2).normalize(), e * 6.2832 * (1 + i % 2) + loose));
      const sa = FA.s[i] * A4[3], sb = FB.s[i] * B4[3]; coins.setMatrixAt(i, M.compose(v, q0, V1.setScalar(Math.max(.0001, sa + (sb - sa) * e + mid * .03))));
      if (recolour) for (let j = 0; j < 3; j++) coins.instanceColor.array[i * 3 + j] = FA.c[i * 3 + j] + (FB.c[i * 3 + j] - FA.c[i * 3 + j]) * e;
    }
    coins.material.uniforms.gild.value = (/pie|bars/.test(specs[from].form) ? 1 - smooth(t) : 0) + (/pie|bars/.test(specs[to].form) ? smooth(t) : 0);   // gold and pink coins take their full colour in the charts
    coins.instanceMatrix.needsUpdate = true; if (recolour) coins.instanceColor.needsUpdate = true;
    objs.forEach((o, k) => {
      if (!o) return; const enter = k === to && from !== to ? ramp(t, .3, 1) : k === to ? 1 : 0, leave = k === from && from !== to ? 1 - ramp(t, 0, .55) : k === from ? 1 : 0, show = Math.max(enter, leave); o.visible = show > .003; if (!o.visible) return;
      const F = forms[k].A, rise = enter > leave ? -(1 - smooth(enter)) * 2.5 : (1 - smooth(leave)) * 3; o.position.set(F.x, F.y + rise + Math.sin(idle * .9) * .06, 0); o.scale.setScalar(F.s * (enter > leave ? Math.max(.001, back(enter)) : smooth(leave)) * (specs[k].zoom ?? 1));
      o.rotation.set((specs[k].rx ?? .5) + py * .06, (specs[k].ry ?? -.62) + px * .16 + (still ? 0 : (enter > leave ? (1 - smooth(enter)) * -3.2 : (1 - smooth(leave)) * 2.4)) + ps[k] * (specs[k].turn ?? .35), 0); o.inner.move(ps[k], idle, { mix, rx: o.rotation.x, ry: o.rotation.y });
    });
    ship.visible = fly > .01;
    if (ship.visible) { const f = forms.find(f => f.path), p = along(f, draw), a = along(f, Math.max(0, draw - .03)), b = p, k = .78 * f.A.s * fly, want = -Math.atan2(b[0] - a[0], b[1] - a[1]); ship.rotation.z += (want - ship.rotation.z) * (still ? 1 : .16); ship.position.set(p[0] - Math.sin(ship.rotation.z) * k * .9, p[1] + Math.cos(ship.rotation.z) * k * .9, .6); ship.scale.setScalar(k);
      if (!still) { const z = ship.rotation.z, surge = Math.sin(idle * 5) * .13 * k, sway = Math.sin(idle * 7.3) * .06 * k; ship.position.x += -Math.sin(z) * surge + Math.cos(z) * sway; ship.position.y += Math.cos(z) * surge + Math.sin(z) * sway; }
      ship.rotation.y = idle * 1.6; flame.scale.y = 1.15 + Math.sin(idle * 31) * .2 + Math.sin(idle * 5) * .25; }
    const U = liquid.material.uniforms, a = spotOf(from), b = spotOf(to), e = smooth(t), mid = k => a[k] + (b[k] - a[k]) * e; U.time.value = idle; U.spot.value.set(a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e); U.size.value = (a[2] + (b[2] - a[2]) * e) * (1 + Math.sin(e * PI) * .35); U.mask.value = [mid(3), mid(4), mid(5), mid(6)]; U.accent.value.copy(rgb(K[specs[from].accent])).lerp(acc.copy(rgb(K[specs[to].accent])), e);
    renderer.render(scene, camera);
  }
  function project(p) { v.set(...p).project(camera); return [(v.x + 1) / 2 * vw, (1 - v.y) / 2 * vhh]; }
  // A small tile of noise for the CSS tickets.
  function grain() { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), d = x.createImageData(128, 128); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() * 255; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); return c.toDataURL(); }
  return { layout, render, project, grain, forms: () => forms };
};
