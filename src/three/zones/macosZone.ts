import * as THREE from 'three';
import { MaterialLibrary, createContactShadowPlane } from '../materials';
import { MacScreenMode, createMacScreenTexture } from '../screenTextures';
import { ZoneBuildResult } from './hubZone';

export type MacDeviceFocus = 'macbook' | 'imac' | 'macmini' | 'macstudio';

export interface MacZoneHandle extends ZoneBuildResult {
  setExplode: (amount: number) => void;
  setDeviceFocus: (device: MacDeviceFocus) => void;
  setScreenMode: (mode: MacScreenMode) => void;
}

export function buildMacZone(mats: MaterialLibrary): MacZoneHandle {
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

  const markClickable = (obj: THREE.Object3D, id: string) => {
    obj.userData.interactive = { action: 'inspect', id };
    obj.traverse((c) => {
      if ((c as THREE.Mesh).isMesh) c.userData.interactive = { action: 'inspect', id };
    });
    interactables.push(obj);
  };

  // OLED Obsidian-Slate Minimalist Apple Studio Floor & Anodized Circular Stage
  const floor = new THREE.Mesh(g(new THREE.PlaneGeometry(36, 36)), mats.floorStudioLight);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  const podiumOuter = new THREE.Mesh(g(new THREE.CylinderGeometry(3.65, 3.9, 0.14, 64)), mats.spaceBlackAluminum);
  podiumOuter.position.y = 0.07;
  podiumOuter.receiveShadow = true;
  group.add(podiumOuter);

  const podiumTop = new THREE.Mesh(g(new THREE.CylinderGeometry(3.38, 3.45, 0.08, 64)), mats.darkChassis);
  podiumTop.position.y = 0.16;
  podiumTop.receiveShadow = true;
  group.add(podiumTop);

  const iceRimMat = m(
    new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.25,
      roughness: 0.15,
    })
  );
  const podiumRing = new THREE.Mesh(g(new THREE.TorusGeometry(3.46, 0.022, 12, 84)), iceRimMat);
  podiumRing.rotation.x = Math.PI / 2;
  podiumRing.position.y = 0.19;
  group.add(podiumRing);

  const macScreenTex = createMacScreenTexture('desktop');
  textures.push(macScreenTex);
  const macScreenMat = m(new THREE.MeshBasicMaterial({ map: macScreenTex }));

  const siliconChipMat = m(
    new THREE.MeshPhysicalMaterial({
      color: 0x1e293b,
      metalness: 0.96,
      roughness: 0.12,
      clearcoat: 1.0,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.35,
    })
  );

  const keyBacklightMat = m(
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.55 })
  );

  const ledWhiteMat = m(new THREE.MeshBasicMaterial({ color: 0xf8fafc }));

  // =========================================================================
  // 1. MACBOOK PRO (Precision unibody + Apple Silicon internals on explode)
  // =========================================================================
  const mbpGroup = new THREE.Group();
  mbpGroup.position.set(0, 0.28, 0.2);
  group.add(mbpGroup);

  const mbpBottomShell = new THREE.Mesh(g(new THREE.BoxGeometry(2.72, 0.058, 1.86)), mats.brushedAluminum);
  mbpBottomShell.castShadow = true;
  mbpGroup.add(mbpBottomShell);

  // Internal Apple Silicon Logic Board & Dual Radial Blower Thermal System
  const mbpInternals = new THREE.Group();
  const logicBoard = new THREE.Mesh(g(new THREE.BoxGeometry(2.38, 0.03, 0.74)), mats.pcbDark);
  logicBoard.position.set(0, 0.04, -0.46);
  mbpInternals.add(logicBoard);

  // Apple Silicon M-series SoC + Unified Memory Dies + Luminous Substrate Rim
  const socSubstrate = new THREE.Mesh(g(new THREE.BoxGeometry(0.44, 0.024, 0.44)), mats.goldPin);
  socSubstrate.position.set(0, 0.056, -0.46);
  mbpInternals.add(socSubstrate);

  const socDie = new THREE.Mesh(g(new THREE.BoxGeometry(0.34, 0.042, 0.34)), siliconChipMat);
  socDie.position.set(0, 0.072, -0.46);
  mbpInternals.add(socDie);

  const socHalo = new THREE.Mesh(g(new THREE.TorusGeometry(0.24, 0.01, 8, 32)), iceRimMat);
  socHalo.rotation.x = Math.PI / 2;
  socHalo.position.set(0, 0.095, -0.46);
  mbpInternals.add(socHalo);

  // Dual Unified Memory Packages flanking SoC
  [-0.31, 0.31].forEach((ux) => {
    const um = new THREE.Mesh(g(new THREE.BoxGeometry(0.14, 0.036, 0.28)), mats.spaceBlackAluminum);
    um.position.set(ux, 0.068, -0.46);
    mbpInternals.add(um);
  });

  // Dual Copper Heatpipes running to twin blower fans
  [-0.08, 0.08].forEach((hz) => {
    const heatPipe = new THREE.Mesh(g(new THREE.BoxGeometry(1.58, 0.026, 0.055)), mats.copperHeatsink);
    heatPipe.position.set(0, 0.068, -0.46 + hz);
    mbpInternals.add(heatPipe);
  });

  const mbpFans: THREE.Group[] = [];
  [-0.84, 0.84].forEach((fx) => {
    const fanHouse = new THREE.Mesh(g(new THREE.CylinderGeometry(0.24, 0.24, 0.038, 24)), mats.matteBlackPlastic);
    fanHouse.position.set(fx, 0.06, -0.46);
    mbpInternals.add(fanHouse);

    const rotor = new THREE.Group();
    rotor.position.set(fx, 0.065, -0.46);
    const hub = new THREE.Mesh(g(new THREE.CylinderGeometry(0.06, 0.06, 0.042, 14)), mats.chromeTrim);
    rotor.add(hub);
    for (let b = 0; b < 4; b++) {
      const blade = new THREE.Mesh(g(new THREE.BoxGeometry(0.4, 0.02, 0.035)), mats.darkChassis);
      blade.rotation.y = (b * Math.PI) / 4;
      rotor.add(blade);
    }
    mbpInternals.add(rotor);
    mbpFans.push(rotor);
  });

  // 6-cell layered Lithium Polymer battery pack with gold flex ribbon
  for (let b = 0; b < 3; b++) {
    const cell = new THREE.Mesh(g(new THREE.BoxGeometry(0.72, 0.042, 0.74)), mats.matteBlackPlastic);
    cell.position.set(-0.77 + b * 0.77, 0.045, 0.36);
    mbpInternals.add(cell);
  }
  const flexRibbon = new THREE.Mesh(g(new THREE.BoxGeometry(0.18, 0.015, 0.48)), mats.goldPin);
  flexRibbon.position.set(0, 0.068, -0.02);
  mbpInternals.add(flexRibbon);
  mbpGroup.add(mbpInternals);

  // Top Aluminum Deck + Keyboard + Stereo Speaker Grilles + Trackpad + Side Ports
  const mbpTopDeck = new THREE.Group();
  mbpTopDeck.position.y = 0.08;
  const deckPlate = new THREE.Mesh(g(new THREE.BoxGeometry(2.72, 0.056, 1.86)), mats.brushedAluminum);
  deckPlate.castShadow = true;
  mbpTopDeck.add(deckPlate);

  // Front thumb-opening cutout notch
  const thumbNotch = new THREE.Mesh(g(new THREE.BoxGeometry(0.36, 0.022, 0.05)), mats.spaceBlackAluminum);
  thumbNotch.position.set(0, 0.02, 0.91);
  mbpTopDeck.add(thumbNotch);

  // Stereo Speaker Grilles flanking keyboard
  [-1.18, 1.18].forEach((sx) => {
    const grille = new THREE.Mesh(g(new THREE.BoxGeometry(0.18, 0.012, 0.78)), mats.serverPerforated);
    grille.position.set(sx, 0.028, -0.18);
    mbpTopDeck.add(grille);
  });

  const kbWell = new THREE.Mesh(g(new THREE.BoxGeometry(2.12, 0.015, 0.78)), mats.matteBlackPlastic);
  kbWell.position.set(0, 0.03, -0.18);
  mbpTopDeck.add(kbWell);

  const kbGlow = new THREE.Mesh(g(new THREE.BoxGeometry(2.04, 0.008, 0.72)), keyBacklightMat);
  kbGlow.position.set(0, 0.034, -0.18);
  mbpTopDeck.add(kbGlow);

  for (let row = 0; row < 5; row++) {
    const keyRow = new THREE.Mesh(g(new THREE.BoxGeometry(2.02, 0.018, 0.105)), mats.darkChassis);
    keyRow.position.set(0, 0.04, -0.48 + row * 0.145);
    mbpTopDeck.add(keyRow);
  }

  // Force Touch Trackpad with fine dark border
  const trackpadBorder = new THREE.Mesh(g(new THREE.BoxGeometry(0.96, 0.008, 0.58)), mats.spaceBlackAluminum);
  trackpadBorder.position.set(0, 0.028, 0.52);
  mbpTopDeck.add(trackpadBorder);
  const trackpad = new THREE.Mesh(g(new THREE.BoxGeometry(0.93, 0.011, 0.55)), mats.brushedAluminum);
  trackpad.position.set(0, 0.029, 0.52);
  mbpTopDeck.add(trackpad);

  // Left & Right Ports (MagSafe, Thunderbolt USB-C, HDMI, SDXC)
  [-0.58, -0.34, -0.14].forEach((pz) => {
    const portL = new THREE.Mesh(g(new THREE.BoxGeometry(0.024, 0.026, 0.095)), mats.matteBlackPlastic);
    portL.position.set(-1.362, 0, pz);
    mbpTopDeck.add(portL);
    const portR = portL.clone();
    portR.position.x = 1.362;
    mbpTopDeck.add(portR);
  });
  mbpGroup.add(mbpTopDeck);

  // Slim Bezel Liquid Retina XDR Display Lid with Signature Camera Notch
  const mbpLidGroup = new THREE.Group();
  mbpLidGroup.position.set(0, 0.1, -0.91);
  mbpLidGroup.rotation.x = -0.22;
  const lidBack = new THREE.Mesh(g(new THREE.BoxGeometry(2.72, 1.74, 0.042)), mats.brushedAluminum);
  lidBack.position.set(0, 0.87, 0);
  lidBack.castShadow = true;
  mbpLidGroup.add(lidBack);
  const lidBezel = new THREE.Mesh(g(new THREE.BoxGeometry(2.66, 1.68, 0.015)), mats.matteBlackPlastic);
  lidBezel.position.set(0, 0.87, 0.022);
  mbpLidGroup.add(lidBezel);
  const lidScreen = new THREE.Mesh(g(new THREE.PlaneGeometry(2.56, 1.58)), macScreenMat);
  lidScreen.position.set(0, 0.87, 0.032);
  mbpLidGroup.add(lidScreen);
  // Signature camera notch + webcam lens
  const camNotch = new THREE.Mesh(g(new THREE.BoxGeometry(0.32, 0.075, 0.012)), mats.matteBlackPlastic);
  camNotch.position.set(0, 1.625, 0.034);
  mbpLidGroup.add(camNotch);
  const camDot = new THREE.Mesh(g(new THREE.CylinderGeometry(0.016, 0.016, 0.014, 12)), mats.cameraLensGlass);
  camDot.rotation.x = Math.PI / 2;
  camDot.position.set(0, 1.628, 0.038);
  mbpLidGroup.add(camDot);
  mbpGroup.add(mbpLidGroup);

  markClickable(mbpGroup, 'mac-book');

  // =========================================================================
  // 2. iMAC (Vibrant Sapphire-Blue Anodized Aluminum All-in-One)
  // =========================================================================
  const imacGroup = new THREE.Group();
  imacGroup.position.set(0, 0.2, 0);
  imacGroup.visible = false;
  group.add(imacGroup);

  const imacTintMat = m(
    new THREE.MeshPhysicalMaterial({
      color: 0x3b82f6,
      metalness: 0.78,
      roughness: 0.22,
      clearcoat: 0.55,
      envMapIntensity: 1.45,
    })
  );
  const imacFoot = new THREE.Mesh(g(new THREE.BoxGeometry(0.94, 0.04, 0.66)), imacTintMat);
  imacFoot.position.set(0, 0.02, -0.06);
  imacGroup.add(imacFoot);
  const imacNeck = new THREE.Mesh(g(new THREE.BoxGeometry(0.56, 0.92, 0.045)), imacTintMat);
  imacNeck.position.set(0, 0.48, -0.22);
  imacGroup.add(imacNeck);

  const imacPanel = new THREE.Mesh(g(new THREE.BoxGeometry(2.88, 2.0, 0.075)), imacTintMat);
  imacPanel.position.set(0, 1.48, -0.14);
  imacPanel.castShadow = true;
  imacGroup.add(imacPanel);

  const imacChin = new THREE.Mesh(g(new THREE.BoxGeometry(2.88, 0.32, 0.08)), mats.brushedAluminum);
  imacChin.position.set(0, 0.64, -0.138);
  imacGroup.add(imacChin);

  const imacScreen = new THREE.Mesh(g(new THREE.PlaneGeometry(2.74, 1.58)), macScreenMat);
  imacScreen.position.set(0, 1.62, -0.095);
  imacGroup.add(imacScreen);

  // Magic Keyboard & Mouse
  const magicKb = new THREE.Mesh(g(new THREE.BoxGeometry(1.18, 0.03, 0.42)), mats.brushedAluminum);
  magicKb.position.set(-0.22, 0.02, 0.72);
  imacGroup.add(magicKb);
  const magicKeys = new THREE.Mesh(g(new THREE.BoxGeometry(1.1, 0.012, 0.34)), mats.chromeTrim);
  magicKeys.position.set(-0.22, 0.038, 0.72);
  imacGroup.add(magicKeys);
  const magicMouse = new THREE.Mesh(g(new THREE.CapsuleGeometry(0.08, 0.14, 8, 16)), mats.chromeTrim);
  magicMouse.rotation.x = Math.PI / 2;
  magicMouse.scale.set(1, 1, 0.35);
  magicMouse.position.set(0.76, 0.035, 0.72);
  imacGroup.add(magicMouse);
  markClickable(imacGroup, 'mac-imac');

  // =========================================================================
  // 3. MAC MINI (Compact CNC Aluminum Unibody + Internal Core)
  // =========================================================================
  const miniGroup = new THREE.Group();
  miniGroup.position.set(0, 0.56, 0);
  miniGroup.visible = false;
  group.add(miniGroup);

  const miniShell = new THREE.Mesh(g(new THREE.BoxGeometry(1.68, 0.46, 1.68)), mats.brushedAluminum);
  miniShell.castShadow = true;
  miniGroup.add(miniShell);

  const miniLed = new THREE.Mesh(g(new THREE.SphereGeometry(0.02, 10, 10)), ledWhiteMat);
  miniLed.position.set(0.62, -0.12, 0.85);
  miniGroup.add(miniLed);

  const miniBase = new THREE.Mesh(g(new THREE.CylinderGeometry(0.7, 0.74, 0.08, 40)), mats.matteBlackPlastic);
  miniBase.position.y = -0.26;
  miniGroup.add(miniBase);

  const miniInternalBoard = new THREE.Mesh(g(new THREE.BoxGeometry(1.4, 0.05, 1.4)), mats.pcbDark);
  miniInternalBoard.position.y = 0;
  miniGroup.add(miniInternalBoard);

  const miniSoc = new THREE.Mesh(g(new THREE.BoxGeometry(0.4, 0.085, 0.4)), siliconChipMat);
  miniSoc.position.y = 0.065;
  miniGroup.add(miniSoc);

  for (let p = 0; p < 5; p++) {
    const port = new THREE.Mesh(g(new THREE.BoxGeometry(0.11, 0.08, 0.04)), mats.matteBlackPlastic);
    port.position.set(-0.46 + p * 0.23, -0.02, -0.85);
    miniGroup.add(port);
  }
  markClickable(miniGroup, 'mac-mini');

  // =========================================================================
  // 4. MAC STUDIO + APPLE STUDIO DISPLAY
  // =========================================================================
  const studioGroup = new THREE.Group();
  studioGroup.position.set(0, 0.2, 0);
  studioGroup.visible = false;
  group.add(studioGroup);

  const sdFoot = new THREE.Mesh(g(new THREE.BoxGeometry(0.96, 0.04, 0.64)), mats.brushedAluminum);
  sdFoot.position.set(-0.45, 0.02, -0.2);
  studioGroup.add(sdFoot);
  const sdNeck = new THREE.Mesh(g(new THREE.BoxGeometry(0.42, 0.92, 0.05)), mats.brushedAluminum);
  sdNeck.position.set(-0.45, 0.48, -0.35);
  studioGroup.add(sdNeck);
  const sdBody = new THREE.Mesh(g(new THREE.BoxGeometry(2.78, 1.74, 0.09)), mats.brushedAluminum);
  sdBody.position.set(-0.45, 1.42, -0.25);
  sdBody.castShadow = true;
  studioGroup.add(sdBody);
  const sdScreen = new THREE.Mesh(g(new THREE.PlaneGeometry(2.64, 1.58)), macScreenMat);
  sdScreen.position.set(-0.45, 1.42, -0.2);
  studioGroup.add(sdScreen);

  const macStudioBox = new THREE.Group();
  macStudioBox.position.set(1.52, 0.48, 0.12);
  const msOuter = new THREE.Mesh(g(new THREE.BoxGeometry(1.2, 0.88, 1.2)), mats.brushedAluminum);
  msOuter.castShadow = true;
  macStudioBox.add(msOuter);
  const msCore = new THREE.Mesh(g(new THREE.CylinderGeometry(0.48, 0.48, 0.54, 36)), mats.copperHeatsink);
  macStudioBox.add(msCore);
  const msVent = new THREE.Mesh(g(new THREE.BoxGeometry(1.16, 0.09, 1.16)), mats.matteBlackPlastic);
  msVent.position.y = -0.44;
  macStudioBox.add(msVent);
  const sdSlot = new THREE.Mesh(g(new THREE.BoxGeometry(0.16, 0.025, 0.02)), mats.matteBlackPlastic);
  sdSlot.position.set(0.24, -0.24, 0.605);
  macStudioBox.add(sdSlot);
  [-0.24, -0.08].forEach((ux) => {
    const usb = new THREE.Mesh(g(new THREE.BoxGeometry(0.06, 0.025, 0.02)), mats.matteBlackPlastic);
    usb.position.set(ux, -0.24, 0.605);
    macStudioBox.add(usb);
  });
  const msLed = new THREE.Mesh(g(new THREE.SphereGeometry(0.016, 10, 10)), ledWhiteMat);
  msLed.position.set(0.45, -0.24, 0.605);
  macStudioBox.add(msLed);
  studioGroup.add(macStudioBox);
  markClickable(studioGroup, 'mac-studio');

  group.add(createContactShadowPlane(mats.contactShadowTexture, 3.3, 0.21));

  return {
    group,
    interactables,
    setExplode: (amount) => {
      targetExplode = amount;
    },
    setDeviceFocus: (device) => {
      mbpGroup.visible = device === 'macbook';
      imacGroup.visible = device === 'imac';
      miniGroup.visible = device === 'macmini';
      studioGroup.visible = device === 'macstudio';
    },
    setScreenMode: (mode) => {
      const next = createMacScreenTexture(mode);
      textures.push(next);
      macScreenMat.map = next;
      macScreenMat.needsUpdate = true;
    },
    update: (dt) => {
      const k = 1 - Math.exp(-6.5 * dt);
      currentExplode += (targetExplode - currentExplode) * k;

      mbpBottomShell.position.y = -currentExplode * 0.45;
      mbpInternals.position.y = currentExplode * 0.04;
      mbpTopDeck.position.y = 0.08 + currentExplode * 0.58;
      mbpLidGroup.position.y = 0.1 + currentExplode * 0.58;

      miniShell.position.y = currentExplode * 0.65;
      miniBase.position.y = -0.26 - currentExplode * 0.32;
      miniSoc.position.y = 0.065 + currentExplode * 0.2;

      msOuter.position.y = currentExplode * 0.55;
      msCore.position.y = currentExplode * 0.05;

      mbpFans.forEach((f) => {
        f.rotation.y += dt * 8;
      });
    },
    dispose: () => {
      geoms.forEach((item) => item.dispose());
      materials.forEach((item) => item.dispose());
      textures.forEach((item) => item.dispose());
    },
  };
}
