/* Kodara: a abertura em 3D (rua, porta, estúdio, mesa).
   createWalk(canvas) devolve { resize, render(s), ballAt(), END }.
   s = scroll em ecrãs. Tudo depende só de s, por isso anda para a frente e para trás. */
(function () {
  const BLUE = '#1E3FAE', MID = '#2C4FC4', PALE = '#CFDDF8', WHITE = '#FFFFFF', NIGHT = '#14192B', YELLOW = '#F5B72E';
  const WORD = document.querySelector('#word path').getAttribute('d');
  const ICON = document.querySelector('#k path').getAttribute('d');
  const END = 5.2;

  // Navegadores mais antigos não têm roundRect
  if (!CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
    this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r);
    this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath();
  };

  // Curva cúbica monótona: passa por todos os pontos sem ultrapassar
  function track(keys) {
    const n = keys.length, x = keys.map(k => k[0]), y = keys.map(k => k[1]), d = [], m = [];
    for (let i = 0; i < n - 1; i++) d[i] = (y[i + 1] - y[i]) / (x[i + 1] - x[i]);
    m[0] = 0; m[n - 1] = 0;
    for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]);
    return t => {
      if (t <= x[0]) return y[0];
      if (t >= x[n - 1]) return y[n - 1];
      let i = 0; while (t > x[i + 1]) i++;
      const h = x[i + 1] - x[i], u = (t - x[i]) / h, u2 = u * u, u3 = u2 * u;
      return (2 * u3 - 3 * u2 + 1) * y[i] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * y[i + 1] + (u3 - u2) * h * m[i + 1];
    };
  }

  function canvasTex(w, h, draw, repeat) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
    return t;
  }

  // Azulejo de quatro pétalas
  function drawTile(bg, petal, dot, line) {
    return (g, w) => {
      const c = w / 2;
      g.fillStyle = bg; g.fillRect(0, 0, w, w);
      [[0, 0], [w, 0], [w, w], [0, w]].forEach(p => {
        const x = p[0], y = p[1], k = .1 * w, a = Math.sign(x - c), b = Math.sign(y - c);
        const leaf = (m, f) => { g.fillStyle = f; g.beginPath(); g.moveTo(c + a * k * m, c + b * k * m); g.quadraticCurveTo(x - a * w * .06 * m, c + b * w * .02 * m, x - a * k * .55 * m, y - b * k * .55 * m); g.quadraticCurveTo(c + a * w * .02 * m, y - b * w * .06 * m, c + a * k * m, c + b * k * m); g.fill(); };
        leaf(.55, petal); leaf(1.9, dot);
        g.fillStyle = petal; g.beginPath(); g.arc(x, y, w * .075, 0, 7); g.fill();
      });
      g.fillStyle = dot;
      [[c, 0], [w, c], [c, w], [0, c]].forEach(p => { g.beginPath(); g.moveTo(p[0], p[1] - w * .1); g.lineTo(p[0] + w * .1, p[1]); g.lineTo(p[0], p[1] + w * .1); g.lineTo(p[0] - w * .1, p[1]); g.fill(); });
      g.fillStyle = petal; g.beginPath(); g.arc(c, c, w * .055, 0, 7); g.fill();
      g.strokeStyle = line; g.lineWidth = w * .008; g.strokeRect(0, 0, w, w);
    };
  }

  // Calçada em ondas
  function drawWaves(g, w, h) {
    g.fillStyle = '#F4F7FE'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#B9CCF3';
    for (let k = 0; k < 2; k++) {
      const y0 = h * (k * .5 + .12), th = h * .25;
      g.beginPath();
      for (let x = 0; x <= w; x += 4) g.lineTo(x, y0 + Math.sin(x / w * Math.PI * 2) * h * .11);
      for (let x = w; x >= 0; x -= 4) g.lineTo(x, y0 + th + Math.sin(x / w * Math.PI * 2) * h * .11);
      g.fill();
    }
    g.strokeStyle = 'rgba(30,63,174,.10)'; g.lineWidth = 1.5;
    for (let i = 0; i <= w; i += w / 24) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); }
  }

  function round(g, x, y, w, h, r, fill) { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill(); }

  // Páginas penduradas na parede
  function drawSite(kind) {
    return (g, w, h) => {
      const dark = kind === 1;
      g.fillStyle = dark ? BLUE : WHITE; g.fillRect(0, 0, w, h);
      const ink = dark ? WHITE : NIGHT, soft = dark ? MID : PALE;
      round(g, 40, 34, 90, 20, 10, dark ? WHITE : BLUE);
      [0, 1, 2].forEach(i => round(g, w - 300 + i * 90, 38, 62, 12, 6, soft));
      g.fillStyle = ink; g.font = '600 ' + (kind === 2 ? 72 : 64) + 'px Gabarito, sans-serif'; g.textBaseline = 'top';
      const t = [['O teu', 'negócio', 'aqui.'], ['Marca', 'em dois', 'toques.'], ['Abre', 'a porta', 'a todos.']][kind];
      t.forEach((l, i) => g.fillText(l, 40, 110 + i * 70));
      round(g, 40, 350, 190, 54, 10, dark ? WHITE : BLUE);
      g.save(); g.beginPath(); g.roundRect(w * .5, 100, w * .5 - 40, h - 140, 18); g.clip();
      g.fillStyle = soft; g.fillRect(w * .5, 100, w * .5, h);
      g.fillStyle = dark ? PALE : BLUE;
      if (kind === 0) { g.beginPath(); g.arc(w * .74, h * .72, 150, 0, 7); g.fill(); }
      if (kind === 1) { for (let i = 0; i < 3; i++) round(g, w * .5 + 34, 134 + i * 118, w * .5 - 108, 92, 14, i === 1 ? WHITE : PALE); }
      if (kind === 2) { g.fillRect(w * .6, h * .42, w * .3, h); g.beginPath(); g.arc(w * .75, h * .42, w * .15, 0, 7); g.fill(); }
      g.restore();
    };
  }

  function drawMap(g, w, h) {
    g.fillStyle = '#DDE7FB'; g.fillRect(0, 0, w, h);
    g.fillStyle = PALE; [[60, 60, 260, 170], [700, 420, 280, 200], [380, 380, 200, 140]].forEach(r => { g.beginPath(); g.roundRect(r[0], r[1], r[2], r[3], 24); g.fill(); });
    g.strokeStyle = WHITE; g.lineCap = 'round';
    const L = (lw, pts) => { g.lineWidth = lw; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); };
    L(34, [[-20, 300], [420, 330], [1100, 180]]); L(34, [[360, -20], [430, 330], [340, 800]]);
    L(18, [[700, -20], [640, 280], [720, 800]]); L(18, [[-20, 560], [390, 560], [1100, 660]]); L(14, [[60, 280], [190, 800]]); L(14, [[880, -20], [900, 800]]);
    g.fillStyle = '#A9C0F2'; g.beginPath(); g.moveTo(0, h); g.quadraticCurveTo(w * .4, h * .86, w, h * .95); g.lineTo(w, h); g.fill();
  }

  window.createWalk = function (canvas) {
    const T = THREE;
    const R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    R.outputColorSpace = T.SRGBColorSpace;
    R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.shadowMap.autoUpdate = false;
    const scene = new T.Scene();
    scene.background = new T.Color('#CFDDF8');
    const cam = new T.PerspectiveCamera(42, 1, .05, 80);

    scene.add(new T.HemisphereLight('#FFFFFF', '#D5E1FA', 2.25));
    const sun = new T.DirectionalLight('#FFFFFF', 1.25);
    sun.position.set(-7, 12, 11); sun.target.position.set(0, 0, -1);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
    Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -9, near: 1, far: 40 });
    scene.add(sun, sun.target);

    const lam = c => new T.MeshLambertMaterial({ color: c });
    const M = { blue: lam(BLUE), mid: lam(MID), pale: lam(PALE), white: lam(WHITE), wall: lam('#F1F5FE'), soft: lam('#E4ECFC'), night: lam(NIGHT) };
    const flat = (c, o) => new T.MeshBasicMaterial(Object.assign({ color: c }, o));
    function add(geo, mat, x, y, z, parent, cast) {
      const m = new T.Mesh(geo, mat); m.position.set(x, y, z);
      m.receiveShadow = true; m.castShadow = cast !== false; (parent || scene).add(m); return m;
    }
    const box = (w, h, d, mat, x, y, z, p, c) => add(new T.BoxGeometry(w, h, d), mat, x, y, z, p, c);

    // Caminho SVG -> relevo
    function relief(d, height, depth, mat) {
      const data = new T.SVGLoader().parse('<svg xmlns="http://www.w3.org/2000/svg"><path d="' + d + '"/></svg>');
      const shapes = data.paths.flatMap(p => T.SVGLoader.createShapes(p));
      const geo = new T.ExtrudeGeometry(shapes, { depth: 1, bevelEnabled: false, curveSegments: 20 });
      geo.computeBoundingBox(); const b = geo.boundingBox, k = height / (b.max.y - b.min.y);
      geo.translate(-(b.min.x + b.max.x) / 2, -(b.min.y + b.max.y) / 2, 0);
      geo.rotateX(Math.PI); geo.translate(0, 0, 1); geo.scale(k, k, depth);
      const m = new T.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; return m;
    }

    /* ---------- Rua ---------- */
    const waves = canvasTex(512, 512, drawWaves, [14, 2]);
    const pave = add(new T.PlaneGeometry(34, 4.6), new T.MeshLambertMaterial({ map: waves }), 0, 0, 2.3, null, false); pave.rotation.x = -Math.PI / 2;
    const road = add(new T.PlaneGeometry(40, 16), lam('#C3D3F4'), 0, -.12, 12.6, null, false); road.rotation.x = -Math.PI / 2;
    box(34, .14, .18, M.white, 0, -.06, 4.6);

    // Fachada com montras e porta
    const f = new T.Shape(); f.moveTo(-3.3, 0); f.lineTo(3.3, 0); f.lineTo(3.3, 4.75); f.lineTo(-3.3, 4.75); f.lineTo(-3.3, 0);
    const hole = (x0, y0, x1, y1) => { const p = new T.Path(); p.moveTo(x0, y0); p.lineTo(x0, y1); p.lineTo(x1, y1); p.lineTo(x1, y0); p.lineTo(x0, y0); f.holes.push(p); };
    hole(-.95, .001, .95, 2.72); hole(-2.85, .75, -1.4, 2.72); hole(1.4, .75, 2.85, 2.72);
    const tile = canvasTex(256, 256, drawTile(WHITE, BLUE, '#A9C0F2', '#DCE6FB'), [2.4, 2.4]);
    add(new T.ExtrudeGeometry(f, { depth: .3, bevelEnabled: false }), [new T.MeshLambertMaterial({ map: tile }), M.white], 0, 0, -.3);
    box(6.8, .22, .62, M.white, 0, 4.85, -.05); box(6.6, .34, .4, M.wall, 0, 5.1, -.12); // cornija
    box(6.6, .3, .05, M.blue, 0, .15, .02); // rodapé
    // Placa
    box(5.7, 1.08, .1, M.white, 0, 3.62, .07);
    const sign = relief(WORD, .6, .09, M.blue); sign.position.set(0, 3.62, .12); scene.add(sign);
    // Molduras
    function frame(x0, y0, x1, y1, t, mat) {
      const w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2;
      box(w + t * 2, t, .16, mat, cx, y1 + t / 2, .02); if (y0 > .1) box(w + t * 2 + .1, t, .26, mat, cx, y0 - t / 2, .06);
      box(t, h, .16, mat, x0 - t / 2, (y0 + y1) / 2, .02); box(t, h, .16, mat, x1 + t / 2, (y0 + y1) / 2, .02);
    }
    frame(-.95, 0, .95, 2.72, .11, M.blue); frame(-2.85, .75, -1.4, 2.72, .09, M.blue); frame(1.4, .75, 2.85, 2.72, .09, M.blue);
    const glass = flat('#EAF1FF', { transparent: true, opacity: .28, depthWrite: false });
    [-2.125, 2.125].forEach(x => { add(new T.PlaneGeometry(1.45, 1.97), glass, x, 1.735, -.1, null, false); box(.04, 1.97, .06, M.blue, x, 1.735, -.1); });
    // Porta de duas folhas
    const doors = [-1, 1].map(sd => {
      const g = new T.Group(); g.position.set(.95 * sd, 0, -.12); scene.add(g);
      const cx = -.475 * sd;
      box(.95, .5, .07, M.blue, cx, .27, 0, g); box(.95, .12, .07, M.blue, cx, 2.64, 0, g);
      box(.11, 2.7, .07, M.blue, cx - .42, 1.35, 0, g); box(.11, 2.7, .07, M.blue, cx + .42, 1.35, 0, g);
      add(new T.PlaneGeometry(.75, 2.1), glass, cx, 1.55, 0, g, false);
      box(.035, .5, .05, M.white, -.86 * sd, 1.2, .07, g);
      return g;
    });
    // Tabuleta em bandeira com o K
    const flag = new T.Group(); flag.position.set(-3.02, 2.62, .15); scene.add(flag);
    box(.05, .05, .75, M.blue, 0, .5, .32, flag); box(.09, .82, .74, M.white, 0, .02, .42, flag);
    [-1, 1].forEach(sd => { const k = relief(ICON, .5, .02, M.blue); k.rotation.y = sd * Math.PI / 2; k.position.set(.045 * sd, .02, .42); flag.add(k); });
    // Prédios vizinhos
    box(13, 9.4, .2, M.wall, -9.86, 4.7, -.2); box(13, .55, .1, M.pale, -9.86, .275, -.06);
    box(13, 9.4, .2, M.soft, 9.86, 4.7, -.2); box(13, .55, .1, M.pale, 9.86, .275, -.06);
    for (let i = 0; i < 4; i++) [-1, 1].forEach(sd => {
      const x = sd * (4.9 + i * 2.5);
      if (sd > 0) { box(1.15, 2.1, .08, M.white, x, 2, -.08); box(.95, 1.9, .1, M.pale, x, 2, -.06); }
      box(1.15, 2.1, .08, M.white, x, 8.1, -.08); box(.95, 1.9, .1, M.pale, x, 8.1, -.06); box(1.5, .07, .5, M.white, x, 6.98, .12);
      for (let j = 0; j < 9; j++) box(.025, .7, .025, M.blue, x - .7 + j * .175, 7.35, .33, null, false);
      box(1.5, .035, .035, M.blue, x, 7.7, .33);
    });
    // Vasos
    [-1.18, 1.18].forEach(x => {
      add(new T.CylinderGeometry(.2, .15, .38, 28), M.white, x, .19, .42);
      add(new T.SphereGeometry(.27, 28, 20), M.mid, x, .62, .42); add(new T.SphereGeometry(.18, 24, 18), M.mid, x, .97, .42);
    });
    // Bicicleta encostada à montra (a personagem da história que vem a seguir)
    const bike = new T.Group(); bike.position.set(2.32, .36, .52); bike.rotation.x = -.09; scene.add(bike);
    const V = (x, y) => new T.Vector3(x, y, 0);
    const rod = (a, b, r, mat) => { const d = b.clone().sub(a), m = add(new T.CylinderGeometry(r, r, d.length(), 10), mat, 0, 0, 0, bike); m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); };
    [-.52, .52].forEach(x => {
      add(new T.TorusGeometry(.34, .022, 10, 48), M.night, x, 0, 0, bike);
      for (let i = 0; i < 6; i++) rod(V(x - Math.cos(i * Math.PI / 6) * .33, -Math.sin(i * Math.PI / 6) * .33), V(x + Math.cos(i * Math.PI / 6) * .33, Math.sin(i * Math.PI / 6) * .33), .004, M.white);
    });
    [[-.52, 0, -.05, 0], [-.05, 0, -.17, .52], [-.17, .52, .38, .5], [.38, .5, -.05, 0], [-.52, 0, -.15, .44], [.52, 0, .36, .6]].forEach(q => rod(V(q[0], q[1]), V(q[2], q[3]), .019, M.blue));
    rod(V(-.28, .6), V(-.08, .6), .03, M.night); rod(V(-.17, .5), V(-.18, .6), .013, M.night); rod(V(.35, .6), V(.24, .68), .014, M.night);

    /* ---------- Estúdio ---------- */
    const floorT = canvasTex(256, 256, (g, w) => { g.fillStyle = '#F6F9FF'; g.fillRect(0, 0, w, w); g.fillStyle = '#D6E2FA'; g.fillRect(0, 0, w / 2, w / 2); g.fillRect(w / 2, w / 2, w / 2, w / 2); }, [5, 9]);
    const fl = add(new T.PlaneGeometry(7.2, 12.9), flat(WHITE, { map: floorT }), 0, .005, -6.75, null, false); fl.rotation.x = -Math.PI / 2;
    const inside = { left: flat('#EEF3FE'), right: flat('#F7FAFF'), top: flat('#FFFFFF') };
    const side = (x, ry, mat) => { const m = add(new T.PlaneGeometry(12.9, 3.7), mat, x, 1.85, -6.75, null, false); m.rotation.y = ry; };
    side(-3.6, Math.PI / 2, inside.left); side(3.6, -Math.PI / 2, inside.right);
    const top = add(new T.PlaneGeometry(7.2, 12.9), inside.top, 0, 3.7, -6.75, null, false); top.rotation.x = Math.PI / 2;
    for (let i = 0; i < 6; i++) box(7.2, .16, .16, M.pale, 0, 3.62, -1.6 - i * 2.05, null, false);
    [-3.57, 3.57].forEach(x => box(.05, .22, 12.9, M.blue, x, .11, -6.75, null, false));
    const back = canvasTex(256, 256, drawTile(BLUE, MID, '#2546B8', '#2747B8'), [7, 3.6]);
    add(new T.PlaneGeometry(7.2, 3.7), flat('#FFFFFF', { map: back }), 0, 1.85, -13.15, null, false);

    // 1. Identidade: K em relevo num arco
    const id = new T.Group(); id.position.set(-3.58, 0, -4.1); id.rotation.y = Math.PI / 2; scene.add(id);
    const arch = new T.Shape(); arch.moveTo(-1.25, .22); arch.lineTo(1.25, .22); arch.lineTo(1.25, 2); arch.absarc(0, 2, 1.25, 0, Math.PI); arch.lineTo(-1.25, .22);
    add(new T.ExtrudeGeometry(arch, { depth: .04, bevelEnabled: false, curveSegments: 48 }), flat(PALE), 0, 0, 0, id, false);
    const bigK = relief(ICON, 1.5, .3, M.blue); bigK.position.set(.02, 1.92, .1); id.add(bigK);
    box(2.1, .06, .42, M.white, 0, .92, .24, id);
    [[-.72, BLUE], [-.3, PALE], [.12, WHITE], [.54, NIGHT]].forEach(q => { const m = box(.34, .24, .02, lam(q[1]), q[0] + .08, 1.08, .3, id); m.rotation.x = -.18; });

    // 2. Websites: páginas em painéis
    const wb = new T.Group(); wb.position.set(3.58, 0, -6.7); wb.rotation.y = -Math.PI / 2; scene.add(wb);
    const panel = (k, w, x, y, z) => {
      const h = w * .62; box(w + .08, h + .2, .07, M.blue, x, y + .05, z, wb);
      add(new T.PlaneGeometry(w, h), flat('#FFFFFF', { map: canvasTex(1024, 635, drawSite(k)) }), x, y, z + .037, wb, false);
      [0, 1, 2].forEach(i => add(new T.SphereGeometry(.017, 12, 8), flat(PALE), x - w / 2 + .06 + i * .06, y + h / 2 + .075, z + .035, wb, false));
    };
    panel(0, 1.75, -.72, 2.12, .1); panel(1, 1.3, .98, 2.32, .16); panel(2, 1.3, .62, 1.2, .3);

    // 3. Google: mapa com pino
    const gm = new T.Group(); gm.position.set(-3.58, 0, -9.2); gm.rotation.y = Math.PI / 2; scene.add(gm);
    box(2.9, 2.1, .08, M.white, 0, 1.8, .04, gm);
    add(new T.PlaneGeometry(2.74, 1.94), flat('#FFFFFF', { map: canvasTex(1024, 725, drawMap) }), 0, 1.8, .085, gm, false);
    const pin = new T.Group(); pin.position.set(.1, 1.62, .1); pin.rotation.x = .5; gm.add(pin);
    const cone = add(new T.ConeGeometry(.24, .56, 40), M.blue, 0, .28, 0, pin); cone.rotation.x = Math.PI;
    add(new T.SphereGeometry(.285, 40, 28), M.blue, 0, .66, 0, pin); add(new T.SphereGeometry(.13, 28, 20), flat(WHITE), 0, .7, .2, pin, false);

    // 4. Mesa e ecrã
    const SZ = -11.6, SY = 1.4, SW = 1.72, SH = 1.0;
    box(3.2, .07, 1.05, M.white, 0, .78, SZ + .28); [-1.45, 1.45].forEach(x => { box(.07, .76, .95, M.pale, x, .38, SZ + .28); });
    box(SW + .08, SH + .08, .05, M.night, 0, SY, SZ - .03); add(new T.PlaneGeometry(SW, SH), flat(WHITE), 0, SY, SZ, null, false);
    box(.12, .2, .05, M.pale, 0, .87, SZ - .05); box(.5, .02, .28, M.pale, 0, .825, SZ - .02);
    box(.62, .02, .2, M.pale, 0, .825, SZ + .52); add(new T.CylinderGeometry(.055, .05, .12, 24), M.blue, .62, .875, SZ + .45);
    add(new T.CylinderGeometry(.11, .085, .2, 28), M.white, -1.2, .915, SZ + .15); add(new T.SphereGeometry(.17, 24, 18), M.mid, -1.2, 1.14, SZ + .15);
    box(.22, .3, .03, M.blue, 1.15, .96, SZ + .05).rotation.x = -.12;

    // A bola amarela
    const ball = new T.Mesh(new T.SphereGeometry(1, 40, 28), flat(YELLOW)); scene.add(ball);
    const glow = new T.PointLight(YELLOW, 1.6, 4, 1.6); scene.add(glow);
    const cord = box(.012, .32, .012, M.night, 0, 2.62, .28, null, false);

    /* ---------- Percurso ---------- */
    let P = {}, W = 1, H = 1, small = false;
    function paths() {
      const tan = Math.tan(cam.fov * Math.PI / 360);
      const fill = .88 * Math.min(SH / 2 / tan, SW / 2 / (tan * cam.aspect));
      const v = (...k) => track(k);
      if (!small) P = {
        x: v([0, -3.15], [.9, -.8], [1.6, 0], [2.3, 0], [2.85, .9], [3.45, -1], [4.05, .9], [4.6, 0], [END, 0]),
        z: v([0, 10.5], [.9, 5.4], [1.6, 2.7], [2.3, -.7], [2.85, -2.7], [3.45, -5.2], [4.05, -7.6], [4.6, -9.1], [END, SZ + fill]),
        y: v([0, 1.75], [1.6, 1.6], [4.05, 1.7], [4.6, 1.55], [END, SY]),
        w: v([0, 0], [1.6, 0], [2.2, .12], [2.85, 1.12], [3.45, -1.1], [4.05, 1.1], [4.6, 0], [END, 0]),
        sh: v([0, .16], [1.6, .1], [2.3, 0], [END, 0]), sx: v([0, 0], [END, 0])
      };
      else P = {
        x: v([0, 0], [1.6, 0], [2.3, .3], [2.85, 1.9], [3.45, -3.1], [4.05, 2.5], [4.6, 0], [END, 0]),
        z: v([0, 10.2], [.9, 6.4], [1.6, 3.2], [2.3, -.7], [2.85, -3.6], [3.45, -6.2], [4.05, -8.7], [4.6, -8.9], [END, SZ + fill]),
        y: v([0, 1.75], [1.6, 1.6], [4.05, 1.75], [4.6, 1.5], [END, SY]),
        w: v([0, 0], [1.6, 0], [2.2, .1], [2.85, 1.45], [3.45, -1.45], [4.05, 1.45], [4.6, 0], [END, 0]),
        sh: v([0, H < 700 ? .68 : .6], [1.2, .12], [2.3, .08], [4.05, .08], [4.6, 0], [END, 0]), sx: v([0, 0], [END, 0])
      };
      P.door = v([1, 0], [1.95, 1]);
      // a bola: candeeiro, depois guia, por fim à frente do ecrã
      P.bx = v([0, 0], [1.25, 0], [2.2, 0], [2.85, -2.2], [3.45, 2.2], [4.05, -2.2], [4.6, 0], [END, 0]);
      P.by = v([0, 2.32], [1.25, 2.32], [1.8, 1.75], [2.85, small ? 2.85 : 2.5], [3.45, small ? 2.95 : 2.85], [4.05, 2.75], [4.6, 1.5], [END, SY]);
      P.bz = v([0, .28], [1.25, .28], [2.2, -3], [2.85, small ? -4.1 : -5.0], [3.45, small ? -6.7 : -7.9], [4.05, small ? -9.2 : -10.2], [4.6, SZ + .3], [END, SZ + .06]);
      P.br = v([0, .15], [1.25, .15], [2.2, .13], [4.05, .13], [END, .045]);
    }
    let lastDoor = -1;
    function pose(s) {
      cam.position.set(P.x(s), P.y(s), P.z(s));
      cam.rotation.set(0, P.w(s), 0, 'YXZ');
      cam.updateProjectionMatrix();
      cam.projectionMatrix.elements[9] = P.sh(s); // deslocamento da lente: mantém as verticais direitas
      cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
      cam.updateMatrixWorld();
      const o = P.door(s); doors[0].rotation.y = o * 1.65; doors[1].rotation.y = -o * 1.65;
      ball.position.set(P.bx(s), P.by(s), P.bz(s)); ball.scale.setScalar(P.br(s)); glow.position.copy(ball.position);
      cord.visible = s < 1.3;
      if (o !== lastDoor) { R.shadowMap.needsUpdate = true; lastDoor = o; }
    }
    const tmp = new T.Vector3();
    return {
      END,
      resize(w, h) {
        W = w; H = h; small = matchMedia('(max-width:819px) and (min-height:501px),(max-width:819px) and (orientation:portrait),(max-width:1100px) and (orientation:portrait)').matches;
        R.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 2 : 1.75)); R.setSize(w, h, false);
        cam.aspect = w / h; cam.fov = small ? 58 : 42; cam.updateProjectionMatrix(); paths();
      },
      render(s) { pose(Math.min(s, END)); R.render(scene, cam); },
      // onde a bola fica no ecrã quando a visita acaba
      ballAt() {
        pose(END); tmp.copy(ball.position).project(cam);
        const d = cam.position.z - ball.position.z;
        return { x: (tmp.x + 1) / 2 * W, y: (1 - tmp.y) / 2 * H, r: ball.scale.x / d / Math.tan(cam.fov * Math.PI / 360) * H / 2 };
      }
    };
  };
})();
