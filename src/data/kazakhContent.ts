export type ExhibitionZone =
  | 'hub'
  | 'linux'
  | 'windows'
  | 'macos'
  | 'android'
  | 'lab'
  | 'compare'
  | 'about';

export interface HardwareSpec {
  id: string;
  zone: ExhibitionZone;
  atauy: string; // Атауы
  qyzmeti: string; // Қызметі
  ereksheligi: string; // Ерекшелігі
  qoldanyluy: string; // Қай жерде қолданылады
  osBaylanysy: string; // Операциялық жүйемен байланысы
  specs: string[];
  accentHex: string;
}

export interface ZoneMeta {
  id: ExhibitionZone;
  navLabel: string;
  title: string;
  subtitle: string;
  accentHex: string;
  defaultCameraPos: [number, number, number];
  defaultCameraTarget: [number, number, number];
  whereUsedTitle?: string;
  whereUsedItems?: { title: string; desc: string }[];
}

export interface AndroidPhoneConfig {
  id: 'samsung' | 'pixel' | 'xiaomi' | 'oneplus' | 'honor';
  brand: string;
  model: string;
  tagline: string;
  processor: string;
  display: string;
  camera: string;
  battery: string;
  material: string;
  osSkin: string;
  approach: string;
  colors: { id: string; name: string; hex: string; frameHex: string }[];
  cameraLayout: 'samsung-quad' | 'pixel-visor' | 'xiaomi-leica' | 'oneplus-offset' | 'honor-squircle';
}

export interface LabStage {
  step: number;
  title: string;
  shortLabel: string;
  activeComponent: 'input' | 'os' | 'ssd' | 'ram' | 'cpu' | 'gpu' | 'monitor';
  secondaryComponent?: 'input' | 'os' | 'ssd' | 'ram' | 'cpu' | 'gpu' | 'monitor' | 'motherboard';
  fromNode: string;
  toNode: string;
  description: string;
  technicalNote: string;
  busColor: string;
}

export interface ComparisonCategory {
  id: string;
  title: string;
  summary: string;
  values: {
    linux: { headline: string; detail: string; score: number };
    windows: { headline: string; detail: string; score: number };
    macos: { headline: string; detail: string; score: number };
    android: { headline: string; detail: string; score: number };
  };
}

export const ZONES: Record<ExhibitionZone, ZoneMeta> = {
  hub: {
    id: 'hub',
    navLabel: 'Басты бет',
    title: 'ОПЕРАЦИЯЛЫҚ ЖҮЙЕЛЕР ӘЛЕМІ',
    subtitle: 'Linux, Windows, macOS және Android жүйелерінің технологиялық әлемі',
    accentHex: '#38bdf8',
    defaultCameraPos: [0, 6.4, 15.2],
    defaultCameraTarget: [0, 1.8, 0],
  },
  linux: {
    id: 'linux',
    navLabel: 'Linux әлемі',
    title: 'Linux әлемі',
    subtitle: 'Деректер орталықтары, серверлік инфрақұрылым және ақылды құрылғылар',
    accentHex: '#10b981',
    defaultCameraPos: [4.6, 3.2, 7.6],
    defaultCameraTarget: [0, 1.8, 0],
    whereUsedTitle: 'Linux қай жерде қолданылады?',
    whereUsedItems: [
      {
        title: 'Деректер орталықтары',
        desc: 'Әлемдегі ірі дата-орталықтардың серверлік шкафтары үздіксіз жұмыс пен жоғары сенімділік үшін Linux негізінде басқарылады.',
      },
      {
        title: 'Бұлтты инфрақұрылым',
        desc: 'Контейнерлер (Docker, Kubernetes) және виртуалды машиналар Linux ядросының cgroups пен namespaces механизмдеріне сүйенеді.',
      },
      {
        title: 'Суперкомпьютерлер',
        desc: 'TOP500 тізіміндегі барлық заманауи суперкомпьютерлер ғылыми есептеулер үшін Linux операциялық жүйесін пайдаланады.',
      },
      {
        title: 'Веб-серверлер',
        desc: 'Интернеттегі миллиондаған веб-сайттар, API қызметтері және дерекқорлар Nginx, Apache және PostgreSQL арқылы Linux-та істейді.',
      },
      {
        title: 'Желілік жабдық',
        desc: 'Кәсіби маршрутизаторлар, коммутаторлар және желілік экрандар трафикті бағыттау үшін жеңілдетілген Linux ядросын қолданады.',
      },
      {
        title: 'Ендірілген жүйелер және ақылды үй',
        desc: 'Raspberry Pi, NAS сақтау құрылғылары, Smart TV және ақылды үй хабтары қуатты үнемдейтін Linux дистрибутивтерімен жұмыс істейді.',
      },
    ],
  },
  windows: {
    id: 'windows',
    navLabel: 'Windows әлемі',
    title: 'Windows әлемі',
    subtitle: 'Дербес компьютерлер, ойын жүйелері және кәсіби жұмыс станциялары',
    accentHex: '#3b82f6',
    defaultCameraPos: [4.4, 2.7, 6.2],
    defaultCameraTarget: [0, 1.35, 0],
    whereUsedTitle: 'Windows жүйесі қай жерде қолданылады?',
    whereUsedItems: [
      {
        title: 'Үй компьютерлері',
        desc: 'Күнделікті оқу, интернет, мультимедиа және кеңселік құжаттармен жұмыс істеуге арналған ең кең таралған платформа.',
      },
      {
        title: 'Ойын ДК жүйелері',
        desc: 'DirectX 12 графикалық API және заманауи GPU драйверлерінің кең қолдауы арқасында ойын индустриясының басты стандарты.',
      },
      {
        title: 'Кәсіби жұмыс станциялары',
        desc: 'CAD жобалау, 3D модельдеу, сәулеттік визуализация және инженерлік есептеулер жүргізетін қуатты дербес жүйелер.',
      },
      {
        title: 'Кеңсе және бизнес ортасы',
        desc: 'Active Directory, корпоративтік саясаттар және кеңселік экожүйе арқылы мыңдаған жұмыс орнын орталықтан басқару.',
      },
      {
        title: 'Білім беру мекемелері',
        desc: 'Университет зертханалары мен мектеп сыныптарында бағдарламалау, графика және деректер талдауын оқытуда қолданылады.',
      },
    ],
  },
  macos: {
    id: 'macos',
    navLabel: 'macOS әлемі',
    title: 'macOS әлемі',
    subtitle: 'Apple экожүйесі, Apple Silicon біріккен архитектурасы және шығармашылық студия',
    accentHex: '#e2e8f0',
    defaultCameraPos: [3.8, 2.3, 5.4],
    defaultCameraTarget: [0, 1.15, 0],
    whereUsedTitle: 'macOS жүйесі қай жерде қолданылады?',
    whereUsedItems: [
      {
        title: 'Шығармашылық индустрия',
        desc: 'Түс дәлдігі жоғары дисплейлер мен аппараттық үдеткіштер дизайнерлер мен өнер студияларының негізгі құралына айналды.',
      },
      {
        title: 'Бейне монтаждау және киноөндіріс',
        desc: 'Apple Silicon чипіндегі арнайы ProRes медиа-қозғалтқыштары 4K және 8K бейнелерді кідіріссіз өңдеуге мүмкіндік береді.',
      },
      {
        title: 'Музыка өндірісі',
        desc: 'Core Audio төмен кідірісті дыбыс жүйесі дыбыс жазу студиялары мен композиторлар арасында жоғары бағаланады.',
      },
      {
        title: 'Бағдарламалық жасақтама әзірлеу',
        desc: 'UNIX негізіндегі терминал, iOS/macOS қосымшаларын жасау ортасы (Xcode) және жоғары автономдылық бағдарламашыларға ыңғайлы.',
      },
      {
        title: 'Графикалық дизайн және кәсіби кеңсе',
        desc: 'Тыныш салқындату, біртұтас Apple экожүйесі (AirDrop, Continuity) және жоғары энергия тиімділігі.',
      },
    ],
  },
  android: {
    id: 'android',
    navLabel: 'Android әлемі',
    title: 'Android әлемі',
    subtitle: 'Заманауи флагмандық смартфондар, мобильді сәулет және өндірушілер экожүйесі',
    accentHex: '#14b8a6',
    defaultCameraPos: [2.6, 1.9, 4.4],
    defaultCameraTarget: [0, 1.25, 0],
    whereUsedTitle: 'Android жүйесі қай жерде қолданылады?',
    whereUsedItems: [
      {
        title: 'Смартфондар',
        desc: 'Әлемдегі мобильді құрылғылардың басым бөлігін қамтитын, Samsung, Google, Xiaomi, OnePlus, HONOR сияқты өндірушілер қолданатын ашық платформа.',
      },
      {
        title: 'Планшеттер және бүктелетін құрылғылар',
        desc: 'Үлкен экрандарға бейімделген көп терезелі интерфейс, стилус қолдауы және өнімді жұмыс режимдері.',
      },
      {
        title: 'Ақылды теледидарлар (Android TV / Google TV)',
        desc: 'Мультимедиа ағындары, дауыспен іздеу және теледидарға бейімделген қосымшалар экожүйесі.',
      },
      {
        title: 'Ақылды сағаттар (Wear OS)',
        desc: 'Денсаулық датчиктерін оқу, хабарландырулар мен жылдам төлемдерге арналған ықшам Android нұсқасы.',
      },
      {
        title: 'Автокөлік мультимедиа жүйелері (Android Automotive)',
        desc: 'Навигация, климат-бақылау және дауыстық көмекшіні біріктіретін борттық ақпараттық-ойын-сауық жүйелері.',
      },
      {
        title: 'Ақылды үй және IoT панельдері',
        desc: 'Сенсорлық басқару экрандары, өнеркәсіптік терминалдар және ақылды үй дисплейлері.',
      },
    ],
  },
  lab: {
    id: 'lab',
    navLabel: '3D зертхана',
    title: '3D оқу зертханасы',
    subtitle: 'Операциялық жүйенің аппараттық құралдармен өзара әрекеттесуі және деректер ағыны',
    accentHex: '#6366f1',
    defaultCameraPos: [4.8, 3.1, 6.2],
    defaultCameraTarget: [0, 1.35, 0],
  },
  compare: {
    id: 'compare',
    navLabel: 'Салыстыру',
    title: 'Жүйелерді 3D салыстыру',
    subtitle: 'Төрт операциялық жүйенің мақсаты, сәулеті және күшті жақтарын объективті талдау',
    accentHex: '#0ea5e9',
    defaultCameraPos: [0, 4.4, 11.8],
    defaultCameraTarget: [0, 1.8, 0],
  },
  about: {
    id: 'about',
    navLabel: 'Жоба туралы',
    title: 'Жоба туралы',
    subtitle: 'Университеттік білім беруге арналған интерактивті 3D аппараттық көрме',
    accentHex: '#38bdf8',
    defaultCameraPos: [0, 6.4, 15.2],
    defaultCameraTarget: [0, 1.8, 0],
  },
};

export const ANDROID_PHONES: AndroidPhoneConfig[] = [
  {
    id: 'samsung',
    brand: 'Samsung',
    model: 'Galaxy S25 Ultra',
    tagline: 'Титан корпус, төрт модульді кәсіби камера және S Pen экожүйесі',
    processor: 'Snapdragon 8 Elite for Galaxy (3 нм)',
    display: '6.9" Dynamic LTPO AMOLED 2X, 120 Гц, шағылысуға қарсы жабын',
    camera: '200 МП негізгі + 50 МП ультракең + 50 МП 5x перископ + 10 МП 3x телефото',
    battery: '5000 мА·сағ, 45 Вт сымды және 15 Вт сымсыз қуаттау',
    material: '5-сыныпты титан жақтау, Corning Gorilla Armor 2 шынысы',
    osSkin: 'Android 15 · One UI 7 (DeX жұмыс үстелі және S Pen қолдауы)',
    approach: 'Максималды әмбебаптық: кіріктірілген S Pen қаламы, көп деңгейлі оптикалық зум және DeX арқылы дербес компьютер режимі.',
    cameraLayout: 'samsung-quad',
    colors: [
      { id: 'ti-gray', name: 'Титан сұр', hex: '#7c7a74', frameHex: '#949087' },
      { id: 'ti-black', name: 'Титан қара', hex: '#23252a', frameHex: '#3c4048' },
      { id: 'ti-silverblue', name: 'Титан күміс-көк', hex: '#7d8fa3', frameHex: '#9aaec2' },
      { id: 'ti-white', name: 'Титан ақ-күміс', hex: '#d8dbe0', frameHex: '#c5cad2' },
    ],
  },
  {
    id: 'pixel',
    brand: 'Google',
    model: 'Pixel 9 Pro XL',
    tagline: 'Көлденең камера визоры, Tensor архитектурасы және таза Android тәжірибесі',
    processor: 'Google Tensor G4 + Titan M2 қауіпсіздік чипі',
    display: '6.8" Super Actua LTPO OLED, 1–120 Гц',
    camera: '50 МП негізгі + 48 МП ультракең + 48 МП 5x перископ телеобъектив',
    battery: '5060 мА·сағ, 37 Вт жылдам қуаттау және сымсыз қуаттау',
    material: 'Жылтыратылған алюминий жақтау, күңгірт Gorilla Glass Victus 2',
    osSkin: 'Android 15 · Таза Pixel UI (7 жылдық ОЖ және қауіпсіздік жаңартулары)',
    approach: 'Бағдарламалық және аппараттық интеграция: меншікті Tensor процессоры, есептеу фотографиясы және Google-дан тікелей жүйелік жаңартулар.',
    cameraLayout: 'pixel-visor',
    colors: [
      { id: 'obsidian', name: 'Обсидиан', hex: '#26282c', frameHex: '#3f434a' },
      { id: 'porcelain', name: 'Фарфор', hex: '#e5e0d8', frameHex: '#d4cfc5' },
      { id: 'hazel', name: 'Жаңғақ сұр', hex: '#636864', frameHex: '#7d837e' },
      { id: 'rose', name: 'Қызғылт кварц', hex: '#d9b8bf', frameHex: '#cca8b0' },
    ],
  },
  {
    id: 'xiaomi',
    brand: 'Xiaomi',
    model: '15 Ultra',
    tagline: 'Leica оптикалық жүйесі және 1 дюймдік сенсорға негізделген флагман',
    processor: 'Snapdragon 8 Elite (3 нм, Oryon ядролары)',
    display: '6.73" LTPO AMOLED WQHD+, 1–120 Гц',
    camera: 'Leica Summilux: 50 МП 1" негізгі + 200 МП 4.3x перископ + 50 МП 3x + 50 МП ультракең',
    battery: '5410 мА·сағ кремний-көміртекті батарея, 90 Вт HyperCharge',
    material: 'Берік алюминий жақтау, екі түсті камера стиліндегі артқы панель',
    osSkin: 'Android 15 · Xiaomi HyperOS 2 (құрылғыаралық экожүйе)',
    approach: 'Фотографиялық шеберлік: кәсіби фотоаппараттардан шабыттанған дөңгелек Leica камера аралы, үлкен сенсор және жоғары қуатты жылдам зарядтау.',
    cameraLayout: 'xiaomi-leica',
    colors: [
      { id: 'silver-chrome', name: 'Күміс хром', hex: '#343840', frameHex: '#b8bec8' },
      { id: 'black', name: 'Классикалық қара', hex: '#1d2026', frameHex: '#434852' },
      { id: 'white', name: 'Ақ мәрмәр', hex: '#e2e5ea', frameHex: '#c6cbd4' },
    ],
  },
  {
    id: 'oneplus',
    brand: 'OnePlus',
    model: '13',
    tagline: 'Hasselblad камера модулі, жоғары жылдамдық және физикалық Alert Slider',
    processor: 'Snapdragon 8 Elite (3 нм)',
    display: '6.82" ProXDR LTPO AMOLED 2K, 1–120 Гц',
    camera: 'Hasselblad: 50 МП LYT-808 негізгі + 50 МП 3x перископ + 50 МП ультракең',
    battery: '6000 мА·сағ кремний-көміртекті батарея, 100 Вт SUPERVOOC',
    material: 'Алюминий жақтау, IP68/IP69 қорғанысы, бүйірлік Alert Slider қосқышы',
    osSkin: 'Android 15 · OxygenOS 15 (тегіс анимациялар мен жоғары жылдамдық)',
    approach: 'Өнімділік пен тепе-теңдік: 6000 мА·сағ сыйымды батарея, ең жылдам сымды қуаттау, тиімді бу камерасы және жеңіл интерфейс.',
    cameraLayout: 'oneplus-offset',
    colors: [
      { id: 'midnight', name: 'Түнгі мұхит', hex: '#1f3652', frameHex: '#50647d' },
      { id: 'black-eclipse', name: 'Қара тұтылу', hex: '#1f2228', frameHex: '#3e444e' },
      { id: 'arctic-dawn', name: 'Арктикалық таң', hex: '#dfe4eb', frameHex: '#c0c7d1' },
    ],
  },
  {
    id: 'honor',
    brand: 'HONOR',
    model: 'Magic7 Pro',
    tagline: 'Симметриялы геометриялық камера блогы және 3D бет тану технологиясы',
    processor: 'Snapdragon 8 Elite (3 нм)',
    display: '6.8" LTPO OLED, 4320 Гц PWM көз қорғау технологиясы',
    camera: '50 МП ауыспалы диафрагма + 200 МП перископ телефото + 50 МП ультракең',
    battery: '5270 мА·сағ (жаһандық нұсқа) кремний-көміртекті, 100 Вт қуаттау',
    material: 'Алюминий жақтау, NanoCrystal Shield шынысы, IP68/IP69',
    osSkin: 'Android 15 · MagicOS 9 (Magic Portal және көз қорғау)',
    approach: 'Инженерлік инновация: аппараттық 3D ToF биометриясы, жоғары жиілікті көзді қорғайтын OLED экран және қуатты телефото оптикасы.',
    cameraLayout: 'honor-squircle',
    colors: [
      { id: 'lunar-grey', name: 'Ай сұр', hex: '#777e87', frameHex: '#9ba2ab' },
      { id: 'breeze-blue', name: 'Самал көк', hex: '#7ba4ba', frameHex: '#9cbcd0' },
      { id: 'shadow-black', name: 'Көлеңкелі қара', hex: '#20242b', frameHex: '#434a54' },
    ],
  },
];

export const HARDWARE_SPECS: Record<string, HardwareSpec> = {
  // LINUX
  'linux-rack': {
    id: 'linux-rack',
    zone: 'linux',
    atauy: '42U Кәсіби серверлік шкаф (Enterprise Server Rack)',
    qyzmeti: 'Деректер орталығындағы ондаған есептеу серверлерін, желілік коммутаторларды және сақтау массивтерін біртұтас тірекке орналастырады.',
    ereksheligi: 'Перфорацияланған есіктер, суық/ыстық дәліз ауа ағыны, қос қуат көзі (PDU) және талшықты-оптикалық кабель менеджменті.',
    qoldanyluy: 'Ірі деректер орталықтары, бұлтты провайдерлер, банктер және телекоммуникациялық тораптар.',
    osBaylanysy: 'Linux ядросының төмен ресурс тұтынуы, SSH арқылы қашықтан басқару және systemd сервистері серверлердің жылдар бойы қайта жүктеусіз жұмыс істеуін қамтамасыз етеді.',
    specs: ['Биіктігі: 42U стандарт', 'Салқындату: алдыңғы-артқы ағын', 'Желі: 100GbE оптикалық канал'],
    accentHex: '#10b981',
  },
  'linux-cpu': {
    id: 'linux-cpu',
    zone: 'linux',
    atauy: 'Көп ядролы серверлік процессор (Dual-Socket Xeon / EPYC)',
    qyzmeti: 'Бір уақытта мыңдаған желілік сұраныстарды, виртуалды машиналарды және дерекқор транзакцияларын параллель өңдейді.',
    ereksheligi: '64–128 есептеу ядросы, кең көлемді L3 кэш-жады және NUMA архитектурасы.',
    qoldanyluy: 'Веб-серверлер, бұлтты кластерлер, ғылыми есептеу және жасанды интеллект инфрақұрылымы.',
    osBaylanysy: 'Linux жоспарлаушысы (EEVDF / CFS) ағындарды ядролар арасында тең бөліп, аппараттық виртуализацияны (KVM) тікелей ядро деңгейінде басқарады.',
    specs: ['Архитектура: x86-64 / ARM64', 'Ядролар: 64–128 ядро', 'Виртуализация: KVM / VT-x'],
    accentHex: '#10b981',
  },
  'linux-ram': {
    id: 'linux-ram',
    zone: 'linux',
    atauy: 'ECC DDR5 серверлік жедел жады',
    qyzmeti: 'Операциялық жүйе ядросын, белсенді процестерді, кэшті және жедел дерекқор индекстерін сақтайды.',
    ereksheligi: 'ECC (Error-Correcting Code) технологиясы жадтағы кездейсоқ бит қателерін автоматты түрде анықтап, түзетеді.',
    qoldanyluy: 'Жоғары сенімділікті талап ететін қаржылық, бұлтты және дерекқор серверлері.',
    osBaylanysy: 'Linux бос жедел жадты файлдық жүйе кэші (Page Cache) ретінде тиімді пайдаланып, дискке жүгіну жылдамдығын бірнеше есе арттырады.',
    specs: ['Түрі: DDR5 RDIMM ECC', 'Сыйымдылығы: 512 ГБ – 2 ТБ', 'Қате түзету: Аппараттық ECC'],
    accentHex: '#10b981',
  },
  'linux-storage': {
    id: 'linux-storage',
    zone: 'linux',
    atauy: 'NVMe U.2 және RAID сақтау массиві',
    qyzmeti: 'Веб-қосымшаларды, дерекқор файлдарын, журналдарды және резервтік көшірмелерді қауіпсіз сақтайды.',
    ereksheligi: 'Жұмыс кезінде ауыстыруға болатын (Hot-Swap) себеттер және RAID 10/ZFS төзімділігі.',
    qoldanyluy: 'Деректер орталықтары, медиа-архивтер және корпоративтік NAS қоймалары.',
    osBaylanysy: 'Linux ext4, XFS және ZFS файлдық жүйелері мен LVM логикалық томдарын қолдап, деректер тұтастығын қорғайды.',
    specs: ['Интерфейс: PCIe Gen4/Gen5 NVMe', 'Қорғау: RAID / ZFS', 'Ауыстыру: Hot-Swap'],
    accentHex: '#10b981',
  },
  'linux-switch': {
    id: 'linux-switch',
    zone: 'linux',
    atauy: 'Желілік коммутатор және талшықты-оптикалық арна',
    qyzmeti: 'Серверлер мен сыртқы пайдаланушылар арасындағы желілік пакеттерді өте төмен кідіріспен бағыттайды.',
    ereksheligi: 'Көп портты SFP28/QSFP28 оптикалық интерфейстер және аппараттық пакеттік коммутация.',
    qoldanyluy: 'Дата-орталық тіректері (Top-of-Rack), интернет-провайдерлер және корпоративтік желілер.',
    osBaylanysy: 'Linux желілік стегі (Netfilter, nftables, eBPF) трафикті сүзу, жүктемені теңестіру және маршрутизацияны жоғары өнімділікпен орындайды.',
    specs: ['Өткізу қабілеті: 25G / 100G SFP', 'Кабель: Оптикалық талшық және Cat8', 'Стек: Linux Netfilter / eBPF'],
    accentHex: '#10b981',
  },
  'linux-home': {
    id: 'linux-home',
    zone: 'linux',
    atauy: 'Үй технологиялары: Raspberry Pi, NAS, Маршрутизатор және Ақылды үй',
    qyzmeti: 'Күнделікті тұрмыстық желіні, үйлік файл қоймасын, медиа-ағынды және ақылды үй датчиктерін басқарады.',
    ereksheligi: 'Аз энергия тұтыну (5–25 Вт), ықшам ARM/x86 платалар және 24/7 дыбыссыз жұмыс.',
    qoldanyluy: 'Үй желілері, білім беру электроникасы, Smart TV және ақылды үй автоматикасы.',
    osBaylanysy: 'Linux-тың ашық коды мен модульділігі өндірушілерге Raspberry Pi OS, OpenWrt және Home Assistant сияқты мамандандырылған жүйелер құруға мүмкіндік береді.',
    specs: ['Raspberry Pi: ARM SoC + 40 GPIO', 'NAS: 4 дискілік RAID қойма', 'Маршрутизатор: OpenWrt / Linux'],
    accentHex: '#10b981',
  },

  // WINDOWS
  'win-gpu': {
    id: 'win-gpu',
    zone: 'windows',
    atauy: 'NVIDIA GeForce RTX класындағы графикалық карта (GPU)',
    qyzmeti: 'Үшөлшемді графиканы, сәулелік трассировканы (Ray Tracing), бейне рендерингті және параллель есептеулерді орындайды.',
    ereksheligi: 'Мыңдаған есептеу ядролары, жоғары жылдамдықты GDDR6X/GDDR7 бейнежады және үш желдеткішті салқындату жүйесі.',
    qoldanyluy: 'Ойын ДК, 3D анимация студиялары, сәулеттік визуализация және машиналық оқыту.',
    osBaylanysy: 'Windows WDDM драйвер моделі және DirectX 12 Ultimate арқылы GPU ресурстарын ойындар мен графикалық қосымшаларға төмен кідіріспен ұсынады.',
    specs: ['Интерфейс: PCIe x16', 'Салқындату: 3 осьтік желдеткіш + мыс түтіктер', 'API: DirectX 12 / Vulkan'],
    accentHex: '#3b82f6',
  },
  'win-cpu': {
    id: 'win-cpu',
    zone: 'windows',
    atauy: 'Орталық процессор (CPU) және сұйықтық салқындату блогы (AIO)',
    qyzmeti: 'Операциялық жүйенің барлық логикалық және арифметикалық нұсқауларын орындайды, қосымшалар ағындарын басқарады.',
    ereksheligi: 'Жоғары тактілік жиілік, өнімді және энергия тиімді гибридті ядролар, 360 мм радиаторлы сұйықтық салқындату.',
    qoldanyluy: 'Дербес ойын компьютерлері, инженерлік және бағдарламалау станциялары.',
    osBaylanysy: 'Windows Thread Director жоспарлаушысы күрделі есептеулерді өнімді ядроларға, ал фондық сервистерді энергия тиімді ядроларға бағыттайды.',
    specs: ['Салқындату: 360 мм AIO сұйықтық', 'Архитектура: Гибридті көп ядролы x86-64', 'Басқару: Windows Thread Director'],
    accentHex: '#3b82f6',
  },
  'win-ram': {
    id: 'win-ram',
    zone: 'windows',
    atauy: 'Жоғары жиілікті DDR5 жедел жады (4 модуль)',
    qyzmeti: 'Бір мезгілде ашық тұрған Windows қосымшаларының, браузер қойындыларының және ойын активтерінің деректерін жедел сақтайды.',
    ereksheligi: 'Қос арналы өткізу қабілеті, алюминий жылу таратқыштар және төмен кідіріс.',
    qoldanyluy: 'Көп тапсырмалы жұмыс, заманауи ойындар және бейне өңдеу.',
    osBaylanysy: 'Windows жад менеджері виртуалды адрестеу, жадты сығымдау және беттік файл арқылы ондаған бағдарламаның қатар істеуін қамтамасыз етеді.',
    specs: ['Түрі: DDR5 UDIMM', 'Конфигурация: 4 × 16 ГБ (64 ГБ)', 'Режим: Қос арналы (Dual Channel)'],
    accentHex: '#3b82f6',
  },
  'win-ssd': {
    id: 'win-ssd',
    zone: 'windows',
    atauy: 'M.2 NVMe PCIe Gen4/Gen5 қатты күйдегі жинақтағыш (SSD)',
    qyzmeti: 'Windows операциялық жүйесін, бағдарламаларды және пайдаланушы файлдарын жоғары жылдамдықпен сақтайды әрі оқиды.',
    ereksheligi: 'Қозғалмалы механикалық бөлшектері жоқ, 7000+ МБ/с оқу жылдамдығы және алюминий радиаторы бар.',
    qoldanyluy: 'Заманауи дербес компьютерлер, ноутбуктер және ойын жүйелері.',
    osBaylanysy: 'Windows NTFS файлдық жүйесі және DirectStorage технологиясы ойын текстураларын SSD-ден тікелей GPU жадына жылдам жүктейді.',
    specs: ['Форм-фактор: M.2 2280', 'Жылдамдық: 7000+ МБ/с', 'Файлдық жүйе: NTFS / DirectStorage'],
    accentHex: '#3b82f6',
  },
  'win-laptop': {
    id: 'win-laptop',
    zone: 'windows',
    atauy: 'Премиум алюминий Windows ноутбук',
    qyzmeti: 'Мобильді ортада толыққанды дербес компьютер мүмкіндігін ұсынады.',
    ereksheligi: 'Жұқа алюминий корпус, жоғары ажыратымдылықты дисплей, қос турбиналы салқындату және ықшам аналық плата.',
    qoldanyluy: 'Университет студенттері, инженерлер, бизнес және қашықтан жұмыс.',
    osBaylanysy: 'Windows Modern Standby және қуат профильдері батареядан жұмыс істегенде процессор жиілігін бейімдеп, энергияны үнемдейді.',
    specs: ['Корпус: CNC алюминий', 'Порттар: USB-C / Thunderbolt / HDMI', 'Қуат басқару: Modern Standby'],
    accentHex: '#3b82f6',
  },
  'win-workstation': {
    id: 'win-workstation',
    zone: 'windows',
    atauy: 'Кәсіби Windows жұмыс станциясы және моноблок',
    qyzmeti: 'Ауыр 3D рендеринг, инженерлік симуляция және корпоративтік кеңсе тапсырмаларын орындайды.',
    ereksheligi: 'Кеңейтілетін PCIe слоттары, көп дискілі сақтау және сенімді ауа ағыны.',
    qoldanyluy: 'Сәулет бюролары, ғылыми зертханалар және кәсіби кеңселер.',
    osBaylanysy: 'Windows Pro / Workstation нұсқасы ReFS файлдық жүйесін, көп процессорлы конфигурацияларды және BitLocker шифрлауын қолдайды.',
    specs: ['Қауіпсіздік: TPM 2.0 + BitLocker', 'Жүйе: Windows 11 Pro for Workstations', 'Кеңейту: Модульді архитектура'],
    accentHex: '#3b82f6',
  },

  // MACOS
  'mac-book': {
    id: 'mac-book',
    zone: 'macos',
    atauy: 'MacBook Pro (Apple Silicon)',
    qyzmeti: 'Бейне монтаждау, бағдарламалау, 3D дизайн және ғылыми жұмыстарға арналған кәсіби портативті компьютер.',
    ereksheligi: 'Тұтас анодталған алюминий корпус, Liquid Retina XDR дисплей, MagSafe/Thunderbolt/HDMI/SD порттары және тиімді қос желдеткіш.',
    qoldanyluy: 'Шығармашылық студиялар, IT компаниялар, музыка және кино өндірісі.',
    osBaylanysy: 'macOS жүйесі Apple Silicon чипімен бірге жобаланғандықтан, біріккен жад (Unified Memory) арқылы CPU мен GPU деректерді көшірмей-ақ ортақ пайдаланады.',
    specs: ['Чип: Apple Silicon M-сериясы SoC', 'Жад: Біріккен жоғары жылдамдықты жад', 'Корпус: Қайта өңделген алюминий'],
    accentHex: '#e2e8f0',
  },
  'mac-imac': {
    id: 'mac-imac',
    zone: 'macos',
    atauy: 'iMac — Ультражұқа моноблок',
    qyzmeti: 'Дисплей мен есептеу жүйесін бір минималистік алюминий корпуста біріктіретін үстел компьютері.',
    ereksheligi: 'Небәрі 11.5 мм қалыңдық, 4.5K Retina дисплей, L-пішінді алюминий тірек және магнитті қуат қосқышы.',
    qoldanyluy: 'Дизайн студиялары, білім беру орталықтары және заманауи кеңселер.',
    osBaylanysy: 'macOS интерфейсінің масштабталуы, True Tone түс реттеуі және дыбыс жүйесі iMac аппаратурасына дәл бапталған.',
    specs: ['Қалыңдығы: 11.5 мм', 'Экран: 24" 4.5K Retina', 'Жабдық: Magic Keyboard & Mouse'],
    accentHex: '#e2e8f0',
  },
  'mac-mini': {
    id: 'mac-mini',
    zone: 'macos',
    atauy: 'Mac mini — Ықшам алюминий компьютер',
    qyzmeti: 'Шағын өлшемде кәсіби үстел компьютерінің қуатын беретін әмбебап жүйе.',
    ereksheligi: 'Ықшам алюминий корпус, төменгі айналмалы ауа кірісі, алдыңғы және артқы Thunderbolt, HDMI, Gigabit Ethernet порттары.',
    qoldanyluy: 'Бағдарламалау станциялары, үй студиялары, CI/CD құрастыру серверлері.',
    osBaylanysy: 'macOS-тың төмен энергия тұтынуы мен UNIX құралдары Mac mini-ді үнсіз әрі өнімді жұмыс торабына айналдырады.',
    specs: ['Порттар: Thunderbolt, HDMI, Ethernet', 'Салқындату: Төменгі радиалды ағын', 'Архитектура: Apple Silicon'],
    accentHex: '#e2e8f0',
  },
  'mac-studio': {
    id: 'mac-studio',
    zone: 'macos',
    atauy: 'Mac Studio және Apple Studio Display',
    qyzmeti: 'Ауыр бейне өңдеу, 3D рендеринг және үлкен дыбыстық жобаларға арналған жоғары өнімді студиялық станция.',
    ereksheligi: 'Қос жақты ортадан тепкіш салқындату турбинасы, 4000-нан астам микроперфорация тесігі және 5K Retina Studio Display.',
    qoldanyluy: 'Кинопост-өндіріс, дыбыс инженериясы, графикалық дизайн және AI зерттеулері.',
    osBaylanysy: 'macOS Metal графикалық API және Media Engine блоктары ProRes пен 3D сахналарды ең жоғары жылдамдықпен өңдейді.',
    specs: ['Графика API: Apple Metal', 'Дисплей: 27" 5K Studio Display', 'Салқындату: Қос жақты турбина'],
    accentHex: '#e2e8f0',
  },

  // ANDROID COMPONENTS
  'android-display': {
    id: 'android-display',
    zone: 'android',
    atauy: 'LTPO AMOLED дисплей және сенсорлық қабат',
    qyzmeti: 'Жоғары контрастылы бейнені көрсетеді және саусақ қимылдарын миллисекунд ішінде тіркейді.',
    ereksheligi: '1 Гц-тен 120 Гц-ке дейін бейімделетін жаңарту жиілігі, HDR10+ қолдауы және берік қорғаныс шынысы.',
    qoldanyluy: 'Барлық заманауи флагмандық Android смартфондары.',
    osBaylanysy: 'Android SurfaceFlinger композиторы экранның жаңарту жиілігін мазмұнға қарай динамикалық өзгертіп, батареяны үнемдейді.',
    specs: ['Матрица: LTPO AMOLED 1–120 Гц', 'Қорғаныс: Шыңдалған шыны', 'Композитор: Android SurfaceFlinger'],
    accentHex: '#14b8a6',
  },
  'android-soc': {
    id: 'android-soc',
    zone: 'android',
    atauy: 'Мобильді аналық плата және SoC процессоры',
    qyzmeti: 'CPU, GPU, NPU (нейропроцессор), 5G модем және сурет өңдеу процессорын (ISP) бір кристалда біріктіреді.',
    ereksheligi: '3 нм техпроцесс, ықшам екі қабатты аналық плата және LPDDR5X / UFS 4.0 жады.',
    qoldanyluy: 'Смартфондар, планшеттер және портативті құрылғылар.',
    osBaylanysy: 'Android жүйесі Linux ядросы мен HAL (Hardware Abstraction Layer) қабаты арқылы әртүрлі чип өндірушілерінің (Qualcomm, Google Tensor, MediaTek) аппараттық мүмкіндіктерін бірізді басқарады.',
    specs: ['Құрылым: SoC (CPU+GPU+NPU+ISP)', 'Техпроцесс: 3 нанометр', 'Қабат: Linux Kernel + Android HAL'],
    accentHex: '#14b8a6',
  },
  'android-camera': {
    id: 'android-camera',
    zone: 'android',
    atauy: 'Көп модульді оптикалық және перископ камера жүйесі',
    qyzmeti: 'Негізгі кең бұрышты, ультракең және перископтық оптикалық зум арқылы жоғары сапалы фото/бейне түсіреді.',
    ereksheligi: 'Оптикалық тұрақтандыру (OIS), призмалы перископ линзасы және лазерлік автофокус.',
    qoldanyluy: 'Флагмандық мобильді фотография және 4K/8K бейне түсірілім.',
    osBaylanysy: 'Android Camera2 / CameraX API қосымшаларға сенсордан алынған RAW деректер мен аппараттық ISP өңдеуіне тікелей қол жеткізуге мүмкіндік береді.',
    specs: ['Оптика: Көп линзалы + Перископ', 'Тұрақтандыру: Аппараттық OIS', 'API: Android Camera2 / ISP'],
    accentHex: '#14b8a6',
  },
  'android-battery': {
    id: 'android-battery',
    zone: 'android',
    atauy: 'Жоғары тығыздықты литий / кремний-көміртекті батарея және бу камерасы',
    qyzmeti: 'Смартфонды күні бойы энергиямен қамтамасыз етеді, ал бу камерасы процессор қызуын корпусқа біркелкі таратады.',
    ereksheligi: '5000–6000 мА·сағ сыйымдылық, жылдам қуаттау контроллері және жұқа мыс бу камерасы (Vapor Chamber).',
    qoldanyluy: 'Флагмандық смартфондар мен ойын мобильді құрылғылары.',
    osBaylanysy: 'Android Doze режимі және Adaptive Battery алгоритмі сирек қолданылатын қосымшалардың фондық белсенділігін шектеп, жұмыс уақытын ұзартады.',
    specs: ['Сыйымдылық: 5000–6000 мА·сағ', 'Салқындату: Мыс бу камерасы', 'Басқару: Android Adaptive Battery'],
    accentHex: '#14b8a6',
  },
};

export const LAB_STAGES: LabStage[] = [
  {
    step: 1,
    title: '1-кезең: Пайдаланушы бағдарлама белгішесін басады',
    shortLabel: 'Енгізу',
    activeComponent: 'input',
    secondaryComponent: 'os',
    fromNode: 'input',
    toNode: 'os',
    description:
      'Тінтуір немесе пернетақта арқылы берілген электрлік сигнал (аппараттық үзіліс — IRQ) аналық плата арқылы операциялық жүйеге жеткізіледі.',
    technicalNote: 'USB контроллері → Үзіліс (Interrupt) → ОЖ енгізу драйвері',
    busColor: '#38bdf8',
  },
  {
    step: 2,
    title: '2-кезең: Операциялық жүйе пәрменді қабылдайды',
    shortLabel: 'ОЖ ядросы',
    activeComponent: 'os',
    secondaryComponent: 'motherboard',
    fromNode: 'os',
    toNode: 'ssd',
    description:
      'Операциялық жүйе қай бағдарлама таңдалғанын анықтайды, пайдаланушы құқықтарын тексереді, жаңа процесс (PID) ашады және файлдық жүйеге сұраныс жібереді.',
    technicalNote: 'Process Manager → Жаңа PID → Файлдық жүйе сұранысы',
    busColor: '#a855f7',
  },
  {
    step: 3,
    title: '3-кезең: Бағдарлама деректері SSD дискісінен оқылады',
    shortLabel: 'SSD оқу',
    activeComponent: 'ssd',
    secondaryComponent: 'motherboard',
    fromNode: 'ssd',
    toNode: 'ram',
    description:
      'Қосымшаның орындалатын коды, кітапханалары және ресурстары тұрақты жадтан (NVMe SSD) PCIe шинасы арқылы жоғары жылдамдықпен оқылады.',
    technicalNote: 'NVMe SSD → PCIe Gen4 шинасы → DMA контроллері',
    busColor: '#10b981',
  },
  {
    step: 4,
    title: '4-кезең: Деректер жедел жадқа (RAM) жүктеледі',
    shortLabel: 'RAM жүктеу',
    activeComponent: 'ram',
    secondaryComponent: 'cpu',
    fromNode: 'ram',
    toNode: 'cpu',
    description:
      'Процессор тұрақты дискімен тікелей баяу жұмыс істемес үшін, ОЖ бағдарлама коды мен деректерін жылдам жедел жадқа (RAM) орналастырады.',
    technicalNote: 'Memory Manager → Виртуалды жад беттері → DDR5 RAM',
    busColor: '#f59e0b',
  },
  {
    step: 5,
    title: '5-кезең: Процессор (CPU) нұсқауларды орындайды',
    shortLabel: 'CPU есептеу',
    activeComponent: 'cpu',
    secondaryComponent: 'gpu',
    fromNode: 'cpu',
    toNode: 'gpu',
    description:
      'Процессор жедел жадтан машиналық нұсқауларды ретімен алып (Fetch–Decode–Execute), бағдарлама логикасын есептейді және графикалық тапсырмаларды дайындайды.',
    technicalNote: 'L1/L2 кэш → Арифметикалық-логикалық блок (ALU) → GPU пәрмендері',
    busColor: '#ef4444',
  },
  {
    step: 6,
    title: '6-кезең: Графикалық процессор (GPU) бейнені есептейді',
    shortLabel: 'GPU рендер',
    activeComponent: 'gpu',
    secondaryComponent: 'monitor',
    fromNode: 'gpu',
    toNode: 'monitor',
    description:
      'GPU интерфейстің терезелерін, қаріптерін, түстері мен 3D объектілерін параллель өңдеп, дайын кадрды бейнежад (Framebuffer) буферіне жазады.',
    technicalNote: 'Шейдерлік ядролар → Растеризация → Кадр буфері (VRAM)',
    busColor: '#3b82f6',
  },
  {
    step: 7,
    title: '7-кезең: Нәтиже монитор экранында көрсетіледі',
    shortLabel: 'Экранда көрсету',
    activeComponent: 'monitor',
    secondaryComponent: 'gpu',
    fromNode: 'gpu',
    toNode: 'monitor',
    description:
      'Цифрлық бейнесигнал DisplayPort/HDMI кабелі арқылы мониторға жеткізіліп, пайдаланушы экранда іске қосылған қосымшаны көреді.',
    technicalNote: 'DisplayPort / HDMI → 120 Гц кадр жаңарту → Пайдаланушы экраны',
    busColor: '#06b6d4',
  },
];

export const COMPARISON_CATEGORIES: ComparisonCategory[] = [
  {
    id: 'purpose',
    title: 'Негізгі мақсаты',
    summary: 'Әр операциялық жүйе белгілі бір технологиялық орта мен міндеттерді ең тиімді шешуге арналған.',
    values: {
      linux: {
        headline: 'Серверлер, бұлт және ендірілген жүйелер',
        detail: 'Ашық кодты ядро негізінде деректер орталықтарын, суперкомпьютерлерді және автоматтандырылған жүйелерді сенімді басқару.',
        score: 96,
      },
      windows: {
        headline: 'Әмбебап ДК, ойын және корпоративтік орта',
        detail: 'Үй, кеңсе, ойын және инженерлік станцияларда ең кең аппараттық және бағдарламалық үйлесімділікті қамтамасыз ету.',
        score: 94,
      },
      macos: {
        headline: 'Шығармашылық, әзірлеу және Apple экожүйесі',
        detail: 'Apple аппаратурасымен біртұтас үйлесіп, бейне, дыбыс, дизайн және бағдарламалау саласында жоғары өнімділік беру.',
        score: 92,
      },
      android: {
        headline: 'Мобильді және ақылды сенсорлық құрылғылар',
        detail: 'Смартфондарда, планшеттерде, сағаттарда және автокөлік жүйелерінде мобильді байланыс пен қосымшалар экожүйесін ұсыну.',
        score: 95,
      },
    },
  },
  {
    id: 'devices',
    title: 'Қолданылатын құрылғылар',
    summary: 'Құрылғы түрлері мен аппараттық платформаларды қамту ауқымы.',
    values: {
      linux: {
        headline: 'Серверлер, суперкомпьютер, Raspberry Pi, роутер',
        detail: 'x86, ARM, RISC-V процессорларындағы шағын контроллерден бастап алып кластерлерге дейін жұмыс істейді.',
        score: 98,
      },
      windows: {
        headline: 'Үстел ДК, ноутбуктер, моноблоктар, ойын консольдері',
        detail: 'Жүздеген өндірушілер шығаратын дербес компьютерлер мен кәсіби жұмыс станцияларында орнатылады.',
        score: 92,
      },
      macos: {
        headline: 'Тек Apple компьютерлері (MacBook, iMac, Mac Studio)',
        detail: 'Тек Apple компаниясы өндіретін ресми Mac құрылғыларына арнап оңтайландырылған.',
        score: 76,
      },
      android: {
        headline: 'Смартфон, планшет, Smart TV, сағат, автокөлік',
        detail: 'Samsung, Google, Xiaomi, OnePlus, HONOR және басқа ондаған өндірушілердің мобильді құрылғылары.',
        score: 96,
      },
    },
  },
  {
    id: 'interface',
    title: 'Интерфейс',
    summary: 'Пайдаланушымен өзара әрекеттесу тәсілі және визуалды жүйесі.',
    values: {
      linux: {
        headline: 'Терминал (CLI) + таңдаулы графикалық орталар',
        detail: 'Серверлерде пәрмен жолы, ал ДК-де GNOME, KDE Plasma сияқты толық теңшелетін орталар қолданылады.',
        score: 88,
      },
      windows: {
        headline: 'Графикалық жұмыс үстелі, Іске қосу мәзірі, көп терезе',
        detail: 'Тінтуір, пернетақта және сенсорлық экранға ыңғайлы, Snap Layouts арқылы терезелерді жылдам бөлу.',
        score: 91,
      },
      macos: {
        headline: 'Минималистік Dock, Finder және Mission Control',
        detail: 'Бірыңғай жоғарғы мәзір жолағы, трекпад қимылдары және визуалды үйлесімділік.',
        score: 95,
      },
      android: {
        headline: 'Сенсорлық интерфейс, виджеттер, өндіруші қабықшалары',
        detail: 'Бір қолмен басқаруға ыңғайлы қимылдар, жылдам баптаулар пердесі және бөлінген экран.',
        score: 93,
      },
    },
  },
  {
    id: 'security',
    title: 'Қауіпсіздік',
    summary: 'Қол жеткізуді шектеу, шифрлау және жүйені қорғау архитектурасы.',
    values: {
      linux: {
        headline: 'Қатаң құқықтар моделі, SELinux және ашық аудит',
        detail: 'Пайдаланушы мен root құқықтары нақты бөлінген; қателер әлемдік қауымдастық тарапынан жедел түзетіледі.',
        score: 95,
      },
      windows: {
        headline: 'Windows Defender, BitLocker, TPM 2.0 және корпоративтік бақылау',
        detail: 'Кең таралғандықтан нысанаға жиі ілігеді, бірақ аппараттық TPM 2.0 мен заманауи қорғау құралдарымен жабдықталған.',
        score: 86,
      },
      macos: {
        headline: 'Gatekeeper, SIP, FileVault және Secure Enclave',
        detail: 'Жүйелік бөлім тек оқуға арналған, қосымшалар цифрлық қолтаңбамен тексеріледі.',
        score: 94,
      },
      android: {
        headline: 'Қосымшаларды оқшаулау (Sandbox) және Google Play Protect',
        detail: 'Әр қосымша жеке оқшауланған ортада жұмыс істейді, рұқсаттар нақты сұралады (камера, геолокация).',
        score: 89,
      },
    },
  },
  {
    id: 'flexibility',
    title: 'Жүйенің икемділігі',
    summary: 'Жүйені өз міндетіне қарай баптау, өзгерту және кеңейту еркіндігі.',
    values: {
      linux: {
        headline: 'Ең жоғары деңгейдегі ашық теңшеу',
        detail: 'Ядродан бастап графикалық қабықшаға дейін кез келген бөлігін өзгертуге және құрастыруға болады.',
        score: 99,
      },
      windows: {
        headline: 'Аппараттық құралдарды еркін құрастыру және кеңейту',
        detail: 'Кез келген видеокарта, процессор, диск және перифериямен үйлесімді жоғары модульділік.',
        score: 90,
      },
      macos: {
        headline: 'Бақыланатын тұрақты экожүйе',
        detail: 'Жүйелік өзгерістер шектелген, есесіне тұрақтылық пен барлық Apple құрылғыларымен мінсіз синхрондау беріледі.',
        score: 74,
      },
      android: {
        headline: 'Ашық мобильді баптау және виджеттер',
        detail: 'Әдепкі қосымшаларды ауыстыру, интерфейсті теңшеу және өндірушілерге өз функцияларын қосу мүмкіндігі.',
        score: 92,
      },
    },
  },
  {
    id: 'hardware',
    title: 'Аппараттық құралдармен байланысы',
    summary: 'Операциялық жүйенің драйверлер мен процессор архитектурасымен жұмыс істеу тәсілі.',
    values: {
      linux: {
        headline: 'Ядроға кіріктірілген драйверлер және төмен деңгейлі бақылау',
        detail: 'Көптеген серверлік және желілік драйверлер тікелей Linux ядросының құрамында жүреді.',
        score: 94,
      },
      windows: {
        headline: 'Ең ауқымды сыртқы драйверлер базасы (Plug & Play)',
        detail: 'Мыңдаған GPU, дыбыс карталары, ойын контроллерлері және өндірістік жабдықтарды қолдайды.',
        score: 95,
      },
      macos: {
        headline: 'Тік интеграция: Apple Silicon + macOS',
        detail: 'Процессор, біріккен жад және ОЖ бір компанияда жасалғандықтан, энергия тиімділігі өте жоғары.',
        score: 98,
      },
      android: {
        headline: 'Linux ядросы + HAL аппараттық абстракция қабаты',
        detail: 'Камера сенсорлары, 5G модем, NFC, гироскоп және биометриялық датчиктерді бірыңғай API арқылы байланыстырады.',
        score: 91,
      },
    },
  },
  {
    id: 'software',
    title: 'Бағдарламалық қамтамасыз ету',
    summary: 'Қолжетімді қосымшалар, әзірлеу құралдары және пакеттік менеджерлер.',
    values: {
      linux: {
        headline: 'Пакеттік менеджерлер (apt, dnf), DevOps және ашық БҚ',
        detail: 'Веб-серверлер, Docker, Kubernetes, Python/C++ компиляторлары және ғылыми пакеттер экожүйесі.',
        score: 92,
      },
      windows: {
        headline: 'Ең үлкен дербес бағдарламалар мен ойындар кітапханасы',
        detail: 'Кеңселік пакеттер, AAA ойындар, AutoCAD, 1С және корпоративтік бағдарламалардың толық қолдауы.',
        score: 98,
      },
      macos: {
        headline: 'Шығармашылық кәсіби құралдар және App Store',
        detail: 'Final Cut Pro, Logic Pro, Xcode, Adobe Creative Cloud және UNIX әзірлеу құралдары.',
        score: 90,
      },
      android: {
        headline: 'Google Play және миллиондаған мобильді қосымшалар',
        detail: 'Банкинг, навигация, мессенджерлер, оқу және мобильді ойындардың ең ірі дүкені.',
        score: 96,
      },
    },
  },
  {
    id: 'daily',
    title: 'Күнделікті қолданылуы',
    summary: 'Күнделікті өмір мен кәсіби қызметтегі негізгі рөлі.',
    values: {
      linux: {
        headline: 'Интернеттің көзге көрінбейтін іргетасы',
        detail: 'Біз күн сайын ашатын сайттар, бұлтты қоймалар мен Wi-Fi роутерлердің артында Linux жұмыс істейді.',
        score: 95,
      },
      windows: {
        headline: 'Жұмыс үстелі, оқу және ойын стандарты',
        detail: 'Кеңселерде, университеттерде және үй компьютерлерінде күнделікті есептеу мен ойын-сауық орталығы.',
        score: 96,
      },
      macos: {
        headline: 'Дизайнерлер, монтаждаушылар және IT мамандар таңдауы',
        detail: 'Ұзақ батарея уақыты, iPhone-мен үздіксіз байланыс және жоғары сапалы өндірістік орта.',
        score: 91,
      },
      android: {
        headline: 'Қалтадағы әмбебап дербес құрылғы',
        detail: 'Күнделікті байланыс, фото/бейне, карталар, төлемдер және ақылды үйді басқару құралы.',
        score: 98,
      },
    },
  },
];
