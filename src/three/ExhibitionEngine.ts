import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import {
  AndroidPhoneConfig,
  ComparisonCategory,
  ExhibitionZone,
  LabStage,
  ZONES,
} from '../data/kazakhContent';
import { createMaterialLibrary, MaterialLibrary } from './materials';
import { AndroidScreenMode, MacScreenMode, WindowsScreenMode } from './screenTextures';
import { buildHubZone, ZoneBuildResult } from './zones/hubZone';
import { buildLinuxZone, LinuxZoneHandle } from './zones/linuxZone';
import { buildWindowsZone, WindowsDeviceFocus, WindowsZoneHandle } from './zones/windowsZone';
import { buildMacZone, MacDeviceFocus, MacZoneHandle } from './zones/macosZone';
import { buildAndroidZone, AndroidZoneHandle } from './zones/androidZone';
import {
  buildCompareZone,
  buildLabZone,
  CompareZoneHandle,
  LabZoneHandle,
} from './zones/labAndCompareZones';

export interface EngineCallbacks {
  onSelectZone: (zone: ExhibitionZone) => void;
  onInspectHardware: (hardwareId: string) => void;
  onWebGLContextError?: () => void;
}

const ZONE_BG_COLORS: Record<ExhibitionZone, number> = {
  hub: 0x020307,
  linux: 0x020609,
  windows: 0x02040a,
  macos: 0x080c14,
  android: 0x02070a,
  lab: 0x02040b,
  compare: 0x020308,
  about: 0x020307,
};

const ZONE_ACCENT_LIGHTS: Record<ExhibitionZone, [number, number]> = {
  hub: [0x00d8ff, 0x8b5cf6],
  linux: [0x00e676, 0x00d8ff],
  windows: [0x0099ff, 0x9333ea],
  macos: [0x7dd3fc, 0xfde68a],
  android: [0x00f5d4, 0x6366f1],
  lab: [0x8b5cf6, 0x00e5ff],
  compare: [0x00d8ff, 0x00e676],
  about: [0x00d8ff, 0x8b5cf6],
};

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export class ExhibitionEngine {
  private container: HTMLElement;
  private callbacks: EngineCallbacks;
  private isSoftwareGl: boolean;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private mats: MaterialLibrary;
  private envRT: THREE.WebGLRenderTarget;

  private keyLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private rimLight: THREE.PointLight;
  private accentLight: THREE.PointLight;
  private bgColor = new THREE.Color(0x020307);
  private targetBgColor = new THREE.Color(0x020307);

  // Zones
  private activeZone: ExhibitionZone = 'hub';
  private hubZone: ZoneBuildResult;
  private linuxZone: LinuxZoneHandle;
  private windowsZone: WindowsZoneHandle;
  private macZone: MacZoneHandle;
  private androidZone: AndroidZoneHandle;
  private labZone: LabZoneHandle;
  private compareZone: CompareZoneHandle;
  private zoneMap: Record<ExhibitionZone, ZoneBuildResult>;

  // Camera transition state (pre-allocated vectors, zero per-frame GC)
  private desiredCamPos = new THREE.Vector3();
  private desiredTarget = new THREE.Vector3();
  private isCameraTransitioning = false;

  // Raycasting
  private raycaster = new THREE.Raycaster();
  private pointerNdc = new THREE.Vector2();
  private pointerDownPos = { x: 0, y: 0 };
  private lastHoverCheck = 0;

  // Animation loop state
  private disposed = false;
  private frameId = 0;
  private lastTime = performance.now();
  private elapsed = 0;

  constructor(container: HTMLElement, callbacks: EngineCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareGl();

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.24;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = this.bgColor;
    this.scene.fog = new THREE.FogExp2(0x020307, 0.013);

    this.camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 140);
    const startPreset = ZONES.hub;
    this.camera.position.set(...startPreset.defaultCameraPos);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(...startPreset.defaultCameraTarget);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.06;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.04;
    this.controls.minDistance = 1.6;
    this.controls.maxDistance = 24;
    this.controls.update();

    // Cancel camera tween if user manually interacts
    this.controls.addEventListener('start', () => {
      this.isCameraTransitioning = false;
    });

    // Mandatory studio environment map via RoomEnvironment on all devices
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;
    pmrem.dispose();

    // High-Contrast OLED 4-Point Studio Lighting Rig (warm key + deep obsidian fill + dual saturated rim lights)
    this.hemiLight = new THREE.HemisphereLight(0x7cc4ff, 0x03050a, 0.46);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfff6e8, 2.65);
    this.keyLight.position.set(7, 11, 8);
    if (!this.isSoftwareGl) {
      this.keyLight.castShadow = true;
      this.keyLight.shadow.mapSize.set(1024, 1024);
      this.keyLight.shadow.camera.near = 1;
      this.keyLight.shadow.camera.far = 35;
      this.keyLight.shadow.camera.left = -10;
      this.keyLight.shadow.camera.right = 10;
      this.keyLight.shadow.camera.top = 10;
      this.keyLight.shadow.camera.bottom = -10;
      this.keyLight.shadow.bias = -0.0005;
      this.keyLight.shadow.normalBias = 0.02;
    }
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.PointLight(0x00d8ff, 22, 26, 1.8);
    this.rimLight.position.set(-6.2, 4.8, -5.2);
    this.scene.add(this.rimLight);

    this.accentLight = new THREE.PointLight(0x8b5cf6, 18, 24, 1.8);
    this.accentLight.position.set(6.2, 4.2, 3.8);
    this.scene.add(this.accentLight);

    // Studio softboxes on hardware GPU only
    if (!this.isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softbox = new THREE.RectAreaLight(0xe0f2fe, 2.2, 6, 3);
      softbox.position.set(0, 6.5, 4);
      softbox.lookAt(0, 1.5, 0);
      this.scene.add(softbox);
    }

    // Build shared PBR materials and all 3D exhibition zones
    this.mats = createMaterialLibrary(this.renderer, this.isSoftwareGl);

    this.hubZone = buildHubZone(this.mats);
    this.linuxZone = buildLinuxZone(this.mats);
    this.windowsZone = buildWindowsZone(this.mats);
    this.macZone = buildMacZone(this.mats);
    this.androidZone = buildAndroidZone(this.mats);
    this.labZone = buildLabZone(this.mats);
    this.compareZone = buildCompareZone(this.mats);

    this.zoneMap = {
      hub: this.hubZone,
      linux: this.linuxZone,
      windows: this.windowsZone,
      macos: this.macZone,
      android: this.androidZone,
      lab: this.labZone,
      compare: this.compareZone,
      about: this.hubZone,
    };

    const uniqueZones = [
      this.hubZone,
      this.linuxZone,
      this.windowsZone,
      this.macZone,
      this.androidZone,
      this.labZone,
      this.compareZone,
    ];
    uniqueZones.forEach((z) => {
      z.group.visible = false;
      this.scene.add(z.group);
    });
    this.hubZone.group.visible = true;

    // Bind DOM events
    this.renderer.domElement.addEventListener('pointerdown', this.handlePointerDown);
    this.renderer.domElement.addEventListener('pointerup', this.handlePointerUp);
    this.renderer.domElement.addEventListener('pointermove', this.handlePointerMove);
    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost);
    window.addEventListener('resize', this.handleResize);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.tick();
  }

  public setZone(zone: ExhibitionZone) {
    this.activeZone = zone;
    const uniqueZones = [
      this.hubZone,
      this.linuxZone,
      this.windowsZone,
      this.macZone,
      this.androidZone,
      this.labZone,
      this.compareZone,
    ];
    uniqueZones.forEach((z) => {
      z.group.visible = false;
    });
    this.zoneMap[zone].group.visible = true;

    this.targetBgColor.setHex(ZONE_BG_COLORS[zone]);
    const meta = ZONES[zone];
    const [rimCol, accentCol] = ZONE_ACCENT_LIGHTS[zone];
    this.rimLight.color.setHex(rimCol);
    this.accentLight.color.setHex(accentCol);

    // Adjust studio balance for Apple macOS brushed aluminum gallery vs obsidian OLED zones
    this.hemiLight.intensity = zone === 'macos' ? 0.78 : 0.46;
    this.keyLight.intensity = zone === 'macos' ? 2.85 : 2.65;

    this.flyTo(meta.defaultCameraPos, meta.defaultCameraTarget);
  }

  public flyTo(pos: [number, number, number], target: [number, number, number]) {
    this.desiredCamPos.set(...pos);
    this.desiredTarget.set(...target);
    this.isCameraTransitioning = true;
  }

  public resetCamera() {
    const meta = ZONES[this.activeZone];
    this.flyTo(meta.defaultCameraPos, meta.defaultCameraTarget);
  }

  // Zone-specific interactive commands
  public setLinuxServerOpen(open: boolean) {
    this.linuxZone.setServerOpen(open);
  }
  public setLinuxExplode(val: number) {
    this.linuxZone.setExplode(val);
  }
  public setLinuxNetworkFlow(enabled: boolean) {
    this.linuxZone.setShowNetworkFlow(enabled);
  }

  public setWindowsExplode(val: number) {
    this.windowsZone.setExplode(val);
  }
  public setWindowsCaseOpen(open: boolean) {
    this.windowsZone.setCaseOpen(open);
  }
  public setWindowsScreenMode(mode: WindowsScreenMode) {
    this.windowsZone.setScreenMode(mode);
  }
  public setWindowsDevice(dev: WindowsDeviceFocus) {
    this.windowsZone.setDeviceFocus(dev);
  }

  public setMacExplode(val: number) {
    this.macZone.setExplode(val);
  }
  public setMacDevice(dev: MacDeviceFocus) {
    this.macZone.setDeviceFocus(dev);
  }
  public setMacScreenMode(mode: MacScreenMode) {
    this.macZone.setScreenMode(mode);
  }

  public setAndroidPhone(id: AndroidPhoneConfig['id']) {
    this.androidZone.setPhoneModel(id);
  }
  public setAndroidColor(idx: number) {
    this.androidZone.setColorIndex(idx);
  }
  public setAndroidExplode(val: number) {
    this.androidZone.setExplode(val);
  }
  public setAndroidScreenMode(mode: AndroidScreenMode) {
    this.androidZone.setScreenMode(mode);
  }
  public setAndroidFlipRear(rear: boolean) {
    this.androidZone.setFlipRear(rear);
  }

  public setLabStage(stage: LabStage) {
    this.labZone.setStage(stage);
  }

  public setCompareCategory(cat: ComparisonCategory) {
    this.compareZone.setCategory(cat);
  }

  private updatePointerNdc(e: PointerEvent) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  private handlePointerDown = (e: PointerEvent) => {
    this.pointerDownPos.x = e.clientX;
    this.pointerDownPos.y = e.clientY;
  };

  private handlePointerMove = (e: PointerEvent) => {
    const now = performance.now();
    if (now - this.lastHoverCheck < 65) return;
    this.lastHoverCheck = now;

    this.updatePointerNdc(e);
    const activeInteractables = this.zoneMap[this.activeZone].interactables;
    if (activeInteractables.length === 0) {
      this.renderer.domElement.style.cursor = 'grab';
      return;
    }

    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.raycaster.intersectObjects(activeInteractables, true);
    this.renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
  };

  private handlePointerUp = (e: PointerEvent) => {
    const dx = e.clientX - this.pointerDownPos.x;
    const dy = e.clientY - this.pointerDownPos.y;
    if (Math.hypot(dx, dy) > 6) return; // Ignore orbit drag

    this.updatePointerNdc(e);
    const activeInteractables = this.zoneMap[this.activeZone].interactables;
    if (activeInteractables.length === 0) return;

    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.raycaster.intersectObjects(activeInteractables, true);
    if (hits.length === 0) return;

    const meta = hits[0].object.userData?.interactive as
      | { action: 'zone' | 'inspect'; id: string }
      | undefined;
    if (!meta) return;

    if (meta.action === 'zone') {
      this.callbacks.onSelectZone(meta.id as ExhibitionZone);
    } else if (meta.action === 'inspect') {
      this.callbacks.onInspectHardware(meta.id);
    }
  };

  private handleContextLost = (e: Event) => {
    e.preventDefault();
    this.callbacks.onWebGLContextError?.();
  };

  private handleResize = () => {
    if (this.disposed) return;
    const width = Math.max(this.container.clientWidth, 1);
    const height = Math.max(this.container.clientHeight, 1);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.renderer.render(this.scene, this.camera);
  };

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = () => {
    if (this.disposed) return;
    const now = performance.now();
    const dt = Math.min((now - this.lastTime) / 1000, 0.08);
    this.lastTime = now;
    this.elapsed += dt;

    // Smooth background & fog transition
    this.bgColor.lerp(this.targetBgColor, 1 - Math.exp(-4.5 * dt));
    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.copy(this.bgColor);
    }

    // Smooth cinematic camera flight
    if (this.isCameraTransitioning) {
      const k = 1 - Math.exp(-5.2 * dt);
      this.camera.position.lerp(this.desiredCamPos, k);
      this.controls.target.lerp(this.desiredTarget, k);
      if (
        this.camera.position.distanceTo(this.desiredCamPos) < 0.03 &&
        this.controls.target.distanceTo(this.desiredTarget) < 0.03
      ) {
        this.camera.position.copy(this.desiredCamPos);
        this.controls.target.copy(this.desiredTarget);
        this.isCameraTransitioning = false;
      }
    }

    this.controls.update();

    // Update active zone animations
    this.zoneMap[this.activeZone].update(dt, this.elapsed);

    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);

    this.renderer.domElement.removeEventListener('pointerdown', this.handlePointerDown);
    this.renderer.domElement.removeEventListener('pointerup', this.handlePointerUp);
    this.renderer.domElement.removeEventListener('pointermove', this.handlePointerMove);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);
    window.removeEventListener('resize', this.handleResize);

    this.hubZone.dispose();
    this.linuxZone.dispose();
    this.windowsZone.dispose();
    this.macZone.dispose();
    this.androidZone.dispose();
    this.labZone.dispose();
    this.compareZone.dispose();
    this.mats.dispose();
    this.envRT.dispose();
    this.controls.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
