import * as THREE from 'three';
import { COMPARISON_CATEGORIES, ComparisonCategory, LAB_STAGES, LabStage } from '../../data/kazakhContent';
import { MaterialLibrary, createContactShadowPlane } from '../materials';
import { createComparisonPanelTexture, createLabScreenTexture } from '../screenTextures';
import { ZoneBuildResult } from './hubZone';

export interface LabZoneHandle extends ZoneBuildResult {
  setStage: (stage: LabStage) => void;
}

export function buildLabZone(mats: MaterialLibrary): LabZoneHandle {
  const group = new THREE.Group();
  const interactables: THREE.Object3D[] = [];
  const geoms: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const g = <T extends THREE.BufferGeometry>(geom: T): T => {
    geoms.push(geom);
    return geom;
  };
  const m = <T extends THREE.Material>(mat: T): T => {
    materials.push(mat);
    return mat;
  };

  let activeStage: LabStage = LAB_STAGES[0];

  const floor = new THREE.Mesh(g(new THREE.PlaneGeometry(36, 36)), mats.floorDark);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  // Sleek OLED Obsidian Lab Workbench with luminous cyan front bevel bar
  const bench = new THREE.Mesh(g(new THREE.BoxGeometry(7.0, 0.14, 3.7)), mats.spaceBlackAluminum);
  bench.position.y = 0.72;
  bench.receiveShadow = true;
  group.add(bench);

  const benchEdge = new THREE.Mesh(
    g(new THREE.BoxGeometry(6.98, 0.025, 0.03)),
    m(new THREE.MeshBasicMaterial({ color: 0x00d8ff }))
  );
  benchEdge.position.set(0, 0.72, 1.86);
  group.add(benchEdge);

  // Transparent Tempered Glass Showcase PC Housing with sleek dark corner posts
  const caseShell = new THREE.Mesh(g(new THREE.BoxGeometry(2.48, 2.08, 1.58)), mats.temperedGlass);
  caseShell.position.set(1.15, 1.84, -0.15);
  caseShell.renderOrder = 6;
  group.add(caseShell);

  [
    [-0.08, -0.93],
    [2.38, -0.93],
    [-0.08, 0.63],
    [2.38, 0.63],
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(g(new THREE.BoxGeometry(0.04, 2.08, 0.04)), mats.chromeTrim);
    post.position.set(px, 1.84, pz);
    group.add(post);
  });

  // High-Density PCB Motherboard Base inside transparent housing
  const mobo = new THREE.Mesh(g(new THREE.BoxGeometry(2.14, 0.08, 1.28)), mats.pcbDark);
  mobo.position.set(1.15, 1.05, -0.15);
  group.add(mobo);

  // Vivid OLED Emissive Accent Materials for Hardware Modules
  const makeHighlightMat = (accentHex: number) =>
    m(
      new THREE.MeshStandardMaterial({
        color: accentHex,
        metalness: 0.45,
        roughness: 0.2,
        emissive: accentHex,
        emissiveIntensity: 0.45,
      })
    );

  const nodeMats = {
    cpu: makeHighlightMat(0xff3b5c),
    ram: makeHighlightMat(0xffaa00),
    ssd: makeHighlightMat(0x00e676),
    gpu: makeHighlightMat(0x00a8ff),
    os: m(
      new THREE.MeshPhysicalMaterial({
        color: 0xa855f7,
        emissive: 0x9333ea,
        emissiveIntensity: 0.75,
        transparent: true,
        opacity: 0.46,
        roughness: 0.1,
        metalness: 0.3,
      })
    ),
    input: makeHighlightMat(0x00e5ff),
    monitor: makeHighlightMat(0x00f5d4),
  };

  // Crisp OLED high-contrast floating Kazakh hardware label sprite
  const makeLabelSprite = (text: string, accentHex: string) => {
    const canvas = document.createElement('canvas');
    canvas.width = 280;
    canvas.height = 68;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = 'rgba(2, 4, 10, 0.96)';
    ctx.beginPath();
    ctx.roundRect(4, 6, 272, 56, 12);
    ctx.fill();
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(text, 140, 43);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    textures.push(tex);
    const sp = new THREE.Sprite(m(new THREE.SpriteMaterial({ map: tex, transparent: true })));
    sp.scale.set(0.92, 0.22, 1);
    return sp;
  };

  // 1. CPU Module — Gold Socket + Stacked Multi-Fin Copper Heatsink + Luminous Crimson Core Ring
  const cpuPos = new THREE.Vector3(0.75, 1.24, -0.35);
  const cpuSocket = new THREE.Mesh(g(new THREE.BoxGeometry(0.5, 0.06, 0.5)), mats.goldPin);
  cpuSocket.position.set(cpuPos.x, cpuPos.y - 0.1, cpuPos.z);
  group.add(cpuSocket);
  const cpuDie = new THREE.Mesh(g(new THREE.BoxGeometry(0.42, 0.08, 0.42)), mats.spaceBlackAluminum);
  cpuDie.position.set(cpuPos.x, cpuPos.y - 0.03, cpuPos.z);
  group.add(cpuDie);
  const cpuGlowRing = new THREE.Mesh(g(new THREE.TorusGeometry(0.24, 0.02, 10, 32)), nodeMats.cpu);
  cpuGlowRing.rotation.x = Math.PI / 2;
  cpuGlowRing.position.set(cpuPos.x, cpuPos.y + 0.02, cpuPos.z);
  group.add(cpuGlowRing);
  for (let fin = 0; fin < 6; fin++) {
    const finMesh = new THREE.Mesh(g(new THREE.BoxGeometry(0.36, 0.18, 0.018)), mats.copperHeatsink);
    finMesh.position.set(cpuPos.x, cpuPos.y + 0.12, cpuPos.z - 0.15 + fin * 0.06);
    group.add(finMesh);
  }
  const cpuLabel = makeLabelSprite('CPU (Процессор)', '#ff3b5c');
  cpuLabel.position.set(cpuPos.x, cpuPos.y + 0.72, cpuPos.z);
  group.add(cpuLabel);

  // 2. RAM Bank — 4 Anodized Black DDR5 Sticks with Glowing Amber OLED Top Light Bars
  const ramPos = new THREE.Vector3(1.56, 1.26, -0.35);
  const ramGroup = new THREE.Group();
  ramGroup.position.copy(ramPos);
  for (let i = 0; i < 4; i++) {
    const stick = new THREE.Mesh(g(new THREE.BoxGeometry(0.042, 0.34, 0.56)), mats.spaceBlackAluminum);
    stick.position.x = -0.13 + i * 0.088;
    ramGroup.add(stick);
    const bar = new THREE.Mesh(g(new THREE.BoxGeometry(0.046, 0.048, 0.56)), nodeMats.ram);
    bar.position.set(-0.13 + i * 0.088, 0.19, 0);
    ramGroup.add(bar);
  }
  group.add(ramGroup);
  const ramLabel = makeLabelSprite('RAM (Жедел жад)', '#ffaa00');
  ramLabel.position.set(ramPos.x, ramPos.y + 0.44, ramPos.z);
  group.add(ramLabel);

  // 3. NVMe SSD Module — Brushed Aluminum Heatsink + Gold Pins + Glowing Emerald Bus Bar
  const ssdPos = new THREE.Vector3(1.66, 1.16, 0.24);
  const ssdMesh = new THREE.Mesh(g(new THREE.BoxGeometry(0.58, 0.1, 0.24)), mats.brushedAluminum);
  ssdMesh.position.copy(ssdPos);
  group.add(ssdMesh);
  const ssdGlow = new THREE.Mesh(g(new THREE.BoxGeometry(0.5, 0.03, 0.06)), nodeMats.ssd);
  ssdGlow.position.set(ssdPos.x, ssdPos.y + 0.06, ssdPos.z);
  group.add(ssdGlow);
  const ssdLabel = makeLabelSprite('NVMe SSD', '#00e676');
  ssdLabel.position.set(ssdPos.x, ssdPos.y + 0.3, ssdPos.z);
  group.add(ssdLabel);

  // 4. GPU Module — Gunmetal Dual-Fan Graphics Card with Spinning Fans & Glowing Electric-Blue Strip
  const gpuPos = new THREE.Vector3(0.65, 1.32, 0.22);
  const gpuMesh = new THREE.Mesh(g(new THREE.BoxGeometry(1.12, 0.32, 0.34)), mats.spaceBlackAluminum);
  gpuMesh.position.copy(gpuPos);
  group.add(gpuMesh);
  const gpuBack = new THREE.Mesh(g(new THREE.BoxGeometry(1.12, 0.026, 0.34)), mats.brushedAluminum);
  gpuBack.position.set(gpuPos.x, gpuPos.y + 0.17, gpuPos.z);
  group.add(gpuBack);
  const gpuAccent = new THREE.Mesh(g(new THREE.BoxGeometry(0.96, 0.04, 0.025)), nodeMats.gpu);
  gpuAccent.position.set(gpuPos.x, gpuPos.y + 0.11, gpuPos.z + 0.175);
  group.add(gpuAccent);
  const labGpuFans: THREE.Group[] = [];
  [-0.28, 0.28].forEach((fx) => {
    const fWrap = new THREE.Group();
    fWrap.position.set(gpuPos.x + fx, gpuPos.y - 0.02, gpuPos.z + 0.175);
    const ring = new THREE.Mesh(g(new THREE.TorusGeometry(0.115, 0.015, 8, 22)), nodeMats.gpu);
    fWrap.add(ring);
    for (let b = 0; b < 3; b++) {
      const bl = new THREE.Mesh(g(new THREE.BoxGeometry(0.18, 0.028, 0.014)), mats.chromeTrim);
      bl.rotation.z = (b * Math.PI) / 3;
      fWrap.add(bl);
    }
    group.add(fWrap);
    labGpuFans.push(fWrap);
  });
  const gpuLabel = makeLabelSprite('GPU (Графика)', '#00a8ff');
  gpuLabel.position.set(gpuPos.x - 0.12, gpuPos.y + 0.32, gpuPos.z + 0.14);
  group.add(gpuLabel);

  // 5. Floating Holographic OS Kernel Layer hovering above Motherboard
  const osPos = new THREE.Vector3(1.15, 2.3, -0.15);
  const osGroup = new THREE.Group();
  osGroup.position.copy(osPos);
  const osPlate = new THREE.Mesh(g(new THREE.BoxGeometry(1.86, 0.055, 1.08)), nodeMats.os);
  osGroup.add(osPlate);
  const osFrame = new THREE.Mesh(
    g(new THREE.BoxGeometry(1.9, 0.075, 1.12)),
    m(new THREE.MeshBasicMaterial({ color: 0xc084fc, wireframe: true, transparent: true, opacity: 0.65 }))
  );
  osGroup.add(osFrame);
  group.add(osGroup);
  const osLabel = makeLabelSprite('ОЖ ядросы (OS)', '#c084fc');
  osLabel.position.set(osPos.x, osPos.y + 0.28, osPos.z);
  group.add(osLabel);

  // 6. High-Contrast OLED Lab Monitor displaying Live Stage Canvas
  const monitorPos = new THREE.Vector3(-1.75, 1.9, -0.2);
  const monFrame = new THREE.Mesh(g(new THREE.BoxGeometry(2.4, 1.42, 0.08)), mats.darkChassis);
  monFrame.position.copy(monitorPos);
  monFrame.rotation.y = 0.25;
  group.add(monFrame);
  const monStand = new THREE.Mesh(g(new THREE.BoxGeometry(0.22, 0.64, 0.12)), mats.brushedAluminum);
  monStand.position.set(-1.75, 1.06, -0.28);
  group.add(monStand);

  let labScreenTex = createLabScreenTexture(activeStage);
  textures.push(labScreenTex);
  const labScreenMat = m(new THREE.MeshBasicMaterial({ map: labScreenTex }));
  const monScreen = new THREE.Mesh(g(new THREE.PlaneGeometry(2.28, 1.3)), labScreenMat);
  monScreen.position.set(-1.73, 1.9, -0.15);
  monScreen.rotation.y = 0.25;
  group.add(monScreen);

  // 7. Input Devices (Obsidian Keyboard & Mouse with glowing cyan OLED underglow)
  const inputPos = new THREE.Vector3(-1.55, 0.85, 0.95);
  const kbMesh = new THREE.Mesh(g(new THREE.BoxGeometry(1.26, 0.06, 0.44)), mats.spaceBlackAluminum);
  kbMesh.position.copy(inputPos);
  group.add(kbMesh);
  const kbAccent = new THREE.Mesh(g(new THREE.BoxGeometry(1.22, 0.02, 0.4)), nodeMats.input);
  kbAccent.position.set(inputPos.x, inputPos.y + 0.036, inputPos.z);
  group.add(kbAccent);
  const mouseMesh = new THREE.Mesh(g(new THREE.CapsuleGeometry(0.08, 0.14, 8, 16)), mats.matteBlackPlastic);
  mouseMesh.rotation.x = Math.PI / 2;
  mouseMesh.scale.set(1, 1, 0.55);
  mouseMesh.position.set(-0.68, 0.86, 0.95);
  group.add(mouseMesh);
  const mouseAccent = new THREE.Mesh(g(new THREE.BoxGeometry(0.03, 0.025, 0.12)), nodeMats.input);
  mouseAccent.position.set(-0.68, 0.89, 0.95);
  group.add(mouseAccent);

  // Bus Node lookup map
  const nodePositions: Record<string, THREE.Vector3> = {
    input: inputPos,
    os: osPos,
    ssd: ssdPos,
    ram: ramPos,
    cpu: cpuPos,
    gpu: gpuPos,
    monitor: monitorPos,
  };

  const busPairs: [string, string][] = [
    ['input', 'os'],
    ['os', 'ssd'],
    ['ssd', 'ram'],
    ['ram', 'cpu'],
    ['cpu', 'gpu'],
    ['gpu', 'monitor'],
  ];
  const busCurves = new Map<string, THREE.CatmullRomCurve3>();
  busPairs.forEach(([a, b]) => {
    const pA = nodePositions[a];
    const pB = nodePositions[b];
    const mid = pA.clone().lerp(pB, 0.5);
    mid.y += 0.36;
    const curve = new THREE.CatmullRomCurve3([pA.clone(), mid, pB.clone()]);
    busCurves.set(`${a}-${b}`, curve);

    const wire = new THREE.Mesh(
      g(new THREE.TubeGeometry(curve, 22, 0.018, 8, false)),
      m(new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.32 }))
    );
    group.add(wire);
  });

  // Animated Glowing OLED Data Packets (white core + additive colored halo)
  const activePacketHaloMat = m(
    new THREE.MeshBasicMaterial({
      color: 0x00e5ff,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const activePackets: THREE.Group[] = [];
  const pktCoreGeom = g(new THREE.SphereGeometry(0.065, 12, 12));
  const pktHaloGeom = g(new THREE.SphereGeometry(0.13, 12, 12));
  const whiteMat = m(new THREE.MeshBasicMaterial({ color: 0xffffff }));
  for (let i = 0; i < 4; i++) {
    const pktWrap = new THREE.Group();
    pktWrap.add(new THREE.Mesh(pktCoreGeom, whiteMat));
    pktWrap.add(new THREE.Mesh(pktHaloGeom, activePacketHaloMat));
    group.add(pktWrap);
    activePackets.push(pktWrap);
  }

  const syncStageVisuals = () => {
    const nextTex = createLabScreenTexture(activeStage);
    textures.push(nextTex);
    labScreenMat.map = nextTex;
    labScreenMat.needsUpdate = true;
    activePacketHaloMat.color.set(activeStage.busColor);
  };

  group.add(createContactShadowPlane(mats.contactShadowTexture, 3.9, 0.02));

  return {
    group,
    interactables,
    setStage: (stage) => {
      activeStage = stage;
      syncStageVisuals();
    },
    update: (dt, elapsed) => {
      osGroup.position.y = 2.3 + Math.sin(elapsed * 1.8) * 0.05;

      labGpuFans.forEach((f) => {
        f.rotation.z += dt * 9;
      });

      const pulse = 0.75 + Math.sin(elapsed * 5.2) * 0.35;
      (Object.keys(nodeMats) as Array<keyof typeof nodeMats>).forEach((key) => {
        const isActive = activeStage.activeComponent === key;
        const isSec = activeStage.secondaryComponent === key;
        nodeMats[key].emissiveIntensity = isActive ? 1.85 * pulse : isSec ? 0.85 : 0.25;
      });

      const key = `${activeStage.fromNode}-${activeStage.toNode}`;
      const curve = busCurves.get(key) ?? busCurves.get('gpu-monitor')!;
      activePackets.forEach((pkt, idx) => {
        const t = (elapsed * 0.65 + idx * 0.25) % 1;
        curve.getPointAt(t, pkt.position);
      });
    },
    dispose: () => {
      geoms.forEach((item) => item.dispose());
      materials.forEach((item) => item.dispose());
      textures.forEach((item) => item.dispose());
    },
  };
}

export interface CompareZoneHandle extends ZoneBuildResult {
  setCategory: (category: ComparisonCategory) => void;
}

export function buildCompareZone(mats: MaterialLibrary): CompareZoneHandle {
  const group = new THREE.Group();
  const interactables: THREE.Object3D[] = [];
  const geoms: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const g = <T extends THREE.BufferGeometry>(geom: T): T => {
    geoms.push(geom);
    return geom;
  };
  const m = <T extends THREE.Material>(mat: T): T => {
    materials.push(mat);
    return mat;
  };

  const floor = new THREE.Mesh(g(new THREE.PlaneGeometry(40, 40)), mats.floorDark);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  const stations: {
    key: 'linux' | 'windows' | 'macos' | 'android';
    label: string;
    colorHex: string;
    colorInt: number;
    x: number;
    z: number;
    rotY: number;
  }[] = [
    { key: 'linux', label: 'Linux', colorHex: '#00e676', colorInt: 0x00e676, x: -4.8, z: -0.2, rotY: 0.26 },
    { key: 'windows', label: 'Windows', colorHex: '#00a8ff', colorInt: 0x00a8ff, x: -1.65, z: -1.35, rotY: 0.08 },
    { key: 'macos', label: 'macOS', colorHex: '#e2f1ff', colorInt: 0xdbeafe, x: 1.65, z: -1.35, rotY: -0.08 },
    { key: 'android', label: 'Android', colorHex: '#00f5d4', colorInt: 0x00f5d4, x: 4.8, z: -0.2, rotY: -0.26 },
  ];

  const panelMats: Record<string, THREE.MeshBasicMaterial> = {};
  const metricBars: Record<string, { mesh: THREE.Mesh; targetScaleY: number }> = {};
  const stationModels: THREE.Object3D[] = [];

  const initialCat = COMPARISON_CATEGORIES[0];

  stations.forEach((st) => {
    const stGroup = new THREE.Group();
    stGroup.position.set(st.x, 0, st.z);
    stGroup.rotation.y = st.rotY;

    // Stepped Obsidian Podium + Vivid OLED Ring
    const base = new THREE.Mesh(g(new THREE.CylinderGeometry(1.2, 1.36, 0.28, 44)), mats.spaceBlackAluminum);
    base.position.y = 0.14;
    stGroup.add(base);

    const accentMat = m(
      new THREE.MeshStandardMaterial({
        color: st.colorInt,
        emissive: st.colorInt,
        emissiveIntensity: 1.45,
        roughness: 0.18,
      })
    );

    const ring = new THREE.Mesh(g(new THREE.TorusGeometry(1.22, 0.025, 10, 48)), accentMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.285;
    stGroup.add(ring);

    // 3D Glowing Metric Column behind hardware
    const barMesh = new THREE.Mesh(g(new THREE.BoxGeometry(0.26, 1.0, 0.26)), accentMat);
    barMesh.position.set(0.95, 0.78, -0.4);
    stGroup.add(barMesh);
    metricBars[st.key] = { mesh: barMesh, targetScaleY: initialCat.values[st.key].score / 45 };

    // Detailed Signature Miniature Hardware Prop
    const prop = new THREE.Group();
    prop.position.set(0, 0.98, 0.16);
    if (st.key === 'linux') {
      prop.add(new THREE.Mesh(g(new THREE.BoxGeometry(0.76, 1.28, 0.66)), mats.serverPerforated));
      for (let b = 0; b < 5; b++) {
        const led = new THREE.Mesh(g(new THREE.BoxGeometry(0.48, 0.04, 0.03)), accentMat);
        led.position.set(0, -0.45 + b * 0.22, 0.34);
        prop.add(led);
      }
    } else if (st.key === 'windows') {
      prop.add(new THREE.Mesh(g(new THREE.BoxGeometry(0.6, 1.12, 0.94)), mats.darkChassis));
      const glass = new THREE.Mesh(g(new THREE.BoxGeometry(0.03, 0.98, 0.82)), mats.temperedGlass);
      glass.position.x = 0.31;
      prop.add(glass);
      const gpuBar = new THREE.Mesh(
        g(new THREE.BoxGeometry(0.32, 0.12, 0.62)),
        m(new THREE.MeshBasicMaterial({ color: 0x00ff88 }))
      );
      gpuBar.position.set(0.08, -0.12, 0);
      prop.add(gpuBar);
      for (let f = 0; f < 3; f++) {
        const fRing = new THREE.Mesh(g(new THREE.TorusGeometry(0.12, 0.016, 8, 20)), accentMat);
        fRing.position.set(0, -0.3 + f * 0.3, 0.48);
        prop.add(fRing);
      }
    } else if (st.key === 'macos') {
      const b = new THREE.Mesh(g(new THREE.BoxGeometry(1.12, 0.055, 0.76)), mats.brushedAluminum);
      b.position.y = -0.34;
      prop.add(b);
      const l = new THREE.Mesh(g(new THREE.BoxGeometry(1.12, 0.74, 0.04)), mats.brushedAluminum);
      l.position.set(0, 0.04, -0.36);
      l.rotation.x = -0.2;
      prop.add(l);
      const s = new THREE.Mesh(
        g(new THREE.PlaneGeometry(1.02, 0.64)),
        m(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }))
      );
      s.position.set(0, 0.04, -0.335);
      s.rotation.x = -0.2;
      prop.add(s);
    } else {
      prop.add(new THREE.Mesh(g(new THREE.BoxGeometry(0.58, 1.18, 0.085)), mats.anodizedTitanium));
      const scr = new THREE.Mesh(g(new THREE.PlaneGeometry(0.52, 1.1)), accentMat);
      scr.position.z = 0.046;
      prop.add(scr);
    }
    stGroup.add(prop);
    stationModels.push(prop);

    // Sleek Obsidian Backing + Floating OLED Kazakh Comparison Board
    const tex = createComparisonPanelTexture(st.label, st.colorHex, initialCat, st.key);
    textures.push(tex);
    const pMat = m(new THREE.MeshBasicMaterial({ map: tex }));
    panelMats[st.key] = pMat;

    const boardBack = new THREE.Mesh(g(new THREE.BoxGeometry(2.82, 2.12, 0.05)), mats.spaceBlackAluminum);
    boardBack.position.set(0, 3.08, -0.28);
    stGroup.add(boardBack);

    const board = new THREE.Mesh(g(new THREE.PlaneGeometry(2.76, 2.06)), pMat);
    board.position.set(0, 3.08, -0.25);
    stGroup.add(board);

    stGroup.userData.interactive = { action: 'zone', id: st.key };
    stGroup.traverse((c) => {
      if ((c as THREE.Mesh).isMesh) c.userData.interactive = { action: 'zone', id: st.key };
    });
    interactables.push(stGroup);

    group.add(stGroup);
  });

  return {
    group,
    interactables,
    setCategory: (category) => {
      stations.forEach((st) => {
        const nextTex = createComparisonPanelTexture(st.label, st.colorHex, category, st.key);
        textures.push(nextTex);
        panelMats[st.key].map = nextTex;
        panelMats[st.key].needsUpdate = true;
        metricBars[st.key].targetScaleY = category.values[st.key].score / 45;
      });
    },
    update: (dt, elapsed) => {
      const k = 1 - Math.exp(-6 * dt);
      stationModels.forEach((sm, idx) => {
        sm.rotation.y = elapsed * 0.42 + idx * 0.6;
      });
      Object.values(metricBars).forEach((bar) => {
        bar.mesh.scale.y += (bar.targetScaleY - bar.mesh.scale.y) * k;
        bar.mesh.position.y = 0.28 + bar.mesh.scale.y * 0.5;
      });
    },
    dispose: () => {
      geoms.forEach((item) => item.dispose());
      materials.forEach((item) => item.dispose());
      textures.forEach((item) => item.dispose());
    },
  };
}
