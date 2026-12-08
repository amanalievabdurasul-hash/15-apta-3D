import * as THREE from 'three';
import { MaterialLibrary, createContactShadowPlane } from '../materials';
import { WindowsScreenMode, createWindowsScreenTexture } from '../screenTextures';
import { ZoneBuildResult } from './hubZone';

export type WindowsDeviceFocus = 'gaming-pc' | 'workstation' | 'laptop' | 'aio';

export interface WindowsZoneHandle extends ZoneBuildResult {
  setExplode: (amount: number) => void;
  setCaseOpen: (open: boolean) => void;
  setScreenMode: (mode: WindowsScreenMode) => void;
  setDeviceFocus: (device: WindowsDeviceFocus) => void;
}

export function buildWindowsZone(mats: MaterialLibrary): WindowsZoneHandle {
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

  let targetExplode = 0;
  let currentExplode = 0;
  let targetCaseOpen = 0;
  let currentCaseOpen = 0;

  const markClickable = (obj: THREE.Object3D, id: string) => {
    obj.userData.interactive = { action: 'inspect', id };
    obj.traverse((c) => {
      if ((c as THREE.Mesh).isMesh) c.userData.interactive = { action: 'inspect', id };
    });
    interactables.push(obj);
  };

  // OLED Obsidian Showroom Floor & Luminous Sapphire Architectural Plinth
  const floor = new THREE.Mesh(g(new THREE.PlaneGeometry(36, 36)), mats.floorDark);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  const plinth = new THREE.Mesh(g(new THREE.CylinderGeometry(4.25, 4.58, 0.16, 64)), mats.spaceBlackAluminum);
  plinth.position.y = 0.08;
  plinth.receiveShadow = true;
  group.add(plinth);

  const accentBlueMat = m(
    new THREE.MeshStandardMaterial({
      color: 0x0077ff,
      emissive: 0x0055ff,
      emissiveIntensity: 0.95,
      roughness: 0.18,
    })
  );
  const accentCyanMat = m(
    new THREE.MeshStandardMaterial({
      color: 0x00d8ff,
      emissive: 0x0099ff,
      emissiveIntensity: 0.95,
      roughness: 0.18,
    })
  );
  const accentEmeraldMat = m(
    new THREE.MeshStandardMaterial({
      color: 0x00e676,
      emissive: 0x00b84d,
      emissiveIntensity: 0.95,
      roughness: 0.18,
    })
  );
  const accentVioletMat = m(
    new THREE.MeshStandardMaterial({
      color: 0x9333ea,
      emissive: 0x6d28d9,
      emissiveIntensity: 0.95,
      roughness: 0.18,
    })
  );
  const accentMagentaMat = m(
    new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: 0xd91046,
      emissiveIntensity: 0.95,
      roughness: 0.18,
    })
  );

  // Luminous OLED sapphire rim ring around showroom plinth
  const plinthRim = new THREE.Mesh(g(new THREE.TorusGeometry(4.32, 0.028, 12, 84)), accentCyanMat);
  plinthRim.rotation.x = Math.PI / 2;
  plinthRim.position.y = 0.16;
  group.add(plinthRim);

  // Live Windows Screen Material shared across Monitor / Laptop / AIO
  let currentScreenTex = createWindowsScreenTexture('desktop');
  textures.push(currentScreenTex);
  const winScreenMat = m(new THREE.MeshBasicMaterial({ map: currentScreenTex }));

  const fansZ: THREE.Object3D[] = [];
  const fansY: THREE.Object3D[] = [];

  // Helper to build a realistic 4-blade illuminated axial fan
  const buildRgbFan = (radius: number, ringMat: THREE.Material): { wrap: THREE.Group; rotor: THREE.Group } => {
    const wrap = new THREE.Group();
    const frame = new THREE.Mesh(g(new THREE.TorusGeometry(radius, radius * 0.11, 12, 28)), ringMat);
    wrap.add(frame);

    const rotor = new THREE.Group();
    const hub = new THREE.Mesh(g(new THREE.CylinderGeometry(radius * 0.28, radius * 0.28, 0.035, 16)), mats.chromeTrim);
    hub.rotation.x = Math.PI / 2;
    rotor.add(hub);

    for (let b = 0; b < 4; b++) {
      const blade = new THREE.Mesh(
        g(new THREE.BoxGeometry(radius * 1.55, radius * 0.24, 0.016)),
        mats.spaceBlackAluminum
      );
      blade.rotation.z = (b * Math.PI) / 4;
      rotor.add(blade);
    }
    wrap.add(rotor);
    return { wrap, rotor };
  };

  // =========================================================================
  // 1. HERO HIGH-END DESKTOP GAMING PC + MONITOR + PERIPHERALS
  // =========================================================================
  const gamingGroup = new THREE.Group();
  gamingGroup.position.set(0, 0.16, 0);
  group.add(gamingGroup);

  const pcTower = new THREE.Group();
  pcTower.position.set(1.38, 0, -0.14);
  pcTower.rotation.y = -0.34;
  gamingGroup.add(pcTower);

  // Chassis structure with brushed aluminum top/bottom trim
  const caseBack = new THREE.Mesh(g(new THREE.BoxGeometry(0.05, 1.88, 1.78)), mats.darkChassis);
  caseBack.position.set(-0.42, 0.97, 0);
  caseBack.castShadow = true;
  pcTower.add(caseBack);

  const caseTop = new THREE.Mesh(g(new THREE.BoxGeometry(0.92, 0.06, 1.8)), mats.spaceBlackAluminum);
  caseTop.position.set(0, 1.91, 0);
  pcTower.add(caseTop);

  const caseBottom = new THREE.Mesh(g(new THREE.BoxGeometry(0.92, 0.08, 1.8)), mats.spaceBlackAluminum);
  caseBottom.position.set(0, 0.06, 0);
  pcTower.add(caseBottom);

  // Machined aluminum chassis feet
  [
    [-0.36, -0.74],
    [0.36, -0.74],
    [-0.36, 0.74],
    [0.36, 0.74],
  ].forEach(([fx, fz]) => {
    const foot = new THREE.Mesh(g(new THREE.CylinderGeometry(0.06, 0.07, 0.04, 16)), mats.chromeTrim);
    foot.position.set(fx, 0.02, fz);
    pcTower.add(foot);
  });

  const caseRear = new THREE.Mesh(g(new THREE.BoxGeometry(0.9, 1.88, 0.05)), mats.darkChassis);
  caseRear.position.set(0, 0.97, -0.89);
  pcTower.add(caseRear);

  // PSU shroud + glowing cyan PSU OLED accent bar
  const psuShroud = new THREE.Mesh(g(new THREE.BoxGeometry(0.84, 0.36, 1.74)), mats.matteBlackPlastic);
  psuShroud.position.set(0, 0.28, 0);
  pcTower.add(psuShroud);

  const psuAccent = new THREE.Mesh(g(new THREE.BoxGeometry(0.02, 0.045, 0.68)), accentCyanMat);
  psuAccent.position.set(0.425, 0.28, -0.25);
  pcTower.add(psuAccent);

  // Front glass + 3 illuminated multi-blade intake fans
  const frontGlass = new THREE.Mesh(g(new THREE.BoxGeometry(0.88, 1.82, 0.03)), mats.temperedGlass);
  frontGlass.position.set(0, 0.97, 0.9);
  frontGlass.renderOrder = 4;
  pcTower.add(frontGlass);

  for (let i = 0; i < 3; i++) {
    const { wrap, rotor } = buildRgbFan(0.21, i === 1 ? accentBlueMat : accentCyanMat);
    wrap.position.set(0, 0.56 + i * 0.45, 0.82);
    pcTower.add(wrap);
    fansZ.push(rotor);
  }

  // Rear 120mm exhaust RGB fan
  const rearFan = buildRgbFan(0.19, accentVioletMat);
  rearFan.wrap.position.set(0.02, 1.42, -0.84);
  pcTower.add(rearFan.wrap);
  fansZ.push(rearFan.rotor);

  // Removable Tempered Glass Side Panel with dark bezel border
  const glassSidePanel = new THREE.Mesh(g(new THREE.BoxGeometry(0.032, 1.8, 1.74)), mats.temperedGlass);
  glassSidePanel.position.set(0.46, 0.97, 0);
  glassSidePanel.renderOrder = 5;
  pcTower.add(glassSidePanel);

  // Detailed ATX Motherboard with brushed aluminum VRM & chipset armor
  const moboGroup = new THREE.Group();
  moboGroup.position.set(-0.34, 1.14, -0.14);
  const moboBoard = new THREE.Mesh(g(new THREE.BoxGeometry(0.04, 1.24, 1.08)), mats.pcbDark);
  moboGroup.add(moboBoard);
  const vrmLeft = new THREE.Mesh(g(new THREE.BoxGeometry(0.11, 0.48, 0.18)), mats.brushedAluminum);
  vrmLeft.position.set(0.06, 0.34, -0.38);
  moboGroup.add(vrmLeft);
  const vrmTop = new THREE.Mesh(g(new THREE.BoxGeometry(0.1, 0.14, 0.52)), mats.brushedAluminum);
  vrmTop.position.set(0.06, 0.54, -0.02);
  moboGroup.add(vrmTop);
  const chipsetBlock = new THREE.Mesh(g(new THREE.BoxGeometry(0.07, 0.26, 0.28)), mats.spaceBlackAluminum);
  chipsetBlock.position.set(0.05, -0.34, 0.22);
  moboGroup.add(chipsetBlock);
  pcTower.add(moboGroup);

  // Braided 24-pin ATX power cable curving cleanly into motherboard
  const atxCableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.32, 1.16, 0.36),
    new THREE.Vector3(-0.18, 1.16, 0.44),
    new THREE.Vector3(-0.34, 1.12, 0.52),
  ]);
  const atxCable = new THREE.Mesh(g(new THREE.TubeGeometry(atxCableCurve, 12, 0.032, 8, false)), mats.matteBlackPlastic);
  pcTower.add(atxCable);

  // CPU + AIO Liquid Cooling Infinity-Mirror Pump Block + Braided Tubes + Top 360mm Radiator
  const cpuAioGroup = new THREE.Group();
  cpuAioGroup.position.set(-0.24, 1.34, -0.18);
  const pumpBlock = new THREE.Mesh(g(new THREE.CylinderGeometry(0.155, 0.155, 0.14, 28)), mats.spaceBlackAluminum);
  pumpBlock.rotation.z = Math.PI / 2;
  cpuAioGroup.add(pumpBlock);
  const pumpOuterRing = new THREE.Mesh(g(new THREE.TorusGeometry(0.125, 0.014, 12, 28)), accentCyanMat);
  pumpOuterRing.rotation.y = Math.PI / 2;
  pumpOuterRing.position.x = 0.074;
  cpuAioGroup.add(pumpOuterRing);
  const pumpInnerRing = new THREE.Mesh(g(new THREE.TorusGeometry(0.075, 0.011, 10, 24)), accentVioletMat);
  pumpInnerRing.rotation.y = Math.PI / 2;
  pumpInnerRing.position.x = 0.078;
  cpuAioGroup.add(pumpInnerRing);
  pcTower.add(cpuAioGroup);
  markClickable(cpuAioGroup, 'win-cpu');

  const aioRadiator = new THREE.Mesh(g(new THREE.BoxGeometry(0.56, 0.11, 1.4)), mats.matteBlackPlastic);
  aioRadiator.position.set(0, 1.82, -0.02);
  pcTower.add(aioRadiator);

  [-0.04, 0.04].forEach((tz) => {
    const tubeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.22, 1.38, -0.14 + tz),
      new THREE.Vector3(0.08, 1.5, 0.16 + tz),
      new THREE.Vector3(0.14, 1.68, 0.44 + tz),
      new THREE.Vector3(0.02, 1.8, 0.56 + tz),
    ]);
    const tube = new THREE.Mesh(g(new THREE.TubeGeometry(tubeCurve, 22, 0.022, 8, false)), mats.matteBlackPlastic);
    pcTower.add(tube);
  });

  // 4 RGB DDR5 RAM Modules with vivid OLED cyan -> blue -> violet -> magenta gradient
  const ramGroup = new THREE.Group();
  ramGroup.position.set(-0.26, 1.35, 0.12);
  const ramPalette = [accentCyanMat, accentBlueMat, accentVioletMat, accentMagentaMat];
  for (let r = 0; r < 4; r++) {
    const stick = new THREE.Mesh(g(new THREE.BoxGeometry(0.15, 0.44, 0.022)), mats.darkChassis);
    stick.position.z = r * 0.048;
    ramGroup.add(stick);
    const lightBar = new THREE.Mesh(g(new THREE.BoxGeometry(0.028, 0.44, 0.024)), ramPalette[r]);
    lightBar.position.set(0.082, 0, r * 0.048);
    ramGroup.add(lightBar);
  }
  pcTower.add(ramGroup);
  markClickable(ramGroup, 'win-ram');

  // NVIDIA GeForce RTX-style Triple-Fan Graphics Card (GPU) with underside axial fans & power cable
  const gpuGroup = new THREE.Group();
  gpuGroup.position.set(-0.04, 0.88, -0.04);
  const gpuShroud = new THREE.Mesh(g(new THREE.BoxGeometry(0.56, 0.21, 1.12)), mats.spaceBlackAluminum);
  gpuShroud.castShadow = true;
  gpuGroup.add(gpuShroud);
  const gpuBackplate = new THREE.Mesh(g(new THREE.BoxGeometry(0.56, 0.028, 1.12)), mats.brushedAluminum);
  gpuBackplate.position.y = 0.115;
  gpuGroup.add(gpuBackplate);
  const gpuTrim = new THREE.Mesh(g(new THREE.BoxGeometry(0.02, 0.03, 1.08)), mats.chromeTrim);
  gpuTrim.position.set(0.285, 0.085, 0);
  gpuGroup.add(gpuTrim);
  const gpuLogoBar = new THREE.Mesh(g(new THREE.BoxGeometry(0.032, 0.048, 0.46)), accentEmeraldMat);
  gpuLogoBar.position.set(0.288, 0.015, 0.08);
  gpuGroup.add(gpuLogoBar);
  // 3 visible underside axial cooling fans
  for (let gf = 0; gf < 3; gf++) {
    const gFan = new THREE.Group();
    gFan.position.set(0, -0.11, -0.34 + gf * 0.34);
    const gRing = new THREE.Mesh(g(new THREE.TorusGeometry(0.145, 0.014, 8, 22)), mats.chromeTrim);
    gRing.rotation.x = Math.PI / 2;
    gFan.add(gRing);
    for (let b = 0; b < 3; b++) {
      const gb = new THREE.Mesh(g(new THREE.BoxGeometry(0.24, 0.015, 0.04)), mats.matteBlackPlastic);
      gb.rotation.y = (b * Math.PI) / 3;
      gFan.add(gb);
    }
    gpuGroup.add(gFan);
    fansY.push(gFan);
  }
  // Exposed copper heatpipes on GPU edge
  for (let h = 0; h < 3; h++) {
    const pipe = new THREE.Mesh(g(new THREE.CylinderGeometry(0.015, 0.015, 0.98, 10)), mats.copperHeatsink);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(0.245, -0.06 + h * 0.036, 0);
    gpuGroup.add(pipe);
  }
  // Curved braided 12VHPWR PCIe power cable dropping neatly to PSU shroud
  const pcieCableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.26, 0.02, 0.28),
    new THREE.Vector3(0.36, -0.14, 0.34),
    new THREE.Vector3(0.24, -0.44, 0.32),
  ]);
  const pcieCable = new THREE.Mesh(g(new THREE.TubeGeometry(pcieCableCurve, 14, 0.02, 8, false)), mats.matteBlackPlastic);
  gpuGroup.add(pcieCable);
  pcTower.add(gpuGroup);
  markClickable(gpuGroup, 'win-gpu');

  // M.2 NVMe SSD with brushed aluminum fin heatsink & cyan accent
  const ssdGroup = new THREE.Group();
  ssdGroup.position.set(-0.3, 1.05, -0.06);
  const ssdBody = new THREE.Mesh(g(new THREE.BoxGeometry(0.048, 0.095, 0.36)), mats.brushedAluminum);
  ssdGroup.add(ssdBody);
  const ssdStripe = new THREE.Mesh(g(new THREE.BoxGeometry(0.054, 0.022, 0.3)), accentCyanMat);
  ssdGroup.add(ssdStripe);
  pcTower.add(ssdGroup);
  markClickable(ssdGroup, 'win-ssd');

  // Ultrawide OLED Gaming Monitor + Mechanical Keyboard + Mouse + Studio Headset
  const monitorGroup = new THREE.Group();
  monitorGroup.position.set(-0.92, 0, -0.18);
  monitorGroup.rotation.y = 0.24;
  gamingGroup.add(monitorGroup);

  const standBase = new THREE.Mesh(g(new THREE.BoxGeometry(0.98, 0.04, 0.56)), mats.spaceBlackAluminum);
  standBase.position.y = 0.02;
  monitorGroup.add(standBase);
  const standNeck = new THREE.Mesh(g(new THREE.BoxGeometry(0.16, 0.96, 0.1)), mats.brushedAluminum);
  standNeck.position.set(0, 0.5, -0.18);
  monitorGroup.add(standNeck);
  const monBezel = new THREE.Mesh(g(new THREE.BoxGeometry(2.58, 1.48, 0.08)), mats.darkChassis);
  monBezel.position.set(0, 1.24, -0.12);
  monBezel.castShadow = true;
  monitorGroup.add(monBezel);
  const monScreen = new THREE.Mesh(g(new THREE.PlaneGeometry(2.48, 1.39)), winScreenMat);
  monScreen.position.set(0, 1.24, -0.075);
  monitorGroup.add(monScreen);
  // Subtle ambient OLED bias strip behind monitor
  const monBias = new THREE.Mesh(g(new THREE.BoxGeometry(1.9, 0.05, 0.02)), accentBlueMat);
  monBias.position.set(0, 1.24, -0.17);
  monitorGroup.add(monBias);

  // Mechanical Keyboard with sculpted key clusters & vivid OLED cyan-to-violet underglow
  const kbBase = new THREE.Mesh(g(new THREE.BoxGeometry(1.2, 0.055, 0.44)), mats.spaceBlackAluminum);
  kbBase.position.set(-0.15, 0.03, 0.62);
  monitorGroup.add(kbBase);
  const kbGlow = new THREE.Mesh(g(new THREE.BoxGeometry(1.16, 0.018, 0.4)), accentCyanMat);
  kbGlow.position.set(-0.15, 0.058, 0.62);
  monitorGroup.add(kbGlow);
  for (let row = 0; row < 4; row++) {
    const keyRow = new THREE.Mesh(g(new THREE.BoxGeometry(1.08, 0.028, 0.068)), mats.matteBlackPlastic);
    keyRow.position.set(-0.15, 0.074, 0.48 + row * 0.09);
    monitorGroup.add(keyRow);
  }

  // Sculpted Wireless Gaming Mouse with glowing cyan scroll wheel
  const mouseBody = new THREE.Mesh(g(new THREE.CapsuleGeometry(0.08, 0.14, 8, 16)), mats.matteBlackPlastic);
  mouseBody.rotation.x = Math.PI / 2;
  mouseBody.scale.set(1, 1, 0.55);
  mouseBody.position.set(0.75, 0.05, 0.64);
  monitorGroup.add(mouseBody);
  const mouseWheel = new THREE.Mesh(g(new THREE.CylinderGeometry(0.018, 0.018, 0.03, 12)), accentCyanMat);
  mouseWheel.rotation.z = Math.PI / 2;
  mouseWheel.position.set(0.75, 0.085, 0.58);
  monitorGroup.add(mouseWheel);

  // Sleek Aluminum Stand + Illuminated Over-Ear Gaming Headset (left of monitor)
  const headsetStand = new THREE.Group();
  headsetStand.position.set(-1.35, 0, 0.36);
  headsetStand.rotation.y = 0.45;
  const hsBase = new THREE.Mesh(g(new THREE.CylinderGeometry(0.18, 0.2, 0.03, 24)), mats.spaceBlackAluminum);
  hsBase.position.y = 0.015;
  headsetStand.add(hsBase);
  const hsPole = new THREE.Mesh(g(new THREE.CylinderGeometry(0.02, 0.02, 0.68, 12)), mats.brushedAluminum);
  hsPole.position.y = 0.36;
  headsetStand.add(hsPole);
  const headband = new THREE.Mesh(g(new THREE.TorusGeometry(0.17, 0.026, 12, 28, Math.PI)), mats.matteBlackPlastic);
  headband.position.set(0, 0.54, 0);
  headsetStand.add(headband);
  [-0.17, 0.17].forEach((ex) => {
    const cup = new THREE.Mesh(g(new THREE.CylinderGeometry(0.095, 0.095, 0.06, 20)), mats.spaceBlackAluminum);
    cup.rotation.z = Math.PI / 2;
    cup.position.set(ex, 0.44, 0);
    headsetStand.add(cup);
    const cupRing = new THREE.Mesh(g(new THREE.TorusGeometry(0.075, 0.012, 8, 20)), accentCyanMat);
    cupRing.rotation.y = Math.PI / 2;
    cupRing.position.set(ex + (ex > 0 ? 0.032 : -0.032), 0.44, 0);
    headsetStand.add(cupRing);
  });
  monitorGroup.add(headsetStand);

  // External NVMe Drive beside keyboard
  const extSsd = new THREE.Mesh(g(new THREE.BoxGeometry(0.18, 0.035, 0.3)), mats.brushedAluminum);
  extSsd.position.set(-1.02, 0.02, 0.68);
  monitorGroup.add(extSsd);

  // =========================================================================
  // 2. WINDOWS LAPTOP SHOWCASE (Explodable internal PCB/battery/twin fans)
  // =========================================================================
  const laptopGroup = new THREE.Group();
  laptopGroup.position.set(0, 0.26, 0);
  laptopGroup.visible = false;
  group.add(laptopGroup);

  const lapBase = new THREE.Mesh(g(new THREE.BoxGeometry(2.44, 0.1, 1.68)), mats.brushedAluminum);
  lapBase.castShadow = true;
  laptopGroup.add(lapBase);

  const lapKb = new THREE.Mesh(g(new THREE.BoxGeometry(2.06, 0.02, 0.72)), mats.matteBlackPlastic);
  lapKb.position.set(0, 0.06, -0.12);
  laptopGroup.add(lapKb);

  const lapKbGlow = new THREE.Mesh(g(new THREE.BoxGeometry(2.02, 0.01, 0.68)), accentCyanMat);
  lapKbGlow.position.set(0, 0.053, -0.12);
  laptopGroup.add(lapKbGlow);

  const lapTrackpad = new THREE.Mesh(g(new THREE.BoxGeometry(0.78, 0.012, 0.46)), mats.spaceBlackAluminum);
  lapTrackpad.position.set(0, 0.055, 0.5);
  laptopGroup.add(lapTrackpad);

  const lapInternals = new THREE.Group();
  const lapPcb = new THREE.Mesh(g(new THREE.BoxGeometry(2.14, 0.03, 0.88)), mats.pcbDark);
  lapPcb.position.set(0, -0.02, -0.24);
  lapInternals.add(lapPcb);
  const lapBattery = new THREE.Mesh(g(new THREE.BoxGeometry(1.94, 0.04, 0.54)), mats.matteBlackPlastic);
  lapBattery.position.set(0, -0.02, 0.46);
  lapInternals.add(lapBattery);
  const lapHeatpipe = new THREE.Mesh(g(new THREE.BoxGeometry(1.22, 0.032, 0.12)), mats.copperHeatsink);
  lapHeatpipe.position.set(0, 0.01, -0.34);
  lapInternals.add(lapHeatpipe);
  [-0.74, 0.74].forEach((fx) => {
    const blower = new THREE.Mesh(g(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 24)), mats.darkChassis);
    blower.position.set(fx, 0.01, -0.38);
    lapInternals.add(blower);
  });
  laptopGroup.add(lapInternals);

  const lapLidGroup = new THREE.Group();
  lapLidGroup.position.set(0, 0.05, -0.82);
  lapLidGroup.rotation.x = -0.25;
  const lapLid = new THREE.Mesh(g(new THREE.BoxGeometry(2.44, 1.54, 0.05)), mats.brushedAluminum);
  lapLid.position.set(0, 0.77, 0);
  lapLidGroup.add(lapLid);
  const lapScreen = new THREE.Mesh(g(new THREE.PlaneGeometry(2.32, 1.41)), winScreenMat);
  lapScreen.position.set(0, 0.77, 0.03);
  lapLidGroup.add(lapScreen);
  laptopGroup.add(lapLidGroup);
  markClickable(laptopGroup, 'win-laptop');

  // =========================================================================
  // 3. PROFESSIONAL WORKSTATION TOWER
  // =========================================================================
  const wsGroup = new THREE.Group();
  wsGroup.position.set(0, 0.16, 0);
  wsGroup.visible = false;
  group.add(wsGroup);

  const wsChassis = new THREE.Mesh(g(new THREE.BoxGeometry(1.28, 2.28, 2.18)), mats.spaceBlackAluminum);
  wsChassis.position.y = 1.14;
  wsChassis.castShadow = true;
  wsGroup.add(wsChassis);
  const wsFront = new THREE.Mesh(g(new THREE.BoxGeometry(1.14, 2.08, 0.06)), mats.serverPerforated);
  wsFront.position.set(0, 1.14, 1.09);
  wsGroup.add(wsFront);
  const wsStatusBar = new THREE.Mesh(g(new THREE.BoxGeometry(0.04, 1.85, 0.03)), accentBlueMat);
  wsStatusBar.position.set(0.6, 1.14, 1.09);
  wsGroup.add(wsStatusBar);
  const wsHandle = new THREE.Mesh(g(new THREE.BoxGeometry(0.98, 0.12, 0.14)), mats.brushedAluminum);
  wsHandle.position.set(0, 2.34, 0.65);
  wsGroup.add(wsHandle);
  const wsHandleBack = wsHandle.clone();
  wsHandleBack.position.z = -0.65;
  wsGroup.add(wsHandleBack);
  markClickable(wsGroup, 'win-workstation');

  // =========================================================================
  // 4. ALL-IN-ONE WINDOWS PC
  // =========================================================================
  const aioGroup = new THREE.Group();
  aioGroup.position.set(0, 0.16, 0);
  aioGroup.visible = false;
  group.add(aioGroup);

  const aioBase = new THREE.Mesh(g(new THREE.BoxGeometry(1.22, 0.06, 0.72)), mats.brushedAluminum);
  aioBase.position.y = 0.03;
  aioGroup.add(aioBase);
  const aioStem = new THREE.Mesh(g(new THREE.BoxGeometry(0.24, 0.9, 0.08)), mats.brushedAluminum);
  aioStem.position.set(0, 0.48, -0.15);
  aioGroup.add(aioStem);
  const aioBody = new THREE.Mesh(g(new THREE.BoxGeometry(2.88, 1.74, 0.14)), mats.spaceBlackAluminum);
  aioBody.position.set(0, 1.38, -0.05);
  aioGroup.add(aioBody);
  const aioScreen = new THREE.Mesh(g(new THREE.PlaneGeometry(2.74, 1.56)), winScreenMat);
  aioScreen.position.set(0, 1.4, 0.025);
  aioGroup.add(aioScreen);
  markClickable(aioGroup, 'win-workstation');

  group.add(createContactShadowPlane(mats.contactShadowTexture, 3.9, 0.17));

  return {
    group,
    interactables,
    setExplode: (amount) => {
      targetExplode = amount;
    },
    setCaseOpen: (open) => {
      targetCaseOpen = open ? 1 : 0;
    },
    setScreenMode: (mode) => {
      const nextTex = createWindowsScreenTexture(mode);
      textures.push(nextTex);
      winScreenMat.map = nextTex;
      winScreenMat.needsUpdate = true;
      currentScreenTex = nextTex;
      void currentScreenTex;
    },
    setDeviceFocus: (device) => {
      gamingGroup.visible = device === 'gaming-pc';
      wsGroup.visible = device === 'workstation';
      laptopGroup.visible = device === 'laptop';
      aioGroup.visible = device === 'aio';
    },
    update: (dt) => {
      const k = 1 - Math.exp(-6.5 * dt);
      currentExplode += (targetExplode - currentExplode) * k;
      currentCaseOpen += (targetCaseOpen - currentCaseOpen) * k;

      const panelOffset = Math.max(currentCaseOpen * 1.05, currentExplode * 1.45);
      glassSidePanel.position.x = 0.46 + panelOffset;
      glassSidePanel.position.z = currentCaseOpen * 0.25;

      gpuGroup.position.x = -0.04 + currentExplode * 0.85;
      gpuGroup.position.y = 0.88 - currentExplode * 0.12;
      ramGroup.position.x = -0.26 + currentExplode * 0.55;
      cpuAioGroup.position.x = -0.24 + currentExplode * 0.45;
      ssdGroup.position.x = -0.3 + currentExplode * 0.32;
      moboGroup.position.x = -0.34 - currentExplode * 0.15;

      lapBase.position.y = currentExplode * 0.42;
      lapKb.position.y = 0.06 + currentExplode * 0.42;
      lapKbGlow.position.y = 0.053 + currentExplode * 0.42;
      lapTrackpad.position.y = 0.055 + currentExplode * 0.42;
      lapInternals.position.y = -currentExplode * 0.18;

      fansZ.forEach((f) => {
        f.rotation.z += dt * 10;
      });
      fansY.forEach((f) => {
        f.rotation.y += dt * 11;
      });
    },
    dispose: () => {
      geoms.forEach((item) => item.dispose());
      materials.forEach((item) => item.dispose());
      textures.forEach((item) => item.dispose());
    },
  };
}
