import * as THREE from 'three';
import { ComparisonCategory, LabStage } from '../data/kazakhContent';

export type WindowsScreenMode = 'desktop' | 'start' | 'explorer' | 'taskmanager';
export type MacScreenMode = 'desktop' | 'finder' | 'mission' | 'creative' | 'settings';
export type AndroidScreenMode =
  | 'home'
  | 'drawer'
  | 'notifications'
  | 'quick'
  | 'split'
  | 'camera'
  | 'play'
  | 'settings';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.closePath();
}

export function createPortalSignTexture(
  title: string,
  subtitle: string,
  accentHex: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  // Pure OLED deep obsidian plate with subtle top radial glow
  ctx.fillStyle = '#020409';
  drawRoundedRect(ctx, 4, 4, 504, 184, 18);
  ctx.fill();

  const glow = ctx.createRadialGradient(140, 20, 10, 140, 20, 280);
  glow.addColorStop(0, `${accentHex}44`);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  drawRoundedRect(ctx, 4, 4, 504, 184, 18);
  ctx.fill();

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 4.5;
  drawRoundedRect(ctx, 6, 6, 500, 180, 16);
  ctx.stroke();

  ctx.fillStyle = accentHex;
  drawRoundedRect(ctx, 36, 28, 96, 6, 3);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 45px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(title, 36, 98);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 22px "Manrope", sans-serif';
  ctx.fillText(subtitle, 36, 142);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWindowsScreenTexture(mode: WindowsScreenMode): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 576;
  const ctx = canvas.getContext('2d')!;

  // True OLED midnight navy + saturated electric sapphire Windows 11 Bloom
  const bg = ctx.createLinearGradient(0, 0, 1024, 576);
  bg.addColorStop(0, '#010510');
  bg.addColorStop(0.5, '#071f4d');
  bg.addColorStop(1, '#020714');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 576);

  // Vivid OLED sapphire & cyan bloom petals
  const glow1 = ctx.createRadialGradient(540, 270, 20, 540, 270, 340);
  glow1.addColorStop(0, 'rgba(0, 212, 255, 0.85)');
  glow1.addColorStop(0.45, 'rgba(37, 99, 235, 0.52)');
  glow1.addColorStop(1, 'rgba(2, 6, 20, 0)');
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, 1024, 576);

  const glow2 = ctx.createRadialGradient(340, 320, 10, 340, 320, 220);
  glow2.addColorStop(0, 'rgba(99, 102, 241, 0.55)');
  glow2.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, 1024, 576);

  // Desktop icons on left
  const desktopIcons = [
    { label: 'Менің ДК', color: '#00d4ff' },
    { label: 'Құжаттар', color: '#fbbf24' },
    { label: 'Ойындар', color: '#22c55e' },
    { label: 'Visual Studio', color: '#8b5cf6' },
  ];
  desktopIcons.forEach((ic, idx) => {
    const y = 30 + idx * 80;
    ctx.fillStyle = ic.color;
    drawRoundedRect(ctx, 28, y, 38, 34, 8);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 13px "Manrope", sans-serif';
    ctx.fillText(ic.label, 18, y + 52);
  });

  if (mode === 'desktop' || mode === 'explorer') {
    ctx.fillStyle = 'rgba(5, 9, 18, 0.96)';
    drawRoundedRect(ctx, 160, 52, 704, 412, 14);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0, 212, 255, 0.45)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = '#0d1729';
    drawRoundedRect(ctx, 160, 52, 704, 44, 14);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Файлдарды шолушы — C:\\Users\\Student\\Жобалар', 184, 80);

    const navItems = ['Жұмыс үстелі', 'Жүктемелер', 'Құжаттар', 'Жүйелік диск (C:)', 'NVMe (D:)'];
    navItems.forEach((item, i) => {
      if (i === 3) {
        ctx.fillStyle = 'rgba(0, 180, 255, 0.28)';
        drawRoundedRect(ctx, 174, 114 + i * 42, 158, 34, 7);
        ctx.fill();
      }
      ctx.fillStyle = i === 3 ? '#38e8ff' : '#cbd5e1';
      ctx.font = '600 14px "Manrope", sans-serif';
      ctx.fillText(item, 186, 136 + i * 42);
    });

    const drives = [
      { name: 'Жүйелік NVMe SSD (C:)', used: 0.44, info: '820 ГБ бос / 1.8 ТБ', bar: '#00d4ff' },
      { name: 'Ойындар және 3D (D:)', used: 0.62, info: '740 ГБ бос / 2.0 ТБ', bar: '#3b82f6' },
    ];
    drives.forEach((d, idx) => {
      const y = 122 + idx * 96;
      ctx.fillStyle = '#070d1a';
      drawRoundedRect(ctx, 354, y, 484, 78, 10);
      ctx.fill();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '700 15px "Manrope", sans-serif';
      ctx.fillText(d.name, 374, y + 26);

      ctx.fillStyle = '#152036';
      drawRoundedRect(ctx, 374, y + 38, 434, 12, 6);
      ctx.fill();
      ctx.fillStyle = d.bar;
      drawRoundedRect(ctx, 374, y + 38, Math.round(434 * d.used), 12, 6);
      ctx.fill();

      ctx.fillStyle = '#94a3b8';
      ctx.font = '500 13px "Manrope", sans-serif';
      ctx.fillText(d.info, 374, y + 67);
    });

    const folders = ['3D_Модельдер', 'Университет', 'Диплом_жобасы'];
    folders.forEach((f, idx) => {
      const x = 354 + idx * 164;
      ctx.fillStyle = '#0c1629';
      drawRoundedRect(ctx, x, 336, 150, 96, 10);
      ctx.fill();
      ctx.fillStyle = '#facc15';
      drawRoundedRect(ctx, x + 16, 352, 44, 32, 6);
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.font = '600 13px "Manrope", sans-serif';
      ctx.fillText(f, x + 16, 412);
    });
  }

  if (mode === 'start') {
    ctx.fillStyle = 'rgba(5, 10, 20, 0.96)';
    drawRoundedRect(ctx, 272, 86, 480, 418, 18);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0, 212, 255, 0.5)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = '#02050c';
    drawRoundedRect(ctx, 304, 114, 416, 38, 19);
    ctx.fill();
    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 14px "Manrope", sans-serif';
    ctx.fillText('Қосымшалар мен файлдарды іздеу...', 324, 138);

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Бекітілген қосымшалар', 304, 182);

    const apps = [
      { n: 'Edge', c: '#00d4ff' },
      { n: 'VS Code', c: '#3b82f6' },
      { n: 'Blender', c: '#ff7b00' },
      { n: 'Excel', c: '#00e676' },
      { n: 'Steam', c: '#6366f1' },
      { n: 'NVIDIA', c: '#76ff03' },
      { n: 'Терминал', c: '#38bdf8' },
      { n: 'Баптаулар', c: '#94a3b8' },
    ];
    apps.forEach((app, i) => {
      const col = i % 4;
      const row = Math.floor(i / 4);
      const ax = 314 + col * 102;
      const ay = 204 + row * 96;
      ctx.fillStyle = app.c;
      drawRoundedRect(ctx, ax + 18, ay, 50, 50, 13);
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.font = '600 13px "Manrope", sans-serif';
      ctx.fillText(app.n, ax + 12, ay + 70);
    });
  }

  if (mode === 'taskmanager') {
    ctx.fillStyle = 'rgba(3, 6, 14, 0.97)';
    drawRoundedRect(ctx, 128, 44, 768, 442, 16);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0, 212, 255, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Тапсырмалар диспетчері — Өнімділік', 158, 84);

    const metrics = [
      { label: 'CPU · 24 ядро', val: '28%  5.2 ГГц', color: '#00e5ff', pts: [22, 28, 34, 27, 39, 30, 34, 28] },
      { label: 'RAM · 64 ГБ DDR5', val: '21.4 / 64 ГБ (33%)', color: '#c084fc', pts: [30, 31, 32, 33, 33, 34, 33, 33] },
      { label: 'GPU · GeForce RTX', val: '74%  58°C', color: '#00ff88', pts: [52, 64, 68, 76, 72, 68, 74, 74] },
      { label: 'NVMe SSD · C:', val: '3.8 ГБ/с оқу', color: '#ffb800', pts: [18, 48, 36, 26, 62, 38, 30, 24] },
    ];
    metrics.forEach((m, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const bx = 158 + col * 364;
      const by = 110 + row * 176;

      ctx.fillStyle = '#02040a';
      drawRoundedRect(ctx, bx, by, 344, 156, 12);
      ctx.fill();
      ctx.strokeStyle = `${m.color}66`;
      ctx.lineWidth = 1.8;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(m.label, bx + 16, by + 28);
      ctx.fillStyle = m.color;
      ctx.font = '700 14px "JetBrains Mono", monospace';
      ctx.fillText(m.val, bx + 16, by + 50);

      // Saturated filled OLED area under curve
      ctx.beginPath();
      m.pts.forEach((p, pi) => {
        const px = bx + 16 + pi * 44;
        const py = by + 140 - (p / 100) * 74;
        if (pi === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.strokeStyle = m.color;
      ctx.lineWidth = 3.5;
      ctx.stroke();

      ctx.lineTo(bx + 16 + 7 * 44, by + 140);
      ctx.lineTo(bx + 16, by + 140);
      ctx.closePath();
      ctx.fillStyle = `${m.color}28`;
      ctx.fill();
    });
  }

  // Bottom OLED Taskbar
  ctx.fillStyle = 'rgba(2, 4, 9, 0.96)';
  ctx.fillRect(0, 520, 1024, 56);
  ctx.strokeStyle = 'rgba(0, 212, 255, 0.25)';
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.lineTo(1024, 520);
  ctx.stroke();

  const colors = ['#00d4ff', '#fbbf24', '#3b82f6', '#00ff88', '#c084fc'];
  colors.forEach((c, idx) => {
    ctx.fillStyle = c;
    drawRoundedRect(ctx, 412 + idx * 44, 534, 28, 28, 7);
    ctx.fill();
  });

  ctx.fillStyle = '#f1f5f9';
  ctx.font = '600 14px "JetBrains Mono", monospace';
  ctx.fillText('14:25  ҚАЗ', 912, 553);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createMacScreenTexture(mode: MacScreenMode): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext('2d')!;

  // Rich Liquid Retina XDR OLED-grade wallpaper (deep indigo, jewel cyan, sunset magenta silk)
  const bg = ctx.createLinearGradient(0, 0, 1024, 640);
  bg.addColorStop(0, '#040814');
  bg.addColorStop(0.45, '#102854');
  bg.addColorStop(0.8, '#2b1e5c');
  bg.addColorStop(1, '#060a14');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 640);

  const silk1 = ctx.createRadialGradient(740, 220, 30, 740, 220, 400);
  silk1.addColorStop(0, 'rgba(56, 189, 248, 0.65)');
  silk1.addColorStop(0.5, 'rgba(139, 92, 246, 0.35)');
  silk1.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = silk1;
  ctx.fillRect(0, 0, 1024, 640);

  const silk2 = ctx.createRadialGradient(260, 440, 20, 260, 440, 300);
  silk2.addColorStop(0, 'rgba(236, 72, 153, 0.42)');
  silk2.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = silk2;
  ctx.fillRect(0, 0, 1024, 640);

  // Top macOS Menu Bar
  ctx.fillStyle = 'rgba(4, 7, 14, 0.85)';
  ctx.fillRect(0, 0, 1024, 34);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 14px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('   Finder   Файл   Түзету   Көрініс   Терезе', 22, 22);
  ctx.font = '600 14px "JetBrains Mono", monospace';
  ctx.fillText('Wi-Fi   100%   Сей 14:28', 816, 22);

  if (mode === 'desktop' || mode === 'finder') {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.95)';
    drawRoundedRect(ctx, 132, 72, 760, 448, 16);
    ctx.fill();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.32)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ['#ff5f56', '#ffbd2e', '#27c93f'].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(162 + i * 22, 100, 7.5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Finder — Шығармашылық студия', 248, 106);

    const side = ['AirDrop', 'Соңғы файлдар', 'Қосымшалар', 'Құжаттар', 'iCloud Drive'];
    side.forEach((s, i) => {
      if (i === 1) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
        drawRoundedRect(ctx, 146, 134 + i * 42, 164, 32, 8);
        ctx.fill();
      }
      ctx.fillStyle = i === 1 ? '#7dd3fc' : '#cbd5e1';
      ctx.font = '600 14px "Manrope", sans-serif';
      ctx.fillText(s, 160, 155 + i * 42);
    });

    const items = [
      { n: 'ProRes_8K.fcpx', c: '#00d4ff' },
      { n: 'Симфония.logicx', c: '#a855f7' },
      { n: 'UI_Жүйесі.sketch', c: '#f43f5e' },
      { n: 'SwiftUI.xcodeproj', c: '#3b82f6' },
      { n: 'M4_Анализ.pdf', c: '#00f59b' },
      { n: 'Студия.usdz', c: '#fbbf24' },
    ];
    items.forEach((item, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const ix = 340 + col * 176;
      const iy = 148 + row * 158;
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      drawRoundedRect(ctx, ix, iy, 158, 134, 12);
      ctx.fill();
      ctx.fillStyle = item.c;
      drawRoundedRect(ctx, ix + 44, iy + 22, 70, 56, 11);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '600 13px "Manrope", sans-serif';
      ctx.fillText(item.n, ix + 14, iy + 108);
    });
  } else if (mode === 'creative') {
    ctx.fillStyle = 'rgba(6, 9, 16, 0.97)';
    drawRoundedRect(ctx, 64, 56, 896, 482, 16);
    ctx.fill();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 17px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Final Cut Pro — Apple Silicon ProRes 8K HDR рендеринг', 92, 92);

    const previewGrad = ctx.createLinearGradient(92, 114, 620, 340);
    previewGrad.addColorStop(0, '#004e92');
    previewGrad.addColorStop(0.5, '#6a11cb');
    previewGrad.addColorStop(1, '#ff0844');
    ctx.fillStyle = previewGrad;
    drawRoundedRect(ctx, 92, 114, 530, 230, 12);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('8K ProRes · Metal GPU үдетуі', 174, 236);

    ctx.fillStyle = '#0d1322';
    drawRoundedRect(ctx, 642, 114, 290, 230, 12);
    ctx.fill();
    ctx.fillStyle = '#38e8ff';
    ctx.font = '700 14px "Manrope", sans-serif';
    ctx.fillText('HDR Түс коррекциясы · P3', 662, 148);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText('Біріккен жад: 64 ГБ / 400 ГБ/с', 662, 186);
    ctx.fillText('Медиа қозғалтқыш: Белсенді', 662, 224);

    const trackColors = ['#00d4ff', '#a855f7', '#00f59b'];
    trackColors.forEach((tc, ti) => {
      const ty = 368 + ti * 48;
      ctx.fillStyle = '#0a101d';
      drawRoundedRect(ctx, 92, ty, 840, 36, 6);
      ctx.fill();
      ctx.fillStyle = tc;
      drawRoundedRect(ctx, 110 + ti * 40, ty + 4, 290 + ti * 55, 28, 6);
      ctx.fill();
      drawRoundedRect(ctx, 480 + ti * 20, ty + 4, 240, 28, 6);
      ctx.fill();
    });
  } else if (mode === 'mission') {
    const wins = [
      { title: 'Xcode · SwiftUI', x: 96, y: 120, color: '#2563eb' },
      { title: 'Logic Pro · Дыбыс', x: 380, y: 92, color: '#9333ea' },
      { title: 'Safari · Құжаттама', x: 644, y: 146, color: '#00b4d8' },
    ];
    wins.forEach((w) => {
      ctx.fillStyle = 'rgba(8, 12, 22, 0.96)';
      drawRoundedRect(ctx, w.x, w.y, 280, 220, 14);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.stroke();
      ctx.fillStyle = w.color;
      drawRoundedRect(ctx, w.x + 18, w.y + 52, 244, 144, 10);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(w.title, w.x + 18, w.y + 32);
    });
  } else {
    ctx.fillStyle = 'rgba(8, 12, 22, 0.96)';
    drawRoundedRect(ctx, 180, 76, 664, 444, 16);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Жүйе параметрлері — Apple Silicon', 216, 120);
    const rows = [
      'Чип: Apple M-сериясы (CPU + GPU + Neural Engine)',
      'Біріккен жад: Жоғары жылдамдықты ортақ жад пулы',
      'Қауіпсіздік: FileVault шифрлауы және Secure Enclave',
      'Экожүйе: AirDrop, Handoff, Continuity белсенді',
    ];
    rows.forEach((r, i) => {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.1)';
      drawRoundedRect(ctx, 216, 152 + i * 74, 592, 56, 10);
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.font = '600 15px "Manrope", sans-serif';
      ctx.fillText(r, 236, 186 + i * 74);
    });
  }

  // Luminous Dock
  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
  drawRoundedRect(ctx, 252, 562, 520, 62, 18);
  ctx.fill();
  const dockColors = ['#00d4ff', '#3b82f6', '#a855f7', '#ff2e93', '#ff7b00', '#00f59b', '#e2e8f0'];
  dockColors.forEach((c, i) => {
    ctx.fillStyle = c;
    drawRoundedRect(ctx, 278 + i * 68, 572, 44, 44, 11);
    ctx.fill();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createAndroidScreenTexture(
  mode: AndroidScreenMode,
  brandName: string,
  accentHex: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d')!;

  // Pure OLED AMOLED true black wallpaper with jewel-like saturated light aurora
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, 512, 1080);

  const orb1 = ctx.createRadialGradient(256, 330, 15, 256, 330, 310);
  orb1.addColorStop(0, accentHex);
  orb1.addColorStop(0.45, 'rgba(0, 180, 255, 0.45)');
  orb1.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = orb1;
  ctx.fillRect(0, 0, 512, 1080);

  const orb2 = ctx.createRadialGradient(390, 740, 15, 390, 740, 250);
  orb2.addColorStop(0, 'rgba(139, 92, 246, 0.55)');
  orb2.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = orb2;
  ctx.fillRect(0, 0, 512, 1080);

  // Punch-hole camera & OLED white status bar
  ctx.fillStyle = '#000000';
  ctx.beginPath();
  ctx.arc(256, 36, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillText('14:30', 34, 44);
  ctx.fillText('5G  98%', 372, 44);

  if (mode === 'home') {
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 88px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('14:30', 44, 198);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 24px "Manrope", sans-serif';
    ctx.fillText(`Астана · +18°C · ${brandName}`, 46, 238);

    ctx.fillStyle = 'rgba(5, 10, 18, 0.86)';
    drawRoundedRect(ctx, 36, 278, 440, 168, 28);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0, 240, 200, 0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#00f5d4';
    ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Android 15 · OLED виджет', 64, 322);
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 22px "Manrope", sans-serif';
    ctx.fillText('Келесі дәріс: ОЖ архитектурасы', 64, 366);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 18px "Manrope", sans-serif';
    ctx.fillText('Аудитория 304 · 15:00', 64, 404);

    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    drawRoundedRect(ctx, 36, 488, 440, 62, 31);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 20px "Manrope", sans-serif';
    ctx.fillText('Google арқылы іздеу...', 68, 526);

    const apps = [
      { n: 'Камера', c: '#00d4ff' },
      { n: 'Галерея', c: '#ff2e63' },
      { n: 'Карта', c: '#00e676' },
      { n: 'Play', c: '#ffb800' },
      { n: 'Chrome', c: '#3b82f6' },
      { n: 'Пошта', c: '#ff4d4f' },
      { n: 'Күнтізбе', c: '#8b5cf6' },
      { n: 'Баптау', c: '#64748b' },
    ];
    apps.forEach((a, i) => {
      const col = i % 4;
      const row = Math.floor(i / 4);
      const ax = 48 + col * 110;
      const ay = 602 + row * 134;
      ctx.fillStyle = a.c;
      drawRoundedRect(ctx, ax, ay, 76, 76, 22);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '600 17px "Manrope", sans-serif';
      ctx.fillText(a.n, ax + 6, ay + 104);
    });
  } else if (mode === 'drawer') {
    ctx.fillStyle = 'rgba(2, 4, 8, 0.96)';
    ctx.fillRect(0, 74, 512, 956);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Барлық қосымшалар', 36, 128);
    const list = [
      'Телефон', 'Хабарлама', 'Камера', 'Галерея',
      'Play Дүкен', 'YouTube', 'Карталар', 'Құжаттар',
      'Калькулятор', 'Сағат', 'Жазбалар', 'Баптаулар',
    ];
    const palette = ['#00f5d4', '#00bbf9', '#9b5de5', '#f15bb5'];
    list.forEach((item, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const ax = 46 + col * 150;
      const ay = 178 + row * 165;
      ctx.fillStyle = palette[i % palette.length];
      drawRoundedRect(ctx, ax + 18, ay, 82, 82, 24);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '600 18px "Manrope", sans-serif';
      ctx.fillText(item, ax + 6, ay + 114);
    });
  } else if (mode === 'notifications' || mode === 'quick') {
    ctx.fillStyle = 'rgba(2, 4, 8, 0.97)';
    ctx.fillRect(0, 72, 512, 958);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(mode === 'quick' ? 'Жылдам баптаулар' : 'Хабарландырулар', 34, 124);

    const tiles = ['Wi-Fi · Қосулы', 'Bluetooth · Белсенді', '5G Интернет', 'NFC Төлем', 'OLED Қараңғы', 'Қуат үнемдеу'];
    tiles.forEach((t, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const tx = 32 + col * 230;
      const ty = 160 + row * 102;
      ctx.fillStyle = i < 4 ? '#00b894' : '#141c2c';
      drawRoundedRect(ctx, tx, ty, 214, 82, 24);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 18px "Manrope", sans-serif';
      ctx.fillText(t, tx + 20, ty + 48);
    });

    ctx.fillStyle = '#141c2c';
    drawRoundedRect(ctx, 32, 488, 448, 36, 18);
    ctx.fill();
    ctx.fillStyle = '#00f5d4';
    drawRoundedRect(ctx, 32, 488, 355, 36, 18);
    ctx.fill();

    const notes = [
      { t: 'Жүйе жаңартуы', b: 'Android 15 қауіпсіздік патчы орнатылды' },
      { t: 'Университет порталы', b: '3D зертханалық жұмыс бағаланды' },
      { t: 'Батарея қорғанысы', b: 'Adaptive Battery 98% қуатты сақтауда' },
    ];
    notes.forEach((n, i) => {
      const ny = 562 + i * 130;
      ctx.fillStyle = '#0c1322';
      drawRoundedRect(ctx, 32, ny, 448, 108, 22);
      ctx.fill();
      ctx.fillStyle = '#00f5d4';
      ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(n.t, 56, ny + 42);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '500 18px "Manrope", sans-serif';
      ctx.fillText(n.b, 56, ny + 78);
    });
  } else if (mode === 'split') {
    ctx.fillStyle = '#070d19';
    drawRoundedRect(ctx, 20, 84, 472, 446, 22);
    ctx.fill();
    ctx.fillStyle = '#00d4ff';
    ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Жоғарғы терезе: Бейне дәріс', 44, 140);
    ctx.fillStyle = '#0e1d36';
    drawRoundedRect(ctx, 44, 170, 424, 240, 16);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 22px "Manrope", sans-serif';
    ctx.fillText('Linux ядросы + Android HAL', 96, 300);

    ctx.fillStyle = '#00f5d4';
    drawRoundedRect(ctx, 206, 542, 100, 10, 5);
    ctx.fill();

    ctx.fillStyle = '#0a101d';
    drawRoundedRect(ctx, 20, 566, 472, 446, 22);
    ctx.fill();
    ctx.fillStyle = '#00f5d4';
    ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Төменгі терезе: Конспект', 44, 620);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 20px "Manrope", sans-serif';
    ctx.fillText('• ART виртуалды ортасы', 44, 680);
    ctx.fillText('• Sandbox қауіпсіздік моделі', 44, 728);
    ctx.fillText('• Vulkan графикалық API', 44, 776);
  } else if (mode === 'camera') {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 74, 512, 956);
    const vf = ctx.createLinearGradient(24, 140, 488, 760);
    vf.addColorStop(0, '#003566');
    vf.addColorStop(0.5, '#3a0ca3');
    vf.addColorStop(1, '#001219');
    ctx.fillStyle = vf;
    drawRoundedRect(ctx, 20, 136, 472, 620, 18);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(177, 136);
    ctx.lineTo(177, 756);
    ctx.moveTo(334, 136);
    ctx.lineTo(334, 756);
    ctx.moveTo(20, 342);
    ctx.lineTo(492, 342);
    ctx.moveTo(20, 548);
    ctx.lineTo(492, 548);
    ctx.stroke();

    ctx.fillStyle = '#00f5d4';
    ctx.font = '700 20px "JetBrains Mono", monospace';
    ctx.fillText('PRO RAW · ISO 100 · 1/250s · f/1.7', 58, 114);
    ctx.fillStyle = '#ffffff';
    ctx.fillText('0.6x    1x    3x    5x', 112, 804);

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(256, 910, 46, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(256, 910, 36, 0, Math.PI * 2);
    ctx.fill();
  } else if (mode === 'play') {
    ctx.fillStyle = '#020409';
    ctx.fillRect(0, 74, 512, 956);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Google Play · Қосымшалар', 34, 130);
    const items = [
      { n: 'Khan Academy', c: 'Білім беру · 4.8★', col: '#00f59b' },
      { n: 'Termux Linux', c: 'Әзірлеу құралы · 4.7★', col: '#00d4ff' },
      { n: 'Google Docs', c: 'Кеңсе · 4.6★', col: '#3b82f6' },
      { n: 'Lightroom Mobile', c: 'Фото өңдеу · 4.7★', col: '#a855f7' },
    ];
    items.forEach((it, i) => {
      const y = 176 + i * 160;
      ctx.fillStyle = '#0c1322';
      drawRoundedRect(ctx, 32, y, 448, 132, 22);
      ctx.fill();
      ctx.fillStyle = it.col;
      drawRoundedRect(ctx, 54, y + 26, 80, 80, 18);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(it.n, 154, y + 58);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '500 18px "Manrope", sans-serif';
      ctx.fillText(it.c, 154, y + 92);
    });
  } else {
    ctx.fillStyle = '#020409';
    ctx.fillRect(0, 74, 512, 956);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Телефон баптаулары', 34, 130);
    const rows = [
      'Желі және 5G интернет',
      'Дисплей · 120 Гц LTPO OLED',
      'Батарея · Adaptive Battery',
      'Қауіпсіздік және биометрия',
      'ОЖ нұсқасы · Android 15',
    ];
    rows.forEach((r, i) => {
      const y = 176 + i * 118;
      ctx.fillStyle = '#0c1322';
      drawRoundedRect(ctx, 32, y, 448, 92, 18);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '600 21px "Manrope", sans-serif';
      ctx.fillText(r, 56, y + 54);
    });
  }

  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  drawRoundedRect(ctx, 176, 1052, 160, 8, 4);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createLinuxMonitorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 432;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#010508';
  ctx.fillRect(0, 0, 768, 432);

  ctx.strokeStyle = '#00f59b';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, 748, 412);

  ctx.fillStyle = '#00f59b';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillText('LINUX SERVER TELEMETRY · NODE-ALPHA', 28, 48);

  const lines = [
    'Kernel:   6.12.8-lts-server x86_64',
    'Uptime:   184 күн 06:41 · 99.998% қолжетімділік',
    'CPU Load: [||||||||..............] 18.4% (64 ядро)',
    'ECC RAM:  [|||||||||||...........] 96 / 512 ГБ',
    'NVMe I/O: Оқу 3.2 ГБ/с · Жазу 1.9 ГБ/с',
    'Network:  12,480 белсенді пайдаланушы · 42 Gbps',
    'Services: nginx [OK] · postgresql [OK] · docker [OK]',
  ];
  ctx.fillStyle = '#a7f3d0';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  lines.forEach((line, i) => {
    ctx.fillText(line, 28, 102 + i * 42);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createLabScreenTexture(stage: LabStage): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 432;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#02040a';
  ctx.fillRect(0, 0, 768, 432);

  ctx.strokeStyle = stage.busColor;
  ctx.lineWidth = 5;
  ctx.strokeRect(8, 8, 752, 416);

  ctx.fillStyle = stage.busColor;
  ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`3D ЗЕРТХАНА · ${stage.step} / 7 КЕЗЕҢ`, 28, 52);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 30px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(stage.shortLabel, 28, 102);

  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = i < stage.step ? stage.busColor : '#121a2b';
    drawRoundedRect(ctx, 28 + i * 102, 126, 92, 14, 7);
    ctx.fill();
  }

  ctx.fillStyle = '#070c18';
  drawRoundedRect(ctx, 28, 166, 712, 174, 12);
  ctx.fill();
  ctx.strokeStyle = `${stage.busColor}55`;
  ctx.lineWidth = 2;
  ctx.stroke();

  if (stage.step >= 6) {
    ctx.fillStyle = '#00e5ff';
    ctx.font = '800 27px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Қосымша сәтті іске қосылды!', 54, 226);
    ctx.fillStyle = '#f1f5f9';
    ctx.font = '600 18px "Manrope", sans-serif';
    ctx.fillText('GPU кадрды рендерлеп, монитор экранына шығарды.', 54, 268);
  } else {
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 23px "Manrope", sans-serif';
    ctx.fillText('Деректер ағыны орындалуда...', 54, 224);
    ctx.fillStyle = '#bae6fd';
    ctx.font = '600 17px "JetBrains Mono", monospace';
    ctx.fillText(stage.technicalNote, 54, 274);
  }

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 16px "JetBrains Mono", monospace';
  ctx.fillText(`Бағыт: ${stage.fromNode.toUpperCase()} → ${stage.toNode.toUpperCase()}`, 28, 388);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createComparisonPanelTexture(
  osLabel: string,
  accentHex: string,
  category: ComparisonCategory,
  osKey: 'linux' | 'windows' | 'macos' | 'android'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;
  const entry = category.values[osKey];

  ctx.fillStyle = '#02040a';
  drawRoundedRect(ctx, 4, 4, 504, 376, 18);
  ctx.fill();

  const headerGlow = ctx.createRadialGradient(120, 30, 10, 120, 30, 260);
  headerGlow.addColorStop(0, `${accentHex}38`);
  headerGlow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = headerGlow;
  drawRoundedRect(ctx, 4, 4, 504, 376, 18);
  ctx.fill();

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 4.5;
  drawRoundedRect(ctx, 6, 6, 500, 372, 16);
  ctx.stroke();

  ctx.fillStyle = accentHex;
  ctx.font = '800 32px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(osLabel, 28, 54);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 18px "Manrope", sans-serif';
  ctx.fillText(category.title, 28, 86);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
  wrapCanvasText(ctx, entry.headline, 28, 134, 456, 30);

  ctx.fillStyle = '#dbe4f0';
  ctx.font = '500 17px "Manrope", sans-serif';
  wrapCanvasText(ctx, entry.detail, 28, 214, 456, 24);

  ctx.fillStyle = '#111827';
  drawRoundedRect(ctx, 28, 332, 456, 16, 8);
  ctx.fill();
  ctx.fillStyle = accentHex;
  drawRoundedRect(ctx, 28, 332, Math.round(456 * (entry.score / 100)), 16, 8);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
) {
  const words = text.split(' ');
  let line = '';
  let currentY = y;
  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + ' ';
    if (ctx.measureText(testLine).width > maxWidth && n > 0) {
      ctx.fillText(line.trim(), x, currentY);
      line = words[n] + ' ';
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line.trim()) ctx.fillText(line.trim(), x, currentY);
}
