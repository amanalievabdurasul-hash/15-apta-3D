import * as THREE from 'three';
import { ExhibitionZone } from '../../data/kazakhContent';
import { MaterialLibrary, createContactShadowPlane } from '../materials';
import { createPortalSignTexture } from '../screenTextures';

export interface ZoneBuildResult {
  group: THREE.Group;
  interactables: THREE.Object3D[];
  update: (dt: number, elapsed: number) => void;
  dispose: () => void;
}

function registerInteractive(
  target: THREE.Object3D,
  interactables: THREE.Object3D[],
  meta: { action: 'zone' | 'inspect'; id: string; label?: string }
) {
  target.userData.interactive = meta;
  target.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.userData.interactive = meta;
    }
  });
  interactables.push(target);
}

export function buildHubZone(mats: MaterialLibrary): ZoneBuildResult {
  const group = new THREE.Group();
  const interactables: THREE.Object3D[] = [];
  const disposableTextures: THREE.Texture[] = [];
  const disposableMaterials: THREE.Material[] = [];
  const disposableGeoms: THREE.BufferGeometry[] = [];

  const trackGeom = <T extends THREE.BufferGeometry>(g: T): T => {
    disposableGeoms.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposableMaterials.push(m);
    return m;
  };

  // Architectural circular gallery floor & stepped obsidian dais
  const floor = new THREE.Mesh(trackGeom(new THREE.CylinderGeometry(24, 24, 0.2, 64)), mats.floorDark);
  floor.position.y = -0.1;
  floor.receiveShadow = true;
  group.add(floor);

  const centerDaisLower = new THREE.Mesh(
    trackGeom(new THREE.CylinderGeometry(3.85, 4.15, 0.14, 64)),
    mats.darkChassis
  );
  centerDaisLower.position.y = 0.07;
  centerDaisLower.receiveShadow = true;
  group.add(centerDaisLower);

  const centerDais = new THREE.Mesh(
    trackGeom(new THREE.CylinderGeometry(3.25, 3.55, 0.22, 64)),
    mats.spaceBlackAluminum
  );
  centerDais.position.y = 0.22;
  centerDais.receiveShadow = true;
  group.add(centerDais);

  // Vivid OLED cyan & sapphire concentric floor light rings
  const cyanGlowMat = trackMat(
    new THREE.MeshBasicMaterial({ color: 0x00d8ff, transparent: true, opacity: 0.85 })
  );
  const violetGlowMat = trackMat(
    new THREE.MeshBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: 0.65 })
  );

  const daisRim = new THREE.Mesh(trackGeom(new THREE.TorusGeometry(3.38, 0.028, 12, 72)), cyanGlowMat);
  daisRim.rotation.x = Math.PI / 2;
  daisRim.position.y = 0.33;
  group.add(daisRim);

  const floorRing = new THREE.Mesh(trackGeom(new THREE.RingGeometry(4.12, 4.24, 72)), cyanGlowMat);
  floorRing.rotation.x = -Math.PI / 2;
  floorRing.position.y = 0.025;
  group.add(floorRing);

  const midRing = new THREE.Mesh(trackGeom(new THREE.RingGeometry(7.2, 7.26, 72)), violetGlowMat);
  midRing.rotation.x = -Math.PI / 2;
  midRing.position.y = 0.025;
  group.add(midRing);

  const outerRing = new THREE.Mesh(trackGeom(new THREE.RingGeometry(11.1, 11.24, 84)), cyanGlowMat);
  outerRing.rotation.x = -Math.PI / 2;
  outerRing.position.y = 0.025;
  group.add(outerRing);

  // Architectural Museum Perimeter Ribs (8 sculpted obsidian columns with luminous sapphire-cyan ribs)
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const r = 13.8;
    const col = new THREE.Mesh(trackGeom(new THREE.BoxGeometry(0.46, 8.2, 0.72)), mats.darkChassis);
    col.position.set(Math.cos(angle) * r, 4.1, Math.sin(angle) * r);
    col.rotation.y = -angle;
    group.add(col);

    const trimColor = i % 2 === 0 ? 0x00d8ff : 0x7c3aed;
    const trim = new THREE.Mesh(
      trackGeom(new THREE.BoxGeometry(0.06, 7.2, 0.07)),
      trackMat(new THREE.MeshBasicMaterial({ color: trimColor, transparent: true, opacity: 0.75 }))
    );
    trim.position.set(Math.cos(angle) * (r - 0.28), 3.9, Math.sin(angle) * (r - 0.28));
    trim.rotation.y = -angle;
    group.add(trim);
  }

  // Subtle holographic beam column rising from center dais
  const beamMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0x00c8ff,
      transparent: true,
      opacity: 0.08,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const centerBeam = new THREE.Mesh(trackGeom(new THREE.CylinderGeometry(1.15, 2.2, 5.2, 32, 1, true)), beamMat);
  centerBeam.position.y = 2.9;
  group.add(centerBeam);

  // Centerpiece Floating 3D Holographic Operating Systems Core
  const coreGroup = new THREE.Group();
  coreGroup.position.set(0, 2.85, 0);
  group.add(coreGroup);

  const innerHeart = new THREE.Mesh(
    trackGeom(new THREE.OctahedronGeometry(0.58, 1)),
    trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x67e8f9,
      })
    )
  );
  coreGroup.add(innerHeart);

  const innerCore = new THREE.Mesh(
    trackGeom(new THREE.IcosahedronGeometry(0.98, 1)),
    trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x00a8ff,
        emissive: 0x0066ff,
        emissiveIntensity: 1.2,
        metalness: 0.88,
        roughness: 0.12,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.88,
      })
    )
  );
  coreGroup.add(innerCore);

  const wireGlobe = new THREE.Mesh(
    trackGeom(new THREE.IcosahedronGeometry(1.56, 2)),
    trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x00e5ff,
        wireframe: true,
        transparent: true,
        opacity: 0.48,
      })
    )
  );
  coreGroup.add(wireGlobe);

  const gyroRing1 = new THREE.Mesh(
    trackGeom(new THREE.TorusGeometry(1.98, 0.032, 16, 84)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x00c8ff,
        emissiveIntensity: 1.35,
        metalness: 0.92,
        roughness: 0.14,
      })
    )
  );
  gyroRing1.rotation.x = Math.PI / 3;
  coreGroup.add(gyroRing1);

  const gyroRing2 = new THREE.Mesh(
    trackGeom(new THREE.TorusGeometry(2.3, 0.026, 16, 84)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xa78bfa,
        emissive: 0x7c3aed,
        emissiveIntensity: 1.25,
        metalness: 0.92,
        roughness: 0.14,
      })
    )
  );
  gyroRing2.rotation.y = Math.PI / 4;
  gyroRing2.rotation.x = -Math.PI / 4;
  coreGroup.add(gyroRing2);

  // Precision metallic equator collar
  const gyroRing3 = new THREE.Mesh(
    trackGeom(new THREE.TorusGeometry(1.74, 0.018, 12, 72)),
    mats.chromeTrim
  );
  gyroRing3.rotation.x = Math.PI / 2;
  coreGroup.add(gyroRing3);

  // Orbiting processor crystal nodes around globe (one per OS signature color)
  const orbitNodes: THREE.Group[] = [];
  const nodeColors = [0x00e676, 0x0099ff, 0xe2f1ff, 0x00f5d4];
  for (let i = 0; i < 4; i++) {
    const nodeWrap = new THREE.Group();
    const node = new THREE.Mesh(
      trackGeom(new THREE.OctahedronGeometry(0.17, 0)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: nodeColors[i],
          emissive: nodeColors[i],
          emissiveIntensity: 1.4,
          metalness: 0.75,
          roughness: 0.15,
        })
      )
    );
    nodeWrap.add(node);

    const halo = new THREE.Mesh(
      trackGeom(new THREE.TorusGeometry(0.26, 0.014, 8, 24)),
      trackMat(new THREE.MeshBasicMaterial({ color: nodeColors[i], transparent: true, opacity: 0.85 }))
    );
    halo.rotation.x = Math.PI / 2.2;
    nodeWrap.add(halo);

    coreGroup.add(nodeWrap);
    orbitNodes.push(nodeWrap);
  }

  // Subtle floating 3D OLED atmospheric light dust particles
  const particleCount = 160;
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);
  const palette = [
    new THREE.Color(0x00e5ff),
    new THREE.Color(0x8b5cf6),
    new THREE.Color(0x00e676),
    new THREE.Color(0x3b82f6),
  ];
  for (let i = 0; i < particleCount; i++) {
    const angle = (i * 2.39996) % (Math.PI * 2);
    const radius = 2.2 + ((i * 37) % 100) * 0.11;
    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = 0.6 + ((i * 53) % 100) * 0.068;
    positions[i * 3 + 2] = Math.sin(angle) * radius;

    const c = palette[i % palette.length];
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  const dustGeom = trackGeom(new THREE.BufferGeometry());
  dustGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  dustGeom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const dustPoints = new THREE.Points(
    dustGeom,
    trackMat(
      new THREE.PointsMaterial({
        size: 0.085,
        vertexColors: true,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    )
  );
  group.add(dustPoints);

  group.add(createContactShadowPlane(mats.contactShadowTexture, 4.1, 0.02));

  // Four Interactive Portals arranged in an inviting semi-circle arc facing the entry camera
  const portalDefs: {
    zone: ExhibitionZone;
    title: string;
    subtitle: string;
    colorHex: string;
    colorInt: number;
    pos: [number, number, number];
    rotY: number;
  }[] = [
    {
      zone: 'linux',
      title: 'Linux әлемі',
      subtitle: 'Серверлер · Дата-орталық',
      colorHex: '#00e676',
      colorInt: 0x00e676,
      pos: [-6.4, 0, -2.4],
      rotY: 0.48,
    },
    {
      zone: 'windows',
      title: 'Windows әлемі',
      subtitle: 'Ойын ДК · Жұмыс станциясы',
      colorHex: '#00a8ff',
      colorInt: 0x00a8ff,
      pos: [-2.4, 0, -5.8],
      rotY: 0.16,
    },
    {
      zone: 'macos',
      title: 'macOS әлемі',
      subtitle: 'Apple Silicon · Студия',
      colorHex: '#e2f1ff',
      colorInt: 0xdbeafe,
      pos: [2.4, 0, -5.8],
      rotY: -0.16,
    },
    {
      zone: 'android',
      title: 'Android әлемі',
      subtitle: 'Флагман смартфондар',
      colorHex: '#00f5d4',
      colorInt: 0x00f5d4,
      pos: [6.4, 0, -2.4],
      rotY: -0.48,
    },
  ];

  const portalTotems: THREE.Group[] = [];

  portalDefs.forEach((p) => {
    const portalGroup = new THREE.Group();
    portalGroup.position.set(...p.pos);
    portalGroup.rotation.y = p.rotY;

    // Stepped obsidian podium base + luminous edge collar
    const base = new THREE.Mesh(
      trackGeom(new THREE.CylinderGeometry(1.48, 1.7, 0.24, 40)),
      mats.spaceBlackAluminum
    );
    base.position.y = 0.12;
    base.receiveShadow = true;
    portalGroup.add(base);

    const accentMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: p.colorInt,
        emissive: p.colorInt,
        emissiveIntensity: 0.95,
        roughness: 0.18,
      })
    );

    const podiumRing = new THREE.Mesh(
      trackGeom(new THREE.TorusGeometry(1.52, 0.026, 10, 48)),
      accentMat
    );
    podiumRing.rotation.x = Math.PI / 2;
    podiumRing.position.y = 0.24;
    portalGroup.add(podiumRing);

    // Architectural arch pillars + metallic bevel trim + lintel
    const leftPillar = new THREE.Mesh(
      trackGeom(new THREE.BoxGeometry(0.24, 3.74, 0.38)),
      mats.darkChassis
    );
    leftPillar.position.set(-1.34, 1.99, 0);
    portalGroup.add(leftPillar);

    const rightPillar = new THREE.Mesh(
      trackGeom(new THREE.BoxGeometry(0.24, 3.74, 0.38)),
      mats.darkChassis
    );
    rightPillar.position.set(1.34, 1.99, 0);
    portalGroup.add(rightPillar);

    const topLintel = new THREE.Mesh(
      trackGeom(new THREE.BoxGeometry(3.04, 0.28, 0.44)),
      mats.spaceBlackAluminum
    );
    topLintel.position.set(0, 3.88, 0);
    portalGroup.add(topLintel);

    // Chrome architectural accent brackets on arch shoulders
    [-1.34, 1.34].forEach((bx) => {
      const cap = new THREE.Mesh(trackGeom(new THREE.BoxGeometry(0.28, 0.08, 0.44)), mats.chromeTrim);
      cap.position.set(bx, 3.72, 0);
      portalGroup.add(cap);
    });

    // Vivid luminous OLED accent strips framing inside of arch
    const stripLeft = new THREE.Mesh(trackGeom(new THREE.BoxGeometry(0.055, 3.56, 0.07)), accentMat);
    stripLeft.position.set(-1.19, 1.93, 0.17);
    portalGroup.add(stripLeft);

    const stripRight = new THREE.Mesh(trackGeom(new THREE.BoxGeometry(0.055, 3.56, 0.07)), accentMat);
    stripRight.position.set(1.19, 1.93, 0.17);
    portalGroup.add(stripRight);

    const stripTop = new THREE.Mesh(trackGeom(new THREE.BoxGeometry(2.44, 0.055, 0.07)), accentMat);
    stripTop.position.set(0, 3.71, 0.17);
    portalGroup.add(stripTop);

    // Subtle translucent OLED holographic portal veil
    const portalVeil = new THREE.Mesh(
      trackGeom(new THREE.PlaneGeometry(2.32, 3.42)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: p.colorInt,
          transparent: true,
          opacity: 0.07,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      )
    );
    portalVeil.position.set(0, 1.98, -0.05);
    portalGroup.add(portalVeil);

    // High-contrast Kazakh OLED sign plate mounted cleanly at arch top
    const signTex = createPortalSignTexture(p.title, p.subtitle, p.colorHex);
    disposableTextures.push(signTex);
    const signBack = new THREE.Mesh(
      trackGeom(new THREE.BoxGeometry(2.54, 0.98, 0.06)),
      mats.spaceBlackAluminum
    );
    signBack.position.set(0, 4.5, 0.04);
    portalGroup.add(signBack);

    const signMesh = new THREE.Mesh(
      trackGeom(new THREE.PlaneGeometry(2.48, 0.92)),
      trackMat(new THREE.MeshBasicMaterial({ map: signTex }))
    );
    signMesh.position.set(0, 4.5, 0.08);
    portalGroup.add(signMesh);

    // Detailed Miniature 3D Hardware Totem floating inside each portal
    const totem = new THREE.Group();
    totem.position.set(0, 1.62, 0);
    if (p.zone === 'linux') {
      const rack = new THREE.Mesh(trackGeom(new THREE.BoxGeometry(0.86, 1.56, 0.74)), mats.serverPerforated);
      totem.add(rack);
      const rackFrame = new THREE.Mesh(trackGeom(new THREE.BoxGeometry(0.9, 0.08, 0.78)), mats.chromeTrim);
      rackFrame.position.y = 0.78;
      totem.add(rackFrame);
      const cyanLedMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x00d8ff }));
      for (let b = 0; b < 6; b++) {
        const led = new THREE.Mesh(
          trackGeom(new THREE.BoxGeometry(0.58, 0.045, 0.04)),
          b % 2 === 0 ? accentMat : cyanLedMat
        );
        led.position.set(0, -0.58 + b * 0.23, 0.38);
        totem.add(led);
      }
    } else if (p.zone === 'windows') {
      const tower = new THREE.Mesh(trackGeom(new THREE.BoxGeometry(0.66, 1.32, 1.08)), mats.darkChassis);
      totem.add(tower);
      const glassSide = new THREE.Mesh(trackGeom(new THREE.BoxGeometry(0.03, 1.18, 0.96)), mats.temperedGlass);
      glassSide.position.x = 0.34;
      totem.add(glassSide);
      const gpuBar = new THREE.Mesh(
        trackGeom(new THREE.BoxGeometry(0.36, 0.14, 0.7)),
        trackMat(new THREE.MeshBasicMaterial({ color: 0x00f58c }))
      );
      gpuBar.position.set(0.08, -0.14, 0);
      totem.add(gpuBar);
      const ramStrip = new THREE.Mesh(
        trackGeom(new THREE.BoxGeometry(0.08, 0.34, 0.18)),
        trackMat(new THREE.MeshBasicMaterial({ color: 0xa855f7 }))
      );
      ramStrip.position.set(0.12, 0.25, 0.14);
      totem.add(ramStrip);
      for (let f = 0; f < 3; f++) {
        const fanRing = new THREE.Mesh(trackGeom(new THREE.TorusGeometry(0.14, 0.018, 8, 20)), accentMat);
        fanRing.position.set(0, -0.34 + f * 0.34, 0.55);
        totem.add(fanRing);
      }
    } else if (p.zone === 'macos') {
      const baseLaptop = new THREE.Mesh(trackGeom(new THREE.BoxGeometry(1.26, 0.055, 0.86)), mats.brushedAluminum);
      baseLaptop.position.y = -0.26;
      totem.add(baseLaptop);
      const kbRecess = new THREE.Mesh(trackGeom(new THREE.BoxGeometry(0.96, 0.015, 0.44)), mats.matteBlackPlastic);
      kbRecess.position.set(0, -0.228, -0.08);
      totem.add(kbRecess);
      const lid = new THREE.Mesh(trackGeom(new THREE.BoxGeometry(1.26, 0.82, 0.04)), mats.brushedAluminum);
      lid.position.set(0, 0.15, -0.41);
      lid.rotation.x = -0.18;
      totem.add(lid);
      const screenGlow = new THREE.Mesh(
        trackGeom(new THREE.PlaneGeometry(1.16, 0.72)),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0x38bdf8,
            emissive: 0x2563eb,
            emissiveIntensity: 1.2,
            roughness: 0.08,
          })
        )
      );
      screenGlow.position.set(0, 0.15, -0.382);
      screenGlow.rotation.x = -0.18;
      totem.add(screenGlow);
    } else {
      const phone = new THREE.Mesh(trackGeom(new THREE.BoxGeometry(0.64, 1.32, 0.095)), mats.anodizedTitanium);
      totem.add(phone);
      const phoneScreen = new THREE.Mesh(
        trackGeom(new THREE.PlaneGeometry(0.58, 1.24)),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0x00f5d4,
            emissive: 0x0d9488,
            emissiveIntensity: 1.25,
            roughness: 0.08,
          })
        )
      );
      phoneScreen.position.z = 0.05;
      totem.add(phoneScreen);
      // Visible rear triple-camera island
      const camBump = new THREE.Mesh(trackGeom(new THREE.BoxGeometry(0.24, 0.44, 0.03)), mats.spaceBlackAluminum);
      camBump.position.set(-0.14, 0.34, -0.055);
      totem.add(camBump);
      for (let l = 0; l < 3; l++) {
        const lens = new THREE.Mesh(trackGeom(new THREE.CylinderGeometry(0.055, 0.055, 0.025, 16)), mats.cameraLensGlass);
        lens.rotation.x = Math.PI / 2;
        lens.position.set(-0.14, 0.47 - l * 0.13, -0.072);
        totem.add(lens);
      }
    }
    portalGroup.add(totem);
    portalTotems.push(totem);

    // Vivid floor energy conduit from center dais to portal
    const conduitCurve = new THREE.LineCurve3(
      new THREE.Vector3(0, 0.05, 0),
      new THREE.Vector3(p.pos[0], 0.05, p.pos[2])
    );
    const conduit = new THREE.Mesh(
      trackGeom(new THREE.TubeGeometry(conduitCurve, 12, 0.042, 8, false)),
      trackMat(new THREE.MeshBasicMaterial({ color: p.colorInt, transparent: true, opacity: 0.78 }))
    );
    group.add(conduit);

    portalGroup.add(createContactShadowPlane(mats.contactShadowTexture, 1.95, 0.02));
    registerInteractive(portalGroup, interactables, {
      action: 'zone',
      id: p.zone,
      label: p.title,
    });
    group.add(portalGroup);
  });

  return {
    group,
    interactables,
    update: (dt, elapsed) => {
      innerHeart.rotation.y -= dt * 0.8;
      innerHeart.rotation.z += dt * 0.45;
      innerCore.rotation.y += dt * 0.48;
      innerCore.rotation.x = Math.sin(elapsed * 0.5) * 0.22;
      wireGlobe.rotation.y -= dt * 0.24;
      gyroRing1.rotation.z += dt * 0.38;
      gyroRing2.rotation.z -= dt * 0.3;
      gyroRing3.rotation.y += dt * 0.5;
      coreGroup.position.y = 2.85 + Math.sin(elapsed * 1.15) * 0.13;
      dustPoints.rotation.y += dt * 0.04;

      orbitNodes.forEach((nodeWrap, idx) => {
        const a = elapsed * 0.72 + (idx * Math.PI) / 2;
        nodeWrap.position.set(Math.cos(a) * 2.6, Math.sin(a * 1.5) * 0.48, Math.sin(a) * 2.6);
        nodeWrap.rotation.y += dt * 1.7;
      });

      portalTotems.forEach((t, idx) => {
        t.rotation.y = elapsed * 0.48 + idx * 0.8;
        t.position.y = 1.62 + Math.sin(elapsed * 1.45 + idx) * 0.09;
      });
    },
    dispose: () => {
      disposableGeoms.forEach((g) => g.dispose());
      disposableMaterials.forEach((m) => m.dispose());
      disposableTextures.forEach((t) => t.dispose());
    },
  };
}
