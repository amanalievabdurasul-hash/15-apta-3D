import { useEffect, useRef, useState } from 'react';
import {
  AndroidPhoneConfig,
  ComparisonCategory,
  ExhibitionZone,
  LabStage,
} from '../data/kazakhContent';
import { ExhibitionEngine } from '../three/ExhibitionEngine';
import { AndroidScreenMode, MacScreenMode, WindowsScreenMode } from '../three/screenTextures';
import { MacDeviceFocus } from '../three/zones/macosZone';
import { WindowsDeviceFocus } from '../three/zones/windowsZone';

export interface ExhibitionCanvasProps {
  zone: ExhibitionZone;
  explodeAmount: number;
  linuxServerOpen: boolean;
  linuxNetworkFlow: boolean;
  windowsCaseOpen: boolean;
  windowsScreenMode: WindowsScreenMode;
  windowsDevice: WindowsDeviceFocus;
  macDevice: MacDeviceFocus;
  macScreenMode: MacScreenMode;
  androidPhoneId: AndroidPhoneConfig['id'];
  androidColorIndex: number;
  androidScreenMode: AndroidScreenMode;
  androidRearView: boolean;
  labStage: LabStage;
  compareCategory: ComparisonCategory;
  cameraCommand: { seq: number; pos: [number, number, number]; target: [number, number, number] } | null;
  onSelectZone: (zone: ExhibitionZone) => void;
  onInspectHardware: (hardwareId: string) => void;
}

export function ExhibitionCanvas(props: ExhibitionCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<ExhibitionEngine | null>(null);
  const callbacksRef = useRef({
    onSelectZone: props.onSelectZone,
    onInspectHardware: props.onInspectHardware,
  });
  const [contextError, setContextError] = useState(false);

  callbacksRef.current = {
    onSelectZone: props.onSelectZone,
    onInspectHardware: props.onInspectHardware,
  };

  // Mount WebGLRenderer once
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    try {
      const engine = new ExhibitionEngine(mount, {
        onSelectZone: (z) => callbacksRef.current.onSelectZone(z),
        onInspectHardware: (id) => callbacksRef.current.onInspectHardware(id),
        onWebGLContextError: () => setContextError(true),
      });
      engineRef.current = engine;
    } catch {
      setContextError(true);
    }

    return () => {
      engineRef.current?.dispose();
      engineRef.current = null;
    };
  }, []);

  // Sync zone changes
  useEffect(() => {
    engineRef.current?.setZone(props.zone);
  }, [props.zone]);

  // Sync Linux controls
  useEffect(() => {
    engineRef.current?.setLinuxServerOpen(props.linuxServerOpen);
    engineRef.current?.setLinuxExplode(props.zone === 'linux' ? props.explodeAmount : 0);
    engineRef.current?.setLinuxNetworkFlow(props.linuxNetworkFlow);
  }, [props.zone, props.linuxServerOpen, props.explodeAmount, props.linuxNetworkFlow]);

  // Sync Windows controls
  useEffect(() => {
    engineRef.current?.setWindowsCaseOpen(props.windowsCaseOpen);
    engineRef.current?.setWindowsExplode(props.zone === 'windows' ? props.explodeAmount : 0);
    engineRef.current?.setWindowsScreenMode(props.windowsScreenMode);
    engineRef.current?.setWindowsDevice(props.windowsDevice);
  }, [
    props.zone,
    props.windowsCaseOpen,
    props.explodeAmount,
    props.windowsScreenMode,
    props.windowsDevice,
  ]);

  // Sync macOS controls
  useEffect(() => {
    engineRef.current?.setMacExplode(props.zone === 'macos' ? props.explodeAmount : 0);
    engineRef.current?.setMacDevice(props.macDevice);
    engineRef.current?.setMacScreenMode(props.macScreenMode);
  }, [props.zone, props.explodeAmount, props.macDevice, props.macScreenMode]);

  // Sync Android controls
  useEffect(() => {
    engineRef.current?.setAndroidPhone(props.androidPhoneId);
  }, [props.androidPhoneId]);

  useEffect(() => {
    engineRef.current?.setAndroidColor(props.androidColorIndex);
  }, [props.androidColorIndex]);

  useEffect(() => {
    engineRef.current?.setAndroidExplode(props.zone === 'android' ? props.explodeAmount : 0);
  }, [props.zone, props.explodeAmount]);

  useEffect(() => {
    engineRef.current?.setAndroidScreenMode(props.androidScreenMode);
  }, [props.androidScreenMode]);

  useEffect(() => {
    engineRef.current?.setAndroidFlipRear(props.androidRearView);
  }, [props.androidRearView]);

  // Sync 3D Lab stage
  useEffect(() => {
    engineRef.current?.setLabStage(props.labStage);
  }, [props.labStage]);

  // Sync 3D Comparison category
  useEffect(() => {
    engineRef.current?.setCompareCategory(props.compareCategory);
  }, [props.compareCategory]);

  // Sync explicit camera commands
  useEffect(() => {
    if (props.cameraCommand) {
      engineRef.current?.flyTo(props.cameraCommand.pos, props.cameraCommand.target);
    }
  }, [props.cameraCommand]);

  return (
    <div
      className="fixed inset-0 w-full h-full bg-[#06080d]"
      data-testid="exhibition-canvas-container"
    >
      <div ref={mountRef} className="w-full h-full" />
      {contextError && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#06080d] p-6 text-center">
          <div className="max-w-md border border-white/10 bg-[#0d111a] p-6 rounded-xl">
            <h2 className="font-display text-lg font-semibold text-white">
              3D графикалық контекст қолжетімсіз
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Браузерде WebGL уақытша тоқтатылды. Бетті жаңартып қайта байқап көріңіз.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
