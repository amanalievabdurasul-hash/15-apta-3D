import { BookOpen, Cpu, X } from 'lucide-react';
import {
  ANDROID_PHONES,
  ExhibitionZone,
  HARDWARE_SPECS,
  ZONES,
} from '../data/kazakhContent';

export type DrawerMode =
  | { type: 'closed' }
  | { type: 'hardware'; hardwareId: string }
  | { type: 'where-used'; zone: ExhibitionZone }
  | { type: 'android-compare' };

interface EducationDrawerProps {
  mode: DrawerMode;
  onClose: () => void;
  onSelectAndroidPhone?: (id: (typeof ANDROID_PHONES)[number]['id']) => void;
}

export function EducationDrawer({
  mode,
  onClose,
  onSelectAndroidPhone,
}: EducationDrawerProps) {
  if (mode.type === 'closed') return null;

  const hardware = mode.type === 'hardware' ? HARDWARE_SPECS[mode.hardwareId] : null;
  const zoneMeta = mode.type === 'where-used' ? ZONES[mode.zone] : null;

  return (
    <aside
      role="dialog"
      aria-label="Білім беру ақпараты"
      className="fixed top-16 right-4 bottom-36 z-30 flex w-[min(410px,calc(100vw-2rem))] flex-col overflow-hidden rounded-xl border border-white/12 bg-[#090d16]/96 shadow-2xl"
    >
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
        <div className="flex items-center gap-2 text-slate-100">
          {mode.type === 'hardware' ? (
            <Cpu className="h-4 w-4 text-sky-400" />
          ) : (
            <BookOpen className="h-4 w-4 text-sky-400" />
          )}
          <span className="font-display text-sm font-semibold">
            {mode.type === 'hardware'
              ? 'Аппараттық құрылғы төлқұжаты'
              : mode.type === 'android-compare'
                ? 'Android өндірушілерінің тәсілдері'
                : zoneMeta?.whereUsedTitle ?? 'Білім беру бөлімі'}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Ақпарат панелін жабу"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
        {hardware && (
          <>
            <div>
              <div className="text-xs font-medium text-slate-400">Атауы</div>
              <h3 className="mt-1 font-display text-lg font-bold text-white leading-snug">
                {hardware.atauy}
              </h3>
              <div className="mt-2 flex flex-wrap gap-x-2 gap-y-1 text-xs text-sky-300">
                {hardware.specs.map((sp, i) => (
                  <span key={sp}>
                    {sp}
                    {i < hardware.specs.length - 1 ? ' ·' : ''}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-3 border-t border-white/10 pt-3 text-sm leading-relaxed">
              <div>
                <h4 className="text-xs font-semibold text-slate-400">Қызметі</h4>
                <p className="mt-1 text-slate-200">{hardware.qyzmeti}</p>
              </div>
              <div>
                <h4 className="text-xs font-semibold text-slate-400">Ерекшелігі</h4>
                <p className="mt-1 text-slate-200">{hardware.ereksheligi}</p>
              </div>
              <div>
                <h4 className="text-xs font-semibold text-slate-400">Қай жерде қолданылады</h4>
                <p className="mt-1 text-slate-200">{hardware.qoldanyluy}</p>
              </div>
              <div className="rounded-lg border border-sky-500/25 bg-sky-500/8 p-3">
                <h4 className="text-xs font-semibold text-sky-300">
                  Операциялық жүйемен байланысы
                </h4>
                <p className="mt-1 text-slate-100">{hardware.osBaylanysy}</p>
              </div>
            </div>
          </>
        )}

        {zoneMeta && zoneMeta.whereUsedItems && (
          <div className="space-y-3.5">
            {zoneMeta.whereUsedItems.map((item, idx) => (
              <div
                key={item.title}
                className="border-b border-white/8 pb-3 last:border-b-0 last:pb-0"
              >
                <h4 className="font-display text-sm font-semibold text-white">
                  {idx + 1}. {item.title}
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">{item.desc}</p>
              </div>
            ))}

            {mode.type === 'where-used' && mode.zone === 'macos' && (
              <div className="rounded-lg border border-white/12 bg-white/5 p-3.5">
                <h4 className="font-display text-sm font-semibold text-white">
                  Apple Silicon және macOS интеграциясы
                </h4>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  Apple Silicon M-сериялы процессорлары ARM архитектурасы негізінде CPU, GPU,
                  Neural Engine және ProRes медиа қозғалтқыштарын бір кристалға (SoC) біріктіреді.
                  Біріккен жад (Unified Memory) арқасында macOS деректерді CPU мен GPU арасында
                  көшірмей-ақ өте жоғары өткізу жылдамдығымен өңдейді.
                </p>
              </div>
            )}

            {mode.type === 'where-used' && mode.zone === 'android' && (
              <div className="rounded-lg border border-teal-500/25 bg-teal-500/8 p-3.5">
                <h4 className="font-display text-sm font-semibold text-teal-200">
                  Android архитектурасы
                </h4>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                  Android жүйесі бес деңгейден тұрады: Linux ядросы (драйверлер мен қуат басқару) →
                  HAL аппараттық абстракция қабаты → Android Runtime (ART) және C/C++ кітапханалары
                  → Java/Kotlin Application Framework → Пайдаланушы қосымшалары.
                </p>
              </div>
            )}
          </div>
        )}

        {mode.type === 'android-compare' && (
          <div className="space-y-3.5">
            <p className="text-xs leading-relaxed text-slate-300">
              Android ашық платформа болғандықтан, әр флагмандық өндіруші өзінің инженерлік
              философиясына сай аппараттық шешімдер мен интерфейс қабықшасын ұсынады:
            </p>
            {ANDROID_PHONES.map((phone) => (
              <div
                key={phone.id}
                className="rounded-lg border border-white/10 bg-white/4 p-3 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-display text-sm font-semibold text-white">
                    {phone.brand} {phone.model}
                  </h4>
                  {onSelectAndroidPhone && (
                    <button
                      type="button"
                      onClick={() => onSelectAndroidPhone(phone.id)}
                      className="text-xs font-medium text-teal-300 hover:text-teal-200 cursor-pointer"
                    >
                      3D көру
                    </button>
                  )}
                </div>
                <div className="text-xs text-slate-400">
                  {phone.processor} · {phone.osSkin.split('(')[0].trim()}
                </div>
                <p className="text-xs leading-relaxed text-slate-200">{phone.approach}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
