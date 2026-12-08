import { useCallback, useEffect, useState } from 'react';
import { AboutOverlay } from './components/AboutOverlay';
import { BottomDock } from './components/BottomDock';
import { DrawerMode, EducationDrawer } from './components/EducationDrawer';
import { ExhibitionCanvas } from './components/ExhibitionCanvas';
import { LinuxTerminalModal } from './components/LinuxTerminalModal';
import { TopNav } from './components/TopNav';
import {
  clampExplodeAmount,
  getAndroidPhoneById,
  getComparisonCategoryById,
  getLabStageByNumber,
  stepLabStage,
} from './core/exhibitionLogic';
import { AndroidPhoneConfig, ExhibitionZone, ZONES } from './data/kazakhContent';
import { AndroidScreenMode, MacScreenMode, WindowsScreenMode } from './three/screenTextures';
import { MacDeviceFocus } from './three/zones/macosZone';
import { WindowsDeviceFocus } from './three/zones/windowsZone';

export default function App() {
  const [zone, setZone] = useState<ExhibitionZone>('hub');
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [explodeAmount, setExplodeAmount] = useState(0);
  const [drawerMode, setDrawerMode] = useState<DrawerMode>({ type: 'closed' });
  const [terminalOpen, setTerminalOpen] = useState(false);

  // Linux state
  const [linuxServerOpen, setLinuxServerOpen] = useState(false);
  const [linuxNetworkFlow, setLinuxNetworkFlow] = useState(true);

  // Windows state
  const [windowsDevice, setWindowsDevice] = useState<WindowsDeviceFocus>('gaming-pc');
  const [windowsCaseOpen, setWindowsCaseOpen] = useState(false);
  const [windowsScreenMode, setWindowsScreenMode] = useState<WindowsScreenMode>('desktop');

  // macOS state
  const [macDevice, setMacDevice] = useState<MacDeviceFocus>('macbook');
  const [macScreenMode, setMacScreenMode] = useState<MacScreenMode>('desktop');

  // Android state
  const [androidPhoneId, setAndroidPhoneId] = useState<AndroidPhoneConfig['id']>('samsung');
  const [androidColorIdx, setAndroidColorIdx] = useState(0);
  const [androidScreenMode, setAndroidScreenMode] = useState<AndroidScreenMode>('home');
  const [androidRearView, setAndroidRearView] = useState(false);

  // 3D Lab state
  const [labStep, setLabStep] = useState(1);
  const [labPlaying, setLabPlaying] = useState(true);

  // Comparison state
  const [compareCategoryId, setCompareCategoryId] = useState('purpose');

  // Explicit camera command trigger
  const [cameraCommand, setCameraCommand] = useState<{
    seq: number;
    pos: [number, number, number];
    target: [number, number, number];
  } | null>(null);

  const issueCameraMove = useCallback(
    (pos: [number, number, number], target: [number, number, number]) => {
      setCameraCommand((prev) => ({ seq: (prev?.seq ?? 0) + 1, pos, target }));
    },
    []
  );

  const handleSelectZone = useCallback((nextZone: ExhibitionZone) => {
    setZone(nextZone);
    setExplodeAmount(0);
    setDrawerMode({ type: 'closed' });
    setTerminalOpen(false);
    setAndroidRearView(false);
  }, []);

  const handleInspectHardware = useCallback(
    (hardwareId: string) => {
      setDrawerMode({ type: 'hardware', hardwareId });
      if (hardwareId === 'linux-rack') {
        setLinuxServerOpen(true);
        issueCameraMove([1.4, 2.35, 3.6], [-0.6, 2.0, -0.2]);
      } else if (hardwareId === 'linux-cpu' || hardwareId === 'linux-ram') {
        setLinuxServerOpen(true);
        setExplodeAmount((v) => Math.max(v, 0.55));
        issueCameraMove([1.2, 2.9, 2.6], [-0.6, 2.25, 0.5]);
      } else if (hardwareId === 'linux-home') {
        issueCameraMove([4.8, 2.3, 3.8], [3.3, 1.3, 1.1]);
      } else if (hardwareId === 'win-gpu' || hardwareId === 'win-cpu' || hardwareId === 'win-ram' || hardwareId === 'win-ssd') {
        setWindowsDevice('gaming-pc');
        setWindowsCaseOpen(true);
        issueCameraMove([2.9, 1.6, 2.4], [1.2, 1.15, -0.1]);
      }
    },
    [issueCameraMove]
  );

  const handleResetCamera = useCallback(() => {
    const meta = ZONES[zone];
    issueCameraMove(meta.defaultCameraPos, meta.defaultCameraTarget);
  }, [zone, issueCameraMove]);

  // 3D Lab auto-play timer
  useEffect(() => {
    if (zone !== 'lab' || !labPlaying) return;
    const timer = window.setInterval(() => {
      setLabStep((s) => stepLabStage(s, 1));
    }, 3400);
    return () => window.clearInterval(timer);
  }, [zone, labPlaying]);

  // Keyboard shortcuts (H = toggle HUD, R = reset camera)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((v) => !v);
      } else if (e.key === 'r' || e.key === 'R') {
        handleResetCamera();
      } else if (e.key === 'Escape') {
        setDrawerMode({ type: 'closed' });
        setTerminalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleResetCamera]);

  const activeZoneMeta = ZONES[zone];
  const activeAndroidPhone = getAndroidPhoneById(androidPhoneId);
  const activeLabStage = getLabStageByNumber(labStep);
  const activeCompareCategory = getComparisonCategoryById(compareCategoryId);

  return (
    <div
      className="relative h-full w-full overflow-hidden bg-[#020307] text-slate-100"
      data-zone={zone}
    >
      {/* Full-Viewport 3D WebGL Museum Canvas */}
      <ExhibitionCanvas
        zone={zone}
        explodeAmount={explodeAmount}
        linuxServerOpen={linuxServerOpen}
        linuxNetworkFlow={linuxNetworkFlow}
        windowsCaseOpen={windowsCaseOpen}
        windowsScreenMode={windowsScreenMode}
        windowsDevice={windowsDevice}
        macDevice={macDevice}
        macScreenMode={macScreenMode}
        androidPhoneId={androidPhoneId}
        androidColorIndex={androidColorIdx}
        androidScreenMode={androidScreenMode}
        androidRearView={androidRearView}
        labStage={activeLabStage}
        compareCategory={activeCompareCategory}
        cameraCommand={cameraCommand}
        onSelectZone={handleSelectZone}
        onInspectHardware={handleInspectHardware}
      />

      {/* Top Navigation */}
      <TopNav
        activeZone={zone}
        onSelectZone={handleSelectZone}
        onResetCamera={handleResetCamera}
      />

      {/* Minimal Top-Left Zone Context Badge (never obstructs center 3D model) */}
      {zone !== 'about' && (
        <div className="pointer-events-none fixed top-16 left-4 sm:left-6 z-20 max-w-md">
          <div className="inline-block rounded-xl border border-white/14 bg-[#020308]/92 px-4 py-2.5 shadow-[0_8px_28px_rgba(0,0,0,0.65)]">
            <h1 className="font-display text-base sm:text-lg font-bold tracking-tight text-white">
              {zone === 'android'
                ? `${activeAndroidPhone.brand} ${activeAndroidPhone.model}`
                : activeZoneMeta.title}
            </h1>
            <p className="mt-0.5 text-xs text-slate-300 leading-snug">
              {zone === 'android'
                ? `${activeAndroidPhone.processor} · ${activeAndroidPhone.display.split(',')[0]}`
                : activeZoneMeta.subtitle}
            </p>
            {zone === 'android' && (
              <div className="mt-1 text-[11px] text-teal-300">
                {activeAndroidPhone.camera.split('+').slice(0, 2).join('+')} · {activeAndroidPhone.battery.split(',')[0]}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Unified Collapsible Bottom Control Dock */}
      <BottomDock
        zone={zone}
        collapsed={dockCollapsed}
        onToggleCollapse={() => setDockCollapsed((v) => !v)}
        explodeAmount={explodeAmount}
        onExplodeChange={(v) => setExplodeAmount(clampExplodeAmount(v))}
        onSelectZone={handleSelectZone}
        onInspectHardware={handleInspectHardware}
        onOpenWhereUsed={(z) => setDrawerMode({ type: 'where-used', zone: z })}
        linuxServerOpen={linuxServerOpen}
        onToggleLinuxServer={() => setLinuxServerOpen((v) => !v)}
        linuxNetworkFlow={linuxNetworkFlow}
        onToggleLinuxNetworkFlow={() => setLinuxNetworkFlow((v) => !v)}
        onOpenTerminal={() => setTerminalOpen(true)}
        windowsDevice={windowsDevice}
        onSelectWindowsDevice={(d) => {
          setWindowsDevice(d);
          setExplodeAmount(0);
          handleResetCamera();
        }}
        windowsCaseOpen={windowsCaseOpen}
        onToggleWindowsCase={() => setWindowsCaseOpen((v) => !v)}
        windowsScreenMode={windowsScreenMode}
        onSelectWindowsScreenMode={setWindowsScreenMode}
        macDevice={macDevice}
        onSelectMacDevice={(d) => {
          setMacDevice(d);
          setExplodeAmount(0);
          handleResetCamera();
        }}
        macScreenMode={macScreenMode}
        onSelectMacScreenMode={setMacScreenMode}
        androidPhone={activeAndroidPhone}
        onSelectAndroidPhone={(id) => {
          setAndroidPhoneId(id);
          setAndroidColorIdx(0);
        }}
        androidColorIdx={androidColorIdx}
        onSelectAndroidColor={setAndroidColorIdx}
        androidScreenMode={androidScreenMode}
        onSelectAndroidScreenMode={(m) => {
          setAndroidScreenMode(m);
          setAndroidRearView(false);
        }}
        androidRearView={androidRearView}
        onToggleAndroidRear={() => setAndroidRearView((v) => !v)}
        onZoomAndroidCamera={() => {
          setAndroidRearView(true);
          setExplodeAmount(0);
          issueCameraMove([0.4, 2.05, 1.9], [0, 2.0, 0]);
        }}
        onOpenAndroidCompare={() => setDrawerMode({ type: 'android-compare' })}
        labStage={activeLabStage}
        labPlaying={labPlaying}
        onToggleLabPlay={() => setLabPlaying((v) => !v)}
        onSelectLabStage={(step) => {
          setLabPlaying(false);
          setLabStep(step);
        }}
        onStepLab={(delta) => {
          setLabPlaying(false);
          setLabStep((s) => stepLabStage(s, delta));
        }}
        compareCategory={activeCompareCategory}
        onSelectCompareCategory={setCompareCategoryId}
      />

      {/* On-Demand Educational & Hardware Passport Drawer */}
      <EducationDrawer
        mode={drawerMode}
        onClose={() => setDrawerMode({ type: 'closed' })}
        onSelectAndroidPhone={(id) => {
          setAndroidPhoneId(id);
          setAndroidColorIdx(0);
          setDrawerMode({ type: 'closed' });
        }}
      />

      {/* Interactive Linux Terminal Modal */}
      <LinuxTerminalModal open={terminalOpen} onClose={() => setTerminalOpen(false)} />

      {/* About Exhibition Overlay */}
      {zone === 'about' && <AboutOverlay onSelectZone={handleSelectZone} />}
    </div>
  );
}
