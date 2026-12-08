import {
  BookOpen,
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Layers,
  Pause,
  Play,
  RotateCw,
  Terminal,
} from 'lucide-react';
import {
  ANDROID_PHONES,
  AndroidPhoneConfig,
  COMPARISON_CATEGORIES,
  ComparisonCategory,
  ExhibitionZone,
  LAB_STAGES,
  LabStage,
} from '../data/kazakhContent';
import { AndroidScreenMode, MacScreenMode, WindowsScreenMode } from '../three/screenTextures';
import { MacDeviceFocus } from '../three/zones/macosZone';
import { WindowsDeviceFocus } from '../three/zones/windowsZone';

export interface BottomDockProps {
  zone: ExhibitionZone;
  collapsed: boolean;
  onToggleCollapse: () => void;
  explodeAmount: number;
  onExplodeChange: (v: number) => void;
  onSelectZone: (zone: ExhibitionZone) => void;
  onInspectHardware: (id: string) => void;
  onOpenWhereUsed: (zone: ExhibitionZone) => void;

  // Linux
  linuxServerOpen: boolean;
  onToggleLinuxServer: () => void;
  linuxNetworkFlow: boolean;
  onToggleLinuxNetworkFlow: () => void;
  onOpenTerminal: () => void;

  // Windows
  windowsDevice: WindowsDeviceFocus;
  onSelectWindowsDevice: (d: WindowsDeviceFocus) => void;
  windowsCaseOpen: boolean;
  onToggleWindowsCase: () => void;
  windowsScreenMode: WindowsScreenMode;
  onSelectWindowsScreenMode: (m: WindowsScreenMode) => void;

  // macOS
  macDevice: MacDeviceFocus;
  onSelectMacDevice: (d: MacDeviceFocus) => void;
  macScreenMode: MacScreenMode;
  onSelectMacScreenMode: (m: MacScreenMode) => void;

  // Android
  androidPhone: AndroidPhoneConfig;
  onSelectAndroidPhone: (id: AndroidPhoneConfig['id']) => void;
  androidColorIdx: number;
  onSelectAndroidColor: (idx: number) => void;
  androidScreenMode: AndroidScreenMode;
  onSelectAndroidScreenMode: (m: AndroidScreenMode) => void;
  androidRearView: boolean;
  onToggleAndroidRear: () => void;
  onZoomAndroidCamera: () => void;
  onOpenAndroidCompare: () => void;

  // 3D Lab
  labStage: LabStage;
  labPlaying: boolean;
  onToggleLabPlay: () => void;
  onSelectLabStage: (step: number) => void;
  onStepLab: (delta: 1 | -1) => void;

  // Comparison
  compareCategory: ComparisonCategory;
  onSelectCompareCategory: (id: string) => void;
}

export function BottomDock(props: BottomDockProps) {
  if (props.zone === 'about') return null;

  const btnBase =
    'rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer';
  const btnIdle = 'border border-white/12 bg-white/5 text-slate-300 hover:bg-white/14 hover:text-white';
  const btnActive = 'border border-cyan-400/75 bg-cyan-500/22 text-white shadow-[0_0_12px_rgba(0,216,255,0.22)]';

  return (
    <div className="fixed bottom-3 left-1/2 z-30 w-[min(980px,95vw)] -translate-x-1/2 flex flex-col items-center pointer-events-none">
      {/* Collapse / Expand Cinema Mode Toggle */}
      <button
        type="button"
        onClick={props.onToggleCollapse}
        aria-expanded={!props.collapsed}
        className="pointer-events-auto mb-1.5 flex items-center gap-1.5 rounded-t-lg rounded-b-md border border-white/14 bg-[#020308]/94 px-3 py-1 text-[11px] font-medium text-slate-200 hover:text-white hover:bg-[#081020] transition-colors cursor-pointer"
      >
        {props.collapsed ? (
          <>
            <ChevronUp className="h-3.5 w-3.5" />
            <span>Басқару панелін көрсету (H)</span>
          </>
        ) : (
          <>
            <ChevronDown className="h-3.5 w-3.5" />
            <span>Панельді жасыру (H)</span>
          </>
        )}
      </button>

      {!props.collapsed && (
        <div
          data-testid="bottom-control-dock"
          className="pointer-events-auto w-full max-h-[30vh] sm:max-h-none overflow-y-auto sm:overflow-visible rounded-xl border border-white/14 bg-[#020308]/95 px-3 sm:px-3.5 py-2.5 sm:py-3 shadow-2xl space-y-2 sm:space-y-2.5"
        >
          {/* HUB ZONE CONTROLS */}
          {props.zone === 'hub' && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-slate-400 hidden md:inline">
                3D порталды басыңыз немесе залды таңдаңыз:
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => props.onSelectZone('linux')}
                  className={`${btnBase} border border-emerald-500/35 bg-emerald-500/12 text-emerald-200 hover:bg-emerald-500/22`}
                >
                  Linux әлемі
                </button>
                <button
                  type="button"
                  onClick={() => props.onSelectZone('windows')}
                  className={`${btnBase} border border-blue-500/35 bg-blue-500/12 text-blue-200 hover:bg-blue-500/22`}
                >
                  Windows әлемі
                </button>
                <button
                  type="button"
                  onClick={() => props.onSelectZone('macos')}
                  className={`${btnBase} border border-slate-300/30 bg-white/8 text-slate-100 hover:bg-white/16`}
                >
                  macOS әлемі
                </button>
                <button
                  type="button"
                  onClick={() => props.onSelectZone('android')}
                  className={`${btnBase} border border-teal-500/35 bg-teal-500/12 text-teal-200 hover:bg-teal-500/22`}
                >
                  Android әлемі
                </button>
                <button
                  type="button"
                  onClick={() => props.onSelectZone('lab')}
                  className={`${btnBase} border border-indigo-400/35 bg-indigo-500/15 text-indigo-200 hover:bg-indigo-500/25`}
                >
                  3D зертхана
                </button>
              </div>
            </div>
          )}

          {/* LINUX ZONE CONTROLS */}
          {props.zone === 'linux' && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={props.onToggleLinuxServer}
                    className={`${btnBase} ${props.linuxServerOpen ? btnActive : btnIdle}`}
                  >
                    {props.linuxServerOpen ? 'Сервер есігін жабу' : 'Серверді ашу'}
                  </button>
                  <button
                    type="button"
                    onClick={props.onToggleLinuxNetworkFlow}
                    className={`${btnBase} ${props.linuxNetworkFlow ? btnActive : btnIdle}`}
                  >
                    Желі ағыны
                  </button>
                  <button
                    type="button"
                    onClick={props.onOpenTerminal}
                    className={`${btnBase} flex items-center gap-1.5 border border-emerald-500/40 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25`}
                  >
                    <Terminal className="h-3.5 w-3.5" />
                    <span>Терминал</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => props.onOpenWhereUsed('linux')}
                    className={`${btnBase} flex items-center gap-1.5 ${btnIdle}`}
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>Қай жерде қолданылады?</span>
                  </button>
                </div>

                <label className="flex items-center gap-2 text-xs text-slate-300">
                  <Layers className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Бөлшектеу</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(props.explodeAmount * 100)}
                    onChange={(e) => props.onExplodeChange(Number(e.target.value) / 100)}
                    aria-label="Серверді бөлшектеу деңгейі"
                    className="studio-slider w-24 sm:w-28"
                  />
                  <span className="font-mono-tech w-8 text-right text-[11px] text-slate-400">
                    {Math.round(props.explodeAmount * 100)}%
                  </span>
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 border-t border-white/8 pt-2">
                <span className="text-[11px] text-slate-400 mr-1">Құрамдас бөліктер:</span>
                {[
                  { id: 'linux-rack', label: 'Серверлік шкаф' },
                  { id: 'linux-cpu', label: 'Процессорлар' },
                  { id: 'linux-ram', label: 'ECC RAM' },
                  { id: 'linux-storage', label: 'NVMe / RAID' },
                  { id: 'linux-switch', label: 'Желілік коммутатор' },
                  { id: 'linux-home', label: 'Raspberry Pi · NAS · Үй' },
                ].map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => props.onInspectHardware(c.id)}
                    className={`${btnBase} ${btnIdle}`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </>
          )}

          {/* WINDOWS ZONE CONTROLS */}
          {props.zone === 'windows' && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { id: 'gaming-pc', label: 'Ойын ДК' },
                      { id: 'workstation', label: 'Жұмыс станциясы' },
                      { id: 'laptop', label: 'Ноутбук' },
                      { id: 'aio', label: 'Моноблок' },
                    ] as { id: WindowsDeviceFocus; label: string }[]
                  ).map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => props.onSelectWindowsDevice(d.id)}
                      className={`${btnBase} ${props.windowsDevice === d.id ? btnActive : btnIdle}`}
                    >
                      {d.label}
                    </button>
                  ))}

                  {props.windowsDevice === 'gaming-pc' && (
                    <button
                      type="button"
                      onClick={props.onToggleWindowsCase}
                      className={`${btnBase} ${props.windowsCaseOpen ? btnActive : btnIdle}`}
                    >
                      {props.windowsCaseOpen ? 'Шыныны жабу' : 'Корпусты ашу'}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => props.onOpenWhereUsed('windows')}
                    className={`${btnBase} flex items-center gap-1.5 ${btnIdle}`}
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>Қолданылуы</span>
                  </button>
                </div>

                <label className="flex items-center gap-2 text-xs text-slate-300">
                  <Layers className="h-3.5 w-3.5 text-blue-400" />
                  <span>Бөлшектеу</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(props.explodeAmount * 100)}
                    onChange={(e) => props.onExplodeChange(Number(e.target.value) / 100)}
                    aria-label="Windows компьютерін бөлшектеу"
                    className="studio-slider w-24 sm:w-28"
                  />
                  <span className="font-mono-tech w-8 text-right text-[11px] text-slate-400">
                    {Math.round(props.explodeAmount * 100)}%
                  </span>
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/8 pt-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-slate-400 mr-1">Windows экраны:</span>
                  {(
                    [
                      { id: 'desktop', label: 'Жұмыс үстелі' },
                      { id: 'start', label: 'Іске қосу' },
                      { id: 'explorer', label: 'Файлдар' },
                      { id: 'taskmanager', label: 'Диспетчер' },
                    ] as { id: WindowsScreenMode; label: string }[]
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => props.onSelectWindowsScreenMode(m.id)}
                      className={`${btnBase} ${props.windowsScreenMode === m.id ? btnActive : btnIdle}`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { id: 'win-gpu', label: 'RTX GPU' },
                    { id: 'win-cpu', label: 'CPU / AIO' },
                    { id: 'win-ram', label: 'DDR5 RAM' },
                    { id: 'win-ssd', label: 'NVMe SSD' },
                  ].map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => props.onInspectHardware(c.id)}
                      className={`${btnBase} ${btnIdle}`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* macOS ZONE CONTROLS */}
          {props.zone === 'macos' && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { id: 'macbook', label: 'MacBook Pro', spec: 'mac-book' },
                      { id: 'imac', label: 'iMac', spec: 'mac-imac' },
                      { id: 'macmini', label: 'Mac mini', spec: 'mac-mini' },
                      { id: 'macstudio', label: 'Mac Studio + Display', spec: 'mac-studio' },
                    ] as { id: MacDeviceFocus; label: string; spec: string }[]
                  ).map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => props.onSelectMacDevice(d.id)}
                      className={`${btnBase} ${props.macDevice === d.id ? btnActive : btnIdle}`}
                    >
                      {d.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      const map: Record<MacDeviceFocus, string> = {
                        macbook: 'mac-book',
                        imac: 'mac-imac',
                        macmini: 'mac-mini',
                        macstudio: 'mac-studio',
                      };
                      props.onInspectHardware(map[props.macDevice]);
                    }}
                    className={`${btnBase} ${btnIdle}`}
                  >
                    Құрылғы төлқұжаты
                  </button>
                  <button
                    type="button"
                    onClick={() => props.onOpenWhereUsed('macos')}
                    className={`${btnBase} flex items-center gap-1.5 ${btnIdle}`}
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>Apple Silicon және қолданылуы</span>
                  </button>
                </div>

                <label className="flex items-center gap-2 text-xs text-slate-300">
                  <Layers className="h-3.5 w-3.5 text-slate-200" />
                  <span>Бөлшектеу</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(props.explodeAmount * 100)}
                    onChange={(e) => props.onExplodeChange(Number(e.target.value) / 100)}
                    aria-label="Apple құрылғысын бөлшектеу"
                    className="studio-slider w-24 sm:w-28"
                  />
                  <span className="font-mono-tech w-8 text-right text-[11px] text-slate-400">
                    {Math.round(props.explodeAmount * 100)}%
                  </span>
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 border-t border-white/8 pt-2">
                <span className="text-[11px] text-slate-400 mr-1">macOS экраны:</span>
                {(
                  [
                    { id: 'desktop', label: 'Жұмыс үстелі' },
                    { id: 'finder', label: 'Finder' },
                    { id: 'mission', label: 'Mission Control' },
                    { id: 'creative', label: 'Шығармашылық' },
                    { id: 'settings', label: 'Параметрлер' },
                  ] as { id: MacScreenMode; label: string }[]
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => props.onSelectMacScreenMode(m.id)}
                    className={`${btnBase} ${props.macScreenMode === m.id ? btnActive : btnIdle}`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </>
          )}

          {/* ANDROID ZONE CONTROLS */}
          {props.zone === 'android' && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {ANDROID_PHONES.map((phone) => (
                    <button
                      key={phone.id}
                      type="button"
                      onClick={() => props.onSelectAndroidPhone(phone.id)}
                      className={`${btnBase} ${
                        props.androidPhone.id === phone.id
                          ? 'border border-teal-400/60 bg-teal-500/20 text-white'
                          : btnIdle
                      }`}
                    >
                      {phone.brand} {phone.model.replace('Galaxy ', '').replace('Xiaomi ', '')}
                    </button>
                  ))}
                </div>

                {/* Color swatches */}
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-400">Түсі:</span>
                  {props.androidPhone.colors.map((col, idx) => (
                    <button
                      key={col.id}
                      type="button"
                      onClick={() => props.onSelectAndroidColor(idx)}
                      aria-label={`Корпус түсі: ${col.name}`}
                      title={col.name}
                      className={`h-5 w-5 rounded-full border-2 transition-transform cursor-pointer ${
                        props.androidColorIdx === idx
                          ? 'border-teal-300 scale-115'
                          : 'border-white/25 hover:scale-105'
                      }`}
                      style={{ backgroundColor: col.hex }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/8 pt-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={props.onToggleAndroidRear}
                    className={`${btnBase} flex items-center gap-1.5 ${props.androidRearView ? btnActive : btnIdle}`}
                  >
                    <RotateCw className="h-3.5 w-3.5" />
                    <span>{props.androidRearView ? 'Алдыңғы жағы' : 'Артқы камералар'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={props.onZoomAndroidCamera}
                    className={`${btnBase} flex items-center gap-1.5 ${btnIdle}`}
                  >
                    <Camera className="h-3.5 w-3.5" />
                    <span>Камераға жақындау</span>
                  </button>
                  <button
                    type="button"
                    onClick={props.onOpenAndroidCompare}
                    className={`${btnBase} ${btnIdle}`}
                  >
                    Өндірушілер
                  </button>
                  <button
                    type="button"
                    onClick={() => props.onOpenWhereUsed('android')}
                    className={`${btnBase} flex items-center gap-1.5 ${btnIdle}`}
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>Қолданылуы</span>
                  </button>
                </div>

                <label className="flex items-center gap-2 text-xs text-slate-300">
                  <Layers className="h-3.5 w-3.5 text-teal-400" />
                  <span>Бөлшектеу</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(props.explodeAmount * 100)}
                    onChange={(e) => props.onExplodeChange(Number(e.target.value) / 100)}
                    aria-label="Смартфонды бөлшектеу деңгейі"
                    className="studio-slider w-24 sm:w-28"
                  />
                  <span className="font-mono-tech w-8 text-right text-[11px] text-slate-400">
                    {Math.round(props.explodeAmount * 100)}%
                  </span>
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/8 pt-2">
                <div className="flex flex-wrap items-center gap-1">
                  <span className="text-[11px] text-slate-400 mr-1">Android экраны:</span>
                  {(
                    [
                      { id: 'home', label: 'Басты' },
                      { id: 'drawer', label: 'Қосымшалар' },
                      { id: 'notifications', label: 'Хабарлама' },
                      { id: 'quick', label: 'Жылдам' },
                      { id: 'split', label: 'Бөлінген' },
                      { id: 'camera', label: 'Камера' },
                      { id: 'play', label: 'Play' },
                      { id: 'settings', label: 'Баптау' },
                    ] as { id: AndroidScreenMode; label: string }[]
                  ).map((sm) => (
                    <button
                      key={sm.id}
                      type="button"
                      onClick={() => props.onSelectAndroidScreenMode(sm.id)}
                      className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                        props.androidScreenMode === sm.id
                          ? 'bg-teal-500/25 text-teal-100 border border-teal-400/50'
                          : 'bg-white/5 text-slate-300 border border-white/8 hover:bg-white/10'
                      }`}
                    >
                      {sm.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-1">
                  {[
                    { id: 'android-display', label: 'Дисплей' },
                    { id: 'android-soc', label: 'SoC' },
                    { id: 'android-camera', label: 'Камера' },
                    { id: 'android-battery', label: 'Батарея' },
                  ].map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => props.onInspectHardware(c.id)}
                      className="rounded-md border border-white/10 bg-white/5 px-2 py-1 text-[11px] text-slate-300 hover:bg-white/12 hover:text-white cursor-pointer"
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* 3D LABORATORY CONTROLS */}
          {props.zone === 'lab' && (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-display text-sm font-semibold text-white">
                    {props.labStage.title}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-300 leading-relaxed">
                    {props.labStage.description}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => props.onStepLab(-1)}
                    aria-label="Алдыңғы кезең"
                    className={`${btnBase} ${btnIdle} flex items-center gap-1`}
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    <span>Алдыңғы</span>
                  </button>
                  <button
                    type="button"
                    onClick={props.onToggleLabPlay}
                    className={`${btnBase} flex items-center gap-1.5 border border-indigo-400/50 bg-indigo-500/25 text-white hover:bg-indigo-500/35`}
                  >
                    {props.labPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    <span>{props.labPlaying ? 'Кідірту' : 'Ойнату'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => props.onStepLab(1)}
                    aria-label="Келесі кезең"
                    className={`${btnBase} ${btnIdle} flex items-center gap-1`}
                  >
                    <span>Келесі</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-1 border-t border-white/8 pt-2">
                {LAB_STAGES.map((st) => {
                  const active = st.step === props.labStage.step;
                  return (
                    <button
                      key={st.step}
                      type="button"
                      onClick={() => props.onSelectLabStage(st.step)}
                      className={`rounded-md px-1.5 py-1.5 text-center text-[11px] font-medium transition-colors truncate cursor-pointer ${
                        active
                          ? 'bg-indigo-500/30 text-white border border-indigo-400/60'
                          : 'bg-white/4 text-slate-400 border border-white/8 hover:text-slate-100'
                      }`}
                    >
                      {st.step}. {st.shortLabel}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {/* 3D COMPARISON ARENA CONTROLS */}
          {props.zone === 'compare' && (
            <>
              <div className="flex flex-wrap items-center gap-1.5">
                {COMPARISON_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => props.onSelectCompareCategory(cat.id)}
                    className={`${btnBase} ${
                      props.compareCategory.id === cat.id ? btnActive : btnIdle
                    }`}
                  >
                    {cat.title}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 border-t border-white/8 pt-2 text-xs">
                {(
                  [
                    { key: 'linux', label: 'Linux', color: 'text-emerald-300' },
                    { key: 'windows', label: 'Windows', color: 'text-blue-300' },
                    { key: 'macos', label: 'macOS', color: 'text-slate-100' },
                    { key: 'android', label: 'Android', color: 'text-teal-300' },
                  ] as const
                ).map((os) => (
                  <div key={os.key} className="rounded-lg border border-white/8 bg-white/4 p-2">
                    <div className={`font-display text-xs font-semibold ${os.color}`}>
                      {os.label}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-200 leading-snug">
                      {props.compareCategory.values[os.key].headline}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
