/* شوارع مصر — الموديلات: عربيات، مبانٍ، حاجات الشارع */
'use strict';

var _geoCache = {};
function cgeo(key, fn) {
  if (!_geoCache[key]) _geoCache[key] = fn();
  return _geoCache[key];
}
function flatMesh(geo) { return new T.Mesh(geo, MAT.flat); }

var SHADOW_GEO = new T.CircleGeometry(1, 14);
function addShadow(group, rx, rz) {
  var m = new T.Mesh(SHADOW_GEO, MAT.shadow);
  m.rotation.x = -Math.PI / 2;
  m.scale.set(rx, rz, 1);
  m.position.y = 0.03;
  group.add(m);
  return m;
}

/* ---------------- vehicles ---------------- */
function wheels(p, halfW, zFront, zBack, r, w) {
  p.cyl(PAL.tyre, -halfW, r, zFront, r, w, 10, 0, 0, Math.PI / 2);
  p.cyl(PAL.tyre, halfW, r, zFront, r, w, 10, 0, 0, Math.PI / 2);
  p.cyl(PAL.tyre, -halfW, r, zBack, r, w, 10, 0, 0, Math.PI / 2);
  p.cyl(PAL.tyre, halfW, r, zBack, r, w, 10, 0, 0, Math.PI / 2);
  p.cyl(PAL.chrome, -halfW - w / 2, r, zFront, r * 0.5, 0.04, 8, 0, 0, Math.PI / 2);
  p.cyl(PAL.chrome, halfW + w / 2, r, zFront, r * 0.5, 0.04, 8, 0, 0, Math.PI / 2);
}

function vehSedan(color, taxi) {
  return cgeo('sedan' + color + (taxi ? 't' : ''), function () {
    var p = new Parts();
    var w = 1.86, l = 4.3;
    wheels(p, 0.86, -1.4, 1.4, 0.33, 0.24);
    p.box(color, 0, 0.66, 0, w, 0.62, l);
    p.box(0x1b1b1b, 0, 0.36, 0, w - 0.12, 0.26, l - 0.15);
    p.box(0x2b3d47, 0, 1.13, 0.08, w - 0.2, 0.5, 2.05);
    p.box(color, 0, 1.42, 0.08, w - 0.26, 0.14, 1.9);
    p.box(0xfff2c0, -0.6, 0.82, -l / 2 + 0.02, 0.42, 0.18, 0.08);
    p.box(0xfff2c0, 0.6, 0.82, -l / 2 + 0.02, 0.42, 0.18, 0.08);
    p.box(0xa11d1d, -0.6, 0.86, l / 2 - 0.02, 0.36, 0.16, 0.08);
    p.box(0xa11d1d, 0.6, 0.86, l / 2 - 0.02, 0.36, 0.16, 0.08);
    p.box(0x9aa0a4, 0, 0.5, -l / 2 + 0.04, w - 0.1, 0.2, 0.16);
    p.box(0x9aa0a4, 0, 0.5, l / 2 - 0.04, w - 0.1, 0.2, 0.16);
    p.box(0xdedede, -0.92, 1.05, -0.6, 0.08, 0.16, 0.3);
    p.box(0xdedede, 0.92, 1.05, -0.6, 0.08, 0.16, 0.3);
    if (taxi) {
      p.box(0xf2f0e6, 0, 1.6, 0.1, 0.52, 0.2, 0.26);
      p.box(0x181818, 0, 1.72, 0.1, 0.56, 0.06, 0.3);
      p.box(0x181818, 0, 0.42, 0, w + 0.01, 0.16, l - 0.4);
    }
    return p.build();
  });
}

function vehMicrobus() {
  return cgeo('microbus', function () {
    var p = new Parts();
    var w = 2.0, l = 5.6;
    wheels(p, 0.94, -1.75, 1.75, 0.4, 0.28);
    p.box(0xf3f1e8, 0, 1.12, 0, w, 1.5, l);
    p.box(0x2b3d47, 0, 1.5, 0.1, w + 0.02, 0.52, l - 1.0);
    p.box(0x2b3d47, 0, 1.5, -l / 2 + 0.06, w - 0.22, 0.55, 0.1);
    p.box(0x2b3d47, 0, 1.5, l / 2 - 0.06, w - 0.3, 0.5, 0.1);
    p.box(0x1f4f8f, 0, 0.72, 0, w + 0.03, 0.24, l - 0.2);
    p.box(0xf3f1e8, 0, 1.9, 0, w - 0.3, 0.1, l - 1.1);
    p.box(0x6b6b66, 0, 1.98, 0, w - 0.5, 0.06, l - 1.6);
    p.box(0xfff2c0, -0.68, 0.9, -l / 2 + 0.02, 0.4, 0.2, 0.08);
    p.box(0xfff2c0, 0.68, 0.9, -l / 2 + 0.02, 0.4, 0.2, 0.08);
    p.box(0xa11d1d, -0.72, 0.95, l / 2 - 0.02, 0.32, 0.3, 0.08);
    p.box(0xa11d1d, 0.72, 0.95, l / 2 - 0.02, 0.32, 0.3, 0.08);
    p.box(0x9aa0a4, 0, 0.55, -l / 2 + 0.05, w - 0.06, 0.22, 0.18);
    return p.build();
  });
}

function vehBus() {
  return cgeo('bus', function () {
    var p = new Parts();
    var w = 2.5, l = 9.5;
    wheels(p, 1.16, -3.1, 3.1, 0.5, 0.34);
    p.box(0xece7d8, 0, 1.5, 0, w, 1.6, l);
    p.box(0xb3352c, 0, 2.55, 0, w, 0.55, l);
    p.box(0x2b3d47, 0, 2.05, 0, w + 0.02, 0.7, l - 0.9);
    p.box(0x2b3d47, 0, 2.0, -l / 2 + 0.05, w - 0.2, 0.9, 0.1);
    p.box(0x3a3a38, 0, 0.55, 0, w + 0.02, 0.3, l - 0.2);
    p.box(0xfff2c0, -0.8, 0.95, -l / 2 + 0.02, 0.45, 0.24, 0.08);
    p.box(0xfff2c0, 0.8, 0.95, -l / 2 + 0.02, 0.45, 0.24, 0.08);
    return p.build();
  });
}

function vehTuktuk() {
  return cgeo('tuktuk', function () {
    var p = new Parts();
    var w = 1.36, l = 2.5;
    p.cyl(PAL.tyre, 0, 0.28, -0.95, 0.28, 0.14, 10, 0, 0, Math.PI / 2);
    p.cyl(PAL.tyre, -0.62, 0.3, 0.75, 0.3, 0.16, 10, 0, 0, Math.PI / 2);
    p.cyl(PAL.tyre, 0.62, 0.3, 0.75, 0.3, 0.16, 10, 0, 0, Math.PI / 2);
    p.box(0x2f7d4f, 0, 0.62, 0.2, w, 0.55, 1.9);
    p.box(0x2f7d4f, 0, 1.18, 0.35, w, 0.75, 1.5);
    p.box(0x1d2b33, 0, 1.35, -0.42, w - 0.16, 0.5, 0.08);
    p.box(0x1d2b33, 0, 1.3, 1.05, w - 0.2, 0.5, 0.08);
    p.box(0x1d2b33, -w / 2, 1.3, 0.35, 0.06, 0.45, 1.3);
    p.box(0x1d2b33, w / 2, 1.3, 0.35, 0.06, 0.45, 1.3);
    p.box(0x141414, 0, 1.62, 0.3, w + 0.12, 0.1, 1.75);
    p.box(0x141414, 0, 0.9, -0.98, 0.1, 0.9, 0.1);
    p.box(0x8a8a84, 0, 1.35, -0.95, 0.7, 0.06, 0.06);
    p.box(0xfff2c0, 0, 1.0, -1.2, 0.22, 0.2, 0.08);
    p.box(0xd8b23a, 0, 1.72, 0.3, w - 0.1, 0.12, 0.4);
    return p.build();
  });
}

function vehCart() {
  return cgeo('cart', function () {
    var p = new Parts();
    /* wheels */
    p.cyl(0x5b4632, -0.78, 0.72, 0.55, 0.72, 0.1, 12, 0, 0, Math.PI / 2);
    p.cyl(0x5b4632, 0.78, 0.72, 0.55, 0.72, 0.1, 12, 0, 0, Math.PI / 2);
    p.cyl(0x8a7350, -0.78, 0.72, 0.55, 0.2, 0.14, 8, 0, 0, Math.PI / 2);
    p.cyl(0x8a7350, 0.78, 0.72, 0.55, 0.2, 0.14, 8, 0, 0, Math.PI / 2);
    /* bed */
    p.box(0x8a6a3f, 0, 1.02, 0.4, 1.6, 0.16, 2.3);
    p.box(0x6f5330, 0, 1.2, -0.6, 1.6, 0.45, 0.1);
    p.box(0x6f5330, -0.78, 1.2, 0.4, 0.1, 0.45, 2.3);
    p.box(0x6f5330, 0.78, 1.2, 0.4, 0.1, 0.45, 2.3);
    /* load: crates */
    p.box(0xb06b3a, -0.3, 1.4, 0.1, 0.7, 0.5, 0.6);
    p.box(0x2f6b32, 0.35, 1.36, 0.7, 0.55, 0.4, 0.5, 0, 0.3, 0);
    /* shafts */
    p.box(0x6f5330, -0.5, 1.05, -1.4, 0.08, 0.08, 1.7);
    p.box(0x6f5330, 0.5, 1.05, -1.4, 0.08, 0.08, 1.7);
    /* donkey */
    p.box(0x9b8266, 0, 1.15, -2.5, 0.62, 0.68, 1.5);
    p.box(0x8a7259, 0, 1.62, -3.15, 0.34, 0.62, 0.34, 0.35, 0, 0);
    p.box(0x9b8266, 0, 1.92, -3.42, 0.3, 0.32, 0.6);
    p.box(0x6d5a44, -0.11, 2.14, -3.55, 0.08, 0.18, 0.08, 0.3, 0, 0);
    p.box(0x6d5a44, 0.11, 2.14, -3.55, 0.08, 0.18, 0.08, 0.3, 0, 0);
    p.box(0x6d5a44, 0, 1.12, -1.75, 0.08, 0.3, 0.08, 0, 0, 0.4);
    p.box(0x9b8266, -0.2, 0.55, -3.1, 0.14, 0.9, 0.14);
    p.box(0x9b8266, 0.2, 0.55, -3.1, 0.14, 0.9, 0.14);
    p.box(0x9b8266, -0.2, 0.55, -1.95, 0.14, 0.9, 0.14);
    p.box(0x9b8266, 0.2, 0.55, -1.95, 0.14, 0.9, 0.14);
    /* driver */
    p.box(0xe8e4d6, 0, 1.45, 0.9, 0.44, 0.6, 0.34);
    p.sphere(0x8a6b4d, 0, 1.85, 0.9, 0.16, 1, 1, 1, 8, 6);
    return p.build();
  });
}

function vehMoto() {
  return cgeo('moto', function () {
    var p = new Parts();
    p.cyl(PAL.tyre, 0, 0.32, -0.62, 0.32, 0.1, 10, 0, 0, Math.PI / 2);
    p.cyl(PAL.tyre, 0, 0.32, 0.62, 0.32, 0.1, 10, 0, 0, Math.PI / 2);
    p.box(0x2b4f8a, 0, 0.62, 0, 0.26, 0.3, 1.1);
    p.box(0x141414, 0, 0.92, -0.1, 0.34, 0.12, 0.5);
    p.box(0x9aa0a4, 0, 1.02, -0.55, 0.5, 0.06, 0.06);
    /* rider */
    p.box(0x3a5a8a, 0, 1.32, 0.1, 0.42, 0.6, 0.34);
    p.sphere(0x8a6b4d, 0, 1.75, 0.1, 0.17, 1, 1, 1, 8, 6);
    p.box(0x3a5a8a, -0.24, 1.35, -0.2, 0.12, 0.5, 0.12, 0.5, 0, 0);
    p.box(0x3a5a8a, 0.24, 1.35, -0.2, 0.12, 0.5, 0.12, 0.5, 0, 0);
    return p.build();
  });
}

function vehPlayer() {
  return cgeo('player', function () {
    var p = new Parts();
    var w = 1.9, l = 4.4;
    var body = 0xc0392b;
    wheels(p, 0.88, -1.42, 1.42, 0.35, 0.26);
    p.box(body, 0, 0.68, 0, w, 0.6, l);
    p.box(0x1b1b1b, 0, 0.38, 0, w - 0.1, 0.28, l - 0.12);
    p.box(0x22323b, 0, 1.14, 0.1, w - 0.22, 0.52, 2.1);
    p.box(body, 0, 1.44, 0.1, w - 0.3, 0.14, 1.95);
    p.box(0xf6f2e4, 0, 0.82, -0.55, w + 0.02, 0.1, 3.0);
    p.box(0xf6f2e4, 0, 0.82, 1.4, w + 0.02, 0.1, 0.5);
    p.box(0xfff6d0, -0.62, 0.84, -l / 2 + 0.01, 0.44, 0.2, 0.09);
    p.box(0xfff6d0, 0.62, 0.84, -l / 2 + 0.01, 0.44, 0.2, 0.09);
    p.box(0xa11d1d, -0.62, 0.88, l / 2 - 0.01, 0.38, 0.18, 0.09);
    p.box(0xa11d1d, 0.62, 0.88, l / 2 - 0.01, 0.38, 0.18, 0.09);
    p.box(0x2b2b2b, 0, 0.52, -l / 2 + 0.03, w - 0.06, 0.22, 0.2);
    p.box(0x2b2b2b, 0, 0.52, l / 2 - 0.03, w - 0.06, 0.22, 0.2);
    /* roof rack + luggage */
    p.box(0x3a3a38, 0, 1.55, 0.1, w - 0.5, 0.06, 1.7);
    p.box(0x8a6a3f, 0, 1.66, -0.2, 1.0, 0.24, 0.7);
    p.box(0x2f5f8a, 0, 1.62, 0.5, 0.7, 0.2, 0.5);
    p.box(0xdedede, -0.94, 1.08, -0.6, 0.09, 0.16, 0.32);
    p.box(0xdedede, 0.94, 1.08, -0.6, 0.09, 0.16, 0.32);
    return p.build();
  });
}

/* ---------------- street props ---------------- */
function propPalm() {
  return cgeo('palm', function () {
    var p = new Parts();
    var h = 6.5;
    p.cyl(0x8a6a44, 0, h / 2, 0, 0.22, h, 6);
    for (var i = 0; i < 6; i++) p.cyl(0x7a5b39, 0, 0.6 + i * 1.0, 0, 0.25, 0.16, 6);
    for (var f = 0; f < 9; f++) {
      var a = (f / 9) * Math.PI * 2;
      p.box(0x2f6b32, Math.cos(a) * 1.15, h + 0.1 - 0.35, Math.sin(a) * 1.15, 2.6, 0.1, 0.55, 0, -a, -0.5);
    }
    p.sphere(0x7a5b39, 0, h - 0.2, 0, 0.34, 1, 0.8, 1, 6, 5);
    return p.build();
  });
}

function propKiosk() {
  return cgeo('kiosk', function () {
    var p = new Parts();
    p.box(0x2f6b8a, 0, 1.1, 0, 2.2, 2.2, 2.0);
    p.box(0x1f4a5f, 0, 2.25, 0, 2.5, 0.12, 2.3);
    p.box(0xe8b23a, 0, 1.55, -1.02, 2.0, 0.55, 0.06);
    p.box(0x3a3a38, 0, 0.5, -1.03, 1.8, 0.1, 0.06);
    for (var i = 0; i < 4; i++) p.box(pick([0xc62828, 0x2e7d32, 0xe8b23a, 0xffffff]), -0.6 + i * 0.4, 0.75, -1.05, 0.24, 0.3, 0.04);
    p.box(0x8a8a84, 0, 2.4, -0.9, 2.2, 0.06, 1.0, 0.12, 0, 0);
    return p.build();
  });
}

function propLamp() {
  return cgeo('lamp', function () {
    var p = new Parts();
    p.cyl(0x6b6b66, 0, 3.4, 0, 0.1, 6.8, 6);
    p.box(0x6b6b66, 0.7, 6.7, 0, 1.5, 0.1, 0.1);
    p.box(0xfff0b8, 1.35, 6.55, 0, 0.55, 0.16, 0.34);
    p.cyl(0x55554f, 0, 0.25, 0, 0.18, 0.5, 6);
    return p.build();
  });
}

function propTrash() {
  return cgeo('trash', function () {
    var p = new Parts();
    p.box(0x6b6b62, 0, 0.28, 0, 0.7, 0.5, 0.5, 0, 0.3, 0);
    p.box(0x8a7a5f, 0.3, 0.16, 0.25, 0.5, 0.32, 0.4, 0, -0.4, 0);
    p.box(0xa89570, -0.25, 0.12, -0.2, 0.4, 0.24, 0.36, 0, 0.6, 0);
    p.box(0x4a5a3a, 0.05, 0.55, 0.05, 0.35, 0.3, 0.3, 0.4, 0, 0.2);
    return p.build();
  });
}

function propPerson(color) {
  return cgeo('person' + color, function () {
    var p = new Parts();
    p.box(0x2b2b30, 0, 0.42, 0, 0.42, 0.85, 0.3);
    p.box(color, 0, 1.1, 0, 0.5, 0.65, 0.34);
    p.box(color, -0.31, 1.1, 0, 0.14, 0.55, 0.16, 0, 0, 0.08);
    p.box(color, 0.31, 1.1, 0, 0.14, 0.55, 0.16, 0, 0, -0.08);
    p.sphere(0x8a6b4d, 0, 1.56, 0, 0.18, 1, 1.05, 1, 8, 6);
    p.box(0x1a1a1a, 0, 1.72, 0, 0.3, 0.1, 0.3);
    return p.build();
  });
}

function propCafe() {
  return cgeo('cafe', function () {
    var p = new Parts();
    p.cyl(0x6b6b62, 0, 0.35, 0, 0.06, 0.7, 6);
    p.cyl(0xd8d3c4, 0, 0.72, 0, 0.42, 0.06, 10);
    p.box(0x2b6b8a, -0.75, 0.45, 0, 0.42, 0.9, 0.42);
    p.box(0x2b6b8a, 0.75, 0.45, 0, 0.42, 0.9, 0.42);
    p.cyl(0x2a2a26, 1.1, 0.25, 0.7, 0.16, 0.5, 6);
    p.cyl(0xc8a34a, 1.1, 0.62, 0.7, 0.1, 0.3, 6);
    p.box(0x2a2a26, 1.1, 0.85, 0.7, 0.06, 0.16, 0.16);
    return p.build();
  });
}

function propLight() {
  return cgeo('tlight', function () {
    var p = new Parts();
    p.cyl(0x55554f, 0, 2.6, 0, 0.11, 5.2, 6);
    p.box(0x55554f, 1.1, 5.1, 0, 2.2, 0.12, 0.12);
    p.box(0x24241f, 2.05, 4.6, 0, 0.42, 1.15, 0.36);
    p.box(0xd03a2a, 2.05, 4.95, -0.2, 0.26, 0.26, 0.06);
    p.box(0xd8b23a, 2.05, 4.62, -0.2, 0.26, 0.26, 0.06);
    p.box(0x3a9a4a, 2.05, 4.3, -0.2, 0.26, 0.26, 0.06);
    return p.build();
  });
}

function propVendor() {
  return cgeo('vendor', function () {
    var p = new Parts();
    p.box(0x8a6a3f, 0, 0.85, 0, 1.3, 0.12, 0.9);
    p.box(0x6f5330, -0.55, 0.45, 0, 0.1, 0.8, 0.1);
    p.box(0x6f5330, 0.55, 0.45, 0, 0.1, 0.8, 0.1);
    p.box(0xe8b23a, 0, 1.05, 0, 0.5, 0.3, 0.6);
    p.box(0x2f6b32, 0.4, 1.02, 0.1, 0.3, 0.24, 0.4);
    p.cyl(0x6b6b66, 0, 1.5, 0, 0.06, 1.1, 6);
    p.box(0xc62828, 0, 2.0, 0, 1.8, 0.1, 1.3, 0.1, 0, 0);
    return p.build();
  });
}

function propMosque() {
  return cgeo('mosque', function () {
    var p = new Parts();
    p.box(0xd6c6a6, 0, 6, 0, 13, 12, 15);
    p.box(0xc9b49b, 0, 12.1, 0, 13.4, 0.5, 15.4);
    p.sphere(0x2f7d4f, 0, 12.3, 0, 4.6, 1, 0.85, 1, 12, 8);
    p.cyl(0x2f7d4f, 0, 16.4, 0, 0.4, 1.4, 8);
    p.sphere(0xe8b23a, 0, 17.2, 0, 0.4, 1, 1, 1, 8, 6);
    /* minaret */
    p.box(0xd6c6a6, -7.5, 11, -6.5, 2.6, 22, 2.6);
    p.box(0xc9b49b, -7.5, 15.5, -6.5, 3.1, 0.4, 3.1);
    p.sphere(0x2f7d4f, -7.5, 22.3, -6.5, 1.7, 1, 0.9, 1, 10, 6);
    p.cyl(0xe8b23a, -7.5, 24.4, -6.5, 0.16, 1.6, 6);
    p.box(0x2a2a26, -6.1, 20.5, -6.5, 0.4, 1.2, 0.6);
    p.box(0x2a2a26, -6.1, 18.6, -6.5, 0.4, 1.2, 0.6);
    /* entrance */
    p.box(0x8a6a44, 0, 2.6, -7.6, 3.4, 5.2, 0.4);
    p.sphere(0x2f7d4f, 0, 5.2, -7.7, 1.7, 1, 0.7, 0.5, 10, 6);
    return p.build();
  });
}

function propStation() {
  return cgeo('station', function () {
    var p = new Parts();
    p.box(0xf2efe6, 0, 5.2, 0, 15, 0.5, 9);
    p.box(0xc62828, 0, 5.5, 0, 15, 0.3, 9);
    p.box(0x9aa0a4, -6, 2.6, -3.5, 0.4, 5.2, 0.4);
    p.box(0x9aa0a4, 6, 2.6, -3.5, 0.4, 5.2, 0.4);
    p.box(0x9aa0a4, -6, 2.6, 3.5, 0.4, 5.2, 0.4);
    p.box(0x9aa0a4, 6, 2.6, 3.5, 0.4, 5.2, 0.4);
    p.box(0xe8b23a, -3, 1.2, 0, 1.0, 2.2, 0.7);
    p.box(0xe8b23a, 3, 1.2, 0, 1.0, 2.2, 0.7);
    p.box(0x2a2a26, -3, 2.0, 0, 0.6, 0.5, 0.75);
    p.box(0x2a2a26, 3, 2.0, 0, 0.6, 0.5, 0.75);
    return p.build();
  });
}

/* ---------------- buildings ---------------- */
var FACADE_TEX = [];
var FACADE_MAT = [];
var ROOF_MAT = new T.MeshLambertMaterial({ color: 0x8f8878, flatShading: true });
var SIDE_MATS = [];

function initBuildings() {
  for (var i = 0; i < 8; i++) {
    var t = facadeTexture(i);
    FACADE_TEX.push(t);
    FACADE_MAT.push(new T.MeshLambertMaterial({ map: t, flatShading: true }));
  }
  for (var s = 0; s < PAL.plaster.length; s++) {
    SIDE_MATS.push(new T.MeshLambertMaterial({ color: PAL.plaster[s], flatShading: true }));
  }
}

var UNIT_BOX = new T.BoxGeometry(1, 1, 1);

function makeBuilding(dx, h, dz, variant, side) {
  var g = new T.Group();
  var fmat = FACADE_MAT[variant % FACADE_MAT.length];
  var smat = SIDE_MATS[variant % SIDE_MATS.length];
  var mats = [fmat, fmat, ROOF_MAT, ROOF_MAT, smat, smat];
  var m = new T.Mesh(UNIT_BOX, mats);
  m.scale.set(dx, h, dz);
  m.position.y = h / 2;
  g.add(m);

  /* roof clutter */
  var p = new Parts();
  if (chance(0.5)) {
    p.cyl(0x1f1f1f, rnd(-dx / 3, dx / 3), h + 0.55, rnd(-dz / 3, dz / 3), 0.42, 1.1, 8);
  }
  if (chance(0.45)) {
    p.sphere(0xcfcfc8, rnd(-dx / 3, dx / 3), h + 0.3, rnd(-dz / 3, dz / 3), 0.55, 1, 0.45, 1, 8, 5);
  }
  if (chance(0.35)) {
    for (var i = 0; i < 5; i++) {
      p.cyl(0x7a7a72, -dx / 2 + 0.6 + i * 0.5, h + 0.9, dz / 2 - 0.6, 0.05, 1.8, 5);
    }
  }
  if (chance(0.4)) {
    p.box(0x3a3a38, 0, h + 0.4, 0, dx * 0.35, 0.8, dz * 0.3);
  }
  /* awning over the shop */
  if (chance(0.55)) {
    var ac = pick([0xc62828, 0x2e7d32, 0x1565c0, 0xe8b23a]);
    var ax = side * (dx / 2 + 0.7);
    p.box(ac, ax, 3.1, rnd(-dz / 3, dz / 3), 1.5, 0.12, rnd(2.5, 4.5), 0, 0, side * 0.22);
  }
  if (p.list.length) {
    var dm = flatMesh(p.build());
    g.add(dm);
  }
  return g;
}

/* ---------------- sign boards ---------------- */
var SIGN_TEX = [];
function initSigns() {
  SIGN_TEX.push(signTexture('كشري التحرير', '#c62828', '#ffffff', 'طبق كامل ٢٥ جنيه'));
  SIGN_TEX.push(signTexture('موبايلات النور', '#1565c0', '#ffffff', 'صيانة واكسسوار'));
  SIGN_TEX.push(signTexture('قهوة بلدي', '#5d4037', '#ffe9b0', 'شيشة معسل'));
  SIGN_TEX.push(signTexture('كاوتش وسروجي', '#37474f', '#ffffff', 'بنصلح أي عربية'));
  SIGN_TEX.push(signTexture('فول وطعمية', '#2e7d32', '#ffffff', 'الفطار عندنا'));
  SIGN_TEX.push(signTexture('صيدلية الشفاء', '#00838f', '#ffffff', '٢٤ ساعة'));
}
var SIGN_MATS = [];
function initSignMats() {
  for (var i = 0; i < SIGN_TEX.length; i++) {
    SIGN_MATS.push(new T.MeshLambertMaterial({ map: SIGN_TEX[i], flatShading: true }));
  }
}
function makeBillboard(i) {
  var g = new T.Group();
  var p = new Parts();
  p.cyl(0x6b6b66, -1.4, 2.2, 0, 0.12, 4.4, 6);
  p.cyl(0x6b6b66, 1.4, 2.2, 0, 0.12, 4.4, 6);
  g.add(flatMesh(p.build()));
  var plane = new T.Mesh(new T.PlaneGeometry(4.4, 2.2), SIGN_MATS[i % SIGN_MATS.length]);
  plane.position.y = 4.9;
  g.add(plane);
  var back = new T.Mesh(new T.PlaneGeometry(4.4, 2.2), new T.MeshLambertMaterial({ color: 0x3a3a38 }));
  back.position.y = 4.9; back.position.z = -0.05; back.rotation.y = Math.PI;
  g.add(back);
  return g;
}

/* ---------------- street furniture ---------------- */
function bumpGeo() {
  return cgeo('bump', function () {
    var p = new Parts();
    for (var i = 0; i < 12; i++) {
      p.box(i % 2 ? 0xe8b23a : 0x1b1916, -5.5 + i, 0.06, 0, 1.0, 0.16, 1.5);
    }
    p.box(0x2a2a26, 0, 0.01, 0, 12, 0.04, 1.7);
    return p.build();
  });
}

function wireGeo() {
  return cgeo('wire', function () {
    var p = new Parts();
    var ys = [7.4, 7.75, 8.2];
    for (var k = 0; k < ys.length; k++) {
      p.box(0x1a1a18, 0, ys[k], rnd(-1, 1), 26, 0.05, 0.05, 0, 0, rnd(-0.02, 0.02));
    }
    p.box(0x24241f, rnd(-4, 4), 7.9, 0, 0.55, 0.3, 0.3);
    return p.build();
  });
}

function propCop() {
  return cgeo('cop', function () {
    var p = new Parts();
    p.box(0x1e2430, 0, 0.42, 0, 0.42, 0.85, 0.3);
    p.box(0xf2f1e8, 0, 1.1, 0, 0.5, 0.65, 0.34);
    p.box(0xf2f1e8, -0.31, 1.1, 0, 0.14, 0.55, 0.16, 0, 0, 0.08);
    p.box(0xf2f1e8, 0.31, 1.1, 0, 0.14, 0.55, 0.16, 0, 0, -0.08);
    p.sphere(0x8a6b4d, 0, 1.56, 0, 0.18, 1, 1.05, 1, 8, 6);
    p.box(0xf2f1e8, 0, 1.74, 0, 0.32, 0.14, 0.32);
    p.box(0x2a2a26, 0, 1.62, 0, 0.34, 0.05, 0.34);
    p.box(0xf2f1e8, 0.42, 1.15, 0, 0.1, 0.5, 0.1, 0, 0, -0.5);
    p.box(0x1e2430, 0.7, 1.4, 0, 0.34, 0.34, 0.06);
    return p.build();
  });
}

function propMinaret() {
  return cgeo('minaret', function () {
    var p = new Parts();
    var h = 22;
    p.box(0xd8cbb0, 0, h / 2, 0, 2.4, h, 2.4);
    p.box(0xc9b49b, 0, h * 0.55, 0, 3.0, 0.4, 3.0);
    p.box(0xc9b49b, 0, h * 0.8, 0, 2.9, 0.35, 2.9);
    p.box(0xd8cbb0, 0, h + 1.6, 0, 2.2, 3.2, 2.2);
    p.sphere(0x2f7d4f, 0, h + 3.6, 0, 1.6, 1, 0.95, 1, 10, 6);
    p.cyl(0xe8b23a, 0, h + 5.2, 0, 0.12, 1.4, 6);
    p.box(0x2a2a26, 1.3, h * 0.78, 0, 0.5, 1.3, 0.7);
    p.box(0x2a2a26, -1.3, h * 0.62, 0, 0.5, 1.3, 0.7);
    p.box(0x1f1f1c, 0, h * 0.9, 1.35, 0.9, 1.1, 0.3);
    return p.build();
  });
}
