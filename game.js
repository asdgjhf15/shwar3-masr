/* شوارع مصر — اللعبة */
'use strict';

(function () {
  var canvas = document.getElementById('c');
  var elDist = document.getElementById('dist');
  var elSpd = document.getElementById('spd');
  var elBest = document.getElementById('best');
  var elOt = document.getElementById('ot');
  var overlay = document.getElementById('overlay');
  var startBtn = document.getElementById('startBtn');
  var loadTxt = document.getElementById('loadTxt');
  var pauseBtn = document.getElementById('pauseBtn');
  var hornBtn = document.getElementById('horn');

  var scene, camera, renderer, clock;
  var skyMesh, sunMesh, groundMesh, playerMesh;

  var state = {
    ready: false, running: false, paused: false,
    x: -1.6, z: 0, yaw: 0, speed: 4, dist: 0, best: 0,
    overtakes: 0, shake: 0, t: 0, camX: -1.6, bumpT: 0
  };

  var SPEED_MAX = 30, ACCEL = 7.2, BRAKE = 18, DRAG = 3.2;

  /* ---------------- scene ---------------- */
  function initScene() {
    renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
    renderer.setSize(window.innerWidth, window.innerHeight, false);

    scene = new T.Scene();
    var fogCol = new T.Color(0xe4d2b2);
    scene.fog = new T.Fog(fogCol, 55, 235);
    scene.background = fogCol;

    camera = new T.PerspectiveCamera(64, window.innerWidth / window.innerHeight, 0.3, 900);

    var hemi = new T.HemisphereLight(0xfff2d6, 0x8a7a5e, 1.05);
    scene.add(hemi);
    var sun = new T.DirectionalLight(0xfff0c8, 1.25);
    sun.position.set(28, 60, 18);
    scene.add(sun);
    var fill = new T.DirectionalLight(0xc9d8e8, 0.35);
    fill.position.set(-30, 25, -40);
    scene.add(fill);

    /* sky dome */
    var sc = cvs(16, 256), sg = sc.getContext('2d');
    var grd = sg.createLinearGradient(0, 0, 0, 256);
    grd.addColorStop(0, '#6a9dc4');
    grd.addColorStop(0.45, '#b9c6c4');
    grd.addColorStop(0.68, '#e8d3ae');
    grd.addColorStop(1, '#d9c4a0');
    sg.fillStyle = grd;
    sg.fillRect(0, 0, 16, 256);
    var skyTex = tex(sc);
    skyMesh = new T.Mesh(new T.SphereGeometry(600, 16, 12), new T.MeshBasicMaterial({ map: skyTex, side: T.BackSide, fog: false }));
    scene.add(skyMesh);

    sunMesh = new T.Mesh(new T.CircleGeometry(26, 20), new T.MeshBasicMaterial({ color: 0xfff4cf, fog: false, transparent: true, opacity: 0.9 }));
    sunMesh.position.set(90, 130, -420);
    scene.add(sunMesh);

    groundMesh = new T.Mesh(new T.PlaneGeometry(600, 1400), new T.MeshLambertMaterial({ color: 0xd2bd97 }));
    groundMesh.rotation.x = -Math.PI / 2;
    groundMesh.position.y = -0.03;
    scene.add(groundMesh);

    clock = new T.Clock();
  }

  /* ---------------- ground strips ---------------- */
  var SEG_LEN = 60, SEG_COUNT = 8;
  var roadSegs = [], walkSegs = [], curbSegs = [];
  var roadMats = [], walkMat, curbMat;

  function buildGround() {
    var t1 = roadTexture(1), t2 = roadTexture(2);
    roadMats = [new T.MeshLambertMaterial({ map: t1 }), new T.MeshLambertMaterial({ map: t2 })];

    var wt = sidewalkTexture();
    wt.repeat.set(2, 14);
    walkMat = new T.MeshLambertMaterial({ map: wt });

    var ct = curbTexture();
    ct.repeat.set(1, 30);
    curbMat = new T.MeshLambertMaterial({ map: ct });

    var roadGeo = new T.PlaneGeometry(12, SEG_LEN);
    var walkGeo = new T.BoxGeometry(3.2, 0.18, SEG_LEN);
    var curbGeo = new T.BoxGeometry(0.34, 0.28, SEG_LEN);

    for (var i = 0; i < SEG_COUNT; i++) {
      var z = 40 - i * SEG_LEN;
      var r = new T.Mesh(roadGeo, roadMats[i % 2]);
      r.rotation.x = -Math.PI / 2;
      r.position.set(0, 0.02, z);
      scene.add(r); roadSegs.push(r);

      for (var s = -1; s <= 1; s += 2) {
        var w = new T.Mesh(walkGeo, walkMat);
        w.position.set(s * 7.75, 0.09, z);
        scene.add(w); walkSegs.push(w);
        var c = new T.Mesh(curbGeo, curbMat);
        c.position.set(s * 6.1, 0.14, z);
        scene.add(c); curbSegs.push(c);
      }
    }
  }

  function recycleStrips() {
    var total = SEG_LEN * SEG_COUNT;
    for (var i = 0; i < roadSegs.length; i++) {
      if (roadSegs[i].position.z > state.z + 45) {
        roadSegs[i].position.z -= total;
        walkSegs[i * 2].position.z -= total;
        walkSegs[i * 2 + 1].position.z -= total;
        curbSegs[i * 2].position.z -= total;
        curbSegs[i * 2 + 1].position.z -= total;
      }
    }
  }

  /* ---------------- street furniture: مطبات وكابلات ---------------- */
  var bumps = [], wires = [], bumpCursor = -90, wireCursor = -25;
  var BUMP_GEO = null, WIRE_GEO = null;

  function ensureFurniture() {
    if (!BUMP_GEO) { BUMP_GEO = bumpGeo(); WIRE_GEO = wireGeo(); }
    var guard = 0;
    while (bumpCursor > state.z - 245 && guard++ < 30) {
      var b = new T.Mesh(BUMP_GEO, MAT.flat);
      b.position.set(0, 0.02, bumpCursor);
      scene.add(b);
      bumps.push({ o: b, z: bumpCursor });
      bumpCursor -= rnd(120, 230);
    }
    guard = 0;
    while (wireCursor > state.z - 245 && guard++ < 60) {
      var w = new T.Mesh(WIRE_GEO, MAT.flat);
      w.position.set(0, 0, wireCursor);
      scene.add(w);
      wires.push({ o: w, z: wireCursor });
      wireCursor -= rnd(75, 140);
    }
    for (var i = bumps.length - 1; i >= 0; i--) {
      if (bumps[i].z > state.z + 55) { scene.remove(bumps[i].o); bumps.splice(i, 1); }
    }
    for (var j = wires.length - 1; j >= 0; j--) {
      if (wires[j].z > state.z + 55) { scene.remove(wires[j].o); wires.splice(j, 1); }
    }
  }

  /* ---------------- buildings & props ---------------- */
  var buildings = [], props = [];
  var buildCursor = [45, 45];   /* 0 => side -1 (شمال), 1 => side +1 */
  var lastSpecial = { mosque: -120, station: -800, bill: -200 };

  var PROP_GEO = {};

  function addProp(side, z, kind) {
    var g;
    if (kind === 'palm') g = cgeo('palm', propPalm);
    else if (kind === 'kiosk') g = cgeo('kiosk', propKiosk);
    else if (kind === 'lamp') g = cgeo('lamp', propLamp);
    else if (kind === 'trash') g = cgeo('trash', propTrash);
    else if (kind === 'cafe') g = cgeo('cafe', propCafe);
    else if (kind === 'light') g = cgeo('tlight', propLight);
    else if (kind === 'vendor') g = cgeo('vendor', propVendor);
    else if (kind === 'cop') g = cgeo('cop', propCop);
    else if (kind === 'minaret') g = cgeo('minaret', propMinaret);
    else if (kind === 'person') {
      var pc = pick([0xe8e4d6, 0x2b5a8a, 0x8a3a3a, 0x3a6b4a]);
      g = cgeo('person' + pc, function () { return propPerson(pc); });
    }
    if (!g) return;
    var m = new T.Mesh(g, MAT.flat);
    var x = side * (kind === 'minaret' ? rnd(20, 26) : (kind === 'palm' || kind === 'lamp' || kind === 'light' ? rnd(6.9, 7.4) : rnd(7.4, 8.8)));
    m.position.set(x, 0.18, z);
    m.rotation.y = kind === 'person' ? rnd(0, 6.28) : (side > 0 ? -0.15 : 0.15) + rnd(-0.12, 0.12);
    scene.add(m);
    props.push({ o: m, z: z });
  }

  function addBillboard(side, z) {
    var g = makeBillboard(Math.floor(rnd(0, 6)));
    g.position.set(side * rnd(7.6, 8.4), 0.18, z);
    g.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
    scene.add(g);
    props.push({ o: g, z: z });
  }

  function spawnBuilding(side, z, si) {
    var d = state.dist;
    /* landmark: mosque */
    if (d - lastSpecial.mosque > 300 && chance(0.65)) {
      lastSpecial.mosque = d;
      var mq = new T.Mesh(cgeo('mosque', propMosque), MAT.flat);
      mq.position.set(side * 19, 0, z - 8);
      mq.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
      scene.add(mq);
      props.push({ o: mq, z: z });
      addProp(side, z + 4, 'palm');
      addProp(side, z - 4, 'palm');
      buildCursor[si] -= 34;
      return;
    }
    /* landmark: petrol station */
    if (d - lastSpecial.station > 700 && chance(0.35)) {
      lastSpecial.station = d;
      var st = new T.Mesh(cgeo('station', propStation), MAT.flat);
      st.position.set(side * 17, 0, z - 6);
      st.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
      scene.add(st);
      props.push({ o: st, z: z });
      addProp(side, z + 8, 'lamp');
      buildCursor[si] -= 30;
      return;
    }

    var dz = rnd(11, 21), dx = rnd(10, 16), h = rnd(8, 17);
    var variant = Math.floor(rnd(0, 8));
    var g = makeBuilding(dx, h, dz, variant, side);
    g.position.set(side * (9.4 + dx / 2), 0, z - dz / 2);
    scene.add(g);
    buildings.push({ o: g, z: z, dz: dz, deco: g.children[1] });

    /* street props in front of this building */
    var n = Math.floor(rnd(1, 3));
    for (var i = 0; i < n; i++) {
      var kind = pick(['palm', 'palm', 'kiosk', 'lamp', 'trash', 'cafe', 'vendor', 'person', 'person', 'trash', 'cop']);
      addProp(side, z - rnd(1, dz - 1), kind);
    }
    if (chance(0.12)) addBillboard(side, z - dz / 2);
    if (chance(0.35)) addProp(side, z - rnd(1, dz - 1), 'palm');
    if (chance(0.3)) addProp(side, z - dz / 2, 'minaret');
    if (chance(0.1)) addProp(side, z - dz / 2, 'light');

    buildCursor[si] -= dz + rnd(1.5, 4);
  }

  function ensureWorld() {
    for (var si = 0; si < 2; si++) {
      var side = si === 0 ? -1 : 1;
      var guard = 0;
      while (buildCursor[si] > state.z - 245 && guard++ < 40) {
        spawnBuilding(side, buildCursor[si], si);
      }
    }
    /* cull */
    for (var i = buildings.length - 1; i >= 0; i--) {
      if (buildings[i].z > state.z + 55) {
        scene.remove(buildings[i].o);
        if (buildings[i].deco && buildings[i].deco.geometry) buildings[i].deco.geometry.dispose();
        buildings.splice(i, 1);
      }
    }
    for (var j = props.length - 1; j >= 0; j--) {
      if (props[j].z > state.z + 55) {
        scene.remove(props[j].o);
        props.splice(j, 1);
      }
    }
  }

  /* ---------------- traffic ---------------- */
  var traffic = [];
  var VEH = {
    microbus: { geo: vehMicrobus, w: 2.0, l: 5.6, wt: 3 },
    sedan: { geo: null, w: 1.86, l: 4.3, wt: 3 },
    taxi: { geo: null, w: 1.86, l: 4.3, wt: 3 },
    bus: { geo: vehBus, w: 2.5, l: 9.5, wt: 1 },
    tuktuk: { geo: vehTuktuk, w: 1.36, l: 2.5, wt: 2 },
    cart: { geo: vehCart, w: 1.7, l: 6.0, wt: 1 },
    moto: { geo: vehMoto, w: 0.9, l: 1.6, wt: 2 }
  };
  var SEDAN_COLORS = [0xdedbd0, 0x2b4f7a, 0x8a8f94, 0x1f2b2f, 0x6b7a5a, 0xa8a29a];

  function makeTrafficMesh(type) {
    var geo;
    if (type === 'sedan') geo = vehSedan(pick(SEDAN_COLORS), false);
    else if (type === 'taxi') geo = vehSedan(0xf0eee2, true);
    else geo = VEH[type].geo();
    return new T.Mesh(geo, MAT.flat);
  }

  function spawnTraffic(t, ahead, forceType, forceDir, forceLane) {
    var dir = forceDir || (chance(0.6) ? -1 : 1);
    var type = forceType;
    if (!type) {
      if (dir === -1) type = pick(['microbus', 'sedan', 'taxi', 'tuktuk', 'sedan', 'bus', 'moto', 'cart']);
      else type = pick(['sedan', 'taxi', 'microbus', 'tuktuk', 'moto']);
    }
    var lanes = dir === -1 ? [-4.4, -1.6] : [1.6, 4.4];

    if (t.mesh) scene.remove(t.mesh);
    t.mesh = makeTrafficMesh(type);
    t.type = type;
    t.dir = dir;
    t.w = VEH[type].w;
    t.l = VEH[type].l;
    t.x = forceLane !== undefined ? forceLane : pick(lanes);
    t.z = state.z - ahead;
    t.baseSpeed = dir === -1 ? rnd(3.5, 10) : rnd(6, 13);
    t.speed = t.baseSpeed;
    t.counted = false;
    t.mesh.position.set(t.x, 0, t.z);
    t.mesh.rotation.y = dir === -1 ? 0 : Math.PI;
    scene.add(t.mesh);
  }

  var TRAFFIC_PRESETS = [
    { type: 'microbus', dir: -1, lane: -1.6, ahead: 24 },
    { type: 'tuktuk', dir: 1, lane: 4.4, ahead: 33 },
    { type: 'taxi', dir: -1, lane: -4.4, ahead: 52 },
    { type: 'cart', dir: 1, lane: 1.6, ahead: 68 },
    { type: 'bus', dir: -1, lane: -1.6, ahead: 120 }
  ];

  function initTraffic() {
    for (var i = 0; i < 10; i++) {
      var t = {};
      var pr = TRAFFIC_PRESETS[i];
      if (pr) spawnTraffic(t, pr.ahead, pr.type, pr.dir, pr.lane);
      else spawnTraffic(t, 60 + i * 34 + rnd(0, 22));
      traffic.push(t);
    }
  }

  function updateTraffic(dt) {
    for (var i = 0; i < traffic.length; i++) {
      var t = traffic[i];
      t.z += t.dir * t.speed * dt;
      if (t.dir === -1 && t.z > state.z + 6 && !t.counted) {
        t.counted = true;
        state.overtakes++;
      }
      if (t.z > state.z + 50 || t.z < state.z - 420) {
        spawnTraffic(t, rnd(170, 400));
      } else {
        t.mesh.position.set(t.x, 0, t.z);
      }
    }
  }

  /* ---------------- player ---------------- */
  function initPlayer() {
    playerMesh = new T.Mesh(vehPlayer(), MAT.flat);
    playerMesh.position.set(state.x, 0, state.z);
    scene.add(playerMesh);
    var sh = new T.Mesh(SHADOW_GEO, MAT.shadow);
    sh.rotation.x = -Math.PI / 2;
    sh.scale.set(1.15, 2.3, 1);
    sh.position.y = 0.05;
    playerMesh.add(sh);
  }

  /* ---------------- input ---------------- */
  var keys = { left: false, right: false, gas: false, brake: false };

  function bindHold(el, key) {
    var on = function (e) { e.preventDefault(); keys[key] = true; el.classList.add('on'); };
    var off = function (e) { if (e) e.preventDefault(); keys[key] = false; el.classList.remove('on'); };
    el.addEventListener('pointerdown', on);
    el.addEventListener('pointerup', off);
    el.addEventListener('pointercancel', off);
    el.addEventListener('pointerleave', off);
    el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }

  function bindInput() {
    var btns = document.querySelectorAll('.btn');
    for (var i = 0; i < btns.length; i++) bindHold(btns[i], btns[i].getAttribute('data-k'));

    window.addEventListener('keydown', function (e) {
      var k = e.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') keys.left = true;
      else if (k === 'arrowright' || k === 'd') keys.right = true;
      else if (k === 'arrowup' || k === 'w') keys.gas = true;
      else if (k === 'arrowdown' || k === 's') keys.brake = true;
      else if (k === ' ') { e.preventDefault(); honk(); }
      else if (k === 'escape' || k === 'p') togglePause();
    });
    window.addEventListener('keyup', function (e) {
      var k = e.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') keys.left = false;
      else if (k === 'arrowright' || k === 'd') keys.right = false;
      else if (k === 'arrowup' || k === 'w') keys.gas = false;
      else if (k === 'arrowdown' || k === 's') keys.brake = false;
    });

    hornBtn.addEventListener('pointerdown', function (e) { e.preventDefault(); honk(); });
    pauseBtn.addEventListener('click', function () { togglePause(); });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden && state.running) setPaused(true);
    });

    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', function () { setTimeout(onResize, 200); });
  }

  function onResize() {
    if (!renderer) return;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight, false);
  }

  /* ---------------- audio ---------------- */
  var AU = { ctx: null, master: null, eng: null, engGain: null, muted: false };

  function audioInit() {
    if (AU.ctx) return;
    var C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    try {
      AU.ctx = new C();
      AU.master = AU.ctx.createGain();
      AU.master.gain.value = 0.55;
      AU.master.connect(AU.ctx.destination);

      var o = AU.ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = 52;
      var f = AU.ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 420;
      var g = AU.ctx.createGain();
      g.gain.value = 0.0;
      o.connect(f); f.connect(g); g.connect(AU.master);
      o.start();
      AU.eng = o; AU.engGain = g;
    } catch (err) { AU.ctx = null; }
  }

  function audioTick() {
    if (!AU.ctx || AU.muted) { if (AU.engGain) AU.engGain.gain.value = 0; return; }
    var v = state.running && !state.paused ? clamp(state.speed / SPEED_MAX, 0, 1) : 0;
    AU.eng.frequency.value = 44 + v * 92;
    AU.engGain.gain.value = 0.018 + v * 0.05;
  }

  function honk() {
    if (!AU.ctx || AU.muted) return;
    var c = AU.ctx, now = c.currentTime;
    [415, 523].forEach(function (freq, i) {
      var o = c.createOscillator(), g = c.createGain();
      o.type = 'square';
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.0, now);
      g.gain.linearRampToValueAtTime(0.12, now + 0.02);
      g.gain.setValueAtTime(0.12, now + 0.16);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      o.connect(g); g.connect(AU.master);
      o.start(now + i * 0.005); o.stop(now + 0.3);
    });
  }

  function thud() {
    if (!AU.ctx || AU.muted) return;
    var c = AU.ctx, now = c.currentTime;
    var o = c.createOscillator(), g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(120, now);
    o.frequency.exponentialRampToValueAtTime(48, now + 0.16);
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    o.connect(g); g.connect(AU.master);
    o.start(now); o.stop(now + 0.24);
  }

  function crashSfx() {
    if (!AU.ctx || AU.muted) return;
    var c = AU.ctx, now = c.currentTime;
    var len = Math.floor(c.sampleRate * 0.32);
    var buf = c.createBuffer(1, len, c.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.2);
    var src = c.createBufferSource();
    src.buffer = buf;
    var g = c.createGain();
    g.gain.value = 0.5;
    var f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 1200;
    src.connect(f); f.connect(g); g.connect(AU.master);
    src.start(now);
  }

  /* ---------------- driving ---------------- */
  function updatePlayer(dt) {
    var gas = keys.gas, brake = keys.brake;
    if (gas) state.speed += ACCEL * dt;
    else if (brake) state.speed -= BRAKE * dt;
    else state.speed -= DRAG * dt;
    state.speed = clamp(state.speed, 0, SPEED_MAX);

    var steer = (keys.left ? 1 : 0) - (keys.right ? 1 : 0);
    var steerRate = 1.85 * (0.35 + 0.65 * (state.speed / SPEED_MAX));
    if (steer !== 0 && state.speed > 0.4) {
      state.yaw += steer * steerRate * dt;
    } else {
      state.yaw *= Math.max(0, 1 - 3.4 * dt);
    }
    state.yaw = clamp(state.yaw, -0.42, 0.42);

    var vx = Math.sin(state.yaw) * state.speed;
    var vz = -Math.cos(state.yaw) * state.speed;
    var prevZ = state.z;
    state.x += vx * dt;
    state.z += vz * dt;

    for (var bi = 0; bi < bumps.length; bi++) {
      var bz = bumps[bi].z;
      if (prevZ > bz && state.z <= bz && Math.abs(state.x) < 5.6) {
        state.shake = Math.max(state.shake, 0.5);
        state.speed *= 0.94;
        thud();
      }
    }

    /* curb */
    if (state.x < -5.4) { state.x = -5.4; state.yaw *= 0.4; state.speed *= 0.965; state.shake = Math.max(state.shake, 0.35); }
    if (state.x > 5.4) { state.x = 5.4; state.yaw *= 0.4; state.speed *= 0.965; state.shake = Math.max(state.shake, 0.35); }

    state.dist = Math.max(state.dist, -state.z);
    if (state.dist > state.best) state.best = state.dist;

    playerMesh.position.set(state.x, Math.sin(state.t * 14) * 0.012 * (state.speed / SPEED_MAX), state.z);
    playerMesh.rotation.y = -state.yaw;
    playerMesh.rotation.z = state.yaw * 0.12;

    /* camera */
    var follow = 1 - Math.pow(0.0015, dt);
    state.camX = lerp(state.camX, state.x * 0.78, follow);
    state.shake = Math.max(0, state.shake - dt * 2.6);
    var sh = state.shake * 0.5 + Math.min(0.05, state.speed * 0.0016);
    camera.position.set(
      state.camX + (Math.random() - 0.5) * sh,
      4.35 + (Math.random() - 0.5) * sh * 0.7,
      state.z + 9.4
    );
    camera.lookAt(state.x * 0.86, 1.35, state.z - 17);
    camera.rotateZ(-state.yaw * 0.1);
  }

  function checkCollisions() {
    var pw = 1.9, pl = 4.4;
    for (var i = 0; i < traffic.length; i++) {
      var t = traffic[i];
      var dz = Math.abs(t.z - state.z);
      if (dz > 7) continue;
      var dx = Math.abs(t.x - state.x);
      if (dx < (pw + t.w) / 2 && dz < (pl + t.l) / 2) {
        /* crash */
        var push = (state.x - t.x) >= 0 ? 1 : -1;
        state.x += push * 0.45;
        state.speed *= 0.45;
        state.shake = 1;
        crashSfx();
        t.z += (t.dir === -1 ? 1 : -1) * 0.6;
        t.speed = Math.max(1.5, t.speed * 0.6);
        if (state.x > 5.4) state.x = 5.4;
        if (state.x < -5.4) state.x = -5.4;
      }
    }
  }

  /* ---------------- HUD ---------------- */
  var hudAcc = 0;
  function updateHud(dt) {
    hudAcc += dt;
    if (hudAcc < 0.08) return;
    hudAcc = 0;
    elDist.textContent = Math.floor(state.dist).toLocaleString('en-US');
    elSpd.textContent = Math.round(state.speed * 3.6);
    elBest.textContent = 'أفضل مسافة: ' + Math.floor(state.best).toLocaleString('en-US') + ' م';
    elOt.textContent = 'تجاوزات: ' + state.overtakes;
  }

  /* ---------------- loop ---------------- */
  function tick() {
    requestAnimationFrame(tick);
    var dt = Math.min(clock.getDelta(), 0.05);
    if (!state.running || state.paused) {
      audioTick();
      renderer.render(scene, camera);
      return;
    }
    state.t += dt;
    updatePlayer(dt);
    updateTraffic(dt);
    checkCollisions();
    ensureWorld();
    ensureFurniture();
    recycleStrips();
    updateHud(dt);
    audioTick();

    skyMesh.position.set(state.x, 0, state.z);
    sunMesh.position.set(state.x + 90, 130, state.z - 420);
    groundMesh.position.set(state.x * 0.3, -0.03, state.z - 300);

    renderer.render(scene, camera);
  }

  /* ---------------- start / pause ---------------- */
  function setPaused(p) {
    state.paused = p;
    pauseBtn.textContent = p ? '▶' : '❚❚';
  }
  function togglePause() {
    if (!state.running) return;
    setPaused(!state.paused);
  }

  function start() {
    audioInit();
    if (AU.ctx && AU.ctx.state === 'suspended') AU.ctx.resume();
    state.running = true;
    state.paused = false;
    overlay.classList.add('hide');
    honk();
  }

  function resetRun() {
    state.x = -1.6; state.z = 0; state.yaw = 0; state.speed = 4;
    state.dist = 0; state.overtakes = 0; state.shake = 0; state.camX = -1.6;
    for (var i = roadSegs.length - 1; i >= 0; i--) {
      roadSegs[i].position.z = 40 - i * SEG_LEN;
      walkSegs[i * 2].position.z = 40 - i * SEG_LEN;
      walkSegs[i * 2 + 1].position.z = 40 - i * SEG_LEN;
      curbSegs[i * 2].position.z = 40 - i * SEG_LEN;
      curbSegs[i * 2 + 1].position.z = 40 - i * SEG_LEN;
    }
    for (var b = 0; b < buildings.length; b++) {
      scene.remove(buildings[b].o);
      if (buildings[b].deco && buildings[b].deco.geometry) buildings[b].deco.geometry.dispose();
    }
    buildings.length = 0;
    for (var p = 0; p < props.length; p++) scene.remove(props[p].o);
    props.length = 0;
    for (var bb = 0; bb < bumps.length; bb++) scene.remove(bumps[bb].o);
    bumps.length = 0;
    for (var ww = 0; ww < wires.length; ww++) scene.remove(wires[ww].o);
    wires.length = 0;
    bumpCursor = -90; wireCursor = -25;
    buildCursor[0] = 45; buildCursor[1] = 45;
    lastSpecial = { mosque: -300, station: -800, bill: -200 };
    for (var t = 0; t < traffic.length; t++) {
      if (traffic[t].mesh) scene.remove(traffic[t].mesh);
      traffic[t].mesh = null;
    }
    traffic.length = 0;
    initTraffic();
    playerMesh.position.set(state.x, 0, state.z);
    ensureWorld();
  }

  /* ---------------- boot ---------------- */
  function boot() {
    try { state.best = parseFloat(localStorage.getItem('shwar3_best') || '0') || 0; } catch (e) { state.best = 0; }
    initScene();
    initBuildings();
    initSigns();
    initSignMats();
    buildGround();
    initPlayer();
    initTraffic();
    ensureWorld();
    ensureFurniture();
    bindInput();
    camera.position.set(0, 4.4, 12);
    camera.lookAt(0, 1.4, -14);
    window.__game = window.__game || {};
    window.__game.renderer = renderer;
    window.__game.scene = scene;
    state.ready = true;
    loadTxt.textContent = 'جاهز — المسافة بتتسجل تلقائيًا';
    renderer.render(scene, camera);
    tick();
    if (location.search.indexOf('auto') >= 0) setTimeout(start, 300);
  }

  startBtn.addEventListener('click', function () { start(); });
  pauseBtn.addEventListener('click', function () { togglePause(); });

  function waitFonts() {
    if (document.fonts && document.fonts.load) {
      Promise.race([
        document.fonts.load('700 32px Cairo').then(function () { return document.fonts.ready; }),
        new Promise(function (r) { setTimeout(r, 2500); })
      ]).then(boot).catch(boot);
    } else boot();
  }
  waitFonts();

  /* save best on exit */
  window.addEventListener('pagehide', function () {
    try { localStorage.setItem('shwar3_best', String(Math.floor(state.best))); } catch (e) {}
  });
  setInterval(function () {
    try { localStorage.setItem('shwar3_best', String(Math.floor(state.best))); } catch (e) {}
  }, 5000);

  window.__game = { state: state, start: start, reset: resetRun };
})();
