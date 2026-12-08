import * as THREE from 'three';
import { MaterialLibrary, createContactShadowPlane } from '../materials';
import { createLinuxMonitorTexture } from '../screenTextures';
import { ZoneBuildResult } from './hubZone';

export interface LinuxZoneHandle extends ZoneBuildResult {
  setServerOpen: (open: boolean) => void;
  setExplode: (amount: number) => void;
  setShowNetworkFlow: (enabled: boolean) => void;
}

export function buildLinuxZone(mats: MaterialLibrary): LinuxZoneHandle {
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

  let targetOpen = 0;
  let currentOpen = 0;
  let targetExplode = 0;
  let currentExplode = 0;
  let networkFlowActive = true;

  // Raised OLED obsidian data center floor
  const floor = new THREE.Mesh(g(new THREE.PlaneGeometry(36, 36)), mats.floorDark);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  // Vivid emerald & cyan aisle lighting guide strips
  const aisleEmeraldMat = m(
    new THREE.MeshBasicMaterial({ color: 0x00e676, transparent: true, opacity: 0.85 })
  );
  const aisleCyanMat = m(
    new THREE.MeshBasicMaterial({ color: 0x00d8ff, transparent: true, opacity: 0.7 })
  );
  [-2.75, 2.55].forEach((x) => {
    const strip = new THREE.Mesh(g(new THREE.BoxGeometry(0.065, 0.025, 13)), aisleEmeraldMat);
    strip.position.set(x, 0.02, 0);
    group.add(strip);
  });
  const frontGuide = new THREE.Mesh(g(new THREE.BoxGeometry(5.35, 0.02, 0.055)), aisleCyanMat);
  frontGuide.position.set(-0.1, 0.02, 2.35);
  group.add(frontGuide);

  // Overhead Tier-4 Data Center Fiber Cable Tray Bridge
  const trayGroup = new THREE.Group();
  trayGroup.position.set(-0.6, 3.92, -0.65);
  const trayMain = new THREE.Mesh(g(new THREE.BoxGeometry(6.4, 0.08, 0.68)), mats.darkChassis);
  trayGroup.add(trayMain);
  [-0.32, 0.32].forEach((tz) => {
    const rail = new THREE.Mesh(g(new THREE.BoxGeometry(6.4, 0.16, 0.04)), mats.brushedAluminum);
    rail.position.set(0, 0.06, tz);
    trayGroup.add(rail);
  });
  // Glowing emerald & cyan overhead trunk fiber conduits
  const trunkColors = [0x00e676, 0x00d8ff, 0xf59e0b];
  trunkColors.forEach((tc, idx) => {
    const trunk = new THREE.Mesh(
      g(new THREE.BoxGeometry(6.3, 0.035, 0.045)),
      m(new THREE.MeshBasicMaterial({ color: tc }))
    );
    trunk.position.set(0, 0.06, -0.14 + idx * 0.14);
    trayGroup.add(trunk);
  });
  group.add(trayGroup);

  const markClickable = (obj: THREE.Object3D, id: string) => {
    obj.userData.interactive = { action: 'inspect', id };
    obj.traverse((c) => {
      if ((c as THREE.Mesh).isMesh) c.userData.interactive = { action: 'inspect', id };
    });
    interactables.push(obj);
  };

  // === HERO ENTERPRISE 42U SERVER CABINET (Center) ===
  const rackGroup = new THREE.Group();
  rackGroup.position.set(-0.6, 0, -0.4);
  group.add(rackGroup);

  const rackW = 1.68;
  const rackH = 3.7;
  const rackD = 1.62;

  const backPanel = new THREE.Mesh(g(new THREE.BoxGeometry(rackW, rackH, 0.08)), mats.darkChassis);
  backPanel.position.set(0, rackH / 2, -rackD / 2);
  backPanel.castShadow = true;
  rackGroup.add(backPanel);

  const leftWall = new THREE.Mesh(g(new THREE.BoxGeometry(0.08, rackH, rackD)), mats.darkChassis);
  leftWall.position.set(-rackW / 2 + 0.04, rackH / 2, 0);
  leftWall.castShadow = true;
  rackGroup.add(leftWall);

  const rightWall = new THREE.Mesh(g(new THREE.BoxGeometry(0.08, rackH, rackD)), mats.darkChassis);
  rightWall.position.set(rackW / 2 - 0.04, rackH / 2, 0);
  rightWall.castShadow = true;
  rackGroup.add(rightWall);

  const topCap = new THREE.Mesh(g(new THREE.BoxGeometry(rackW, 0.12, rackD)), mats.spaceBlackAluminum);
  topCap.position.set(0, rackH - 0.06, 0);
  rackGroup.add(topCap);

  // Luminous emerald top cabinet status bar
  const topStatusBar = new THREE.Mesh(g(new THREE.BoxGeometry(1.38, 0.03, 0.04)), aisleEmeraldMat);
  topStatusBar.position.set(0, rackH - 0.06, rackD / 2 + 0.01);
  rackGroup.add(topStatusBar);

  const bottomCap = new THREE.Mesh(g(new THREE.BoxGeometry(rackW, 0.12, rackD)), mats.spaceBlackAluminum);
  bottomCap.position.set(0, 0.06, 0);
  rackGroup.add(bottomCap);

  // Precision brushed steel 19-inch vertical rack rails
  [-rackW / 2 + 0.11, rackW / 2 - 0.11].forEach((rx) => {
    const rail = new THREE.Mesh(g(new THREE.BoxGeometry(0.045, rackH - 0.24, 0.04)), mats.brushedAluminum);
    rail.position.set(rx, rackH / 2, rackD / 2 - 0.08);
    rackGroup.add(rail);
  });

  // Hinged Perforated Front Door (pivots on left hinge)
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-rackW / 2 + 0.05, 0, rackD / 2);
  rackGroup.add(doorPivot);

  const doorFrame = new THREE.Mesh(
    g(new THREE.BoxGeometry(rackW - 0.1, rackH - 0.16, 0.05)),
    mats.serverPerforated
  );
  doorFrame.position.set((rackW - 0.1) / 2, rackH / 2, 0);
  doorPivot.add(doorFrame);

  // Chrome vertical door accents + electronic smart lock handle
  const doorEdgeTrim = new THREE.Mesh(g(new THREE.BoxGeometry(0.035, rackH - 0.2, 0.06)), mats.chromeTrim);
  doorEdgeTrim.position.set(rackW - 0.14, rackH / 2, 0.005);
  doorPivot.add(doorEdgeTrim);

  const doorHandle = new THREE.Mesh(g(new THREE.BoxGeometry(0.055, 0.46, 0.08)), mats.chromeTrim);
  doorHandle.position.set(rackW - 0.24, rackH / 2, 0.045);
  doorPivot.add(doorHandle);

  const doorLed = new THREE.Mesh(g(new THREE.BoxGeometry(0.02, 0.12, 0.02)), aisleEmeraldMat);
  doorLed.position.set(rackW - 0.24, rackH / 2 + 0.3, 0.04);
  doorPivot.add(doorLed);
  markClickable(doorPivot, 'linux-rack');

  // Blinking status LEDs array (rich OLED saturation)
  const ledMeshes: THREE.Mesh[] = [];
  const ledGreenMat = m(new THREE.MeshBasicMaterial({ color: 0x00ff88 }));
  const ledCyanMat = m(new THREE.MeshBasicMaterial({ color: 0x00e5ff }));
  const ledAmberMat = m(new THREE.MeshBasicMaterial({ color: 0xffb300 }));

  // Top Network Switch (1U) with 12 RJ45/SFP+ ports & luminous activity LEDs
  const switchGroup = new THREE.Group();
  switchGroup.position.set(0, 3.24, 0.02);
  rackGroup.add(switchGroup);
  const switchBody = new THREE.Mesh(g(new THREE.BoxGeometry(1.44, 0.24, 1.3)), mats.spaceBlackAluminum);
  switchGroup.add(switchBody);
  const switchFace = new THREE.Mesh(g(new THREE.BoxGeometry(1.42, 0.22, 0.02)), mats.brushedAluminum);
  switchFace.position.z = 0.65;
  switchGroup.add(switchFace);
  for (let p = 0; p < 12; p++) {
    const port = new THREE.Mesh(g(new THREE.BoxGeometry(0.072, 0.072, 0.04)), mats.matteBlackPlastic);
    port.position.set(-0.52 + p * 0.095, -0.01, 0.66);
    switchGroup.add(port);
    const led = new THREE.Mesh(
      g(new THREE.BoxGeometry(0.028, 0.028, 0.02)),
      p % 3 === 0 ? ledCyanMat.clone() : ledGreenMat.clone()
    );
    led.position.set(-0.52 + p * 0.095, 0.06, 0.67);
    switchGroup.add(led);
    ledMeshes.push(led);
  }
  markClickable(switchGroup, 'linux-switch');

  // Curved Vivid Fiber Optic Patch Cables descending along side rail
  const fiberColors = [0x00e5ff, 0x00e676, 0xffab00, 0x38bdf8, 0xa855f7];
  fiberColors.forEach((fc, idx) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.44 + idx * 0.21, 3.23, 0.68),
      new THREE.Vector3(-0.65, 3.12 - idx * 0.1, 0.74),
      new THREE.Vector3(-0.7, 2.25 - idx * 0.26, 0.64),
      new THREE.Vector3(-0.56, 1.55 - idx * 0.2, 0.58),
    ]);
    const cable = new THREE.Mesh(
      g(new THREE.TubeGeometry(curve, 20, 0.016, 8, false)),
      m(
        new THREE.MeshStandardMaterial({
          color: fc,
          emissive: fc,
          emissiveIntensity: 0.35,
          roughness: 0.28,
          metalness: 0.2,
        })
      )
    );
    rackGroup.add(cable);
  });

  // === HERO SLIDE-OUT COMPUTE BLADE (2U) ===
  const bladeGroup = new THREE.Group();
  bladeGroup.position.set(0, 2.26, 0);
  rackGroup.add(bladeGroup);

  const bladeTray = new THREE.Mesh(g(new THREE.BoxGeometry(1.44, 0.08, 1.38)), mats.brushedAluminum);
  bladeTray.position.y = -0.14;
  bladeGroup.add(bladeTray);

  const bladeMobo = new THREE.Mesh(g(new THREE.BoxGeometry(1.34, 0.032, 1.24)), mats.pcbDark);
  bladeMobo.position.y = -0.08;
  bladeGroup.add(bladeMobo);

  // Dual Multi-Core Server CPUs with Multi-Fin Copper Heatsink Stacks
  const cpuGroup = new THREE.Group();
  [-0.29, 0.29].forEach((cx) => {
    const socket = new THREE.Mesh(g(new THREE.BoxGeometry(0.34, 0.04, 0.34)), mats.goldPin);
    socket.position.set(cx, -0.05, -0.06);
    cpuGroup.add(socket);

    const basePlate = new THREE.Mesh(g(new THREE.BoxGeometry(0.3, 0.03, 0.3)), mats.copperHeatsink);
    basePlate.position.set(cx, -0.01, -0.06);
    cpuGroup.add(basePlate);

    // 7 precision stacked copper heatsink fins per CPU
    for (let fin = 0; fin < 7; fin++) {
      const finMesh = new THREE.Mesh(g(new THREE.BoxGeometry(0.28, 0.14, 0.016)), mats.copperHeatsink);
      finMesh.position.set(cx, 0.065, -0.18 + fin * 0.04);
      cpuGroup.add(finMesh);
    }

    // Brushed aluminum retention bracket clips
    [-0.15, 0.15].forEach((bx) => {
      const clip = new THREE.Mesh(g(new THREE.BoxGeometry(0.025, 0.04, 0.32)), mats.chromeTrim);
      clip.position.set(cx + bx, 0.0, -0.06);
      cpuGroup.add(clip);
    });
  });
  bladeGroup.add(cpuGroup);
  markClickable(cpuGroup, 'linux-cpu');

  // 8 ECC DDR5 RAM DIMMs flanking the CPUs
  const ramGroup = new THREE.Group();
  [-0.58, -0.52, -0.06, 0.0, 0.06, 0.52, 0.58].forEach((rx) => {
    const stick = new THREE.Mesh(g(new THREE.BoxGeometry(0.024, 0.15, 0.44)), mats.pcbGreen);
    stick.position.set(rx, 0.015, -0.06);
    ramGroup.add(stick);
    const goldEdge = new THREE.Mesh(g(new THREE.BoxGeometry(0.026, 0.018, 0.42)), mats.goldPin);
    goldEdge.position.set(rx, -0.055, -0.06);
    ramGroup.add(goldEdge);
    const topStrip = new THREE.Mesh(g(new THREE.BoxGeometry(0.028, 0.024, 0.44)), mats.brushedAluminum);
    topStrip.position.set(rx, 0.095, -0.06);
    ramGroup.add(topStrip);
  });
  bladeGroup.add(ramGroup);
  markClickable(ramGroup, 'linux-ram');

  // Front Hot-Swap NVMe Storage Bays with dual emerald/cyan LEDs & brushed handles
  const nvmeGroup = new THREE.Group();
  for (let d = 0; d < 4; d++) {
    const drive = new THREE.Mesh(g(new THREE.BoxGeometry(0.3, 0.17, 0.34)), mats.spaceBlackAluminum);
    drive.position.set(-0.48 + d * 0.32, 0.01, 0.49);
    nvmeGroup.add(drive);
    const handle = new THREE.Mesh(g(new THREE.BoxGeometry(0.22, 0.03, 0.03)), mats.chromeTrim);
    handle.position.set(-0.46 + d * 0.32, 0.01, 0.67);
    nvmeGroup.add(handle);
    const latch = new THREE.Mesh(g(new THREE.BoxGeometry(0.04, 0.12, 0.03)), ledGreenMat);
    latch.position.set(-0.6 + d * 0.32, 0.01, 0.67);
    nvmeGroup.add(latch);
    const actLed = new THREE.Mesh(g(new THREE.BoxGeometry(0.022, 0.022, 0.025)), ledCyanMat);
    actLed.position.set(-0.36 + d * 0.32, 0.05, 0.67);
    nvmeGroup.add(actLed);
  }
  bladeGroup.add(nvmeGroup);
  markClickable(nvmeGroup, 'linux-storage');

  // Spinning mid-chassis cooling fan wall (4 multi-blade high-RPM fans)
  const spinningFans: THREE.Group[] = [];
  for (let f = 0; f < 4; f++) {
    const fanHousing = new THREE.Mesh(g(new THREE.BoxGeometry(0.28, 0.22, 0.085)), mats.matteBlackPlastic);
    fanHousing.position.set(-0.45 + f * 0.3, 0.02, 0.22);
    bladeGroup.add(fanHousing);

    const rotorWrap = new THREE.Group();
    rotorWrap.position.set(-0.45 + f * 0.3, 0.02, 0.22);
    const hub = new THREE.Mesh(g(new THREE.CylinderGeometry(0.035, 0.035, 0.095, 12)), mats.chromeTrim);
    hub.rotation.x = Math.PI / 2;
    rotorWrap.add(hub);
    for (let b = 0; b < 3; b++) {
      const blade = new THREE.Mesh(g(new THREE.BoxGeometry(0.18, 0.03, 0.05)), mats.darkChassis);
      blade.rotation.z = (b * Math.PI) / 3;
      rotorWrap.add(blade);
    }
    bladeGroup.add(rotorWrap);
    spinningFans.push(rotorWrap);
  }

  // Additional lower/upper 2U Storage & Compute units inside cabinet
  [0.52, 1.02, 1.54, 2.78].forEach((uy, idx) => {
    const unit = new THREE.Mesh(g(new THREE.BoxGeometry(1.44, 0.38, 1.32)), mats.spaceBlackAluminum);
    unit.position.set(0, uy, 0);
    rackGroup.add(unit);
    for (let j = 0; j < 6; j++) {
      const bay = new THREE.Mesh(g(new THREE.BoxGeometry(0.19, 0.26, 0.04)), mats.darkChassis);
      bay.position.set(-0.52 + j * 0.21, uy, 0.67);
      rackGroup.add(bay);
      const bayBar = new THREE.Mesh(g(new THREE.BoxGeometry(0.13, 0.02, 0.02)), mats.brushedAluminum);
      bayBar.position.set(-0.52 + j * 0.21, uy - 0.06, 0.69);
      rackGroup.add(bayBar);
      const led = new THREE.Mesh(
        g(new THREE.BoxGeometry(0.026, 0.026, 0.02)),
        (idx + j) % 4 === 0 ? ledAmberMat.clone() : (idx + j) % 3 === 0 ? ledCyanMat.clone() : ledGreenMat.clone()
      );
      led.position.set(-0.59 + j * 0.21, uy + 0.07, 0.695);
      rackGroup.add(led);
      ledMeshes.push(led);
    }
  });

  // Flanking secondary data center server racks with vertical LED accents & chrome handles
  [-2.68, 1.48].forEach((rx, sIdx) => {
    const sideWrap = new THREE.Group();
    sideWrap.position.set(rx, 0, -0.85);
    const sideRack = new THREE.Mesh(g(new THREE.BoxGeometry(1.52, 3.7, 1.56)), mats.serverPerforated);
    sideRack.position.y = 1.85;
    sideRack.castShadow = true;
    sideRack.receiveShadow = true;
    sideWrap.add(sideRack);

    const topBezel = new THREE.Mesh(g(new THREE.BoxGeometry(1.44, 0.035, 0.04)), sIdx === 0 ? aisleEmeraldMat : aisleCyanMat);
    topBezel.position.set(0, 3.6, 0.79);
    sideWrap.add(topBezel);

    const sideHandle = new THREE.Mesh(g(new THREE.BoxGeometry(0.045, 0.44, 0.06)), mats.chromeTrim);
    sideHandle.position.set(0.58, 1.85, 0.8);
    sideWrap.add(sideHandle);

    // Horizontal blade status LEDs glowing through perforated front
    for (let row = 0; row < 8; row++) {
      const strip = new THREE.Mesh(
        g(new THREE.BoxGeometry(0.18, 0.025, 0.02)),
        row % 3 === 0 ? ledCyanMat.clone() : ledGreenMat.clone()
      );
      strip.position.set(-0.46, 0.55 + row * 0.36, 0.79);
      sideWrap.add(strip);
      ledMeshes.push(strip);
    }

    const sideShadow = createContactShadowPlane(mats.contactShadowTexture, 1.35, 0.02);
    sideWrap.add(sideShadow);
    group.add(sideWrap);
  });

  // === HOME LINUX TECHNOLOGY DISPLAY TABLE (Right side) ===
  const homeTable = new THREE.Group();
  homeTable.position.set(3.4, 0, 1.25);
  homeTable.rotation.y = -0.35;
  group.add(homeTable);

  const tableTop = new THREE.Mesh(g(new THREE.BoxGeometry(2.7, 0.1, 1.38)), mats.spaceBlackAluminum);
  tableTop.position.y = 0.85;
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;
  homeTable.add(tableTop);

  // Subtle emerald OLED front desk edge trim
  const tableTrim = new THREE.Mesh(g(new THREE.BoxGeometry(2.68, 0.022, 0.025)), aisleEmeraldMat);
  tableTrim.position.set(0, 0.85, 0.7);
  homeTable.add(tableTrim);

  [
    [-1.2, -0.56],
    [1.2, -0.56],
    [-1.2, 0.56],
    [1.2, 0.56],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(g(new THREE.CylinderGeometry(0.04, 0.04, 0.84, 12)), mats.darkChassis);
    leg.position.set(lx, 0.42, lz);
    homeTable.add(leg);
  });

  // 1. Raspberry Pi mini-computer with copper fin heatsink, GPIO pins & LEDs
  const rpiGroup = new THREE.Group();
  rpiGroup.position.set(-0.88, 0.92, 0.25);
  const rpiBoard = new THREE.Mesh(g(new THREE.BoxGeometry(0.48, 0.032, 0.32)), mats.pcbGreen);
  rpiGroup.add(rpiBoard);
  const rpiSoc = new THREE.Mesh(g(new THREE.BoxGeometry(0.12, 0.045, 0.12)), mats.copperHeatsink);
  rpiSoc.position.set(-0.04, 0.032, 0);
  rpiGroup.add(rpiSoc);
  const gpio = new THREE.Mesh(g(new THREE.BoxGeometry(0.34, 0.055, 0.045)), mats.goldPin);
  gpio.position.set(-0.02, 0.038, -0.11);
  rpiGroup.add(gpio);
  const rpiPorts = new THREE.Mesh(g(new THREE.BoxGeometry(0.11, 0.085, 0.26)), mats.chromeTrim);
  rpiPorts.position.set(0.21, 0.05, 0);
  rpiGroup.add(rpiPorts);
  const rpiLed = new THREE.Mesh(g(new THREE.BoxGeometry(0.022, 0.02, 0.022)), ledGreenMat);
  rpiLed.position.set(-0.2, 0.025, 0.12);
  rpiGroup.add(rpiLed);
  homeTable.add(rpiGroup);

  // 2. 4-Bay NAS Storage Box with per-bay status LEDs
  const nasGroup = new THREE.Group();
  nasGroup.position.set(-0.18, 1.18, 0.15);
  const nasBody = new THREE.Mesh(g(new THREE.BoxGeometry(0.58, 0.56, 0.6)), mats.darkChassis);
  nasGroup.add(nasBody);
  for (let b = 0; b < 4; b++) {
    const bay = new THREE.Mesh(g(new THREE.BoxGeometry(0.1, 0.43, 0.03)), mats.matteBlackPlastic);
    bay.position.set(-0.18 + b * 0.12, -0.02, 0.305);
    nasGroup.add(bay);
    const bayLed = new THREE.Mesh(g(new THREE.BoxGeometry(0.02, 0.02, 0.02)), ledGreenMat);
    bayLed.position.set(-0.18 + b * 0.12, 0.16, 0.32);
    nasGroup.add(bayLed);
  }
  homeTable.add(nasGroup);

  // 3. Home Router with quad angled antennas & cyan status bar
  const routerGroup = new THREE.Group();
  routerGroup.position.set(0.66, 0.96, 0.24);
  const routerBody = new THREE.Mesh(g(new THREE.BoxGeometry(0.56, 0.11, 0.38)), mats.matteBlackPlastic);
  routerGroup.add(routerBody);
  const routerLed = new THREE.Mesh(g(new THREE.BoxGeometry(0.32, 0.018, 0.02)), ledCyanMat);
  routerLed.position.set(0, 0.0, 0.195);
  routerGroup.add(routerLed);
  [-0.23, -0.08, 0.08, 0.23].forEach((ax) => {
    const ant = new THREE.Mesh(g(new THREE.CylinderGeometry(0.014, 0.018, 0.44, 8)), mats.darkChassis);
    ant.position.set(ax, 0.24, -0.14);
    ant.rotation.z = ax < 0 ? 0.16 : -0.16;
    routerGroup.add(ant);
  });
  homeTable.add(routerGroup);

  // 4. Smart Home Hub (cylindrical brushed aluminum puck with luminous OLED cyan halo ring)
  const hubPuck = new THREE.Mesh(g(new THREE.CylinderGeometry(0.16, 0.18, 0.085, 28)), mats.brushedAluminum);
  hubPuck.position.set(1.06, 0.945, 0.32);
  homeTable.add(hubPuck);
  const hubRing = new THREE.Mesh(g(new THREE.TorusGeometry(0.14, 0.014, 10, 28)), aisleCyanMat);
  hubRing.rotation.x = Math.PI / 2;
  hubRing.position.set(1.06, 0.99, 0.32);
  homeTable.add(hubRing);

  // 5. Smart TV / Linux Server Telemetry Monitor at back of table
  const tvTex = createLinuxMonitorTexture();
  textures.push(tvTex);
  const tvFrame = new THREE.Mesh(g(new THREE.BoxGeometry(1.78, 1.05, 0.06)), mats.darkChassis);
  tvFrame.position.set(0.12, 1.63, -0.36);
  homeTable.add(tvFrame);
  const tvScreen = new THREE.Mesh(
    g(new THREE.PlaneGeometry(1.68, 0.95)),
    m(new THREE.MeshBasicMaterial({ map: tvTex }))
  );
  tvScreen.position.set(0.12, 1.63, -0.325);
  homeTable.add(tvScreen);

  markClickable(homeTable, 'linux-home');

  // === ANIMATED VIVID OLED NETWORK REQUEST DATA PACKETS ===
  const packetGroup = new THREE.Group();
  group.add(packetGroup);
  const flowPaths: THREE.CatmullRomCurve3[] = [
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.2, 2.95, 2.2),
      new THREE.Vector3(-2.1, 3.35, 1.4),
      new THREE.Vector3(-0.6, 3.24, 0.32),
      new THREE.Vector3(-0.6, 2.26, 0.45),
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(3.2, 1.55, 1.3),
      new THREE.Vector3(1.5, 2.85, 0.9),
      new THREE.Vector3(-0.5, 3.24, 0.35),
      new THREE.Vector3(-0.6, 1.54, 0.42),
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.4, 3.55, 3.2),
      new THREE.Vector3(-0.3, 3.32, 1.6),
      new THREE.Vector3(-0.6, 3.24, 0.32),
      new THREE.Vector3(-0.6, 2.26, 0.2),
    ]),
  ];

  const packetMeshes: { mesh: THREE.Group; path: THREE.CatmullRomCurve3; offset: number; speed: number }[] = [];
  const packetCoreGeom = g(new THREE.SphereGeometry(0.06, 12, 12));
  const packetHaloGeom = g(new THREE.SphereGeometry(0.11, 12, 12));
  flowPaths.forEach((path, pIdx) => {
    const tube = new THREE.Mesh(
      g(new THREE.TubeGeometry(path, 30, 0.016, 8, false)),
      m(new THREE.MeshBasicMaterial({ color: pIdx % 2 === 0 ? 0x00e676 : 0x00d8ff, transparent: true, opacity: 0.42 }))
    );
    packetGroup.add(tube);

    for (let k = 0; k < 3; k++) {
      const col = k % 2 === 0 ? 0x00ff88 : 0x00e5ff;
      const pktWrap = new THREE.Group();
      const core = new THREE.Mesh(packetCoreGeom, m(new THREE.MeshBasicMaterial({ color: 0xffffff })));
      const halo = new THREE.Mesh(
        packetHaloGeom,
        m(
          new THREE.MeshBasicMaterial({
            color: col,
            transparent: true,
            opacity: 0.55,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        )
      );
      pktWrap.add(core, halo);
      packetGroup.add(pktWrap);
      packetMeshes.push({ mesh: pktWrap, path, offset: k / 3 + pIdx * 0.11, speed: 0.27 + pIdx * 0.04 });
    }
  });

  const shadow = createContactShadowPlane(mats.contactShadowTexture, 2.45, 0.02);
  shadow.position.set(-0.6, 0.02, -0.4);
  group.add(shadow);

  return {
    group,
    interactables,
    setServerOpen: (open) => {
      targetOpen = open ? 1 : 0;
    },
    setExplode: (amount) => {
      targetExplode = amount;
    },
    setShowNetworkFlow: (enabled) => {
      networkFlowActive = enabled;
      packetGroup.visible = enabled;
    },
    update: (dt, elapsed) => {
      const k = 1 - Math.exp(-6 * dt);
      currentOpen += (targetOpen - currentOpen) * k;
      currentExplode += (targetExplode - currentExplode) * k;

      doorPivot.rotation.y = -currentOpen * 1.95;

      const slide = Math.max(currentOpen * 0.85, currentExplode * 1.25);
      bladeGroup.position.z = slide;
      cpuGroup.position.y = currentExplode * 0.55;
      ramGroup.position.y = currentExplode * 0.35;
      nvmeGroup.position.z = currentExplode * 0.42;

      spinningFans.forEach((fan) => {
        fan.rotation.z += dt * 13;
      });

      ledMeshes.forEach((led, idx) => {
        const blink = Math.sin(elapsed * (4.2 + (idx % 5)) + idx * 1.7) > -0.25;
        led.visible = blink;
      });

      if (networkFlowActive) {
        packetMeshes.forEach((p) => {
          const t = (elapsed * p.speed + p.offset) % 1;
          p.path.getPointAt(t, p.mesh.position);
        });
      }
    },
    dispose: () => {
      geoms.forEach((item) => item.dispose());
      materials.forEach((item) => item.dispose());
      textures.forEach((item) => item.dispose());
    },
  };
}
