import * as THREE from 'three';
import { ANDROID_PHONES, AndroidPhoneConfig } from '../../data/kazakhContent';
import { MaterialLibrary, createContactShadowPlane } from '../materials';
import { AndroidScreenMode, createAndroidScreenTexture } from '../screenTextures';
import { ZoneBuildResult } from './hubZone';

export interface AndroidZoneHandle extends ZoneBuildResult {
  setPhoneModel: (phoneId: AndroidPhoneConfig['id']) => void;
  setColorIndex: (idx: number) => void;
  setExplode: (amount: number) => void;
  setScreenMode: (mode: AndroidScreenMode) => void;
  setFlipRear: (rear: boolean) => void;
}

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const s = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  s.moveTo(x + radius, y);
  s.lineTo(x + width - radius, y);
  s.quadraticCurveTo(x + width, y, x + width, y + radius);
  s.lineTo(x + width, y + height - radius);
  s.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  s.lineTo(x + radius, y + height);
  s.quadraticCurveTo(x, y + height, x, y + height - radius);
  s.lineTo(x, y + radius);
  s.quadraticCurveTo(x, y, x + radius, y);
  return s;
}

function createRoundedSlab(width: number, height: number, depth: number, radius: number, bevel = 0.012): THREE.ExtrudeGeometry {
  const shape = createRoundedRectShape(width, height, radius);
  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.004, depth - bevel * 2),
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 16,
  });
  geom.center();
  return geom;
}

function createRoundedFrameRing(
  width: number,
  height: number,
  depth: number,
  thickness: number,
  radius: number
): THREE.ExtrudeGeometry {
  const outer = createRoundedRectShape(width, height, radius);
  const hole = new THREE.Path();
  const iw = width - thickness * 2;
  const ih = height - thickness * 2;
  const ir = Math.max(0.03, radius - thickness * 0.7);
  const x = -iw / 2;
  const y = -ih / 2;
  hole.moveTo(x + ir, y);
  hole.lineTo(x + iw - ir, y);
  hole.quadraticCurveTo(x + iw, y, x + iw, y + ir);
  hole.lineTo(x + iw, y + ih - ir);
  hole.quadraticCurveTo(x + iw, y + ih, x + iw - ir, y + ih);
  hole.lineTo(x + ir, y + ih);
  hole.quadraticCurveTo(x, y + ih, x, y + ih - ir);
  hole.lineTo(x, y + ir);
  hole.quadraticCurveTo(x, y, x + ir, y);
  outer.holes.push(hole);

  const geom = new THREE.ExtrudeGeometry(outer, {
    depth: depth - 0.016,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 3,
    curveSegments: 16,
  });
  geom.center();
  return geom;
}

export function buildAndroidZone(mats: MaterialLibrary): AndroidZoneHandle {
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

  let currentPhone = ANDROID_PHONES[0];
  let currentColorIdx = 0;
  let currentScreenMode: AndroidScreenMode = 'home';
  let targetExplode = 0;
  let currentExplode = 0;
  let targetYaw = 0.22;
  let currentYaw = 0.22;

  const markClickable = (obj: THREE.Object3D, id: string) => {
    obj.userData.interactive = { action: 'inspect', id };
    obj.traverse((c) => {
      if ((c as THREE.Mesh).isMesh) c.userData.interactive = { action: 'inspect', id };
    });
    interactables.push(obj);
  };

  // OLED Obsidian Exhibition Floor & Flagship Luminous Plinth
  const floor = new THREE.Mesh(g(new THREE.PlaneGeometry(36, 36)), mats.floorDark);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  const plinth = new THREE.Mesh(g(new THREE.CylinderGeometry(2.15, 2.42, 0.22, 64)), mats.spaceBlackAluminum);
  plinth.position.y = 0.11;
  plinth.receiveShadow = true;
  group.add(plinth);

  const tealGlowMat = m(
    new THREE.MeshStandardMaterial({
      color: 0x00f5d4,
      emissive: 0x00b89c,
      emissiveIntensity: 0.95,
      roughness: 0.16,
    })
  );
  const tealRing = new THREE.Mesh(g(new THREE.TorusGeometry(2.18, 0.025, 12, 72)), tealGlowMat);
  tealRing.rotation.x = Math.PI / 2;
  tealRing.position.y = 0.225;
  group.add(tealRing);

  const outerAuraRing = new THREE.Mesh(
    g(new THREE.RingGeometry(2.65, 2.72, 64)),
    m(new THREE.MeshBasicMaterial({ color: 0x00d8ff, transparent: true, opacity: 0.55 }))
  );
  outerAuraRing.rotation.x = -Math.PI / 2;
  outerAuraRing.position.y = 0.022;
  group.add(outerAuraRing);

  // Dynamic Phone Materials (upgraded rich glossy clearcoat & brushed metal)
  const backGlassMat = m(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(currentPhone.colors[0].hex),
      metalness: 0.3,
      roughness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.45,
    })
  );
  const frameMetalMat = m(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(currentPhone.colors[0].frameHex),
      metalness: 0.96,
      roughness: 0.18,
      clearcoat: 0.45,
      envMapIntensity: 1.6,
    })
  );
  const cameraRingMat = m(
    new THREE.MeshPhysicalMaterial({
      color: 0xe2eaf4,
      metalness: 0.98,
      roughness: 0.12,
      clearcoat: 0.6,
      envMapIntensity: 1.7,
    })
  );
  const flashLedMat = m(
    new THREE.MeshStandardMaterial({
      color: 0xfffbeb,
      emissive: 0xfef3c7,
      emissiveIntensity: 0.85,
      roughness: 0.2,
    })
  );
  const laserAfMat = m(
    new THREE.MeshStandardMaterial({
      color: 0x7f1d1d,
      emissive: 0xdc2626,
      emissiveIntensity: 0.65,
      roughness: 0.15,
    })
  );
  const leicaRedMat = m(
    new THREE.MeshStandardMaterial({
      color: 0xff2a3c,
      emissive: 0xe11d48,
      emissiveIntensity: 1.1,
      roughness: 0.2,
    })
  );

  let screenTex = createAndroidScreenTexture('home', currentPhone.brand, '#00f5d4');
  textures.push(screenTex);
  const screenMat = m(new THREE.MeshBasicMaterial({ map: screenTex }));

  // === HERO SMARTPHONE ROOT ===
  const phoneRoot = new THREE.Group();
  phoneRoot.position.set(0, 1.54, 0);
  group.add(phoneRoot);

  const phoneW = 1.14;
  const phoneH = 2.34;
  const cornerR = 0.13;

  // LAYER 1: Rounded LTPO AMOLED Display & Front Glass Assembly (+Z)
  const displayLayer = new THREE.Group();
  const displayBezel = new THREE.Mesh(
    g(createRoundedSlab(phoneW - 0.03, phoneH - 0.03, 0.026, cornerR - 0.01, 0.008)),
    mats.matteBlackPlastic
  );
  displayLayer.add(displayBezel);
  const displayPanel = new THREE.Mesh(g(new THREE.PlaneGeometry(phoneW - 0.1, phoneH - 0.1)), screenMat);
  displayPanel.position.z = 0.015;
  displayLayer.add(displayPanel);
  // Subtle punch-hole front selfie camera lens
  const selfieCam = new THREE.Mesh(g(new THREE.CylinderGeometry(0.024, 0.024, 0.008, 16)), mats.cameraLensGlass);
  selfieCam.rotation.x = Math.PI / 2;
  selfieCam.position.set(0, phoneH / 2 - 0.11, 0.016);
  displayLayer.add(selfieCam);
  phoneRoot.add(displayLayer);
  markClickable(displayLayer, 'android-display');

  // LAYER 2: Etched Copper Vapor Chamber Thermal Cooling Plate
  const coolingLayer = new THREE.Group();
  const vaporPlate = new THREE.Mesh(g(createRoundedSlab(0.88, 1.66, 0.016, 0.06, 0.004)), mats.copperHeatsink);
  coolingLayer.add(vaporPlate);
  for (let r = -2; r <= 2; r++) {
    const rib = new THREE.Mesh(g(new THREE.BoxGeometry(0.7, 0.02, 0.02)), mats.goldPin);
    rib.position.set(0, r * 0.28, 0.005);
    coolingLayer.add(rib);
  }
  phoneRoot.add(coolingLayer);

  // LAYER 3: Precision Sculpted Rounded Titanium / Aluminum Mid-Frame
  const frameLayer = new THREE.Group();
  const unibodyFrame = new THREE.Mesh(
    g(createRoundedFrameRing(phoneW, phoneH, 0.132, 0.062, cornerR)),
    frameMetalMat
  );
  frameLayer.add(unibodyFrame);

  // Metallic 5G mmWave Antenna Bands on left & right rails
  [-0.78, 0.78].forEach((ay) => {
    [-phoneW / 2, phoneW / 2].forEach((ax) => {
      const band = new THREE.Mesh(g(new THREE.BoxGeometry(0.014, 0.025, 0.134)), mats.matteBlackPlastic);
      band.position.set(ax, ay, 0);
      frameLayer.add(band);
    });
  });

  // Volume rocker & Power button on right edge
  const volBtn = new THREE.Mesh(g(new THREE.BoxGeometry(0.032, 0.34, 0.048)), frameMetalMat);
  volBtn.position.set(phoneW / 2 + 0.012, 0.34, 0);
  frameLayer.add(volBtn);
  const pwrBtn = new THREE.Mesh(g(new THREE.BoxGeometry(0.032, 0.17, 0.048)), frameMetalMat);
  pwrBtn.position.set(phoneW / 2 + 0.012, -0.02, 0);
  frameLayer.add(pwrBtn);

  // USB-C port + speaker grille holes at bottom edge
  const usbc = new THREE.Mesh(g(new THREE.BoxGeometry(0.145, 0.022, 0.048)), mats.matteBlackPlastic);
  usbc.position.set(0, -phoneH / 2 - 0.004, 0);
  frameLayer.add(usbc);
  for (let s = 0; s < 5; s++) {
    const hole = new THREE.Mesh(g(new THREE.CylinderGeometry(0.012, 0.012, 0.022, 10)), mats.matteBlackPlastic);
    hole.position.set(0.18 + s * 0.042, -phoneH / 2 - 0.004, 0);
    frameLayer.add(hole);
  }

  // Model-specific S Pen & OnePlus Alert Slider
  const sPenStick = new THREE.Mesh(g(new THREE.CylinderGeometry(0.03, 0.03, 1.56, 14)), mats.spaceBlackAluminum);
  sPenStick.position.set(-0.36, -0.35, 0);
  frameLayer.add(sPenStick);
  const sPenCap = new THREE.Mesh(g(new THREE.CylinderGeometry(0.031, 0.031, 0.12, 14)), mats.chromeTrim);
  sPenCap.position.set(-0.36, -1.1, 0);
  frameLayer.add(sPenCap);

  const alertSlider = new THREE.Mesh(g(new THREE.BoxGeometry(0.035, 0.14, 0.05)), mats.chromeTrim);
  alertSlider.position.set(-phoneW / 2 - 0.012, 0.45, 0);
  frameLayer.add(alertSlider);

  phoneRoot.add(frameLayer);

  // LAYER 4: Logic Motherboard + 3nm Flagship SoC Processor + EMI Shields
  const moboLayer = new THREE.Group();
  const phonePcb = new THREE.Mesh(g(new THREE.BoxGeometry(0.88, 0.84, 0.022)), mats.pcbDark);
  phonePcb.position.set(0, 0.56, 0);
  moboLayer.add(phonePcb);
  const socChip = new THREE.Mesh(g(new THREE.BoxGeometry(0.29, 0.29, 0.032)), mats.spaceBlackAluminum);
  socChip.position.set(-0.08, 0.52, -0.018);
  moboLayer.add(socChip);
  const socGoldTrim = new THREE.Mesh(g(new THREE.BoxGeometry(0.22, 0.22, 0.036)), mats.goldPin);
  socGoldTrim.position.set(-0.08, 0.52, -0.018);
  moboLayer.add(socGoldTrim);
  const socCoreGlow = new THREE.Mesh(g(new THREE.BoxGeometry(0.11, 0.11, 0.04)), tealGlowMat);
  socCoreGlow.position.set(-0.08, 0.52, -0.018);
  moboLayer.add(socCoreGlow);
  const emiShield = new THREE.Mesh(g(new THREE.BoxGeometry(0.26, 0.44, 0.028)), mats.brushedAluminum);
  emiShield.position.set(0.26, 0.54, -0.015);
  moboLayer.add(emiShield);
  phoneRoot.add(moboLayer);
  markClickable(moboLayer, 'android-soc');

  // LAYER 5: Silicon-Carbon Battery Pack + Dual-Ring Copper Qi2 Wireless Charging Coil
  const batteryLayer = new THREE.Group();
  const batteryPack = new THREE.Mesh(g(createRoundedSlab(0.84, 1.14, 0.048, 0.05, 0.008)), mats.matteBlackPlastic);
  batteryPack.position.set(0, -0.44, 0);
  batteryLayer.add(batteryPack);
  const qiCoilOuter = new THREE.Mesh(g(new THREE.TorusGeometry(0.28, 0.018, 12, 36)), mats.copperHeatsink);
  qiCoilOuter.position.set(0, -0.35, -0.032);
  batteryLayer.add(qiCoilOuter);
  const qiCoilInner = new THREE.Mesh(g(new THREE.TorusGeometry(0.21, 0.014, 10, 32)), mats.goldPin);
  qiCoilInner.position.set(0, -0.35, -0.032);
  batteryLayer.add(qiCoilInner);
  phoneRoot.add(batteryLayer);
  markClickable(batteryLayer, 'android-battery');

  // LAYER 6: Internal Multi-Sensor & Periscope Optical Camera Modules
  const internalCamLayer = new THREE.Group();
  const mainSensor = new THREE.Mesh(g(new THREE.BoxGeometry(0.27, 0.27, 0.095)), mats.spaceBlackAluminum);
  mainSensor.position.set(-0.22, 0.72, -0.02);
  internalCamLayer.add(mainSensor);
  const mainOptic = new THREE.Mesh(g(new THREE.CylinderGeometry(0.08, 0.08, 0.11, 20)), mats.cameraLensGlass);
  mainOptic.rotation.x = Math.PI / 2;
  mainOptic.position.set(-0.22, 0.72, -0.025);
  internalCamLayer.add(mainOptic);
  const periscopeSensor = new THREE.Mesh(g(new THREE.BoxGeometry(0.38, 0.23, 0.095)), mats.brushedAluminum);
  periscopeSensor.position.set(0.18, 0.58, -0.02);
  internalCamLayer.add(periscopeSensor);
  const prismGlass = new THREE.Mesh(g(new THREE.BoxGeometry(0.14, 0.14, 0.11)), mats.cameraLensGlass);
  prismGlass.position.set(0.12, 0.58, -0.025);
  internalCamLayer.add(prismGlass);
  phoneRoot.add(internalCamLayer);
  markClickable(internalCamLayer, 'android-camera');

  // LAYER 7: Rounded Rear Frosted Glass Panel + Model-Specific Flagship Camera Islands (-Z)
  const rearLayer = new THREE.Group();
  const rearGlass = new THREE.Mesh(
    g(createRoundedSlab(phoneW - 0.015, phoneH - 0.015, 0.03, cornerR - 0.005, 0.008)),
    backGlassMat
  );
  rearGlass.castShadow = true;
  rearLayer.add(rearGlass);

  // Realistic multi-element optical camera lens assembly
  const buildLens = (radius: number, x: number, y: number, z: number, accentRingMat?: THREE.Material) => {
    const lensGroup = new THREE.Group();
    lensGroup.position.set(x, y, z);
    const outerRing = new THREE.Mesh(g(new THREE.CylinderGeometry(radius, radius * 1.03, 0.048, 32)), accentRingMat ?? cameraRingMat);
    outerRing.rotation.x = Math.PI / 2;
    lensGroup.add(outerRing);
    const barrel = new THREE.Mesh(g(new THREE.CylinderGeometry(radius * 0.84, radius * 0.84, 0.054, 24)), mats.matteBlackPlastic);
    barrel.rotation.x = Math.PI / 2;
    lensGroup.add(barrel);
    const innerRing = new THREE.Mesh(g(new THREE.TorusGeometry(radius * 0.7, radius * 0.05, 8, 24)), mats.chromeTrim);
    innerRing.position.z = -0.026;
    lensGroup.add(innerRing);
    const glass = new THREE.Mesh(g(new THREE.CylinderGeometry(radius * 0.62, radius * 0.62, 0.058, 24)), mats.cameraLensGlass);
    glass.rotation.x = Math.PI / 2;
    lensGroup.add(glass);
    return lensGroup;
  };

  // 1. Samsung Galaxy S25 Ultra — Floating Titanium Quad-Lens Array + Laser AF & Flash
  const camSamsung = new THREE.Group();
  camSamsung.add(buildLens(0.13, 0.28, 0.82, -0.034));
  camSamsung.add(buildLens(0.13, 0.28, 0.52, -0.034));
  camSamsung.add(buildLens(0.13, 0.28, 0.22, -0.034));
  camSamsung.add(buildLens(0.088, 0.02, 0.36, -0.03));
  camSamsung.add(buildLens(0.068, 0.02, 0.68, -0.03));
  const samFlash = new THREE.Mesh(g(new THREE.CylinderGeometry(0.034, 0.034, 0.025, 16)), flashLedMat);
  samFlash.rotation.x = Math.PI / 2;
  samFlash.position.set(0.02, 0.52, -0.022);
  camSamsung.add(samFlash);
  const samLaser = new THREE.Mesh(g(new THREE.CylinderGeometry(0.024, 0.024, 0.025, 12)), laserAfMat);
  samLaser.rotation.x = Math.PI / 2;
  samLaser.position.set(0.02, 0.82, -0.022);
  camSamsung.add(samLaser);
  rearLayer.add(camSamsung);

  // 2. Google Pixel 9 Pro XL — Sculpted Metallic Camera Visor Bar
  const camPixel = new THREE.Group();
  const visorBar = new THREE.Mesh(g(new THREE.CapsuleGeometry(0.165, 0.66, 12, 24)), frameMetalMat);
  visorBar.rotation.z = Math.PI / 2;
  visorBar.scale.set(1, 1, 0.38);
  visorBar.position.set(0, 0.68, -0.042);
  camPixel.add(visorBar);
  const visorGlass = new THREE.Mesh(g(new THREE.BoxGeometry(0.68, 0.23, 0.026)), mats.matteBlackPlastic);
  visorGlass.position.set(0, 0.68, -0.064);
  camPixel.add(visorGlass);
  camPixel.add(buildLens(0.086, -0.22, 0.68, -0.068));
  camPixel.add(buildLens(0.086, 0.0, 0.68, -0.068));
  camPixel.add(buildLens(0.086, 0.22, 0.68, -0.068));
  const pxFlash = new THREE.Mesh(g(new THREE.CylinderGeometry(0.03, 0.03, 0.025, 14)), flashLedMat);
  pxFlash.rotation.x = Math.PI / 2;
  pxFlash.position.set(0.37, 0.72, -0.062);
  camPixel.add(pxFlash);
  rearLayer.add(camPixel);

  // 3. Xiaomi 15 Ultra — Large Centered Leica Camera Island with Luminous Crimson Trim
  const camXiaomi = new THREE.Group();
  const leicaIsland = new THREE.Mesh(g(new THREE.CylinderGeometry(0.43, 0.45, 0.078, 48)), mats.matteBlackPlastic);
  leicaIsland.rotation.x = Math.PI / 2;
  leicaIsland.position.set(0, 0.56, -0.05);
  camXiaomi.add(leicaIsland);
  const leicaTrim = new THREE.Mesh(g(new THREE.TorusGeometry(0.435, 0.022, 12, 48)), cameraRingMat);
  leicaTrim.position.set(0, 0.56, -0.074);
  camXiaomi.add(leicaTrim);
  const leicaRedRing = new THREE.Mesh(g(new THREE.TorusGeometry(0.4, 0.01, 8, 48)), leicaRedMat);
  leicaRedRing.position.set(0, 0.56, -0.088);
  camXiaomi.add(leicaRedRing);
  camXiaomi.add(buildLens(0.112, -0.16, 0.68, -0.078));
  camXiaomi.add(buildLens(0.112, 0.16, 0.68, -0.078));
  camXiaomi.add(buildLens(0.112, -0.16, 0.44, -0.078));
  camXiaomi.add(buildLens(0.112, 0.16, 0.44, -0.078));
  const miFlash = new THREE.Mesh(g(new THREE.CylinderGeometry(0.032, 0.032, 0.025, 14)), flashLedMat);
  miFlash.rotation.x = Math.PI / 2;
  miFlash.position.set(0, 0.84, -0.082);
  camXiaomi.add(miFlash);
  rearLayer.add(camXiaomi);

  // 4. OnePlus 13 — Offset Hasselblad Circular Island
  const camOnePlus = new THREE.Group();
  const opIsland = new THREE.Mesh(g(new THREE.CylinderGeometry(0.36, 0.37, 0.064, 42)), mats.spaceBlackAluminum);
  opIsland.rotation.x = Math.PI / 2;
  opIsland.position.set(0.14, 0.62, -0.044);
  camOnePlus.add(opIsland);
  const opTrim = new THREE.Mesh(g(new THREE.TorusGeometry(0.365, 0.018, 12, 42)), cameraRingMat);
  opTrim.position.set(0.14, 0.62, -0.066);
  camOnePlus.add(opTrim);
  camOnePlus.add(buildLens(0.098, 0.01, 0.72, -0.068));
  camOnePlus.add(buildLens(0.098, 0.27, 0.72, -0.068));
  camOnePlus.add(buildLens(0.098, 0.01, 0.51, -0.068));
  camOnePlus.add(buildLens(0.098, 0.27, 0.51, -0.068));
  const opFlash = new THREE.Mesh(g(new THREE.CylinderGeometry(0.03, 0.03, 0.025, 14)), flashLedMat);
  opFlash.rotation.x = Math.PI / 2;
  opFlash.position.set(-0.28, 0.78, -0.024);
  camOnePlus.add(opFlash);
  rearLayer.add(camOnePlus);

  // 5. HONOR Magic7 Pro — Symmetrical Squircle-in-Circle Star-Wheel Deco
  const camHonor = new THREE.Group();
  const honorRing = new THREE.Mesh(g(new THREE.CylinderGeometry(0.37, 0.39, 0.068, 42)), cameraRingMat);
  honorRing.rotation.x = Math.PI / 2;
  honorRing.position.set(0, 0.6, -0.046);
  camHonor.add(honorRing);
  const honorInner = new THREE.Mesh(g(createRoundedSlab(0.5, 0.5, 0.074, 0.1, 0.01)), mats.matteBlackPlastic);
  honorInner.position.set(0, 0.6, -0.048);
  camHonor.add(honorInner);
  camHonor.add(buildLens(0.105, 0, 0.73, -0.074));
  camHonor.add(buildLens(0.105, -0.14, 0.49, -0.074));
  camHonor.add(buildLens(0.105, 0.14, 0.49, -0.074));
  const honFlash = new THREE.Mesh(g(new THREE.CylinderGeometry(0.03, 0.03, 0.025, 14)), flashLedMat);
  honFlash.rotation.x = Math.PI / 2;
  honFlash.position.set(0, 0.58, -0.082);
  camHonor.add(honFlash);
  rearLayer.add(camHonor);

  phoneRoot.add(rearLayer);
  markClickable(rearLayer, 'android-camera');

  const syncPhoneAppearance = () => {
    const color = currentPhone.colors[currentColorIdx] ?? currentPhone.colors[0];
    backGlassMat.color.set(color.hex);
    frameMetalMat.color.set(color.frameHex);

    camSamsung.visible = currentPhone.cameraLayout === 'samsung-quad';
    camPixel.visible = currentPhone.cameraLayout === 'pixel-visor';
    camXiaomi.visible = currentPhone.cameraLayout === 'xiaomi-leica';
    camOnePlus.visible = currentPhone.cameraLayout === 'oneplus-offset';
    camHonor.visible = currentPhone.cameraLayout === 'honor-squircle';

    sPenStick.visible = currentPhone.id === 'samsung';
    sPenCap.visible = currentPhone.id === 'samsung';
    alertSlider.visible = currentPhone.id === 'oneplus';

    const nextTex = createAndroidScreenTexture(currentScreenMode, currentPhone.brand, '#00f5d4');
    textures.push(nextTex);
    screenMat.map = nextTex;
    screenMat.needsUpdate = true;
  };
  syncPhoneAppearance();

  group.add(createContactShadowPlane(mats.contactShadowTexture, 2.25, 0.23));

  return {
    group,
    interactables,
    setPhoneModel: (phoneId) => {
      const found = ANDROID_PHONES.find((p) => p.id === phoneId);
      if (found) {
        currentPhone = found;
        currentColorIdx = 0;
        syncPhoneAppearance();
      }
    },
    setColorIndex: (idx) => {
      currentColorIdx = idx;
      syncPhoneAppearance();
    },
    setExplode: (amount) => {
      targetExplode = amount;
    },
    setScreenMode: (mode) => {
      currentScreenMode = mode;
      syncPhoneAppearance();
    },
    setFlipRear: (rear) => {
      targetYaw = rear ? Math.PI - 0.22 : 0.22;
    },
    update: (dt, elapsed) => {
      const k = 1 - Math.exp(-6.5 * dt);
      currentExplode += (targetExplode - currentExplode) * k;
      currentYaw += (targetYaw - currentYaw) * k;

      const explodeAngleOffset = currentExplode * (targetYaw > 1.5 ? -0.52 : 0.52);
      phoneRoot.rotation.y = currentYaw + explodeAngleOffset + Math.sin(elapsed * 0.45) * 0.05;
      phoneRoot.position.y = 1.54 + Math.sin(elapsed * 1.1) * 0.04;

      const e = currentExplode;
      displayLayer.position.z = 0.068 + e * 0.94;
      coolingLayer.position.z = 0.034 + e * 0.56;
      frameLayer.position.z = 0.0 + e * 0.2;
      moboLayer.position.z = -0.01 - e * 0.14;
      batteryLayer.position.z = -0.01 - e * 0.34;
      internalCamLayer.position.z = -0.025 - e * 0.62;
      rearLayer.position.z = -0.068 - e * 0.94;

      sPenStick.position.y = -0.35 - e * 0.72;
      sPenCap.position.y = -1.1 - e * 0.72;
    },
    dispose: () => {
      geoms.forEach((item) => item.dispose());
      materials.forEach((item) => item.dispose());
      textures.forEach((item) => item.dispose());
    },
  };
}
