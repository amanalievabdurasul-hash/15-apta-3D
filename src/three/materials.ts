import * as THREE from 'three';

export interface MaterialLibrary {
  brushedAluminum: THREE.MeshPhysicalMaterial;
  spaceBlackAluminum: THREE.MeshPhysicalMaterial;
  anodizedTitanium: THREE.MeshPhysicalMaterial;
  darkChassis: THREE.MeshStandardMaterial;
  matteBlackPlastic: THREE.MeshStandardMaterial;
  copperHeatsink: THREE.MeshPhysicalMaterial;
  goldPin: THREE.MeshPhysicalMaterial;
  pcbDark: THREE.MeshStandardMaterial;
  pcbGreen: THREE.MeshStandardMaterial;
  serverPerforated: THREE.MeshStandardMaterial;
  temperedGlass: THREE.MeshPhysicalMaterial;
  cameraLensGlass: THREE.MeshPhysicalMaterial;
  floorDark: THREE.MeshStandardMaterial;
  floorStudioLight: THREE.MeshStandardMaterial;
  chromeTrim: THREE.MeshPhysicalMaterial;
  contactShadowTexture: THREE.CanvasTexture;
  dispose: () => void;
}

function createBrushedMetalBump(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y++) {
    const shade = 110 + Math.floor(Math.sin(y * 1.9) * 18 + ((y * 41) % 24));
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(0, y, 256, 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

function createPcbTexture(baseHex: string, traceHex: string, accentHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Dense multi-layer circuit trace buses
  ctx.strokeStyle = traceHex;
  ctx.lineWidth = 2;
  for (let i = 0; i < 64; i++) {
    const x = 10 + ((i * 23) % 490);
    const y = 10 + ((i * 37) % 490);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 42, y);
    ctx.lineTo(x + 62, y + 20);
    ctx.lineTo(x + 128, y + 20);
    ctx.stroke();

    ctx.fillStyle = '#eab308';
    ctx.beginPath();
    ctx.arc(x, y, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Highlighted high-speed PCIe / power rails
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 1.5;
  for (let lane = 0; lane < 12; lane++) {
    const lx = 48 + lane * 8;
    ctx.beginPath();
    ctx.moveTo(lx, 30);
    ctx.lineTo(lx, 260);
    ctx.lineTo(lx + 40, 300);
    ctx.lineTo(lx + 40, 480);
    ctx.stroke();
  }

  // Micro SMD resistors, capacitors, and IC packages
  for (let r = 0; r < 16; r++) {
    for (let c = 0; c < 16; c++) {
      if ((r + c) % 3 === 0) {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(18 + c * 30, 18 + r * 30, 10, 5);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(18 + c * 30, 18 + r * 30, 2, 5);
        ctx.fillRect(26 + c * 30, 18 + r * 30, 2, 5);
      } else if ((r * c) % 7 === 1) {
        ctx.fillStyle = '#182032';
        ctx.fillRect(16 + c * 30, 16 + r * 30, 14, 14);
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1;
        ctx.strokeRect(16 + c * 30, 16 + r * 30, 14, 14);
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createPerforatedTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0e131c';
  ctx.fillRect(0, 0, 256, 256);

  // Metallic hex-mesh highlights + deep black intake holes
  for (let y = 7; y < 256; y += 12) {
    for (let x = 7; x < 256; x += 12) {
      const offset = (Math.floor(y / 12) % 2) * 6;
      ctx.fillStyle = '#1e2736';
      ctx.beginPath();
      ctx.arc(x + offset, y + 1, 4.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#020306';
      ctx.beginPath();
      ctx.arc(x + offset, y, 3.7, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 7);
  return tex;
}

function createFloorGridTexture(dark: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  // True OLED deep obsidian architectural stone/basalt base
  ctx.fillStyle = dark ? '#03050a' : '#0b0f18';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle metallic architectural tile bevels
  ctx.strokeStyle = dark ? 'rgba(56, 189, 248, 0.14)' : 'rgba(203, 213, 225, 0.16)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 512; i += 128) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  // Fine secondary sub-grid hairlines
  ctx.strokeStyle = dark ? 'rgba(148, 163, 184, 0.04)' : 'rgba(226, 232, 240, 0.06)';
  ctx.lineWidth = 1;
  for (let i = 64; i < 512; i += 128) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  // Micro basalt mineral grain
  ctx.fillStyle = dark ? 'rgba(255,255,255,0.014)' : 'rgba(255,255,255,0.022)';
  for (let i = 0; i < 700; i++) {
    const x = (i * 97) % 512;
    const y = (i * 193) % 512;
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(18, 18);
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 122);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.88)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.48)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createMaterialLibrary(
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean
): MaterialLibrary {
  const maxAniso = isSoftwareGl ? 1 : Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const brushedBump = createBrushedMetalBump();
  const pcbDarkTex = createPcbTexture('#060b14', '#163554', '#00b4ff');
  const pcbGreenTex = createPcbTexture('#07351e', '#10b981', '#34d399');
  const perfTex = createPerforatedTexture();
  const floorDarkTex = createFloorGridTexture(true);
  const floorLightTex = createFloorGridTexture(false);
  const contactShadowTexture = createContactShadowTexture();

  [pcbDarkTex, pcbGreenTex, perfTex, floorDarkTex, floorLightTex].forEach((t) => {
    t.anisotropy = maxAniso;
  });

  const brushedAluminum = new THREE.MeshPhysicalMaterial({
    color: 0xdce4ef,
    metalness: 0.94,
    roughness: 0.2,
    bumpMap: brushedBump,
    bumpScale: 0.005,
    anisotropy: isSoftwareGl ? 0 : 0.7,
    clearcoat: 0.28,
    envMapIntensity: 1.4,
  });

  const spaceBlackAluminum = new THREE.MeshPhysicalMaterial({
    color: 0x0b0f18,
    metalness: 0.86,
    roughness: 0.28,
    bumpMap: brushedBump,
    bumpScale: 0.004,
    clearcoat: 0.25,
    envMapIntensity: 0.82,
  });

  const anodizedTitanium = new THREE.MeshPhysicalMaterial({
    color: 0x7c7b76,
    metalness: 0.92,
    roughness: 0.22,
    bumpMap: brushedBump,
    bumpScale: 0.005,
    clearcoat: 0.3,
    envMapIntensity: 1.45,
  });

  const darkChassis = new THREE.MeshStandardMaterial({
    color: 0x0b0f17,
    metalness: 0.72,
    roughness: 0.36,
    envMapIntensity: 1.2,
  });

  const matteBlackPlastic = new THREE.MeshStandardMaterial({
    color: 0x06080d,
    metalness: 0.14,
    roughness: 0.68,
    envMapIntensity: 0.7,
  });

  const copperHeatsink = new THREE.MeshPhysicalMaterial({
    color: 0xe67c3b,
    metalness: 0.96,
    roughness: 0.2,
    clearcoat: 0.25,
    envMapIntensity: 1.5,
  });

  const goldPin = new THREE.MeshPhysicalMaterial({
    color: 0xffc83d,
    metalness: 0.98,
    roughness: 0.16,
    clearcoat: 0.3,
    envMapIntensity: 1.5,
  });

  const pcbDark = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: pcbDarkTex,
    metalness: 0.35,
    roughness: 0.38,
    envMapIntensity: 1.15,
  });

  const pcbGreen = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: pcbGreenTex,
    metalness: 0.32,
    roughness: 0.36,
    envMapIntensity: 1.1,
  });

  const serverPerforated = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: perfTex,
    metalness: 0.78,
    roughness: 0.36,
    envMapIntensity: 1.15,
  });

  const temperedGlass = new THREE.MeshPhysicalMaterial({
    color: 0x8be2ff,
    metalness: 0.06,
    roughness: 0.04,
    transmission: isSoftwareGl ? 0 : 0.84,
    transparent: true,
    opacity: isSoftwareGl ? 0.2 : 0.94,
    ior: 1.54,
    thickness: 0.22,
    clearcoat: 1.0,
    depthWrite: false,
    envMapIntensity: 1.6,
  });

  const cameraLensGlass = new THREE.MeshPhysicalMaterial({
    color: 0x04122b,
    metalness: 0.2,
    roughness: 0.02,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    iridescence: isSoftwareGl ? 0 : 0.9,
    iridescenceIOR: 1.45,
    envMapIntensity: 2.0,
  });

  // Deep OLED obsidian basalt floor: low envMapIntensity avoids bright white RoomEnvironment washout while keeping saturated point-light reflections
  const floorDark = new THREE.MeshStandardMaterial({
    color: 0x1b2436,
    map: floorDarkTex,
    metalness: 0.16,
    roughness: 0.52,
    envMapIntensity: 0.12,
  });

  const floorStudioLight = new THREE.MeshStandardMaterial({
    color: 0x2c384e,
    map: floorLightTex,
    metalness: 0.2,
    roughness: 0.46,
    envMapIntensity: 0.2,
  });

  const chromeTrim = new THREE.MeshPhysicalMaterial({
    color: 0xf4f8ff,
    metalness: 0.99,
    roughness: 0.07,
    clearcoat: 0.7,
    envMapIntensity: 1.75,
  });

  const allMaterials = [
    brushedAluminum,
    spaceBlackAluminum,
    anodizedTitanium,
    darkChassis,
    matteBlackPlastic,
    copperHeatsink,
    goldPin,
    pcbDark,
    pcbGreen,
    serverPerforated,
    temperedGlass,
    cameraLensGlass,
    floorDark,
    floorStudioLight,
    chromeTrim,
  ];
  const allTextures = [
    brushedBump,
    pcbDarkTex,
    pcbGreenTex,
    perfTex,
    floorDarkTex,
    floorLightTex,
    contactShadowTexture,
  ];

  return {
    brushedAluminum,
    spaceBlackAluminum,
    anodizedTitanium,
    darkChassis,
    matteBlackPlastic,
    copperHeatsink,
    goldPin,
    pcbDark,
    pcbGreen,
    serverPerforated,
    temperedGlass,
    cameraLensGlass,
    floorDark,
    floorStudioLight,
    chromeTrim,
    contactShadowTexture,
    dispose: () => {
      allMaterials.forEach((m) => m.dispose());
      allTextures.forEach((t) => t.dispose());
    },
  };
}

export function createContactShadowPlane(
  texture: THREE.CanvasTexture,
  radius: number,
  y = 0.015
): THREE.Mesh {
  const mat = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = y;
  mesh.renderOrder = 1;
  return mesh;
}
