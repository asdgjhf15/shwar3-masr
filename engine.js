/* شوارع مصر — محرك الرسم والأدوات */
'use strict';

var T = window.THREE;

/* ---------- helpers ---------- */
function rnd(a, b) { return a + Math.random() * (b - a); }
function rndi(a, b) { return Math.floor(rnd(a, b + 1)); }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
function lerp(a, b, t) { return a + (b - a) * t; }
function chance(p) { return Math.random() < p; }

var PAL = {
  asphalt: 0x3d3b38,
  sidewalk: 0xb6ab97,
  curb: 0xd9d3c4,
  sand: 0xd8c39c,
  brick: 0x9a4b36,
  plaster: [0xd6c6a6, 0xcbbfa6, 0xbfc9bd, 0xc9b49b, 0xb9c3c6, 0xd9cbb0, 0x7fb3a8, 0xd8b56a, 0xd9a9a0, 0x9fb8c8, 0xc9a86a, 0x8fb59a],
  glass: 0x22303a,
  tyre: 0x171717,
  chrome: 0xb9bec2,
  white: 0xf2efe6,
  red: 0xb3352c,
  green: 0x2f7d4f,
  yellow: 0xe8b23a,
  blue: 0x27558a,
  black: 0x141210
};

/* ---------- merged vertex-coloured geometry builder ---------- */
var _v3 = new T.Vector3(), _q = new T.Quaternion(), _e = new T.Euler(), _m4 = new T.Matrix4(), _s3 = new T.Vector3();

function Parts() { this.list = []; }
Parts.prototype.add = function (geo, color, x, y, z, sx, sy, sz, rx, ry, rz) {
  this.list.push({ g: geo, c: new T.Color(color), x: x || 0, y: y || 0, z: z || 0, sx: sx === undefined ? 1 : sx, sy: sy === undefined ? 1 : sy, sz: sz === undefined ? 1 : sz, rx: rx || 0, ry: ry || 0, rz: rz || 0 });
  return this;
};
Parts.prototype.box = function (color, x, y, z, sx, sy, sz, rx, ry, rz) {
  return this.add(new T.BoxGeometry(1, 1, 1), color, x, y, z, sx, sy, sz, rx, ry, rz);
};
Parts.prototype.cyl = function (color, x, y, z, r, h, seg, rx, ry, rz) {
  return this.add(new T.CylinderGeometry(r, r, h, seg || 8), color, x, y, z, 1, 1, 1, rx, ry, rz);
};
Parts.prototype.cone = function (color, x, y, z, r, h, seg, rx, ry, rz) {
  return this.add(new T.ConeGeometry(r, h, seg || 8), color, x, y, z, 1, 1, 1, rx, ry, rz);
};
Parts.prototype.sphere = function (color, x, y, z, r, sx, sy, sz, ws, hs) {
  return this.add(new T.SphereGeometry(r, ws || 8, hs || 6), color, x, y, z, sx === undefined ? 1 : sx, sy === undefined ? 1 : sy, sz === undefined ? 1 : sz);
};
Parts.prototype.build = function () {
  var pos = [], nor = [], col = [], idx = [], off = 0;
  for (var i = 0; i < this.list.length; i++) {
    var p = this.list[i], g = p.g.clone();
    _e.set(p.rx, p.ry, p.rz);
    _q.setFromEuler(_e);
    _v3.set(p.x, p.y, p.z);
    _s3.set(p.sx, p.sy, p.sz);
    _m4.compose(_v3, _q, _s3);
    g.applyMatrix4(_m4);
    var pa = g.attributes.position, na = g.attributes.normal, ia = g.index;
    for (var k = 0; k < pa.count; k++) {
      pos.push(pa.getX(k), pa.getY(k), pa.getZ(k));
      nor.push(na.getX(k), na.getY(k), na.getZ(k));
      col.push(p.c.r, p.c.g, p.c.b);
    }
    for (var j = 0; j < ia.count; j++) idx.push(ia.getX(j) + off);
    off += pa.count;
    g.dispose();
  }
  var out = new T.BufferGeometry();
  out.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
  out.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  out.setIndex(idx);
  out.computeBoundingSphere();
  return out;
};

var MAT = {
  flat: new T.MeshLambertMaterial({ vertexColors: true, flatShading: true }),
  flatSolid: new T.MeshLambertMaterial({ color: 0xffffff, flatShading: true }),
  glass: new T.MeshLambertMaterial({ color: 0x2a3c47, flatShading: true }),
  shadow: new T.MeshBasicMaterial({ color: 0x1a1408, transparent: true, opacity: 0.28, depthWrite: false })
};

/* ---------- canvas textures ---------- */
var SHOPS = ['كشري', 'فول وطعمية', 'صيدلية', 'موبايلات', 'حلاق', 'بقالة', 'قهوة', 'مطعم', 'عطارة', 'مخبز', 'جزار', 'ورشة', 'ملابس', 'أدوات كهربائية', 'عصير قصب', 'بطاطا', 'سوبر ماركت', 'مكتبة'];
var SIGN_BG = ['#c62828', '#1565c0', '#2e7d32', '#6a1b9a', '#ef6c00', '#00838f', '#ad1457', '#37474f', '#5d4037'];
var CURTAINS = ['#e8dcc0', '#d9c6a0', '#8fa6b8', '#c9a0a0', '#b8c9a0'];

function cvs(w, h) {
  var c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}
function tex(c) {
  var t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
function arabic(g, txt, x, y, size, color, weight) {
  g.save();
  g.direction = 'rtl';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = (weight || 700) + ' ' + size + 'px Cairo, Tahoma, sans-serif';
  g.fillStyle = color;
  g.fillText(txt, x, y);
  g.restore();
}

function shade(hex, amt) {
  var c = new T.Color(hex);
  c.offsetHSL(0, 0, amt);
  return '#' + c.getHexString();
}

/* building facade: maps to the street-facing wall */
function facadeTexture(variant) {
  var W = 256, H = 512;
  var c = cvs(W, H), g = c.getContext('2d');
  var baseCol = PAL.plaster[variant % PAL.plaster.length];
  var unfinished = variant % 3 === 0;
  g.fillStyle = unfinished ? '#9d5138' : '#' + new T.Color(baseCol).getHexString();
  g.fillRect(0, 0, W, H);

  if (unfinished) {
    g.strokeStyle = 'rgba(0,0,0,.18)';
    g.lineWidth = 1;
    for (var r = 0; r < H; r += 9) {
      g.beginPath(); g.moveTo(0, r); g.lineTo(W, r); g.stroke();
      var off = (r / 9) % 2 ? 11 : 0;
      for (var x = off; x < W; x += 22) {
        g.beginPath(); g.moveTo(x, r); g.lineTo(x, r + 9); g.stroke();
      }
    }
  }
  /* dirt streaks */
  for (var i = 0; i < 26; i++) {
    g.fillStyle = 'rgba(70,55,35,' + rnd(0.03, 0.1).toFixed(3) + ')';
    var wx = rnd(0, W), ww = rnd(6, 26);
    g.fillRect(wx, rnd(0, 60), ww, rnd(40, H));
  }
  /* storeys */
  var floors = 4, floorH = 92, top = 24;
  for (var f = 0; f < floors; f++) {
    var fy = top + f * floorH;
    var cols = 3;
    for (var k = 0; k < cols; k++) {
      var wx2 = 26 + k * 72, wy = fy + 12, ww2 = 46, wh = 50;
      /* balcony */
      if (chance(0.45)) {
        g.fillStyle = 'rgba(255,255,255,.55)';
        g.fillRect(wx2 - 8, wy + wh - 4, ww2 + 16, 16);
        g.fillStyle = 'rgba(0,0,0,.22)';
        for (var b = 0; b < 9; b++) g.fillRect(wx2 - 6 + b * 8, wy + wh - 4, 2, 16);
      }
      /* window */
      g.fillStyle = '#26343d';
      g.fillRect(wx2, wy, ww2, wh);
      var lit = Math.random();
      if (lit > 0.82) {
        g.fillStyle = 'rgba(255,206,120,.85)';
        g.fillRect(wx2 + 2, wy + 2, ww2 - 4, wh - 4);
      } else if (lit > 0.5) {
        g.fillStyle = pick(CURTAINS);
        g.fillRect(wx2 + 2, wy + 2, ww2 - 4, wh - 4);
      }
      g.strokeStyle = 'rgba(235,235,225,.75)';
      g.lineWidth = 2;
      g.strokeRect(wx2 + 1, wy + 1, ww2 - 2, wh - 2);
      g.beginPath(); g.moveTo(wx2 + ww2 / 2, wy); g.lineTo(wx2 + ww2 / 2, wy + wh); g.stroke();
      /* ac unit */
      if (chance(0.3)) {
        g.fillStyle = '#c8c8c0';
        g.fillRect(wx2 + ww2 + 2, wy + wh - 18, 18, 14);
        g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1;
        g.strokeRect(wx2 + ww2 + 2, wy + wh - 18, 18, 14);
      }
      /* laundry */
      if (chance(0.35)) {
        g.strokeStyle = 'rgba(60,50,40,.6)'; g.lineWidth = 1;
        g.beginPath(); g.moveTo(wx2 - 6, wy + wh + 6); g.lineTo(wx2 + ww2 + 6, wy + wh + 6); g.stroke();
        for (var l = 0; l < 5; l++) {
          g.fillStyle = pick(['#e57373', '#64b5f6', '#fff59d', '#aed581', '#f8bbd0', '#ffffff', '#ffb74d']);
          g.fillRect(wx2 - 4 + l * 12, wy + wh + 6, 9, 16);
        }
      }
    }
    /* floor slab line */
    g.fillStyle = 'rgba(255,255,255,.18)';
    g.fillRect(0, fy + floorH - 8, W, 3);
  }
  /* ground floor shop */
  var shop = pick(SHOPS), bg = pick(SIGN_BG);
  g.fillStyle = bg;
  g.fillRect(0, H - 118, W, 46);
  g.fillStyle = 'rgba(0,0,0,.18)';
  g.fillRect(0, H - 118, W, 4);
  arabic(g, shop, W / 2, H - 95, 34, '#ffffff', 900);
  /* shutter / interior */
  if (chance(0.45)) {
    g.fillStyle = '#8d8a80';
    g.fillRect(6, H - 70, W - 12, 64);
    g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 2;
    for (var s = 6; s < W - 6; s += 7) { g.beginPath(); g.moveTo(s, H - 70); g.lineTo(s, H - 6); g.stroke(); }
    g.fillStyle = 'rgba(20,20,18,.55)';
    g.fillRect(6, H - 74, W - 12, 8);
  } else {
    var grd = g.createLinearGradient(0, H - 76, 0, H - 6);
    grd.addColorStop(0, '#4a3a24');
    grd.addColorStop(1, '#22190f');
    g.fillStyle = grd;
    g.fillRect(6, H - 74, W - 12, 68);
    g.fillStyle = 'rgba(255,190,90,.5)';
    g.fillRect(14, H - 64, W - 28, 40);
  }
  var t = tex(c);
  return t;
}

/* road surface tile: 12m wide x 80m long */
function roadTexture(seed) {
  var W = 256, H = 1024;
  var c = cvs(W, H), g = c.getContext('2d');
  g.fillStyle = '#3b3936';
  g.fillRect(0, 0, W, H);
  for (var i = 0; i < 5000; i++) {
    var v = rnd(0, 1);
    g.fillStyle = v > 0.5 ? 'rgba(255,255,255,' + rnd(0.01, 0.05) + ')' : 'rgba(0,0,0,' + rnd(0.02, 0.08) + ')';
    g.fillRect(rnd(0, W), rnd(0, H), rnd(1, 3), rnd(1, 3));
  }
  /* patches */
  for (var p = 0; p < 9; p++) {
    g.fillStyle = 'rgba(20,18,16,' + rnd(0.12, 0.3) + ')';
    g.beginPath();
    g.ellipse(rnd(10, W - 10), rnd(0, H), rnd(12, 46), rnd(20, 90), 0, 0, 7);
    g.fill();
  }
  /* potholes */
  for (var q = 0; q < 7; q++) {
    var px = rnd(14, W - 14), py = rnd(0, H), pr = rnd(5, 13);
    g.fillStyle = '#26221f';
    g.beginPath(); g.ellipse(px, py, pr, pr * 1.5, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(120,110,95,.35)'; g.lineWidth = 2;
    g.beginPath(); g.ellipse(px, py, pr, pr * 1.5, 0, 0, 7); g.stroke();
  }
  /* cracks */
  g.strokeStyle = 'rgba(15,14,12,.5)'; g.lineWidth = 1.5;
  for (var k = 0; k < 14; k++) {
    g.beginPath();
    var cx = rnd(0, W), cy = rnd(0, H);
    g.moveTo(cx, cy);
    for (var s = 0; s < 5; s++) { cx += rnd(-16, 16); cy += rnd(6, 26); g.lineTo(cx, cy); }
    g.stroke();
  }
  /* manhole */
  for (var m = 0; m < 2; m++) {
    g.fillStyle = '#2c2a26';
    g.beginPath(); g.arc(rnd(40, W - 40), rnd(0, H), 15, 0, 7); g.fill();
    g.strokeStyle = 'rgba(150,140,120,.3)'; g.lineWidth = 2;
    g.beginPath(); g.arc(rnd(40, W - 40), rnd(0, H), 15, 0, 7); g.stroke();
  }
  /* edge lines + dashed lane divider (road centre is at x=0 => canvas mid) */
  g.fillStyle = 'rgba(238,235,225,.55)';
  g.fillRect(4, 0, 5, H);
  g.fillRect(W - 9, 0, 5, H);
  g.fillStyle = 'rgba(240,236,220,.7)';
  for (var d = 0; d < H; d += 120) g.fillRect(W / 2 - 4, d, 8, 60);
  /* tyre-polished wheel tracks */
  g.fillStyle = 'rgba(0,0,0,.1)';
  g.fillRect(W * 0.2, 0, 22, H);
  g.fillRect(W * 0.7, 0, 22, H);
  var t = tex(c);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
}

function sidewalkTexture() {
  var c = cvs(128, 128), g = c.getContext('2d');
  g.fillStyle = '#b8ad99'; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = 'rgba(90,82,68,.45)'; g.lineWidth = 2;
  for (var i = 0; i <= 128; i += 32) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 128); g.stroke();
    g.beginPath(); g.moveTo(0, i); g.lineTo(128, i); g.stroke();
  }
  for (var n = 0; n < 220; n++) {
    g.fillStyle = 'rgba(60,52,40,' + rnd(0.02, 0.12) + ')';
    g.fillRect(rnd(0, 128), rnd(0, 128), rnd(2, 8), rnd(2, 8));
  }
  var t = tex(c);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
}

function curbTexture() {
  var c = cvs(64, 16), g = c.getContext('2d');
  g.fillStyle = '#e7e2d4'; g.fillRect(0, 0, 32, 16);
  g.fillStyle = '#2b2723'; g.fillRect(32, 0, 32, 16);
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, 12, 64, 4);
  var t = tex(c);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
}

function signTexture(txt, bg, fg, sub) {
  var c = cvs(256, 128), g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, 256, 128);
  g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 5;
  g.strokeRect(5, 5, 246, 118);
  arabic(g, txt, 128, sub ? 52 : 64, sub ? 44 : 52, fg, 900);
  if (sub) arabic(g, sub, 128, 96, 24, fg, 700);
  return tex(c);
}
