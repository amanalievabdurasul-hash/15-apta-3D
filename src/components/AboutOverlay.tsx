import { ArrowRight, Compass, Cpu, Layers, Monitor, Smartphone } from 'lucide-react';
import { ExhibitionZone } from '../data/kazakhContent';

interface AboutOverlayProps {
  onSelectZone: (zone: ExhibitionZone) => void;
}

export function AboutOverlay({ onSelectZone }: AboutOverlayProps) {
  const highlights = [
    {
      icon: Layers,
      title: 'Интерактивті 3D бөлшектеу',
      desc: 'Серверлік шкафты, RTX ойын компьютерін, MacBook Pro және 5 флагман Android смартфонын бөлшектеп ішкі құрылымын зерттеңіз.',
    },
    {
      icon: Cpu,
      title: '3D оқу зертханасы',
      desc: 'Бағдарламаны іске қосқанда деректердің SSD → RAM → CPU → GPU → Монитор арқылы өтуін 7 кезеңде 3D анимациямен бақылаңыз.',
    },
    {
      icon: Monitor,
      title: 'Нақты ОЖ интерфейстері',
      desc: 'Linux терминалында пәрмендер орындап, Windows 11, macOS және Android 15 экран режимдерін тікелей 3D құрылғыларда ауыстырыңыз.',
    },
    {
      icon: Compass,
      title: 'Еркін 360° шолу',
      desc: 'Тінтуірмен бұраңыз, дөңгелекпен жақындатыңыз, құрылғы бөлшектерін басып толық қазақша төлқұжатын оқыңыз.',
    },
  ];

  const portals: { zone: ExhibitionZone; label: string; desc: string }[] = [
    { zone: 'linux', label: 'Linux әлемі', desc: 'Дата-орталық, серверлік шкаф және терминал' },
    { zone: 'windows', label: 'Windows әлемі', desc: 'RTX ойын ДК, ноутбук және жұмыс станциясы' },
    { zone: 'macos', label: 'macOS әлемі', desc: 'MacBook Pro, iMac, Mac mini, Mac Studio' },
    { zone: 'android', label: 'Android әлемі', desc: 'Samsung, Pixel, Xiaomi, OnePlus, HONOR' },
  ];

  return (
    <div className="fixed inset-0 top-14 z-20 flex items-center justify-center overflow-y-auto bg-[#06080d]/84 p-4 sm:p-6">
      <div className="w-full max-w-4xl rounded-2xl border border-white/12 bg-[#0a0f1a]/96 p-6 sm:p-8 shadow-2xl space-y-6 my-auto">
        <div className="space-y-2">
          <div className="text-xs font-semibold text-sky-400">
            Университеттік интерактивті 3D технологиялық көрме
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            ОПЕРАЦИЯЛЫҚ ЖҮЙЕЛЕР ӘЛЕМІ
          </h1>
          <p className="text-sm leading-relaxed text-slate-300 max-w-2xl">
            Бұл білім беру жобасы заманауи операциялық жүйелердің (Linux, Windows, macOS және
            Android) архитектурасын және олардың нақты компьютерлік аппаратурамен қалай өзара
            әрекеттесетінін үшөлшемді визуалды ортада түсіндіруге арналған.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {highlights.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-xl border border-white/10 bg-white/4 p-4 space-y-1.5"
              >
                <div className="flex items-center gap-2 text-sky-300">
                  <Icon className="h-4 w-4" />
                  <h2 className="font-display text-sm font-semibold text-white">{item.title}</h2>
                </div>
                <p className="text-xs leading-relaxed text-slate-300">{item.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="border-t border-white/10 pt-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-slate-200">
              Көрме залдарына жылдам өту
            </h2>
            <span className="text-xs text-slate-400">
              Пернетақта: H — панельді жасыру · R — камераны қайтару
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {portals.map((p) => (
              <button
                key={p.zone}
                type="button"
                onClick={() => onSelectZone(p.zone)}
                className="group flex flex-col justify-between rounded-xl border border-white/10 bg-white/4 p-3.5 text-left hover:border-sky-400/50 hover:bg-sky-500/10 transition-colors cursor-pointer"
              >
                <div>
                  <div className="font-display text-sm font-semibold text-white flex items-center justify-between">
                    <span>{p.label}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-sky-300 transition-colors" />
                  </div>
                  <p className="mt-1 text-xs text-slate-400">{p.desc}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Smartphone className="h-3.5 w-3.5" />
            <span>Компьютер, планшет және смартфон экрандарына бейімделген</span>
          </div>
          <button
            type="button"
            onClick={() => onSelectZone('hub')}
            className="rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-400 transition-colors cursor-pointer"
          >
            3D көрме залына оралу
          </button>
        </div>
      </div>
    </div>
  );
}
