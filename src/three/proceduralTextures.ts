import * as THREE from 'three';

function makeCanvas(size = 256) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return { canvas, ctx };
}

export interface ProceduralTextureSet {
  oasisGrass: THREE.CanvasTexture;
  diquesWater: THREE.CanvasTexture;
  secanoSand: THREE.CanvasTexture;
  cordilleraSnow: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  skyBackdrop: THREE.CanvasTexture;
  dispose: () => void;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  // 1. Oasis Esmeralda grass texture
  const g = makeCanvas(256);
  g.ctx.fillStyle = '#34D399';
  g.ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 160; i++) {
    g.ctx.fillStyle = i % 2 === 0 ? '#10B981' : '#6EE7B7';
    const x = (i * 53) % 256;
    const y = (i * 97) % 256;
    g.ctx.beginPath();
    g.ctx.arc(x, y, 4 + (i % 5), 0, Math.PI * 2);
    g.ctx.fill();
  }
  const oasisGrass = new THREE.CanvasTexture(g.canvas);
  oasisGrass.colorSpace = THREE.SRGBColorSpace;
  oasisGrass.wrapS = oasisGrass.wrapT = THREE.RepeatWrapping;
  oasisGrass.repeat.set(5, 5);
  oasisGrass.anisotropy = maxAnisotropy;

  // 2. Diques Flotantes water/stone ripple texture
  const w = makeCanvas(256);
  w.ctx.fillStyle = '#38BDF8';
  w.ctx.fillRect(0, 0, 256, 256);
  w.ctx.strokeStyle = 'rgba(255,255,255,0.32)';
  w.ctx.lineWidth = 4;
  for (let y = 16; y < 256; y += 32) {
    w.ctx.beginPath();
    for (let x = 0; x <= 256; x += 16) {
      const yy = y + Math.sin((x / 256) * Math.PI * 4) * 5;
      if (x === 0) w.ctx.moveTo(x, yy);
      else w.ctx.lineTo(x, yy);
    }
    w.ctx.stroke();
  }
  const diquesWater = new THREE.CanvasTexture(w.canvas);
  diquesWater.colorSpace = THREE.SRGBColorSpace;
  diquesWater.wrapS = diquesWater.wrapT = THREE.RepeatWrapping;
  diquesWater.repeat.set(4, 4);
  diquesWater.anisotropy = maxAnisotropy;

  // 3. Desierto del Secano warm ochre ripple texture
  const s = makeCanvas(256);
  s.ctx.fillStyle = '#FBBF24';
  s.ctx.fillRect(0, 0, 256, 256);
  s.ctx.strokeStyle = '#F59E0B';
  s.ctx.lineWidth = 6;
  for (let y = 20; y < 256; y += 36) {
    s.ctx.beginPath();
    for (let x = 0; x <= 256; x += 16) {
      const yy = y + Math.cos((x / 256) * Math.PI * 2) * 7;
      if (x === 0) s.ctx.moveTo(x, yy);
      else s.ctx.lineTo(x, yy);
    }
    s.ctx.stroke();
  }
  const secanoSand = new THREE.CanvasTexture(s.canvas);
  secanoSand.colorSpace = THREE.SRGBColorSpace;
  secanoSand.wrapS = secanoSand.wrapT = THREE.RepeatWrapping;
  secanoSand.repeat.set(4, 4);
  secanoSand.anisotropy = maxAnisotropy;

  // 4. Cordillera de Cristal snow/ice texture
  const c = makeCanvas(256);
  c.ctx.fillStyle = '#F1F5F9';
  c.ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i++) {
    c.ctx.fillStyle = i % 2 === 0 ? '#E0F2FE' : '#CBD5E1';
    const x = (i * 71) % 256;
    const y = (i * 43) % 256;
    c.ctx.fillRect(x, y, 14, 14);
  }
  const cordilleraSnow = new THREE.CanvasTexture(c.canvas);
  cordilleraSnow.colorSpace = THREE.SRGBColorSpace;
  cordilleraSnow.wrapS = cordilleraSnow.wrapT = THREE.RepeatWrapping;
  cordilleraSnow.repeat.set(4, 4);
  cordilleraSnow.anisotropy = maxAnisotropy;

  // 5. Soft radial contact shadow
  const sh = makeCanvas(128);
  const grad = sh.ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.45)');
  grad.addColorStop(0.6, 'rgba(15, 23, 42, 0.16)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  sh.ctx.fillStyle = grad;
  sh.ctx.fillRect(0, 0, 128, 128);
  const contactShadow = new THREE.CanvasTexture(sh.canvas);
  contactShadow.colorSpace = THREE.SRGBColorSpace;

  // 6. Luminous Mendoza sky gradient backdrop
  const sk = makeCanvas(512);
  const skyGrad = sk.ctx.createLinearGradient(0, 0, 0, 512);
  skyGrad.addColorStop(0, '#38BDF8');
  skyGrad.addColorStop(0.45, '#7DD3FC');
  skyGrad.addColorStop(0.82, '#E0F2FE');
  skyGrad.addColorStop(1, '#FEF9C3');
  sk.ctx.fillStyle = skyGrad;
  sk.ctx.fillRect(0, 0, 512, 512);
  const skyBackdrop = new THREE.CanvasTexture(sk.canvas);
  skyBackdrop.colorSpace = THREE.SRGBColorSpace;

  return {
    oasisGrass,
    diquesWater,
    secanoSand,
    cordilleraSnow,
    contactShadow,
    skyBackdrop,
    dispose: () => {
      oasisGrass.dispose();
      diquesWater.dispose();
      secanoSand.dispose();
      cordilleraSnow.dispose();
      contactShadow.dispose();
      skyBackdrop.dispose();
    },
  };
}
