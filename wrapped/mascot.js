// Ebsic, the investor bulldog, and the Ebsic coin, as folded paper in the EBS illustration style: flat facets, one gradient each, no outlines.
// Ebsic.load() draws everything once (call it before Art). Ebsic.build(kit, pose) returns a group about 5 units tall that always
// faces the viewer. Poses: cheer, think, scout, toast, scholar. Ebsic.coin is a canvas with the coin's face.
window.Ebsic = (() => {
  const K = { ink: '#071238', navy: '#0E2260', royal: '#2846C8', blue: '#3F78E0', sky: '#B5D5F5', ice: '#E4F0FB', pink: '#F5B5D6', rose: '#E58FC4', lav: '#BBA7F2', violet: '#7357C0', teal: '#6FDEB9', sea: '#62A8C4', green: '#5CC285', gold: '#F3CF7F', amber: '#D99A4A', peach: '#F8D9C8' };
  // The coin uses the same folds in cooler colours.
  const MINT = { ...K, navy: K.royal, royal: K.blue, blue: K.sea, pink: K.teal, rose: K.sea, lav: K.sea, violet: K.blue, peach: K.ice, amber: K.green, gold: K.teal };
  let ink = K;
  // ---- drawing helpers: shapes filled with a gradient across their own box ----
  let uid = 0;
  const grad = (stops, ang) => { const id = 'g' + uid++, a = ang * Math.PI / 180, c = Math.cos(a) / 2, s = Math.sin(a) / 2, st = stops.split(' '); return [id, `<linearGradient id="${id}" x1="${.5 - c}" y1="${.5 - s}" x2="${.5 + c}" y2="${.5 + s}">${st.map((k, i) => `<stop offset="${i / (st.length - 1)}" stop-color="${ink[k]}"/>`).join('')}</linearGradient>`]; };
  const P = (d, stops, ang = 90, extra = '') => { const [id, def] = grad(stops, ang); return `${def}<path d="${d}" fill="url(#${id})" ${extra}/>`; };
  const G = (pts, stops, ang) => P('M' + pts.map(p => p.join(' ')).join('L') + 'Z', stops, ang);
  const O = (cx, cy, rx, ry, stops, ang) => P(`M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`, stops, ang);
  const mp = pts => pts.map(([x, y]) => [1000 - x, y]), at = (x, y, r, s, k = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${s}</g>`;

  // ---- parts ----
  const both = (p, a, b = a, g = 60) => G(p, a, g) + G(mp(p), b, 180 - g);
  const body = () => G([[350, 770], [650, 770], [800, 860], [840, 1000], [160, 1000], [200, 860]], 'ink royal', 0) + G([[430, 800], [570, 800], [500, 1000]], 'ice sky', 90) + G([[472, 806], [528, 806], [544, 940], [500, 985], [456, 940]], 'rose violet', 70) + G([[350, 770], [430, 790], [500, 1000], [330, 1000], [296, 880]], 'navy royal', 20) + G([[650, 770], [570, 790], [500, 1000], [670, 1000], [704, 880]], 'royal blue', 0);
  const crown = () => G([[404, 244], [388, 120], [450, 184], [500, 84], [500, 262]], 'amber gold', 0) + G([[596, 244], [612, 120], [550, 184], [500, 84], [500, 262]], 'gold peach', 0);
  const R = [
    [[[660, 262], [806, 214], [742, 372]], 'violet pink', 'royal violet', 30], [[[806, 214], [884, 404], [778, 450], [742, 372]], 'navy violet', 'ink royal', 100],
    [[[500, 236], [660, 262], [604, 424], [548, 420]], 'blue sky', 'navy blue', 20], [[[660, 262], [742, 372], [722, 486], [604, 424]], 'royal lav', 'ink royal', 60],
    [[[604, 424], [722, 486], [676, 566], [572, 516], [548, 420]], 'lav pink', 'royal violet', 50], [[[742, 372], [796, 556], [734, 640], [676, 566], [722, 486]], 'violet rose', 'navy royal', 80],
    [[[572, 516], [676, 566], [734, 640], [716, 734], [606, 760], [500, 646], [500, 560]], 'ice pink', 'lav sky', 70], [[[796, 556], [734, 640], [716, 734], [606, 760], [650, 806], [762, 742]], 'rose violet', 'royal ink', 110]];
  const EYES = {
    open: () => both([[606, 468], [640, 458], [662, 486], [636, 506], [610, 496]], 'ink navy'),
    closed: () => both([[592, 470], [636, 490], [684, 474], [638, 512]], 'ink navy'),
    happy: () => both([[592, 506], [634, 456], [682, 506], [636, 484]], 'ink navy'),
    up: () => EYES.open() + G([[638, 462], [654, 470], [642, 482]], 'ice ice', 0) + G([[366, 462], [382, 470], [370, 482]], 'ice ice', 0) + G([[600, 424], [650, 396], [694, 426], [650, 412]], 'ink navy', 0) + G([[404, 440], [352, 432], [314, 450], [354, 446]], 'ink navy', 0),
    none: () => '' };
  const head = (eyes, laugh, hat = true) => (laugh ? G([[394, 750], [500, 750], [500, 884], [424, 852]], 'blue navy', 80) + G([[606, 750], [500, 750], [500, 884], [576, 852]], 'sky lav', 80) : '')
    + R.map(([p, a, b, g]) => G(p, a, g) + G(mp(p), b, 180 - g)).join('')
    + (laugh ? G([[500, 646], [606, 760], [560, 836], [500, 856], [440, 836], [394, 760]], 'ink navy', 90) + G([[500, 786], [448, 806], [458, 832], [500, 848]], 'rose violet', 100) + G([[500, 786], [552, 806], [542, 832], [500, 848]], 'pink rose', 80) : G([[500, 646], [606, 760], [572, 812], [500, 806]], 'sky lav', 80) + G(mp([[500, 646], [606, 760], [572, 812], [500, 806]]), 'blue navy', 100))
    + G([[456, 240], [500, 236], [500, 560], [428, 516], [452, 420]], 'sky ice', 60) + G([[544, 240], [500, 236], [500, 560], [572, 516], [548, 420]], 'ice peach', 60)
    + G([[438, 514], [500, 498], [562, 514], [546, 572], [500, 604], [454, 572]], 'navy ink', 90) + G([[438, 514], [500, 498], [562, 514], [500, 532]], 'blue royal', 0) + G([[496, 600], [504, 600], [504, 650], [496, 650]], 'navy ink', 90) + EYES[eyes]() + (hat ? crown() : '');
  // A folded strip along a path: one lit and one shaded facet per segment.
  const strip = (pts, w, lit, dark) => { const n = pts.length, nor = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y); return [-y / l, x / l]; };
    const off = pts.map((p, i) => { const a = i ? nor(pts[i - 1], p) : nor(p, pts[1]), b = i < n - 1 ? nor(p, pts[i + 1]) : a, k = 1 + a[0] * b[0] + a[1] * b[1]; return [(a[0] + b[0]) / k * w, (a[1] + b[1]) / k * w]; });
    const add = (p, o, s) => [p[0] + o[0] * s, p[1] + o[1] * s]; let s = '';
    for (let i = 0; i < n - 1; i++) { const a = pts[i], b = pts[i + 1], ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; s += G([add(a, off[i], 1), add(b, off[i + 1], 1), b, a], lit[i % lit.length], ang) + G([a, b, add(b, off[i + 1], -1), add(a, off[i], -1)], dark[i % dark.length], ang); } return s; };
  const armL = pts => strip(pts, 54, ['navy royal', 'royal blue'], ['ink navy', 'navy royal']), armR = pts => strip(pts, 54, ['navy violet', 'violet lav'], ['royal violet', 'lav pink']), cuff = (a, b) => strip([a, b], 58, ['sky ice'], ['ice ice']);
  const openPaw = () => [[-50, -40, -26], [-18, -66, -8], [18, -66, 8], [50, -40, 26]].map(([x, y, r]) => at(x, y, r, G([[-20, 24], [-22, -14], [0, -38], [0, 24]], 'sky blue', 80) + G([[20, 24], [22, -14], [0, -38], [0, 24]], 'ice sky', 80) + G([[-10, 2], [0, -14], [10, 2], [0, 14]], 'pink rose', 60))).join('')
    + G([[-66, -10], [-34, -44], [0, -50], [0, 72], [-40, 64], [-66, 30]], 'sky blue', 80) + G([[66, -10], [34, -44], [0, -50], [0, 72], [40, 64], [66, 30]], 'ice sky', 80) + G([[-34, 26], [-20, -4], [0, -14], [0, 44]], 'rose violet', 70) + G([[34, 26], [20, -4], [0, -14], [0, 44]], 'pink rose', 70);
  const fist = lit => G([[-56, -34], [-30, -60], [34, -60], [58, -30], [52, 44], [26, 64], [-34, 62], [-58, 34]], lit ? 'violet pink' : 'royal blue', 60) + [0, 1, 2].map(i => G([[-50, -42 + i * 32], [36, -48 + i * 32], [50, -32 + i * 32], [38, -18 + i * 32], [-48, -14 + i * 32], [-58, -28 + i * 32]], lit ? 'lav pink ice' : 'blue sky ice', 10)).join('');
  const flute = () => G([[-58, -300], [0, -300], [0, -70], [-44, -130]], 'ice sky', 90) + G([[58, -300], [0, -300], [0, -70], [44, -130]], 'sky lav', 90) + G([[-54, -230], [0, -216], [0, -70], [-44, -130]], 'amber gold', 30) + G([[54, -230], [0, -216], [0, -70], [44, -130]], 'gold peach', 30) + G([[-54, -230], [0, -246], [54, -230], [0, -216]], 'peach ice', 0) + G([[-7, -80], [7, -80], [7, 70], [-7, 70]], 'sky ice', 90) + [[-20, -170], [18, -150], [-8, -120], [24, -196]].map(([x, y]) => G([[x, y - 8], [x + 7, y], [x, y + 8], [x - 7, y]], 'ice ice', 0)).join('');
  const oct = (x, y, r) => Array.from({ length: 8 }, (_, i) => { const a = (i + .5) * Math.PI / 4; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
  const glasses = () => G([[440, 452], [560, 452], [560, 500], [440, 500]], 'navy ink', 90) + [372, 628].map((x, i) => { const o = oct(x, 478, 118), n = oct(x, 478, 84); return o.map((p, k) => { const q = (k + 1) % 8; return G([p, o[q], n[q], n[k]], ['ink navy', 'navy royal', 'royal violet', 'navy violet'][(k + i * 2) % 4], k * 45); }).join('') + G([n[3], n[4], n[5], n[6], n[7]], i ? 'royal sea' : 'navy sea', 30) + G([n[7], n[0], n[1], n[2], n[3]], i ? 'sea teal' : 'royal teal', 30) + G([[x - 54, 506], [x - 18, 462], [x + 4, 484], [x + 28, 452], [x + 14, 440], [x + 54, 428], [x + 54, 468], [x + 41, 456], [x + 6, 506], [x - 16, 484], [x - 42, 518]], 'ice sky', 0); }).join('');
  const cap = () => G([[304, 290], [500, 330], [500, 420], [300, 384]], 'ink navy', 0) + G([[696, 290], [500, 330], [500, 420], [700, 384]], 'navy royal', 0) + G([[300, 360], [500, 396], [500, 426], [296, 392]], 'sea teal', 0) + G([[700, 360], [500, 396], [500, 426], [704, 392]], 'teal sea', 0)
    + G([[140, 226], [500, 360], [500, 386], [140, 250]], 'ink navy', 0) + G([[860, 226], [500, 360], [500, 386], [860, 250]], 'navy royal', 0) + G([[140, 226], [500, 92], [500, 226]], 'royal blue', 0) + G([[860, 226], [500, 92], [500, 226]], 'sea teal', 0) + G([[140, 226], [500, 360], [500, 226]], 'blue sea', 20) + G([[860, 226], [500, 360], [500, 226]], 'teal sea', 20)
    + G([[500, 214], [214, 268], [204, 282], [204, 420], [222, 420], [222, 288], [500, 240]], 'teal green', 90) + G([[474, 226], [500, 208], [526, 226], [500, 244]], 'ice teal', 0) + G([[213, 410], [213, 560], [172, 546], [194, 432]], 'sea green', 90) + G([[213, 410], [213, 560], [254, 546], [232, 432]], 'teal green', 90);
  const book = () => { const paw = (x, l) => at(x, 742, 0, G([[-44, 4], [-30, -40], [0, -52], [0, 46], [-34, 40]], l ? 'ice pink' : 'ice sky', 80) + G([[44, 4], [30, -40], [0, -52], [0, 46], [34, 40]], l ? 'pink rose' : 'sky blue', 80));
    return G([[110, 752], [500, 812], [500, 1000], [136, 968]], 'navy violet', 0) + G([[890, 752], [500, 812], [500, 1000], [864, 968]], 'violet rose', 0) + G([[140, 732], [330, 706], [350, 900], [160, 934]], 'pink lav', 0) + G([[330, 706], [500, 786], [500, 974], [350, 900]], 'sky navy', 0) + G([[860, 732], [670, 706], [650, 900], [840, 934]], 'sky pink', 0) + G([[670, 706], [500, 786], [500, 974], [650, 900]], 'royal ink', 0) + G([[600, 914], [644, 894], [652, 994], [628, 976], [606, 1000]], 'ink blue', 90) + paw(138, 0) + paw(862, 1); };
  const coinFace = () => { const rim = O(500, 510, 402, 402, 'royal sea teal', 20) + O(500, 510, 352, 352, 'teal sea royal navy', 20) + O(500, 510, 338, 338, 'ink navy royal', 30); ink = MINT; const s = rim + at(102, 154, 0, head('open'), .796); ink = K; return s; };

  // ---- each pose is a few flat layers that turn around their own pivot ----
  const X0 = -60, Y0 = 60, W = 1120, H = 960, Q = .8, U = .0053, CX = 500, CY = 545, NECK = [500, 780];
  const POSES = {
    cheer: [['body', body, 500, 1000], ['head', () => head('closed'), ...NECK], ['arm', () => armL([[250, 936], [92, 900], [98, 766]]) + cuff([98, 776], [99, 736]) + at(102, 668, -8, openPaw()), 250, 930]],
    think: [['body', body, 500, 1000], ['head', () => head('up'), ...NECK], ['glad', () => head('happy', true), ...NECK],
      ['arm', () => armR([[730, 946], [806, 940], [800, 886], [668, 868]]) + cuff([690, 872], [650, 865]) + at(604, 846, -26, fist(1)), 738, 960], ['gladArm', () => armR([[740, 946], [826, 942], [822, 900], [712, 886]]) + cuff([726, 888], [688, 883]) + at(644, 866, -26, fist(1)), 738, 960]],
    scout: [['body', body, 500, 1000], ['head', () => head('none'), ...NECK], ['arm', () => armL([[260, 930], [88, 780], [196, 560]]) + cuff([186, 580], [206, 540]) + armR([[740, 930], [912, 780], [804, 560]]) + cuff([814, 580], [794, 540]) + glasses() + at(254, 494, 20, fist(0)) + at(746, 494, -20, `<g transform="scale(-1 1)">${fist(1)}</g>`), ...NECK]],
    toast: [['body', body, 500, 1000], ['head', () => head('happy', true), ...NECK], ['arm', () => armR([[750, 936], [914, 900], [908, 770]]) + cuff([908, 780], [907, 740]) + at(904, 664, 5, flute()) + at(904, 682, 0, fist(1)), 750, 930]],
    scholar: [['head', () => G([[300, 800], [700, 800], [780, 940], [220, 940]], 'ink royal', 0) + at(80, 134, 0, head('open', false, false), .84) + cap(), 500, 900], ['book', book, 500, 960]],
  };
  const drawn = {}, api = { coin: null };
  const raster = (svg, x, y, w, h, cw, ch) => new Promise((ok, no) => { const img = new Image(); img.onerror = no; img.onload = () => { const c = document.createElement('canvas'); c.width = cw; c.height = ch; c.getContext('2d').drawImage(img, 0, 0, cw, ch); ok(c); }; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${cw}" height="${ch}">${svg}</svg>`); });
  api.load = () => Promise.all([raster(coinFace(), 100, 110, 800, 800, 512, 512).then(c => { api.coin = c; }), ...Object.entries(POSES).map(([pose, layers]) => Promise.all(layers.map(([, f]) => raster(f(), X0, Y0, W, H, W * Q, H * Q))).then(c => { drawn[pose] = c; }))]);

  api.build = ({ T, GRAIN }, pose) => {
    const g = new T.Group(), parts = {}, home = {}, inv = new T.Quaternion();
    POSES[pose].forEach(([name, , px, py], i) => {
      const map = new T.CanvasTexture(drawn[pose][i]); map.premultiplyAlpha = true; map.anisotropy = 4;
      const m = new T.Mesh(new T.PlaneGeometry(W * U, H * U), new T.ShaderMaterial({ transparent: true, depthWrite: false, premultipliedAlpha: true, side: T.DoubleSide, uniforms: { map: { value: map } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `uniform sampler2D map; varying vec2 u; ${GRAIN} void main(){ vec4 c = texture2D(map, u); if (c.a < .01) discard; c.rgb += (hash(gl_FragCoord.xy) - .5) * .1 * c.a; gl_FragColor = c; }` }));
      m.position.set((X0 + W / 2 - px) * U, (py - Y0 - H / 2) * U, 0); m.renderOrder = i + 1;
      const p = new T.Group(); p.position.set((px - CX) * U, (CY - py) * U, 0); p.add(m); g.add(p); parts[name] = p; home[name] = p.position.y;
    });
    g.act = (t, p, mix = 0) => {   // p: scroll through the scene; mix goes to 1 when the quiz is answered
      inv.set(0, 0, 0, 1); for (let o = g.parent; o; o = o.parent) inv.premultiply(o.quaternion); g.quaternion.copy(inv).invert();
      const bob = Math.sin(t * 2) * .022; for (const k of ['head', 'glad']) if (parts[k]) { parts[k].rotation.z = Math.sin(t * 1.2) * .025; parts[k].position.y = home[k] + bob; }
      if (pose === 'cheer') parts.arm.rotation.z = Math.sin(t * 2.8) * .05;
      if (pose === 'toast') parts.arm.rotation.z = Math.sin(t * 2) * .05;
      if (pose === 'scout') { parts.head.rotation.z = parts.arm.rotation.z = Math.sin(t * .8) * .045; parts.head.position.y = home.head; }
      if (pose === 'scholar') { parts.book.position.y = home.book - bob; parts.book.rotation.z = Math.sin(t * .9) * .015; }
      if (pose === 'think') { parts.head.visible = mix < .4; parts.arm.visible = parts.head.visible; parts.glad.visible = parts.gladArm.visible = !parts.head.visible; g.position.y = Math.abs(Math.sin(mix * Math.PI * 2)) * .35; }
    };
    return g;
  };
  return api;
})();
