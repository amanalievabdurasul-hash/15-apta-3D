import {
  ANDROID_PHONES,
  COMPARISON_CATEGORIES,
  ExhibitionZone,
  LAB_STAGES,
  ZONES,
} from '../data/kazakhContent';

export interface TerminalCommandResult {
  command: string;
  outputLines: string[];
  explanationKk: string;
  isError?: boolean;
  clear?: boolean;
}

export interface LinuxCommandGuide {
  command: string;
  shortDesc: string;
}

export const LINUX_QUICK_COMMANDS: LinuxCommandGuide[] = [
  { command: 'ls', shortDesc: 'Файлдар тізімі' },
  { command: 'pwd', shortDesc: 'Ағымдағы бума' },
  { command: 'top', shortDesc: 'CPU және процестер' },
  { command: 'df -h', shortDesc: 'Диск кеңістігі' },
  { command: 'free -h', shortDesc: 'Жедел жад күйі' },
  { command: 'systemctl status', shortDesc: 'Сервер сервистері' },
  { command: 'uname -a', shortDesc: 'Ядро ақпараты' },
];

export function executeSafeLinuxCommand(rawInput: string): TerminalCommandResult {
  const normalized = rawInput.trim().replace(/\s+/g, ' ');
  const lower = normalized.toLowerCase();

  if (!normalized) {
    return {
      command: '',
      outputLines: [],
      explanationKk: 'Пәрмен енгізіңіз немесе төмендегі дайын мысалдардың бірін таңдаңыз.',
    };
  }

  if (lower === 'clear') {
    return {
      command: 'clear',
      outputLines: [],
      explanationKk: 'Терминал экраны тазартылды.',
      clear: true,
    };
  }

  if (lower === 'help') {
    return {
      command: 'help',
      outputLines: [
        'Қолжетімді оқу пәрмендері:',
        '  ls                — каталогтағы файлдар мен бумаларды көрсету',
        '  pwd               — ағымдағы жұмыс каталогының толық жолы',
        '  top               — процессор, жад және белсенді процестер мониторингі',
        '  df -h             — дискілер мен файлдық жүйелердің бос орны',
        '  free -h           — жедел жад (RAM) және swap пайдалануы',
        '  systemctl status  — жүйелік қызметтер мен демондар күйі',
        '  uname -a          — Linux ядросы мен архитектура туралы мәлімет',
        '  clear             — терминал тарихын тазарту',
      ],
      explanationKk: 'Бұл қауіпсіз оқу терминалы нақты Linux серверінің негізгі диагностикалық пәрмендерін көрсетеді.',
    };
  }

  if (lower === 'ls' || lower === 'ls -la' || lower === 'ls -l') {
    return {
      command: normalized,
      outputLines: [
        'drwxr-xr-x  4 root root 4096 Қар 12 09:10 configs/',
        'drwxr-xr-x  6 root root 4096 Қар 12 09:14 containers/',
        '-rw-r--r--  1 root root 2048 Қар 12 08:45 nginx.conf',
        '-rw-r--r--  1 root root 1420 Қар 12 09:02 cluster-nodes.yaml',
        '-rwxr-xr-x  1 root root 8192 Қар 12 09:15 healthcheck.sh',
        'drwxr-xr-x  2 root root 4096 Қар 12 09:18 logs/',
      ],
      explanationKk:
        '«ls» (list) пәрмені ағымдағы каталогтағы файлдар мен бумалардың тізімін, қол жеткізу құқықтарын және өлшемін көрсетеді.',
    };
  }

  if (lower === 'pwd') {
    return {
      command: normalized,
      outputLines: ['/srv/datacenter/rack-01/node-alpha'],
      explanationKk:
        '«pwd» (print working directory) пәрмені пайдаланушы дәл қазір тұрған каталогтың түбірлік «/» жүйесінен басталатын толық жолын шығарады.',
    };
  }

  if (lower === 'top') {
    return {
      command: normalized,
      outputLines: [
        'top - 14:22:08 up 184 days,  6:41,  3 users,  load average: 0.42, 0.38, 0.31',
        'Tasks: 214 total,   2 running, 212 sleeping,   0 stopped,   0 zombie',
        '%Cpu(s):  6.4 us,  1.8 sy,  0.0 ni, 91.5 id,  0.3 wa',
        'MiB Mem : 524288.0 total, 318420.4 free,  98412.2 used, 107455.4 buff/cache',
        '  PID USER      PR  NI    VIRT    RES  %CPU %MEM COMMAND',
        ' 1420 postgres  20   0   24.2g   8.4g   3.2  1.6 postgres',
        ' 1894 www-data  20   0    4.1g 612.0m   1.8  0.1 nginx: worker',
        ' 2105 root      20   0   12.8g   2.1g   1.1  0.4 containerd',
      ],
      explanationKk:
        '«top» пәрмені нақты уақытта процессор жүктемесін, жад көлемін және ең көп ресурс тұтынып тұрған сервер процестерін көрсетеді.',
    };
  }

  if (lower === 'df -h' || lower === 'df') {
    return {
      command: normalized,
      outputLines: [
        'Filesystem      Size  Used Avail Use% Mounted on',
        '/dev/nvme0n1p2  1.8T  412G  1.3T  24% /',
        '/dev/nvme1n1p1  7.3T  2.9T  4.1T  42% /var/lib/postgresql',
        '/dev/md0         16T  6.4T  9.6T  40% /mnt/raid-storage',
        'tmpfs           256G  1.2G  255G   1% /run',
      ],
      explanationKk:
        '«df -h» (disk free, human-readable) пәрмені сервердегі NVMe және RAID дискілерінің жалпы сыйымдылығы мен бос орнын гигабайт/терабайт түрінде көрсетеді.',
    };
  }

  if (lower === 'free -h' || lower === 'free') {
    return {
      command: normalized,
      outputLines: [
        '               total        used        free      shared  buff/cache   available',
        'Mem:           512Gi        96Gi       311Gi       2.4Gi       105Gi       412Gi',
        'Swap:           16Gi          0B        16Gi',
      ],
      explanationKk:
        '«free -h» пәрмені сервердің ECC жедел жады (RAM) қаншалықты қолданылғанын және Linux файлдық кэшке қанша жад бөлгенін көрсетеді.',
    };
  }

  if (lower === 'systemctl status' || lower.startsWith('systemctl status ')) {
    return {
      command: normalized,
      outputLines: [
        '● node-alpha.datacenter.kz',
        '    State: running',
        '     Jobs: 0 queued',
        '   Failed: 0 units',
        '    Since: Tue 2026-06-07 07:41:12 +05; 6 months ago',
        '  Services:',
        '    ● nginx.service      — active (running) [Веб-сервер]',
        '    ● postgresql.service — active (running) [Дерекқор]',
        '    ● docker.service     — active (running) [Контейнерлер]',
        '    ● sshd.service       — active (running) [Қашықтан басқару]',
      ],
      explanationKk:
        '«systemctl status» пәрмені Linux жүйесіндегі systemd менеджері басқаратын негізгі серверлік қызметтердің (веб-сервер, дерекқор, контейнерлер) жұмыс күйін тексереді.',
    };
  }

  if (lower === 'uname -a' || lower === 'uname') {
    return {
      command: normalized,
      outputLines: [
        'Linux node-alpha 6.12.8-lts-server #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux',
      ],
      explanationKk:
        '«uname -a» пәрмені орнатылған Linux ядросының нұсқасын, хост атауын және процессор архитектурасын (x86_64) көрсетеді.',
    };
  }

  return {
    command: normalized,
    outputLines: [`bash: ${normalized.split(' ')[0]}: пәрмен оқу режимінде табылмады. «help» деп теріңіз.`],
    explanationKk:
      'Қауіпсіздік мақсатында тек стандартты оқу пәрмендері қолдау табады: ls, pwd, top, df -h, free -h, systemctl status, uname -a.',
    isError: true,
  };
}

export function stepLabStage(currentStep: number, delta: 1 | -1): number {
  const total = LAB_STAGES.length;
  const zeroBased = ((currentStep - 1 + delta) % total + total) % total;
  return zeroBased + 1;
}

export function getLabStageByNumber(step: number) {
  const clamped = Math.max(1, Math.min(LAB_STAGES.length, Math.round(step)));
  return LAB_STAGES[clamped - 1];
}

export function clampExplodeAmount(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function getZoneCameraPreset(zone: ExhibitionZone): {
  position: [number, number, number];
  target: [number, number, number];
} {
  const meta = ZONES[zone];
  return {
    position: [...meta.defaultCameraPos],
    target: [...meta.defaultCameraTarget],
  };
}

export function getAndroidPhoneById(id: string) {
  return ANDROID_PHONES.find((p) => p.id === id) ?? ANDROID_PHONES[0];
}

export function getComparisonCategoryById(id: string) {
  return COMPARISON_CATEGORIES.find((c) => c.id === id) ?? COMPARISON_CATEGORIES[0];
}
