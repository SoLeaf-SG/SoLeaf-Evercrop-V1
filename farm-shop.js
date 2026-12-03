/* EverCrop — Interactive 3D Virtual Farm Stall (Three.js, MIT-licensed vendor bundle).
   Original procedural geometry and warm Singapore farm-market aesthetic. */
(function () {
  'use strict';

  const THREE_URL = 'assets/vendor/three.min.js';
  const MAX_BASKET_PROPS = 14;
  const SLOW_FRAME_MS = 95;
  const SLOW_FRAME_STREAK = 6;

  let threePromise = null;

  function testWebGLSupport() {
    try {
      const canvas = document.createElement('canvas');
      const opts = { failIfMajorPerformanceCaveat: false };
      return !!(window.WebGLRenderingContext && (canvas.getContext('webgl2', opts) || canvas.getContext('webgl', opts) || canvas.getContext('experimental-webgl', opts)));
    } catch {
      return false;
    }
  }

  function ensureThree() {
    if (window.THREE) return Promise.resolve(window.THREE);
    if (!testWebGLSupport()) return Promise.reject(new Error('WebGL is not supported in this browser.'));
    if (threePromise) return threePromise;
    threePromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = THREE_URL;
      script.async = true;
      script.onload = () => (window.THREE ? resolve(window.THREE) : reject(new Error('Three.js failed to initialise.')));
      script.onerror = () => reject(new Error('Could not load 3D engine.'));
      document.head.appendChild(script);
    });
    return threePromise;
  }

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function seededRandom(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function makeWoodTexture(THREE, base, stripeA, stripeB) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 256, 256);
    const rnd = seededRandom(42);
    for (let y = 0; y < 256; y += 3) {
      ctx.fillStyle = y % 6 === 0 ? stripeA : stripeB;
      ctx.globalAlpha = 0.08 + rnd() * 0.1;
      ctx.fillRect(0, y, 256, 1 + (rnd() > 0.5 ? 1 : 0));
    }
    ctx.globalAlpha = 0.12;
    ctx.strokeStyle = stripeA;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      const y0 = 24 + i * 40;
      ctx.moveTo(0, y0);
      ctx.bezierCurveTo(85, y0 - 8 + rnd() * 16, 170, y0 - 8 + rnd() * 16, 256, y0);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeWickerTexture(THREE) {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#b9864c';
    ctx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 16) {
      for (let x = 0; x < 128; x += 16) {
        const even = ((x + y) / 16) % 2 === 0;
        ctx.fillStyle = even ? '#c9985d' : '#9c6a38';
        ctx.fillRect(x + 1, y + 1, 14, 14);
        ctx.fillStyle = 'rgba(255,244,218,0.16)';
        ctx.fillRect(x + 2, y + 2, 12, 3);
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 2);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeAwningTexture(THREE) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    const stripeW = 32;
    for (let x = 0; x < 256; x += stripeW) {
      ctx.fillStyle = (x / stripeW) % 2 === 0 ? '#15803D' : '#FFFFFF';
      ctx.fillRect(x, 0, stripeW, 128);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    ctx.fillRect(0, 108, 256, 20);
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.repeat.set(3, 1);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeSignTexture(THREE, title, subtitle) {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 220;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#0F2E1A';
    ctx.fillRect(0, 0, 1024, 220);

    ctx.strokeStyle = '#4ADE80';
    ctx.lineWidth = 6;
    ctx.strokeRect(18, 18, 988, 184);

    // Subtle botanical corner leaves
    ctx.fillStyle = '#22C55E';
    [76, 948].forEach((cx, idx) => {
      ctx.save();
      ctx.translate(cx, 110);
      ctx.scale(idx === 0 ? 1 : -1, 1);
      ctx.beginPath();
      ctx.ellipse(-10, -10, 18, 8, -0.5, 0, Math.PI * 2);
      ctx.ellipse(8, 8, 16, 7, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff8e7';
    let titleSize = 60;
    const upperTitle = title.toUpperCase();
    ctx.font = `700 ${titleSize}px Manrope, Inter, sans-serif`;
    while (ctx.measureText(upperTitle).width > 760 && titleSize > 38) {
      titleSize -= 2;
      ctx.font = `700 ${titleSize}px Manrope, Inter, sans-serif`;
    }
    ctx.fillText(upperTitle, 512, 102);

    ctx.fillStyle = '#d9e7cb';
    let subSize = 27;
    ctx.font = `600 ${subSize}px Inter, sans-serif`;
    while (ctx.measureText(subtitle).width > 780 && subSize > 18) {
      subSize -= 1;
      ctx.font = `600 ${subSize}px Inter, sans-serif`;
    }
    ctx.fillText(subtitle, 512, 156);

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createSharedResources(THREE) {
    const woodDark = makeWoodTexture(THREE, '#744d2d', '#4d3018', '#986942');
    const woodMid = makeWoodTexture(THREE, '#b98956', '#8d6034', '#d1a474');
    const woodLight = makeWoodTexture(THREE, '#e2cea7', '#c5aa7d', '#efe0c2');
    const wicker = makeWickerTexture(THREE);
    const awningTex = makeAwningTexture(THREE);

    const materials = {
      frameWood: new THREE.MeshStandardMaterial({ map: woodDark, roughness: 0.78, metalness: 0.04 }),
      crateWood: new THREE.MeshStandardMaterial({ map: woodMid, roughness: 0.74, metalness: 0.02 }),
      counterWood: new THREE.MeshStandardMaterial({ map: woodLight, roughness: 0.68, metalness: 0.03 }),
      wicker: new THREE.MeshStandardMaterial({ map: wicker, roughness: 0.84, metalness: 0.02 }),
      awning: new THREE.MeshStandardMaterial({ map: awningTex, roughness: 0.8, metalness: 0.02 }),
      creamWall: new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.92 }),
      forestTrim: new THREE.MeshStandardMaterial({ color: 0x0f2e1a, roughness: 0.72 }),
      terracotta: new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.7 }),
      plaqueCream: new THREE.MeshStandardMaterial({ color: 0xfcf6e6, roughness: 0.6 }),
      linerCream: new THREE.MeshStandardMaterial({ color: 0xf7f0dd, roughness: 0.86 }),
      soil: new THREE.MeshStandardMaterial({ color: 0x5c422c, roughness: 0.95 }),
      twine: new THREE.MeshStandardMaterial({ color: 0xd9be8a, roughness: 0.85 }),
      hitbox: new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    };

    const geos = {
      sphere: new THREE.SphereGeometry(1, 12, 10),
      cyl: new THREE.CylinderGeometry(1, 1, 1, 10),
      cone: new THREE.ConeGeometry(1, 1, 9),
      box: new THREE.BoxGeometry(1, 1, 1)
    };

    // Organic curved leaf blade shared primitive
    const leafShape = new THREE.Shape();
    leafShape.moveTo(0, 0);
    leafShape.bezierCurveTo(0.45, 0.28, 0.42, 0.82, 0, 1);
    leafShape.bezierCurveTo(-0.42, 0.82, -0.45, 0.28, 0, 0);
    geos.leaf = new THREE.ExtrudeGeometry(leafShape, { depth: 0.035, bevelEnabled: false, curveSegments: 6 });
    geos.leaf.center();

    return { materials, geos };
  }

  function matColor(THREE, hex, opts = {}) {
    return new THREE.MeshStandardMaterial({
      color: hex,
      roughness: opts.roughness ?? 0.62,
      metalness: opts.metalness ?? 0.02
    });
  }

  function part(THREE, geo, mat, sx, sy, sz, px = 0, py = 0, pz = 0, rx = 0, ry = 0, rz = 0) {
    const m = new THREE.Mesh(geo, mat);
    m.scale.set(sx, sy, sz);
    m.position.set(px, py, pz);
    m.rotation.set(rx, ry, rz);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }

  /* Procedural stylized Singapore farm produce builders */
  function buildProduceMesh(THREE, id, shared) {
    const { geos, materials } = shared;
    const g = new THREE.Group();
    const rnd = seededRandom([...id].reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7));

    const addLeafCluster = (count, leafHex, stemHex, opts = {}) => {
      const leafMat = matColor(THREE, leafHex, { roughness: opts.roughness ?? 0.58 });
      const stemMat = matColor(THREE, stemHex, { roughness: 0.66 });
      const spread = opts.spread ?? 0.24;
      const leafW = opts.leafW ?? 0.16;
      const leafH = opts.leafH ?? 0.24;
      const height = opts.height ?? 0.22;
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + rnd() * 0.4;
        const dist = (0.25 + rnd() * 0.75) * spread;
        const x = Math.cos(ang) * dist;
        const z = Math.sin(ang) * dist * 0.8;
        const tilt = 0.35 + rnd() * 0.55;
        g.add(part(THREE, geos.cyl, stemMat, 0.022, height, 0.022, x * 0.55, height * 0.45, z * 0.55, z * 0.8, 0, -x * 0.8));
        const lf = part(THREE, geos.leaf, leafMat, leafW, leafH, 1, x, height + 0.04 + rnd() * 0.06, z, -tilt, ang, (rnd() - 0.5) * 0.35);
        g.add(lf);
      }
    };

    switch (id) {
      case 'kailan': {
        const stemM = matColor(THREE, 0x7ebe57);
        const leafM = matColor(THREE, 0x2b6b33);
        const budM = matColor(THREE, 0xf2f0d5);
        for (let i = 0; i < 6; i++) {
          const x = (i - 2.5) * 0.09;
          const z = (rnd() - 0.5) * 0.18;
          g.add(part(THREE, geos.cyl, stemM, 0.032, 0.26, 0.032, x, 0.13, z, (rnd() - 0.5) * 0.2, 0, (2.5 - i) * 0.08));
          g.add(part(THREE, geos.leaf, leafM, 0.18, 0.26, 1, x * 1.15, 0.28 + rnd() * 0.05, z, -0.55, (rnd() - 0.5) * 0.6, 0));
          if (i % 2 === 0) g.add(part(THREE, geos.sphere, budM, 0.03, 0.03, 0.03, x, 0.34, z));
        }
        g.add(part(THREE, geos.cyl, materials.twine, 0.18, 0.03, 0.12, 0, 0.09, 0, Math.PI / 2, 0, 0));
        break;
      }
      case 'chyesim': {
        const stemM = matColor(THREE, 0x67b144);
        const leafM = matColor(THREE, 0x397f36);
        const flowerM = matColor(THREE, 0xf3cb35, { roughness: 0.45 });
        for (let i = 0; i < 7; i++) {
          const ang = (i / 7) * Math.PI * 2;
          const r = i === 0 ? 0 : 0.13;
          const x = Math.cos(ang) * r;
          const z = Math.sin(ang) * r * 0.85;
          g.add(part(THREE, geos.cyl, stemM, 0.022, 0.28, 0.022, x * 0.6, 0.14, z * 0.6, z * 0.5, 0, -x * 0.5));
          g.add(part(THREE, geos.leaf, leafM, 0.14, 0.22, 1, x, 0.24, z, -0.5, ang, 0));
          g.add(part(THREE, geos.sphere, flowerM, 0.034, 0.026, 0.034, x * 1.05, 0.34 + rnd() * 0.04, z * 1.05));
        }
        break;
      }
      case 'xbc': {
        const bulbM = matColor(THREE, 0xebf0da, { roughness: 0.48 });
        const leafM = matColor(THREE, 0x3d8e3f, { roughness: 0.5 });
        for (let c = 0; c < 3; c++) {
          const ox = (c - 1) * 0.2;
          const oz = (c % 2 === 0 ? 0.05 : -0.06);
          g.add(part(THREE, geos.sphere, bulbM, 0.095, 0.13, 0.085, ox, 0.11, oz));
          for (let j = 0; j < 4; j++) {
            const a = (j / 4) * Math.PI * 2 + c * 0.4;
            g.add(part(THREE, geos.leaf, leafM, 0.13, 0.2, 1, ox + Math.cos(a) * 0.07, 0.23, oz + Math.sin(a) * 0.07, -0.45, a, 0));
          }
        }
        break;
      }
      case 'bayam': {
        const rimM = matColor(THREE, 0x3b7738);
        const centerM = matColor(THREE, 0xb8355b);
        const stemM = matColor(THREE, 0xa83856);
        for (let i = 0; i < 9; i++) {
          const ang = (i / 9) * Math.PI * 2 + rnd() * 0.25;
          const dist = 0.06 + rnd() * 0.18;
          const x = Math.cos(ang) * dist;
          const z = Math.sin(ang) * dist * 0.85;
          g.add(part(THREE, geos.cyl, stemM, 0.018, 0.2, 0.018, x * 0.5, 0.1, z * 0.5));
          g.add(part(THREE, geos.leaf, rimM, 0.16, 0.22, 1, x, 0.22 + rnd() * 0.05, z, -0.6, ang, 0));
          g.add(part(THREE, geos.leaf, centerM, 0.09, 0.14, 1.15, x, 0.23 + rnd() * 0.05, z, -0.6, ang, 0));
        }
        break;
      }
      case 'butterhead': {
        const outerM = matColor(THREE, 0x74b845, { roughness: 0.52 });
        const innerM = matColor(THREE, 0xbce06d, { roughness: 0.5 });
        for (let c = 0; c < 2; c++) {
          const ox = (c === 0 ? -0.14 : 0.15);
          const oz = (c === 0 ? 0.04 : -0.04);
          g.add(part(THREE, geos.sphere, innerM, 0.11, 0.1, 0.11, ox, 0.13, oz));
          for (let j = 0; j < 7; j++) {
            const a = (j / 7) * Math.PI * 2;
            g.add(part(THREE, geos.leaf, outerM, 0.16, 0.19, 1, ox + Math.cos(a) * 0.11, 0.15, oz + Math.sin(a) * 0.11, -0.78, a, 0));
          }
        }
        break;
      }
      case 'kale': {
        const darkM = matColor(THREE, 0x225a35, { roughness: 0.72 });
        const midM = matColor(THREE, 0x357c45, { roughness: 0.68 });
        for (let i = 0; i < 14; i++) {
          const a = (i / 14) * Math.PI * 2 + rnd() * 0.4;
          const r = 0.05 + rnd() * 0.2;
          g.add(part(THREE, geos.sphere, i % 2 === 0 ? darkM : midM, 0.1, 0.075, 0.09, Math.cos(a) * r, 0.12 + rnd() * 0.15, Math.sin(a) * r * 0.85, rnd(), a, rnd()));
        }
        break;
      }
      case 'spinach': {
        addLeafCluster(11, 0x2c7834, 0x559d47, { spread: 0.24, leafW: 0.16, leafH: 0.22, height: 0.18 });
        g.add(part(THREE, geos.cyl, materials.twine, 0.14, 0.025, 0.1, 0, 0.08, 0, Math.PI / 2, 0, 0));
        break;
      }
      case 'basil': {
        const stemM = matColor(THREE, 0x6b3a5a);
        const leafM = matColor(THREE, 0x3a8136, { roughness: 0.45 });
        const flowerM = matColor(THREE, 0x8e5285);
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          const x = Math.cos(a) * 0.13;
          const z = Math.sin(a) * 0.11;
          g.add(part(THREE, geos.cyl, stemM, 0.018, 0.28, 0.018, x * 0.6, 0.14, z * 0.6));
          g.add(part(THREE, geos.leaf, leafM, 0.13, 0.2, 1, x, 0.2, z, -0.7, a, 0));
          g.add(part(THREE, geos.leaf, leafM, 0.11, 0.18, 1, x * 0.8, 0.27, z * 0.8, -0.5, a + 1.4, 0));
          g.add(part(THREE, geos.cone, flowerM, 0.032, 0.08, 0.032, x * 0.9, 0.34, z * 0.9));
        }
        break;
      }
      case 'mint': {
        addLeafCluster(13, 0x45a44b, 0x5fb45d, { spread: 0.23, leafW: 0.13, leafH: 0.17, height: 0.2 });
        break;
      }
      case 'herbs': {
        addLeafCluster(6, 0x4b8744, 0x6f8e56, { spread: 0.22, leafW: 0.13, leafH: 0.21, height: 0.21 });
        const rosemaryM = matColor(THREE, 0x2e6437);
        for (let i = 0; i < 4; i++) {
          g.add(part(THREE, geos.cone, rosemaryM, 0.04, 0.28, 0.04, (i - 1.5) * 0.11, 0.2, (rnd() - 0.5) * 0.15, (rnd() - 0.5) * 0.4, 0, (1.5 - i) * 0.2));
        }
        g.add(part(THREE, geos.cyl, materials.twine, 0.14, 0.025, 0.1, 0, 0.09, 0, Math.PI / 2, 0, 0));
        break;
      }
      case 'springonion': {
        const bulbM = matColor(THREE, 0xf2efe0, { roughness: 0.45 });
        const stalkM = matColor(THREE, 0x4ca343, { roughness: 0.48 });
        for (let i = 0; i < 7; i++) {
          const x = (i - 3) * 0.075;
          const z = (rnd() - 0.5) * 0.15;
          g.add(part(THREE, geos.sphere, bulbM, 0.032, 0.05, 0.032, x, 0.08, z));
          g.add(part(THREE, geos.cyl, stalkM, 0.018, 0.32, 0.018, x, 0.24, z, 0.15, 0, (3 - i) * 0.05));
        }
        g.add(part(THREE, geos.cyl, materials.twine, 0.2, 0.022, 0.08, 0, 0.12, 0, Math.PI / 2, 0, 0));
        break;
      }
      case 'tomato': {
        const redM = matColor(THREE, 0xd93824, { roughness: 0.22 });
        const stemM = matColor(THREE, 0x3b7d31);
        g.add(part(THREE, geos.cyl, stemM, 0.016, 0.46, 0.016, 0, 0.2, 0, 0, 0, 1.35));
        const pts = [[-0.18, 0.14, 0.08], [-0.07, 0.17, -0.06], [0.05, 0.15, 0.09], [0.16, 0.17, -0.04], [-0.12, 0.24, -0.02], [0.02, 0.25, 0.02], [0.14, 0.23, 0.07], [0.22, 0.13, 0.02]];
        pts.forEach(([x, y, z]) => {
          g.add(part(THREE, geos.sphere, redM, 0.07, 0.065, 0.07, x, y, z));
          g.add(part(THREE, geos.cone, stemM, 0.026, 0.025, 0.026, x, y + 0.065, z, Math.PI, 0, 0));
        });
        break;
      }
      case 'cucumber': {
        const cucM = matColor(THREE, 0x266a30, { roughness: 0.38 });
        const tipM = matColor(THREE, 0xe8c448);
        for (let i = 0; i < 3; i++) {
          const z = (i - 1) * 0.13;
          const x = (i % 2 === 0 ? -0.03 : 0.03);
          g.add(part(THREE, geos.cyl, cucM, 0.062, 0.48, 0.062, x, 0.13 + (i === 1 ? 0.06 : 0), z, 0.06, 0.15 * (i - 1), Math.PI / 2 - 0.12));
          g.add(part(THREE, geos.sphere, tipM, 0.02, 0.02, 0.02, x + 0.24, 0.15 + (i === 1 ? 0.06 : 0), z));
        }
        break;
      }
      case 'okra': {
        const okraM = matColor(THREE, 0x4f9540, { roughness: 0.56 });
        for (let i = 0; i < 7; i++) {
          const x = (i - 3) * 0.075;
          const z = (rnd() - 0.5) * 0.16;
          g.add(part(THREE, geos.cone, okraM, 0.038, 0.28, 0.038, x, 0.14 + (i % 2) * 0.04, z, 0.9 + rnd() * 0.3, rnd(), 0.4));
        }
        break;
      }
      case 'bittergourd': {
        const gourdM = matColor(THREE, 0x6ab359, { roughness: 0.55 });
        const bumpM = matColor(THREE, 0x79c267, { roughness: 0.5 });
        for (let i = 0; i < 3; i++) {
          const z = (i - 1) * 0.14;
          g.add(part(THREE, geos.sphere, gourdM, 0.22, 0.075, 0.075, 0, 0.13 + (i === 1 ? 0.05 : 0), z, 0, 0.12 * (i - 1), 0));
          for (let b = -2; b <= 2; b++) {
            g.add(part(THREE, geos.sphere, bumpM, 0.028, 0.028, 0.028, b * 0.07, 0.19 + (i === 1 ? 0.05 : 0), z + (b % 2) * 0.03));
          }
        }
        break;
      }
      case 'micro': {
        const stemM = matColor(THREE, 0xdc93ab);
        const leafM = matColor(THREE, 0x67c44b);
        for (let i = 0; i < 18; i++) {
          const x = (rnd() - 0.5) * 0.44;
          const z = (rnd() - 0.5) * 0.28;
          const h = 0.15 + rnd() * 0.09;
          g.add(part(THREE, geos.cyl, stemM, 0.01, h, 0.01, x, h * 0.5 + 0.04, z));
          g.add(part(THREE, geos.sphere, leafM, 0.035, 0.016, 0.024, x, h + 0.04, z, 0, rnd() * 3, 0));
        }
        break;
      }
      case 'naibai': {
        const paleM = matColor(THREE, 0xd8e8c0);
        const jadeM = matColor(THREE, 0x2c7c38, { roughness: 0.46 });
        for (let c = 0; c < 3; c++) {
          const ox = (c - 1) * 0.19;
          g.add(part(THREE, geos.sphere, paleM, 0.065, 0.07, 0.065, ox, 0.09, 0));
          for (let j = 0; j < 5; j++) {
            const a = (j / 5) * Math.PI * 2;
            g.add(part(THREE, geos.leaf, jadeM, 0.12, 0.17, 1, ox + Math.cos(a) * 0.07, 0.17, Math.sin(a) * 0.07, -0.75, a, 0));
          }
        }
        break;
      }
      case 'doumiao': {
        addLeafCluster(14, 0x6ec34d, 0x89d167, { spread: 0.24, leafW: 0.11, leafH: 0.14, height: 0.22 });
        break;
      }
      case 'kangkong': {
        addLeafCluster(10, 0x3b8c38, 0x59aa49, { spread: 0.26, leafW: 0.11, leafH: 0.26, height: 0.21 });
        break;
      }
      default: {
        // Farm Bundles: rich multi-crop medley + forest-green bow
        const greensM = matColor(THREE, 0x388237);
        const lightM = matColor(THREE, 0x7bc24f);
        const redM = matColor(THREE, 0xd93a26, { roughness: 0.25 });
        const ribbonM = matColor(THREE, 0x1f4a2c);
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          g.add(part(THREE, geos.leaf, i % 2 === 0 ? greensM : lightM, 0.15, 0.23, 1, Math.cos(a) * 0.16, 0.2, Math.sin(a) * 0.12, -0.5, a, 0));
        }
        g.add(part(THREE, geos.sphere, redM, 0.06, 0.058, 0.06, -0.1, 0.2, 0.12));
        g.add(part(THREE, geos.sphere, redM, 0.055, 0.055, 0.055, 0.04, 0.21, 0.14));
        g.add(part(THREE, geos.box, ribbonM, 0.42, 0.045, 0.045, 0, 0.1, 0.18));
        break;
      }
    }
    return g;
  }

  function createCrateUnit(THREE, product, shared, isLowOrMaxed) {
    const { geos, materials } = shared;
    const crate = new THREE.Group();
    const crateW = 0.98;
    const crateD = 0.66;
    const crateH = 0.22;

    const crateInner = new THREE.Group();
    crateInner.rotation.x = 0.26;

    // Base plank + 4 slanted wooden walls + cream front tag strip
    crateInner.add(part(THREE, geos.box, materials.crateWood, crateW, 0.04, crateD, 0, 0.02, 0));
    crateInner.add(part(THREE, geos.box, materials.crateWood, crateW, crateH, 0.045, 0, crateH / 2, -crateD / 2 + 0.02));
    crateInner.add(part(THREE, geos.box, materials.crateWood, crateW, crateH * 0.72, 0.045, 0, crateH * 0.36, crateD / 2 - 0.02));
    crateInner.add(part(THREE, geos.box, materials.crateWood, 0.045, crateH * 0.88, crateD, -crateW / 2 + 0.02, crateH * 0.44, 0));
    crateInner.add(part(THREE, geos.box, materials.crateWood, 0.045, crateH * 0.88, crateD, crateW / 2 - 0.02, crateH * 0.44, 0));
    // Front cream label card lip
    crateInner.add(part(THREE, geos.box, materials.plaqueCream, crateW * 0.82, 0.11, 0.02, 0, 0.08, crateD / 2 + 0.005));

    // Produce group nestled inside crate
    const produce = buildProduceMesh(THREE, product.id, shared);
    produce.position.set(0, 0.05, 0);
    if (isLowOrMaxed === 'out') {
      produce.scale.setScalar(0.75);
    }
    crateInner.add(produce);

    // Generous invisible hitbox for effortless hover & touch tapping
    const hitbox = new THREE.Mesh(geos.box, materials.hitbox);
    hitbox.scale.set(crateW * 1.1, 0.68, crateD * 1.15);
    hitbox.position.set(0, 0.26, 0.02);
    hitbox.userData.productId = product.id;
    crateInner.add(hitbox);

    crate.add(crateInner);

    // Anchor helpers for projected HTML crate label & floating popover
    const tagAnchor = new THREE.Object3D();
    tagAnchor.position.set(0, -0.02, crateD / 2 + 0.14);
    crateInner.add(tagAnchor);

    const popoverAnchor = new THREE.Object3D();
    popoverAnchor.position.set(0, 0.46, 0);
    crateInner.add(popoverAnchor);

    return { crate, crateInner, produce, hitbox, tagAnchor, popoverAnchor };
  }

  class FarmShopScene {
    constructor(options) {
      this.canvas = options.canvas;
      this.viewportEl = options.viewportEl;
      this.tagsContainer = options.tagsContainer;
      this.inspectorEl = options.inspectorEl;
      this.onPick = options.onPick;
      this.getProductArt = options.getProductArt;
      this.onStep = options.onStep;
      this.onInspectChange = options.onInspectChange;
      this.onFallbackNeeded = options.onFallbackNeeded;

      this.THREE = null;
      this.renderer = null;
      this.scene = null;
      this.camera = null;
      this.shared = null;
      this.stallGroup = null;
      this.signMesh = null;
      this.signTex = null;
      this.shelfGroup = null;
      this.basketGroup = null;
      this.basketFillGroup = null;
      this.raycaster = null;
      this.pointer = { x: 0, y: 0 };

      this.crates = [];
      this.hitboxes = [];
      this.projectiles = [];
      this.products = [];
      this.allProducts = [];
      this.cart = {};
      this.getFarmName = id => id;
      this.activeCategoryTitle = '';
      this.activeCategorySub = '';

      this.hoveredId = null;
      this.pinnedId = null;
      this.basketBounce = 0;
      this.slideAnim = null;
      this.lastTick = 0;
      this.rafId = null;
      this.isVisible = true;
      this.isDisposed = false;
      this.slowFrames = 0;
      this.slowWarned = false;
      this.lastPointerType = 'mouse';

      this._onPointerMove = this._onPointerMove.bind(this);
      this._onPointerDown = this._onPointerDown.bind(this);
      this._onPointerLeave = this._onPointerLeave.bind(this);
      this._onKeyDown = this._onKeyDown.bind(this);
      this._onResize = this._onResize.bind(this);
      this._onContextLost = this._onContextLost.bind(this);
      this._frame = this._frame.bind(this);
    }

    async init() {
      const THREE = await ensureThree();
      if (this.isDisposed) return;
      this.THREE = THREE;

      const width = Math.max(300, this.viewportEl.clientWidth || 720);
      const height = Math.max(340, this.viewportEl.clientHeight || 470);

      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance'
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setSize(width, height, false);
      this.renderer.outputEncoding = THREE.sRGBEncoding;
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      this.canvas.addEventListener('webglcontextlost', this._onContextLost);

      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0xf3faf5);
      this.scene.fog = new THREE.Fog(0xf3faf5, 13, 24);

      this.camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 45);
      this._updateCameraForAspect(width / height);

      this.shared = createSharedResources(THREE);
      this.raycaster = new THREE.Raycaster();

      this._buildEnvironment();
      this._buildStall();
      this._buildBasket();

      this.canvas.addEventListener('pointermove', this._onPointerMove);
      this.canvas.addEventListener('pointerdown', this._onPointerDown);
      this.viewportEl.addEventListener('pointerleave', this._onPointerLeave);
      window.addEventListener('keydown', this._onKeyDown);

      if ('ResizeObserver' in window) {
        this._ro = new ResizeObserver(() => this._onResize());
        this._ro.observe(this.viewportEl);
      } else {
        window.addEventListener('resize', this._onResize);
      }

      this._renderOnce();
    }

    _updateCameraForAspect(aspect) {
      if (!this.camera) return;
      const pull = aspect < 1.25 ? (1.25 - aspect) * 5.8 : 0;
      this.camera.aspect = aspect;
      this.camera.position.set(0, 3.08 + pull * 0.28, 8.35 + pull);
      this.camera.lookAt(0, 1.48, 0.15);
      this.camera.updateProjectionMatrix();
    }

    _buildEnvironment() {
      const { THREE, scene, shared } = this;
      const { geos, materials } = shared;

      // Warm morning greenhouse illumination
      const hemi = new THREE.HemisphereLight(0xfff9ea, 0x8d6e4c, 0.88);
      scene.add(hemi);

      const sun = new THREE.DirectionalLight(0xfff4da, 0.92);
      sun.position.set(-4.5, 8.2, 6.2);
      sun.castShadow = true;
      sun.shadow.mapSize.set(1024, 1024);
      sun.shadow.camera.near = 1;
      sun.shadow.camera.far = 22;
      sun.shadow.camera.left = -5.5;
      sun.shadow.camera.right = 5.5;
      sun.shadow.camera.top = 5.5;
      sun.shadow.camera.bottom = -2;
      sun.shadow.bias = -0.0005;
      scene.add(sun);

      const fill = new THREE.DirectionalLight(0xd9ebd0, 0.35);
      fill.position.set(5.2, 3.5, 4.5);
      scene.add(fill);

      // Market back wall + forest-green wainscoting + terracotta rail
      scene.add(part(THREE, geos.box, materials.creamWall, 22, 9, 0.2, 0, 3.4, -2.05));
      scene.add(part(THREE, geos.box, materials.forestTrim, 22, 1.45, 0.22, 0, 0.72, -1.96));
      scene.add(part(THREE, geos.box, materials.terracotta, 22, 0.12, 0.25, 0, 1.48, -1.94));

      // Floor + foreground wooden market counter
      scene.add(part(THREE, geos.box, materials.frameWood, 22, 0.2, 12, 0, -0.1, 1.6));
      scene.add(part(THREE, geos.box, materials.counterWood, 15, 0.16, 1.55, 0, 0.42, 3.25));
      scene.add(part(THREE, geos.box, materials.frameWood, 15, 0.48, 0.12, 0, 0.16, 3.94));

      // Subtle peeking neighbouring market timber frames for aisle continuity
      [-6.8, 6.8].forEach(nx => {
        scene.add(part(THREE, geos.box, materials.frameWood, 0.18, 3.8, 0.18, nx, 1.9, -0.4));
        scene.add(part(THREE, geos.box, materials.crateWood, 2.2, 0.12, 1.1, nx, 1.25, 0.1));
        scene.add(part(THREE, geos.box, materials.awning, 2.5, 0.12, 0.9, nx, 3.65, 0.15, 0.22, 0, 0));
      });
    }

    _buildStall() {
      const { THREE, scene, shared } = this;
      const { geos, materials } = shared;

      this.stallGroup = new THREE.Group();
      scene.add(this.stallGroup);

      // Vertical cedar timber posts & backboard
      this.stallGroup.add(part(THREE, geos.box, materials.frameWood, 0.18, 3.9, 0.2, -3.08, 1.95, -0.82));
      this.stallGroup.add(part(THREE, geos.box, materials.frameWood, 0.18, 3.9, 0.2, 3.08, 1.95, -0.82));
      this.stallGroup.add(part(THREE, geos.box, materials.frameWood, 0.16, 3.8, 0.18, -3.08, 1.9, 0.56));
      this.stallGroup.add(part(THREE, geos.box, materials.frameWood, 0.16, 3.8, 0.18, 3.08, 1.9, 0.56));
      this.stallGroup.add(part(THREE, geos.box, materials.crateWood, 6.08, 2.95, 0.08, 0, 1.65, -0.86));
      // Lower cabinet skirt
      this.stallGroup.add(part(THREE, geos.box, materials.forestTrim, 6.18, 0.9, 1.38, 0, 0.45, -0.1));

      // Pitched striped farm-stand canopy awning
      this.stallGroup.add(part(THREE, geos.box, materials.awning, 6.55, 0.14, 1.8, 0, 3.82, -0.02, 0.26, 0, 0));
      this.stallGroup.add(part(THREE, geos.box, materials.frameWood, 6.62, 0.1, 0.14, 0, 3.58, 0.84));

      // Category signboard
      this.signTex = makeSignTexture(THREE, 'Leafy Greens', 'Fresh harvested kailan, bayam, chye sim & crisp greens');
      const signMat = new THREE.MeshStandardMaterial({ map: this.signTex, roughness: 0.65 });
      this.signMesh = new THREE.Mesh(geos.box, signMat);
      this.signMesh.scale.set(4.6, 0.86, 0.09);
      this.signMesh.position.set(0, 3.35, 0.56);
      this.signMesh.castShadow = true;
      this.stallGroup.add(this.signMesh);

      // Decorative terracotta herb pots at top corners of stand
      [-2.62, 2.62].forEach(px => {
        this.stallGroup.add(part(THREE, geos.cyl, materials.terracotta, 0.16, 0.22, 0.16, px, 3.05, 0.48));
        const bush = buildProduceMesh(THREE, px < 0 ? 'basil' : 'mint', shared);
        bush.scale.setScalar(0.55);
        bush.position.set(px, 3.12, 0.48);
        this.stallGroup.add(bush);
      });

      this.shelfGroup = new THREE.Group();
      this.stallGroup.add(this.shelfGroup);
    }

    _buildBasket() {
      const { THREE, scene, shared } = this;
      const { geos, materials } = shared;

      this.basketGroup = new THREE.Group();
      this.basketGroup.position.set(0, 0.5, 3.18);
      scene.add(this.basketGroup);

      // Woven wicker crate basket + forest-green fabric trim + wooden handles
      this.basketGroup.add(part(THREE, geos.box, materials.wicker, 1.32, 0.06, 0.82, 0, 0.03, 0));
      this.basketGroup.add(part(THREE, geos.box, materials.wicker, 1.34, 0.42, 0.06, 0, 0.24, 0.39, 0.12, 0, 0));
      this.basketGroup.add(part(THREE, geos.box, materials.wicker, 1.34, 0.42, 0.06, 0, 0.24, -0.39, -0.12, 0, 0));
      this.basketGroup.add(part(THREE, geos.box, materials.wicker, 0.06, 0.42, 0.84, -0.66, 0.24, 0, 0, 0, -0.12));
      this.basketGroup.add(part(THREE, geos.box, materials.wicker, 0.06, 0.42, 0.84, 0.66, 0.24, 0, 0, 0, 0.12));
      // Rim & EverCrop green band
      this.basketGroup.add(part(THREE, geos.box, materials.frameWood, 1.44, 0.07, 0.08, 0, 0.46, 0.43));
      this.basketGroup.add(part(THREE, geos.box, materials.frameWood, 1.44, 0.07, 0.08, 0, 0.46, -0.43));
      this.basketGroup.add(part(THREE, geos.box, materials.forestTrim, 1.36, 0.09, 0.025, 0, 0.32, 0.435));
      this.basketGroup.add(part(THREE, geos.box, materials.linerCream, 1.18, 0.06, 0.72, 0, 0.09, 0));

      this.basketFillGroup = new THREE.Group();
      this.basketFillGroup.position.set(0, 0.14, 0);
      this.basketGroup.add(this.basketFillGroup);
    }

    setViewData({ products, allProducts, cart, getFarmName, categoryTitle, categorySub, direction = 0 }) {
      if (!this.THREE || !this.shelfGroup) return;
      this.products = products;
      this.allProducts = allProducts || products;
      this.cart = cart;
      this.getFarmName = getFarmName;
      const categoryChanged = categoryTitle !== this.activeCategoryTitle || categorySub !== this.activeCategorySub;
      this.activeCategoryTitle = categoryTitle;
      this.activeCategorySub = categorySub;

      if (categoryChanged && this.signMesh) {
        if (this.signTex) this.signTex.dispose();
        this.signTex = makeSignTexture(this.THREE, categoryTitle, categorySub);
        this.signMesh.material.map = this.signTex;
        this.signMesh.material.needsUpdate = true;
      }

      // Always dismiss any hover/pinned inspector before switching shelf items
      this.hoveredId = null;
      this.pinnedId = null;
      this._hideInspector(true);

      if (direction !== 0 && !prefersReducedMotion()) {
        if (this.stallGroup) this.stallGroup.position.x = 0;
        this.slideAnim = {
          start: performance.now(),
          duration: 320,
          direction,
          swapped: false,
          pendingRebuild: () => this._rebuildShelves()
        };
        this._requestLoop();
      } else {
        this.slideAnim = null;
        if (this.stallGroup) this.stallGroup.position.x = 0;
        this._rebuildShelves();
        this.syncBasket(cart, this.allProducts);
        this._renderOnce();
      }
    }

    _rebuildShelves() {
      const { THREE, shelfGroup, shared } = this;
      const { geos, materials } = shared;

      while (shelfGroup.children.length) shelfGroup.remove(shelfGroup.children[0]);
      this.crates = [];
      this.hitboxes = [];
      this.hoveredId = null;
      this.pinnedId = null;
      this._hideInspector(true);

      const list = this.products;
      if (!list.length) {
        this.tagsContainer.innerHTML = '';
        this._hideInspector(true);
        return;
      }

      // Arrange crates in 1, 2, or 3 spacious tiers (max 4 wide) for crystal-clear viewing on desktop & mobile
      let rows;
      if (list.length <= 3) {
        rows = [{ items: list, y: 1.56, z: 0.06 }];
      } else if (list.length <= 4) {
        rows = [
          { items: list.slice(0, 2), y: 2.18, z: -0.34 },
          { items: list.slice(2), y: 1.24, z: 0.28 }
        ];
      } else if (list.length <= 8) {
        const topCount = Math.floor(list.length / 2);
        rows = [
          { items: list.slice(0, topCount), y: 2.2, z: -0.38 },
          { items: list.slice(topCount), y: 1.24, z: 0.28 }
        ];
      } else {
        const capped = list.slice(0, 12);
        const per = Math.ceil(capped.length / 3);
        rows = [
          { items: capped.slice(0, per), y: 2.48, z: -0.56 },
          { items: capped.slice(per, per * 2), y: 1.78, z: -0.1 },
          { items: capped.slice(per * 2), y: 1.08, z: 0.36 }
        ];
      }

      rows.forEach(row => {
        // Slanted wooden shelf board
        shelfGroup.add(part(THREE, geos.box, materials.counterWood, 5.95, 0.08, 0.88, 0, row.y - 0.06, row.z, 0.12, 0, 0));
        shelfGroup.add(part(THREE, geos.box, materials.frameWood, 5.95, 0.08, 0.06, 0, row.y - 0.11, row.z + 0.42));

        const count = row.items.length;
        const spacing = count >= 4 ? 1.44 : 1.62;
        const startX = -((count - 1) * spacing) / 2;

        row.items.forEach((product, idx) => {
          const x = startX + idx * spacing;
          const qty = this.cart[product.id] || 0;
          const stockState = product.stock <= 0 ? 'out' : qty >= product.stock ? 'max' : 'ok';
          const unit = createCrateUnit(THREE, product, shared, stockState);
          unit.crate.position.set(x, row.y, row.z);
          shelfGroup.add(unit.crate);

          this.crates.push({
            product,
            baseY: row.y,
            lift: 0,
            ...unit
          });
          this.hitboxes.push(unit.hitbox);
        });
      });

      this._rebuildTagsDOM();
      this.syncBasket(this.cart, this.allProducts);
      this._projectTags();
    }

    _rebuildTagsDOM() {
      const frag = document.createDocumentFragment();
      this.crates.forEach(entry => {
        const p = entry.product;
        const qty = this.cart[p.id] || 0;
        const left = Math.max(0, p.stock - qty);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'crate-tag';
        btn.dataset.crateId = p.id;
        if (qty > 0) btn.classList.add('in-basket');
        if (left === 0) btn.classList.add('is-maxed');

        const badge = p.stock <= 0 ? '<em class="ct-badge out">Sold out</em>'
          : qty > 0 ? `<em class="ct-badge qty">×${qty}${left === 0 ? ' max' : ''}</em>`
            : p.stock <= 5 ? `<em class="ct-badge low">${p.stock} left</em>`
              : '';

        btn.innerHTML = `<span class="ct-name">${this._esc(p.name)}</span><span class="ct-meta"><span>${this._esc(p.unit)}</span><b>S$${p.price.toFixed(2)}</b></span>${badge}`;
        const stockAria = left > 0 ? (left === 1 ? '1 pack available' : `${left} packs available`) : 'maximum stock reached';
        btn.setAttribute('aria-label', `${p.name}, ${this.getFarmName(p.farm)}, ${p.unit}, S$${p.price.toFixed(2)}, ${stockAria}`);

        btn.addEventListener('pointerenter', e => {
          this.lastPointerType = e.pointerType || 'mouse';
          if (this.lastPointerType === 'mouse' && !this.pinnedId) this._setHover(p.id);
        });
        btn.addEventListener('pointerleave', () => {
          if (this.lastPointerType === 'mouse') this._setHover(null);
        });
        btn.addEventListener('focus', () => {
          try {
            if (!btn.matches(':focus-visible')) return;
          } catch {
            return;
          }
          this.pinnedId = p.id;
          this._setHover(p.id);
          this._showInspector(p.id, true);
        });
        btn.addEventListener('click', e => {
          e.stopPropagation();
          const source = e.detail === 0 ? 'keyboard' : ((e.pointerType || this.lastPointerType) === 'touch' ? 'touch' : 'button');
          this._handlePick(p.id, source);
        });

        entry.tagEl = btn;
        frag.appendChild(btn);
      });
      this.tagsContainer.replaceChildren(frag);
    }

    updateCartState(cart, allProducts) {
      this.cart = cart;
      this.syncBasket(cart, allProducts);
      this.crates.forEach(entry => {
        const p = entry.product;
        const qty = cart[p.id] || 0;
        const left = Math.max(0, p.stock - qty);
        if (!entry.tagEl) return;
        entry.tagEl.classList.toggle('in-basket', qty > 0);
        entry.tagEl.classList.toggle('is-maxed', left === 0);
        const existingBadge = entry.tagEl.querySelector('.ct-badge');
        if (existingBadge) existingBadge.remove();
        let html = '';
        if (p.stock <= 0) html = '<em class="ct-badge out">Sold out</em>';
        else if (qty > 0) html = `<em class="ct-badge qty">×${qty}${left === 0 ? ' max' : ''}</em>`;
        else if (p.stock <= 5) html = `<em class="ct-badge low">${p.stock} left</em>`;
        if (html) entry.tagEl.insertAdjacentHTML('beforeend', html);
        const stockAria = left > 0 ? (left === 1 ? '1 pack available' : `${left} packs available`) : 'maximum stock reached';
        entry.tagEl.setAttribute('aria-label', `${p.name}, ${this.getFarmName(p.farm)}, ${p.unit}, S$${p.price.toFixed(2)}, ${stockAria}`);
      });

      const shownId = this.pinnedId || this.hoveredId;
      if (shownId) this._showInspector(shownId, !!this.pinnedId);
      this._renderOnce();
    }

    syncBasket(cart, allProducts) {
      if (!this.THREE || !this.basketFillGroup) return;
      while (this.basketFillGroup.children.length) this.basketFillGroup.remove(this.basketFillGroup.children[0]);

      const sourceList = allProducts || this.products;
      const items = [];
      sourceList.forEach(p => {
        const q = cart[p.id] || 0;
        for (let i = 0; i < q && items.length < MAX_BASKET_PROPS; i++) items.push(p);
      });

      items.forEach((p, idx) => {
        const mini = buildProduceMesh(this.THREE, p.id, this.shared);
        mini.scale.setScalar(0.56);
        const col = idx % 4;
        const row = Math.floor(idx / 4);
        const x = (col - 1.5) * 0.24 + (row % 2 === 1 ? 0.04 : -0.04);
        const z = ((row % 2) - 0.5) * 0.24;
        const y = Math.floor(idx / 8) * 0.14;
        mini.position.set(x, y, z);
        mini.rotation.y = (idx * 0.85) % (Math.PI * 2);
        this.basketFillGroup.add(mini);
      });
    }

    animateDrop(productId) {
      if (!this.THREE || !this.scene || prefersReducedMotion()) {
        this._renderOnce();
        return;
      }
      const crate = this.crates.find(c => c.product.id === productId);
      const start = new this.THREE.Vector3(0, 1.6, 0.2);
      if (crate) crate.crate.getWorldPosition(start);
      start.y += 0.25;

      const end = new this.THREE.Vector3(0, 0.72, 3.18);
      const mesh = buildProduceMesh(this.THREE, productId, this.shared);
      mesh.scale.setScalar(0.88);
      mesh.position.copy(start);
      this.scene.add(mesh);

      this.projectiles.push({
        mesh,
        start,
        end,
        startedAt: performance.now(),
        duration: 460
      });
      this._requestLoop();
    }

    _handlePick(productId, source) {
      const entry = this.crates.find(c => c.product.id === productId);
      if (!entry) return;
      if (source === 'touch' || source === 'keyboard') {
        this.pinnedId = productId;
        this._showInspector(productId, true);
      } else if (source !== 'inspector') {
        this.pinnedId = null;
      }
      const added = this.onPick?.(productId, source);
      if (added) {
        this.animateDrop(productId);
      } else {
        this.pinnedId = productId;
        this._showInspector(productId, true);
      }
    }

    _setHover(productId) {
      if (this.hoveredId === productId) return;
      this.hoveredId = productId;
      this.canvas.style.cursor = productId ? 'pointer' : 'default';
      if (productId) {
        this.pinnedId = null;
        this._showInspector(productId, false);
        this.onInspectChange?.(productId);
      } else if (!this.pinnedId) {
        this._hideInspector();
      }
      this._requestLoop();
    }

    _showInspector(productId, pinned) {
      const entry = this.crates.find(c => c.product.id === productId);
      if (!entry) return this._hideInspector(true);
      const p = entry.product;
      const qty = this.cart[p.id] || 0;
      const left = Math.max(0, p.stock - qty);
      const canAdd = left > 0;

      const badgeClass = left === 0 ? 'out' : p.stock <= 5 ? 'low' : 'ok';
      const stockText = p.stock <= 0 ? 'Sold out'
        : left === 0 ? `Max ${p.stock} in basket`
          : left === 1 ? '1 pack available' : `${left} packs available`;

      this.inspectorEl.classList.toggle('is-hover-only', !pinned);
      this.inspectorEl.innerHTML = `
        <div class="fi-top">
          <span class="fi-photo" aria-hidden="true">${this.getProductArt?.(p) || ''}</span>
          <div class="fi-name">
            <strong>${this._esc(p.name)}</strong>
            <span>${this._esc(this.getFarmName(p.farm))} · ${this._esc(p.unit)}</span>
          </div>
          ${pinned ? '<button type="button" class="fi-close" data-fi-close aria-label="Close item details">×</button>' : ''}
        </div>
        <div class="fi-mid">
          <div class="fi-price"><b>S$${p.price.toFixed(2)}</b></div>
          <span class="fi-stock ${badgeClass}">${stockText}</span>
        </div>
        ${p.subtitle ? `<p class="fi-desc">${this._esc(p.subtitle)}</p>` : ''}
        <div class="fi-actions">
          ${pinned
            ? (qty > 0
              ? `<div class="fi-qty"><button type="button" data-fi-dec="${p.id}" aria-label="Remove one ${this._esc(p.name)}">−</button><span>${qty} in basket</span><button type="button" data-fi-inc="${p.id}" aria-label="Add one ${this._esc(p.name)}" ${canAdd ? '' : 'disabled'}>+</button></div>`
              : `<button type="button" class="btn btn-primary btn-sm btn-block" data-fi-add="${p.id}" ${canAdd ? '' : 'disabled'}>${canAdd ? '+ Add to basket' : 'Out of stock'}</button>`)
            : `<span class="fi-hint">${canAdd ? (qty > 0 ? `${qty} in basket · Click crate to add more` : 'Click crate to add to basket') : 'Maximum available in basket'}</span>`}
        </div>
      `;
      this.inspectorEl.hidden = false;

      // Position floating card comfortably clear of the hovered/selected crate
      const v = new this.THREE.Vector3();
      entry.popoverAnchor.getWorldPosition(v);
      v.project(this.camera);
      const vw = this.viewportEl.clientWidth || 720;
      const vh = this.viewportEl.clientHeight || 470;
      const px = (v.x * 0.5 + 0.5) * vw;
      const py = (-v.y * 0.5 + 0.5) * vh;

      const cardW = Math.min(232, vw - 24);
      this.inspectorEl.style.width = `${cardW}px`;
      const cardH = this.inspectorEl.offsetHeight;
      let leftPos = Math.max(12, Math.min(vw - cardW - 12, px - cardW / 2));
      let topPos;
      if (py > cardH + 24) {
        topPos = py - cardH - 12;
      } else {
        // Top shelf: offset beside the crate when horizontal space allows so the crate stays clickable
        topPos = Math.min(vh - cardH - 12, Math.max(12, py - 10));
        if (vw >= 560) {
          leftPos = px < vw * 0.52
            ? Math.min(vw - cardW - 12, px + 68)
            : Math.max(12, px - cardW - 68);
        } else {
          topPos = Math.min(vh - cardH - 12, py + 52);
        }
      }

      this.inspectorEl.style.left = `${Math.round(leftPos)}px`;
      this.inspectorEl.style.top = `${Math.round(topPos)}px`;

      if (pinned) {
        this.inspectorEl.querySelector('[data-fi-close]')?.addEventListener('click', e => {
          e.stopPropagation();
          this._hideInspector(true);
        });
        this.inspectorEl.querySelector('[data-fi-add]')?.addEventListener('click', e => {
          e.stopPropagation();
          this._handlePick(p.id, 'inspector');
        });
        this.inspectorEl.querySelector('[data-fi-inc]')?.addEventListener('click', e => {
          e.stopPropagation();
          this._handlePick(p.id, 'inspector');
        });
        this.inspectorEl.querySelector('[data-fi-dec]')?.addEventListener('click', e => {
          e.stopPropagation();
          this.onPick?.(p.id, 'decrement');
        });
      }
    }

    _hideInspector(force = false) {
      if (force) this.pinnedId = null;
      if (this.pinnedId && !force) return;
      this.inspectorEl.classList.remove('is-hover-only');
      this.inspectorEl.hidden = true;
    }

    _onKeyDown(e) {
      if (e.key === 'Escape' && !this.inspectorEl.hidden) {
        this._hideInspector(true);
      }
    }

    _onPointerMove(e) {
      this.lastPointerType = e.pointerType || 'mouse';
      if (this.lastPointerType !== 'mouse' || !this.raycaster || !this.hitboxes.length) return;
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(this.hitboxes, false);
      this._setHover(hits.length ? hits[0].object.userData.productId : null);
    }

    _onPointerDown(e) {
      this.lastPointerType = e.pointerType || 'mouse';
      if (!this.raycaster || !this.hitboxes.length) return;
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(this.hitboxes, false);
      if (hits.length) {
        const id = hits[0].object.userData.productId;
        this._handlePick(id, this.lastPointerType === 'touch' ? 'touch' : 'canvas');
      } else {
        this._hideInspector(true);
      }
    }

    _onPointerLeave() {
      if (this.lastPointerType === 'mouse') this._setHover(null);
    }

    _onResize() {
      if (!this.renderer || !this.camera || !this.viewportEl) return;
      const width = Math.max(280, this.viewportEl.clientWidth || 720);
      const height = Math.max(320, this.viewportEl.clientHeight || 470);
      this._updateCameraForAspect(width / height);
      this.renderer.setSize(width, height, false);
      this._projectTags();
      this._renderOnce();
    }

    _onContextLost(e) {
      e.preventDefault();
      this.onFallbackNeeded?.('3D display context was interrupted. Please refresh if the stand appears blank.');
    }

    _projectTags() {
      if (!this.camera || !this.THREE || !this.viewportEl) return;
      const vw = this.viewportEl.clientWidth;
      const vh = this.viewportEl.clientHeight;
      if (!vw || !vh) return;
      const vec = new this.THREE.Vector3();
      this.crates.forEach(entry => {
        if (!entry.tagEl) return;
        entry.tagAnchor.getWorldPosition(vec);
        vec.project(this.camera);
        const x = (vec.x * 0.5 + 0.5) * vw;
        const y = (-vec.y * 0.5 + 0.5) * vh;
        entry.tagEl.style.left = `${Math.round(x)}px`;
        entry.tagEl.style.top = `${Math.round(y)}px`;
      });
    }

    _requestLoop() {
      if (this.rafId || this.isDisposed || !this.isVisible) return;
      this.lastTick = performance.now();
      this.rafId = requestAnimationFrame(this._frame);
    }

    _renderOnce() {
      if (!this.renderer || !this.scene || !this.camera || this.isDisposed) return;
      this.renderer.render(this.scene, this.camera);
    }

    _frame(now) {
      this.rafId = null;
      if (this.isDisposed || !this.isVisible) return;

      const dt = Math.min(64, now - this.lastTick);
      this.lastTick = now;
      const frameStart = performance.now();

      let needsMore = false;
      const reduced = prefersReducedMotion();

      // Category horizontal slide transition
      if (this.slideAnim && this.stallGroup) {
        const p = Math.min(1, (now - this.slideAnim.start) / this.slideAnim.duration);
        const dir = this.slideAnim.direction;
        if (p < 0.45) {
          const outT = p / 0.45;
          this.stallGroup.position.x = -dir * outT * outT * 5.2;
        } else {
          if (!this.slideAnim.swapped) {
            this.slideAnim.swapped = true;
            this.slideAnim.pendingRebuild();
          }
          const inT = (p - 0.45) / 0.55;
          const easeOut = 1 - Math.pow(1 - inT, 3);
          this.stallGroup.position.x = dir * (1 - easeOut) * 5.2;
        }
        if (p >= 1) {
          this.stallGroup.position.x = 0;
          this.slideAnim = null;
          this._projectTags();
        } else {
          needsMore = true;
        }
      }

      // Hover lift on crates
      this.crates.forEach(entry => {
        const active = entry.product.id === this.hoveredId || entry.product.id === this.pinnedId;
        const target = active && !reduced ? 0.08 : 0;
        const diff = target - entry.lift;
        if (Math.abs(diff) > 0.002) {
          entry.lift += diff * 0.25;
          entry.crate.position.y = entry.baseY + entry.lift;
          entry.crateInner.scale.setScalar(1 + entry.lift * 0.5);
          needsMore = true;
        } else if (entry.lift !== target) {
          entry.lift = target;
          entry.crate.position.y = entry.baseY + target;
          entry.crateInner.scale.setScalar(1 + target * 0.5);
        }
      });

      // Flying produce projectiles arcing into the Harvest Basket
      if (this.projectiles.length) {
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
          const pr = this.projectiles[i];
          const p = Math.min(1, (now - pr.startedAt) / pr.duration);
          const ease = 1 - Math.pow(1 - p, 2);
          pr.mesh.position.lerpVectors(pr.start, pr.end, ease);
          pr.mesh.position.y += Math.sin(p * Math.PI) * 1.35;
          pr.mesh.rotation.y += 0.16;
          pr.mesh.rotation.x += 0.08;
          const sc = 0.88 - 0.34 * p;
          pr.mesh.scale.setScalar(sc);
          if (p >= 1) {
            this.scene.remove(pr.mesh);
            this.projectiles.splice(i, 1);
            this.basketBounce = 1;
          }
        }
        needsMore = true;
      }

      // Soft basket settle bounce on landing
      if (this.basketBounce > 0.01 && this.basketGroup) {
        this.basketBounce *= 0.82;
        const s = 1 + Math.sin(this.basketBounce * Math.PI) * 0.07;
        this.basketGroup.scale.set(s, 1 / Math.sqrt(s), s);
        needsMore = true;
      } else if (this.basketGroup && this.basketGroup.scale.y !== 1) {
        this.basketGroup.scale.set(1, 1, 1);
        this.basketBounce = 0;
      }

      this._renderOnce();
      if (this.slideAnim) this._projectTags();

      // Keep frame pacing clean without cluttering UI
      const renderMs = performance.now() - frameStart;
      if (renderMs > SLOW_FRAME_MS || (dt > SLOW_FRAME_MS && needsMore)) {
        this.slowFrames++;
      } else {
        this.slowFrames = Math.max(0, this.slowFrames - 1);
      }

      if (needsMore) this._requestLoop();
    }

    setVisible(visible) {
      this.isVisible = visible;
      if (visible) {
        this._onResize();
      } else if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    dispose() {
      this.isDisposed = true;
      if (this.rafId) cancelAnimationFrame(this.rafId);
      if (this._ro) this._ro.disconnect();
      window.removeEventListener('resize', this._onResize);
      window.removeEventListener('keydown', this._onKeyDown);
      this.canvas.removeEventListener('pointermove', this._onPointerMove);
      this.canvas.removeEventListener('pointerdown', this._onPointerDown);
      this.viewportEl.removeEventListener('pointerleave', this._onPointerLeave);
      this.canvas.removeEventListener('webglcontextlost', this._onContextLost);
      if (this.signTex) this.signTex.dispose();
      if (this.renderer) this.renderer.dispose();
    }

    _esc(s) {
      return String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
    }
  }

  window.EverCropFarmShop = {
    isWebGLSupported: testWebGLSupport,
    createScene(options) {
      return new FarmShopScene(options);
    }
  };
})();
